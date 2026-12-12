import { describe, expect, it, vi } from "vitest";
import { switchSpec } from "@kimak/spec";
import { expectConnectContract } from "@kimak/test-utils";
import { identityPropTypes } from "../normalize.js";
import { visuallyHiddenStyle } from "../platform/hidden.js";
import { connectSwitch, type SwitchApi } from "./switch.connect.js";
import { createSwitchMachine, getSwitchDataState, isSwitchChecked } from "./switch.machine.js";
import type { SwitchProps } from "./switch.types.js";

function api(props: SwitchProps = { id: "wifi" }) {
  const service = createSwitchMachine(props);
  return {
    service,
    current: () => connectSwitch(service, identityPropTypes),
  };
}

function clickRoot(current: () => SwitchApi) {
  (current().getRootProps().onClick as () => void)();
}

describe("switch connect", () => {
  it("emits exact spec data-* and aria on every machine part", () => {
    const { current } = api({
      id: "wifi",
      defaultChecked: true,
      disabled: true,
      invalid: true,
      required: true,
      readOnly: true,
    });
    expectConnectContract(switchSpec, {
      root: current().getRootProps(),
      thumb: current().getThumbProps(),
      hiddenInput: current().getHiddenInputProps(),
    });
  });

  it("renders a button with role switch that is unchecked by default", () => {
    const { current } = api();
    const root = current().getRootProps();
    expect(root).toMatchObject({
      "data-scope": "switch",
      "data-slot": "root",
      id: "wifi",
      type: "button",
      role: "switch",
      "aria-checked": false,
      "data-state": "unchecked",
    });
    expect(current().checked).toBe(false);
  });

  it.each([
    [true, true, "checked"],
    [false, false, "unchecked"],
  ] as const)("maps checked=%s to aria-checked=%s and data-state=%s", (checked, aria, state) => {
    const { current } = api({ id: "wifi", checked });
    expect(current().getRootProps()["aria-checked"]).toBe(aria);
    expect(current().getRootProps()["data-state"]).toBe(state);
    expect(current().getThumbProps()["data-state"]).toBe(state);
  });

  it("toggles uncontrolled state on click and reports onCheckedChange", () => {
    const onCheckedChange = vi.fn();
    const { current } = api({ id: "wifi", onCheckedChange });
    clickRoot(current);
    expect(current().checked).toBe(true);
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    clickRoot(current);
    expect(current().checked).toBe(false);
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
    expect(onCheckedChange).toHaveBeenCalledTimes(2);
  });

  it("follows the controlled checked prop and only requests changes", () => {
    const onCheckedChange = vi.fn();
    const { service, current } = api({ id: "wifi", checked: false, onCheckedChange });
    clickRoot(current);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(current().checked).toBe(false);
    service.setProps({ id: "wifi", checked: true, onCheckedChange });
    expect(current().checked).toBe(true);
  });

  it("records each user toggle, even when the controlled parent keeps its state", () => {
    const { service, current } = api({ id: "wifi", checked: false });
    expect(service.getSnapshot().context.lastToggle).toBeNull();
    clickRoot(current);
    const first = service.getSnapshot().context.lastToggle;
    expect(first).toEqual({ checked: true });
    clickRoot(current);
    expect(service.getSnapshot().context.lastToggle).not.toBe(first);
    expect(service.getSnapshot().context.lastToggle).toEqual({ checked: true });
  });

  it("ignores toggles while disabled or read-only", () => {
    for (const flag of ["disabled", "readOnly"] as const) {
      const onCheckedChange = vi.fn();
      const { service, current } = api({ id: "wifi", [flag]: true, onCheckedChange });
      const listener = vi.fn();
      service.subscribe(listener);
      clickRoot(current);
      current().toggle();
      expect(current().checked).toBe(false);
      expect(onCheckedChange).not.toHaveBeenCalled();
      expect(listener).not.toHaveBeenCalled();
    }
  });

  it("sets the state with setChecked, even while read-only, without recording a toggle", () => {
    const onCheckedChange = vi.fn();
    const { service, current } = api({ id: "wifi", readOnly: true, onCheckedChange });
    current().setChecked(true);
    expect(current().checked).toBe(true);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(service.getSnapshot().context.lastToggle).toBeNull();
  });

  it("does not notify when setChecked repeats the current state", () => {
    const onCheckedChange = vi.fn();
    const { service, current } = api({ id: "wifi", defaultChecked: true, onCheckedChange });
    const listener = vi.fn();
    service.subscribe(listener);
    current().setChecked(true);
    expect(listener).not.toHaveBeenCalled();
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it("restores the initial state on RESET", () => {
    const onCheckedChange = vi.fn();
    const { service, current } = api({ id: "wifi", defaultChecked: true, onCheckedChange });
    current().toggle();
    service.send({ type: "RESET" });
    expect(current().checked).toBe(true);
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
  });

  it("resets a controlled switch to the checked prop it was created with", () => {
    const onCheckedChange = vi.fn();
    const { service } = api({ id: "wifi", checked: true, onCheckedChange });
    service.setProps({ id: "wifi", checked: false, onCheckedChange });
    service.send({ type: "RESET" });
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("leaves Space and Enter to the native button", () => {
    const root = api().current().getRootProps();
    expect(root).not.toHaveProperty("onKeyDown");
    expect(root).not.toHaveProperty("onKeyUp");
    expect(root.type).toBe("button");
  });

  it("writes required, readOnly, and invalid as ARIA and disabled as native disabled", () => {
    const { current } = api({
      id: "wifi",
      required: true,
      readOnly: true,
      invalid: true,
      disabled: true,
    });
    const root = current().getRootProps();
    expect(root).toMatchObject({
      disabled: true,
      "aria-required": true,
      "aria-readonly": true,
      "aria-invalid": true,
      "data-disabled": "",
      "data-required": "",
      "data-readonly": "",
      "data-invalid": "",
    });
    expect(current().getThumbProps()).toMatchObject({
      "data-invalid": "",
      "data-disabled": "",
    });
  });

  it("omits the flag attributes while the flags are off", () => {
    const root = api().current().getRootProps();
    for (const key of [
      "disabled",
      "aria-required",
      "aria-readonly",
      "aria-invalid",
      "data-disabled",
      "data-required",
      "data-readonly",
      "data-invalid",
    ]) {
      expect(root[key], key).toBeUndefined();
    }
  });

  it("hides the thumb from assistive technology", () => {
    expect(api().current().getThumbProps()["aria-hidden"]).toBe(true);
  });

  it("writes the direction on the root, ltr by default", () => {
    expect(api().current().getRootProps().dir).toBe("ltr");
    expect(api({ id: "wifi", dir: "rtl" }).current().getRootProps().dir).toBe("rtl");
  });

  it("gives the hidden input the form props and no id", () => {
    const { current } = api({
      id: "wifi",
      name: "wifi",
      value: "yes",
      form: "settings",
      required: true,
      disabled: true,
      defaultChecked: true,
    });
    const input = current().getHiddenInputProps();
    expect(input).toMatchObject({
      type: "checkbox",
      name: "wifi",
      value: "yes",
      form: "settings",
      required: true,
      disabled: true,
      defaultChecked: true,
      tabIndex: -1,
      "aria-hidden": true,
      style: visuallyHiddenStyle,
    });
    expect(input).not.toHaveProperty("id");
  });

  it("defaults the submitted value to on and keeps defaultChecked at the initial state", () => {
    const { current } = api({ id: "wifi" });
    expect(current().getHiddenInputProps().value).toBe("on");
    current().toggle();
    expect(current().getHiddenInputProps().defaultChecked).toBe(false);
  });

  it("stops the hidden input's click from reaching ancestors", () => {
    const stopPropagation = vi.fn();
    const onClick = api().current().getHiddenInputProps().onClick as (event: {
      stopPropagation: () => void;
    }) => void;
    onClick({ stopPropagation });
    expect(stopPropagation).toHaveBeenCalledTimes(1);
  });

  it("applies ids overrides to the parts", () => {
    const { current } = api({ id: "wifi", ids: { root: "wifi-switch" } });
    expect(current().getRootProps().id).toBe("wifi-switch");
    expect(current().getThumbProps().id).toBe("wifi:thumb");
  });

  it("emits the kernel prop dialect adapters must remap", () => {
    const { current } = api();
    expect(current().getRootProps()).toHaveProperty("onClick");
    expect(current().getRootProps()).toHaveProperty("ref");
    expect(current().getHiddenInputProps()).toHaveProperty("defaultChecked");
    expect(current().getHiddenInputProps()).toHaveProperty("tabIndex");
    expect(current().getHiddenInputProps()).toHaveProperty("style");
  });
});

describe("switch state readers", () => {
  it("reads the controlled prop before the uncontrolled state", () => {
    const context = { checked: true, initialChecked: true, lastToggle: null };
    expect(isSwitchChecked(context, {})).toBe(true);
    expect(isSwitchChecked(context, { checked: false })).toBe(false);
  });

  it("names the data-state of each state", () => {
    expect(getSwitchDataState(true)).toBe("checked");
    expect(getSwitchDataState(false)).toBe("unchecked");
  });
});
