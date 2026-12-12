import { describe, expect, it, vi } from "vitest";
import { toggleSpec } from "@kimak/spec";
import { expectConnectContract } from "@kimak/test-utils";
import { identityPropTypes } from "../normalize.js";
import { connectToggle, type ToggleApi } from "./toggle.connect.js";
import { createToggleMachine, getToggleDataState } from "./toggle.machine.js";
import type { ToggleProps } from "./toggle.types.js";

function api(props: ToggleProps = { id: "bold" }) {
  const service = createToggleMachine(props);
  return {
    service,
    current: () => connectToggle(service, identityPropTypes),
  };
}

function clickRoot(current: () => ToggleApi) {
  (current().getRootProps().onClick as () => void)();
}

describe("toggle connect", () => {
  it("emits exact spec data-* and aria on every machine part", () => {
    const { current } = api({ id: "bold", defaultPressed: true, disabled: true });
    expectConnectContract(toggleSpec, { root: current().getRootProps() });
  });

  it("renders a native button that is off by default", () => {
    const root = api().current().getRootProps();
    expect(root).toMatchObject({
      "data-scope": "toggle",
      "data-slot": "root",
      id: "bold",
      dir: "ltr",
      type: "button",
      "aria-pressed": false,
      "data-state": "off",
    });
    expect(root).not.toHaveProperty("role", expect.anything());
  });

  it("starts on with defaultPressed", () => {
    const { current } = api({ id: "bold", defaultPressed: true });
    expect(current().pressed).toBe(true);
    expect(current().getRootProps()).toMatchObject({ "aria-pressed": true, "data-state": "on" });
  });

  it("toggles uncontrolled state on click and reports onPressedChange", () => {
    const onPressedChange = vi.fn();
    const { current } = api({ id: "bold", onPressedChange });
    clickRoot(current);
    expect(current().pressed).toBe(true);
    expect(onPressedChange).toHaveBeenLastCalledWith(true);
    clickRoot(current);
    expect(current().pressed).toBe(false);
    expect(onPressedChange).toHaveBeenLastCalledWith(false);
    expect(onPressedChange).toHaveBeenCalledTimes(2);
  });

  it("follows the controlled pressed prop and only requests changes", () => {
    const onPressedChange = vi.fn();
    const { service, current } = api({ id: "bold", pressed: false, onPressedChange });
    clickRoot(current);
    expect(onPressedChange).toHaveBeenCalledWith(true);
    expect(current().pressed).toBe(false);
    service.setProps({ id: "bold", pressed: true, onPressedChange });
    expect(current().pressed).toBe(true);
  });

  it("ignores presses while disabled and marks the root disabled", () => {
    const onPressedChange = vi.fn();
    const { service, current } = api({ id: "bold", disabled: true, onPressedChange });
    const listener = vi.fn();
    service.subscribe(listener);
    clickRoot(current);
    current().toggle();
    expect(current().pressed).toBe(false);
    expect(onPressedChange).not.toHaveBeenCalled();
    expect(listener).not.toHaveBeenCalled();
    expect(current().getRootProps()).toMatchObject({ disabled: true, "data-disabled": "" });
  });

  it("omits disabled attributes while enabled", () => {
    const root = api().current().getRootProps();
    expect(root.disabled).toBeUndefined();
    expect(root["data-disabled"]).toBeUndefined();
  });

  it("sets the state with setPressed, even while disabled", () => {
    const onPressedChange = vi.fn();
    const { current } = api({ id: "bold", disabled: true, onPressedChange });
    current().setPressed(true);
    expect(current().pressed).toBe(true);
    expect(onPressedChange).toHaveBeenCalledWith(true);
  });

  it("does not notify when setPressed repeats the current state", () => {
    const onPressedChange = vi.fn();
    const { service, current } = api({ id: "bold", defaultPressed: true, onPressedChange });
    const listener = vi.fn();
    service.subscribe(listener);
    current().setPressed(true);
    expect(listener).not.toHaveBeenCalled();
    expect(onPressedChange).not.toHaveBeenCalled();
  });

  it("applies ids overrides and dir", () => {
    const root = api({ id: "bold", ids: { root: "bold-button" }, dir: "rtl" })
      .current()
      .getRootProps();
    expect(root.id).toBe("bold-button");
    expect(root.dir).toBe("rtl");
  });

  it("maps the pressed state to data-state", () => {
    expect(getToggleDataState(true)).toBe("on");
    expect(getToggleDataState(false)).toBe("off");
  });
});
