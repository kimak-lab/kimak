import { describe, expect, it, vi } from "vitest";
import { checkboxSpec } from "@kimak/spec";
import { expectConnectContract } from "@kimak/test-utils";
import { identityPropTypes } from "../normalize.js";
import { visuallyHiddenStyle } from "../platform/hidden.js";
import { connectCheckbox, type CheckboxApi } from "./checkbox.connect.js";
import {
  createCheckboxMachine,
  getCheckboxDataState,
  getCheckboxNextChecked,
} from "./checkbox.machine.js";
import type { CheckboxProps } from "./checkbox.types.js";

function api(props: CheckboxProps = { id: "terms" }) {
  const service = createCheckboxMachine(props);
  return {
    service,
    current: () => connectCheckbox(service, identityPropTypes),
  };
}

function clickRoot(current: () => CheckboxApi) {
  (current().getRootProps().onClick as () => void)();
}

describe("checkbox connect", () => {
  it("emits exact spec data-* and aria on every machine part", () => {
    const { current } = api({
      id: "terms",
      defaultChecked: "indeterminate",
      disabled: true,
      invalid: true,
      required: true,
      readOnly: true,
    });
    expectConnectContract(checkboxSpec, {
      root: current().getRootProps(),
      indicator: current().getIndicatorProps(),
      hiddenInput: current().getHiddenInputProps(),
    });
  });

  it("renders a button with role checkbox that is unchecked by default", () => {
    const { current } = api();
    const root = current().getRootProps();
    expect(root).toMatchObject({
      "data-scope": "checkbox",
      "data-slot": "root",
      id: "terms",
      type: "button",
      role: "checkbox",
      "aria-checked": false,
      "data-state": "unchecked",
    });
    expect(current().checked).toBe(false);
  });

  it.each([
    [true, true, "checked"],
    [false, false, "unchecked"],
    ["indeterminate", "mixed", "indeterminate"],
  ] as const)("maps checked=%s to aria-checked=%s and data-state=%s", (checked, aria, state) => {
    const { current } = api({ id: "terms", checked });
    expect(current().getRootProps()["aria-checked"]).toBe(aria);
    expect(current().getRootProps()["data-state"]).toBe(state);
    expect(current().getIndicatorProps()["data-state"]).toBe(state);
  });

  it("toggles uncontrolled state on click and reports onCheckedChange", () => {
    const onCheckedChange = vi.fn();
    const { current } = api({ id: "terms", onCheckedChange });
    clickRoot(current);
    expect(current().checked).toBe(true);
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    clickRoot(current);
    expect(current().checked).toBe(false);
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
    expect(onCheckedChange).toHaveBeenCalledTimes(2);
  });

  it("checks an indeterminate checkbox when toggled", () => {
    const onCheckedChange = vi.fn();
    const { current } = api({ id: "terms", defaultChecked: "indeterminate", onCheckedChange });
    current().toggle();
    expect(current().checked).toBe(true);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("follows the controlled checked prop and only requests changes", () => {
    const onCheckedChange = vi.fn();
    const { service, current } = api({ id: "terms", checked: false, onCheckedChange });
    clickRoot(current);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(current().checked).toBe(false);
    service.setProps({ id: "terms", checked: true, onCheckedChange });
    expect(current().checked).toBe(true);
  });

  it("records each user toggle, even when the controlled parent keeps its state", () => {
    const { service, current } = api({ id: "terms", checked: false });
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
      const { service, current } = api({ id: "terms", [flag]: true, onCheckedChange });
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
    const { service, current } = api({ id: "terms", readOnly: true, onCheckedChange });
    current().setChecked("indeterminate");
    expect(current().checked).toBe("indeterminate");
    expect(onCheckedChange).toHaveBeenCalledWith("indeterminate");
    expect(service.getSnapshot().context.lastToggle).toBeNull();
  });

  it("does not notify when setChecked repeats the current state", () => {
    const onCheckedChange = vi.fn();
    const { service, current } = api({ id: "terms", defaultChecked: true, onCheckedChange });
    const listener = vi.fn();
    service.subscribe(listener);
    current().setChecked(true);
    expect(listener).not.toHaveBeenCalled();
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it("restores the initial state on RESET", () => {
    const onCheckedChange = vi.fn();
    const { service, current } = api({
      id: "terms",
      defaultChecked: "indeterminate",
      onCheckedChange,
    });
    current().toggle();
    service.send({ type: "RESET" });
    expect(current().checked).toBe("indeterminate");
    expect(onCheckedChange).toHaveBeenLastCalledWith("indeterminate");
  });

  it("resets a controlled checkbox to the checked prop it was created with", () => {
    const onCheckedChange = vi.fn();
    const { service } = api({ id: "terms", checked: true, onCheckedChange });
    service.setProps({ id: "terms", checked: false, onCheckedChange });
    service.send({ type: "RESET" });
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("prevents Enter on the root and lets other keys through", () => {
    const { current } = api();
    const onKeyDown = current().getRootProps().onKeyDown as (event: {
      key: string;
      preventDefault: () => void;
    }) => void;
    const enter = { key: "Enter", preventDefault: vi.fn() };
    const space = { key: " ", preventDefault: vi.fn() };
    onKeyDown(enter);
    onKeyDown(space);
    expect(enter.preventDefault).toHaveBeenCalledTimes(1);
    expect(space.preventDefault).not.toHaveBeenCalled();
    expect(current().checked).toBe(false);
  });

  it("writes required, readOnly, and invalid as ARIA and disabled as native disabled", () => {
    const { current } = api({
      id: "terms",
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
    expect(current().getIndicatorProps()).toMatchObject({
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

  it("hides the indicator from assistive technology", () => {
    expect(api().current().getIndicatorProps()["aria-hidden"]).toBe(true);
  });

  it("gives the hidden input the form props and no id", () => {
    const { current } = api({
      id: "terms",
      name: "terms",
      value: "yes",
      form: "signup",
      required: true,
      disabled: true,
      defaultChecked: true,
    });
    const input = current().getHiddenInputProps();
    expect(input).toMatchObject({
      type: "checkbox",
      name: "terms",
      value: "yes",
      form: "signup",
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
    const { current } = api({ id: "terms" });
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
    const { current } = api({ id: "terms", ids: { root: "terms-box" } });
    expect(current().getRootProps().id).toBe("terms-box");
    expect(current().getIndicatorProps().id).toBe("terms:indicator");
  });

  it("emits the kernel prop dialect adapters must remap", () => {
    const { current } = api();
    expect(current().getRootProps()).toHaveProperty("onClick");
    expect(current().getRootProps()).toHaveProperty("onKeyDown");
    expect(current().getRootProps()).toHaveProperty("ref");
    expect(current().getHiddenInputProps()).toHaveProperty("defaultChecked");
    expect(current().getHiddenInputProps()).toHaveProperty("tabIndex");
    expect(current().getHiddenInputProps()).toHaveProperty("style");
  });
});

describe("checkbox state readers", () => {
  it("moves checked to unchecked and the other states to checked", () => {
    expect(getCheckboxNextChecked(true)).toBe(false);
    expect(getCheckboxNextChecked(false)).toBe(true);
    expect(getCheckboxNextChecked("indeterminate")).toBe(true);
  });

  it("names the data-state of each checked state", () => {
    expect(getCheckboxDataState(true)).toBe("checked");
    expect(getCheckboxDataState(false)).toBe("unchecked");
    expect(getCheckboxDataState("indeterminate")).toBe("indeterminate");
  });
});
