// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { radioGroupSpec } from "@kimak/spec";
import { expectConnectContract } from "@kimak/test-utils";
import { identityPropTypes } from "../normalize.js";
import type { Dict } from "../types.js";
import { connectRadioGroup } from "./radio-group.connect.js";
import {
  createRadioGroupMachine,
  selectRadioGroupItemState,
  type RadioGroupService,
} from "./radio-group.machine.js";
import type { RadioGroupProps } from "./radio-group.types.js";

function api(props: RadioGroupProps = { id: "plan" }) {
  const service = createRadioGroupMachine(props);
  return {
    service,
    current: () => connectRadioGroup(service, identityPropTypes),
  };
}

function click(service: RadioGroupService, value: string, disabled?: boolean) {
  const props = connectRadioGroup(service, identityPropTypes).getItemProps({ value, disabled });
  (props.onClick as (event: { currentTarget: { focus: () => void } }) => void)({
    currentTarget: { focus: () => {} },
  });
}

/** Writes the string, number, and boolean attributes of a prop bag onto an element. */
function applyAttrs(element: HTMLElement, props: Dict) {
  for (const [key, value] of Object.entries(props)) {
    if (key === "tabIndex") element.tabIndex = value as number;
    else if (key === "disabled") (element as HTMLButtonElement).disabled = Boolean(value);
    else if (typeof value === "string" || typeof value === "number") {
      element.setAttribute(key, String(value));
    } else if (typeof value === "boolean" && key.startsWith("aria-")) {
      element.setAttribute(key, String(value));
    }
  }
}

/**
 * Mounts a static DOM for the group: the root and one button per item, wired to the service's
 * refs and focus events, so the DOM-reading handlers have something to read.
 */
function mount(
  service: RadioGroupService,
  items: { value: string; disabled?: boolean }[],
  container: HTMLElement = document.body,
) {
  const api = connectRadioGroup(service, identityPropTypes);
  const root = document.createElement("div");
  const rootProps = api.getRootProps();
  applyAttrs(root, rootProps);
  (rootProps.ref as (node: HTMLElement) => void)(root);
  const buttons = items.map((item) => {
    const button = document.createElement("button");
    const itemProps = api.getItemProps(item);
    applyAttrs(button, itemProps);
    (itemProps.ref as (node: HTMLElement) => void)(button);
    button.addEventListener("focus", () => (itemProps.onFocus as () => void)());
    root.append(button);
    return button;
  });
  container.append(root);
  const keyDown = (value: string, key: string, modifiers: Partial<KeyboardEvent> = {}) => {
    const event = {
      key,
      currentTarget: buttons[items.findIndex((item) => item.value === value)] ?? null,
      altKey: false,
      ctrlKey: false,
      metaKey: false,
      shiftKey: false,
      preventDefault: vi.fn(),
      ...modifiers,
    };
    const props = connectRadioGroup(service, identityPropTypes).getItemProps({ value });
    (props.onKeyDown as (event: unknown) => void)(event);
    return event;
  };
  return { root, buttons, keyDown };
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("radio group connect", () => {
  it("emits exact spec data-* and aria on every machine part", () => {
    const { current } = api({
      id: "plan",
      defaultValue: "pro",
      disabled: true,
      readOnly: true,
      required: true,
      invalid: true,
    });
    expectConnectContract(radioGroupSpec, {
      root: current().getRootProps(),
      item: current().getItemProps({ value: "pro" }),
      indicator: current().getIndicatorProps({ value: "pro" }),
      hiddenInput: current().getHiddenInputProps({ value: "pro" }),
    });
  });

  it("renders the root as a vertical radiogroup that is the tab stop", () => {
    const root = api().current().getRootProps();
    expect(root).toMatchObject({
      "data-scope": "radio-group",
      "data-slot": "root",
      id: "plan",
      dir: "ltr",
      role: "radiogroup",
      tabIndex: 0,
      "aria-orientation": "vertical",
      "data-orientation": "vertical",
    });
    for (const key of ["aria-required", "aria-readonly", "aria-invalid", "data-disabled"]) {
      expect(root[key]).toBeUndefined();
    }
  });

  it("renders every item as an unchecked radio button out of the tab order, without an id", () => {
    const item = api().current().getItemProps({ value: "pro" });
    expect(item).toMatchObject({
      "data-scope": "radio-group",
      "data-slot": "item",
      type: "button",
      role: "radio",
      tabIndex: -1,
      "aria-checked": false,
      "data-state": "unchecked",
      "data-value": "pro",
    });
    expect(item).not.toHaveProperty("id");
    expect(item.disabled).toBeUndefined();
    expect(item["aria-invalid"]).toBeUndefined();
  });

  it("checks the item in defaultValue and nothing for an empty value", () => {
    const { current } = api({ id: "plan", defaultValue: "pro" });
    expect(current().value).toBe("pro");
    expect(current().getItemProps({ value: "pro" })).toMatchObject({
      "aria-checked": true,
      "data-state": "checked",
    });
    expect(current().getIndicatorProps({ value: "pro" })["data-state"]).toBe("checked");
    expect(current().getItemProps({ value: "free" })["aria-checked"]).toBe(false);
    expect(api().current().value).toBe("");
  });

  it("writes the group's state flags on the root, the items, and the indicators", () => {
    const { current } = api({ id: "plan", readOnly: true, required: true, invalid: true });
    expect(current().getRootProps()).toMatchObject({
      "aria-required": true,
      "aria-readonly": true,
      "aria-invalid": true,
      "data-required": "",
      "data-readonly": "",
      "data-invalid": "",
    });
    expect(current().getItemProps({ value: "pro" })).toMatchObject({
      "aria-invalid": true,
      "data-required": "",
      "data-readonly": "",
      "data-invalid": "",
    });
    expect(current().getIndicatorProps({ value: "pro" })).toMatchObject({
      "aria-hidden": true,
      "data-invalid": "",
    });
  });

  describe("checking", () => {
    it("checks one item at a time on click and reports the value", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "plan", onValueChange });
      click(service, "free");
      expect(current().value).toBe("free");
      click(service, "pro");
      expect(current().value).toBe("pro");
      expect(onValueChange.mock.calls).toEqual([["free"], ["pro"]]);
    });

    it("keeps the checked item checked when it is clicked again", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "plan", defaultValue: "pro", onValueChange });
      const listener = vi.fn();
      service.subscribe(listener);
      click(service, "pro");
      expect(current().value).toBe("pro");
      expect(onValueChange).not.toHaveBeenCalled();
      expect(listener).not.toHaveBeenCalled();
    });

    it("records a new user check for every change, and none for programmatic changes", () => {
      const { service, current } = api();
      click(service, "free");
      const first = service.getSnapshot().context.lastCheck;
      expect(first).toEqual({ value: "free" });
      click(service, "pro");
      expect(service.getSnapshot().context.lastCheck).not.toBe(first);
      current().setValue("free");
      expect(service.getSnapshot().context.lastCheck).toEqual({ value: "pro" });
    });

    it("checks an item with check as a user would", () => {
      const { service, current } = api();
      current().check("pro");
      expect(current().value).toBe("pro");
      expect(service.getSnapshot().context.lastCheck).toEqual({ value: "pro" });
    });

    it("ignores a check of the empty value", () => {
      const { current } = api({ id: "plan", defaultValue: "pro" });
      current().check("");
      expect(current().value).toBe("pro");
    });
  });

  describe("controlled and uncontrolled", () => {
    it("follows the controlled value and only requests changes", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "plan", value: "free", onValueChange });
      click(service, "pro");
      expect(onValueChange).toHaveBeenCalledWith("pro");
      expect(current().value).toBe("free");
      expect(service.getSnapshot().context.lastCheck).toEqual({ value: "pro" });
      service.setProps({ id: "plan", value: "pro", onValueChange });
      expect(current().value).toBe("pro");
      expect(current().getItemProps({ value: "pro" })["aria-checked"]).toBe(true);
    });

    it("checks no item for a controlled empty value", () => {
      const { current } = api({ id: "plan", value: "" });
      expect(current().value).toBe("");
      expect(current().getItemProps({ value: "free" })["aria-checked"]).toBe(false);
    });

    it("sets the value with setValue, even while disabled or read-only, and clears it with an empty string", () => {
      const onValueChange = vi.fn();
      const { current } = api({ id: "plan", disabled: true, readOnly: true, onValueChange });
      current().setValue("pro");
      expect(current().value).toBe("pro");
      current().setValue("");
      expect(current().value).toBe("");
      expect(onValueChange.mock.calls).toEqual([["pro"], [""]]);
    });

    it("restores the initial value on RESET", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "plan", defaultValue: "free", onValueChange });
      click(service, "pro");
      service.send({ type: "RESET" });
      expect(current().value).toBe("free");
      expect(onValueChange).toHaveBeenLastCalledWith("free");
    });

    it("restores the controlled value it was created with on RESET", () => {
      const onValueChange = vi.fn();
      const { service } = api({ id: "plan", value: "free", onValueChange });
      service.setProps({ id: "plan", value: "pro", onValueChange });
      service.send({ type: "RESET" });
      expect(onValueChange).toHaveBeenCalledWith("free");
    });
  });

  describe("disabled and read-only", () => {
    it("ignores checks on a disabled group and disables every item and its input", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "plan", disabled: true, onValueChange });
      const listener = vi.fn();
      service.subscribe(listener);
      click(service, "pro");
      current().check("pro");
      expect(current().value).toBe("");
      expect(onValueChange).not.toHaveBeenCalled();
      expect(listener).not.toHaveBeenCalled();
      expect(current().getRootProps()).toMatchObject({ tabIndex: -1, "data-disabled": "" });
      expect(current().getItemProps({ value: "pro" })).toMatchObject({
        disabled: true,
        "data-disabled": "",
      });
      expect(current().getHiddenInputProps({ value: "pro" }).disabled).toBe(true);
    });

    it("ignores clicks on a disabled item", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "plan", onValueChange });
      click(service, "pro", true);
      expect(onValueChange).not.toHaveBeenCalled();
      expect(current().getItemProps({ value: "pro", disabled: true })).toMatchObject({
        disabled: true,
        "data-disabled": "",
      });
      expect(current().getIndicatorProps({ value: "pro", disabled: true })["data-disabled"]).toBe(
        "",
      );
      expect(current().getItemProps({ value: "free" }).disabled).toBeUndefined();
    });

    it("ignores user checks while read-only but keeps the items enabled", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "plan", readOnly: true, onValueChange });
      click(service, "pro");
      expect(onValueChange).not.toHaveBeenCalled();
      expect(current().getItemProps({ value: "pro" }).disabled).toBeUndefined();
      expect(current().getHiddenInputProps({ value: "pro" }).disabled).toBeUndefined();
    });
  });

  describe("hidden input", () => {
    it("renders a visually hidden radio with the group's name and the item's value", () => {
      const { current } = api({ id: "plan", name: "plan", form: "signup", defaultValue: "pro" });
      const input = current().getHiddenInputProps({ value: "pro" });
      expect(input).toMatchObject({
        "data-scope": "radio-group",
        "data-slot": "hiddenInput",
        type: "radio",
        name: "plan",
        value: "pro",
        form: "signup",
        defaultChecked: true,
        tabIndex: -1,
        "aria-hidden": true,
      });
      expect(input).not.toHaveProperty("id");
      expect(input.style).toMatchObject({ position: "absolute" });
      expect(current().getHiddenInputProps({ value: "free" }).defaultChecked).toBe(false);
    });

    it("marks every input required while named, and only while empty without a name", () => {
      const named = api({ id: "plan", name: "plan", required: true, defaultValue: "pro" });
      expect(named.current().getHiddenInputProps({ value: "free" }).required).toBe(true);
      const unnamed = api({ id: "plan", required: true });
      expect(unnamed.current().getHiddenInputProps({ value: "free" }).required).toBe(true);
      unnamed.current().setValue("pro");
      expect(unnamed.current().getHiddenInputProps({ value: "free" }).required).toBeUndefined();
    });

    it("moves focus to its item when the input is focused", () => {
      const { service, current } = api();
      const { buttons } = mount(service, [{ value: "free" }, { value: "pro" }]);
      (current().getHiddenInputProps({ value: "pro" }).onFocus as () => void)();
      expect(document.activeElement).toBe(buttons[1]);
    });
  });

  describe("roving tab stop", () => {
    it("moves the tab stop to the focused item and back to the root on BLUR", () => {
      const { service, current } = api();
      service.send({ type: "FOCUS", value: "pro" });
      expect(current().getRootProps().tabIndex).toBe(-1);
      expect(current().getItemProps({ value: "pro" }).tabIndex).toBe(0);
      expect(current().getItemProps({ value: "free" }).tabIndex).toBe(-1);
      service.send({ type: "BLUR" });
      expect(current().getRootProps().tabIndex).toBe(0);
      expect(current().getItemProps({ value: "pro" }).tabIndex).toBe(-1);
    });

    it("does not check an item when it receives focus", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "plan", onValueChange });
      service.send({ type: "FOCUS", value: "pro" });
      expect(current().value).toBe("");
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("does not notify when the focused item is focused again", () => {
      const { service } = api();
      service.send({ type: "FOCUS", value: "pro" });
      const listener = vi.fn();
      service.subscribe(listener);
      service.send({ type: "FOCUS", value: "pro" });
      service.send({ type: "ITEM_RENDERED", value: "pro", rendered: true });
      service.send({ type: "ITEM_RENDERED", value: "free", rendered: false });
      expect(listener).not.toHaveBeenCalled();
    });

    it("returns the tab stop to the root when the focused item leaves the DOM", () => {
      const { service, current } = api();
      service.send({ type: "FOCUS", value: "pro" });
      service.send({ type: "ITEM_RENDERED", value: "pro", rendered: false });
      expect(current().getRootProps().tabIndex).toBe(0);
    });

    it("forwards focus on the root to the checked item without checking anything", () => {
      const onValueChange = vi.fn();
      const { service } = api({ id: "plan", defaultValue: "c", onValueChange });
      const { root, buttons } = mount(service, [{ value: "a" }, { value: "b" }, { value: "c" }]);
      const onFocus = connectRadioGroup(service, identityPropTypes).getRootProps().onFocus as (
        event: unknown,
      ) => void;
      onFocus({ target: root, currentTarget: root });
      expect(document.activeElement).toBe(buttons[2]);
      expect(service.getSnapshot().context.focusedValue).toBe("c");
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("forwards focus on the root to the first enabled item when none is checked", () => {
      const { service } = api();
      const { root, buttons } = mount(service, [
        { value: "a", disabled: true },
        { value: "b" },
        { value: "c" },
      ]);
      const onFocus = connectRadioGroup(service, identityPropTypes).getRootProps().onFocus as (
        event: unknown,
      ) => void;
      onFocus({ target: root, currentTarget: root });
      expect(document.activeElement).toBe(buttons[1]);
      expect(service.getSnapshot().context.focusedValue).toBe("b");
    });

    it("forwards focus to the first enabled item when the checked item is disabled", () => {
      const { service } = api({ id: "plan", defaultValue: "a" });
      const { root, buttons } = mount(service, [{ value: "a", disabled: true }, { value: "b" }]);
      const onFocus = connectRadioGroup(service, identityPropTypes).getRootProps().onFocus as (
        event: unknown,
      ) => void;
      onFocus({ target: root, currentTarget: root });
      expect(document.activeElement).toBe(buttons[1]);
    });

    it("does not forward focus that bubbles from an item", () => {
      const { service } = api({ id: "plan", defaultValue: "a" });
      const { root, buttons } = mount(service, [{ value: "a" }, { value: "b" }]);
      buttons[1]!.focus();
      const onFocus = connectRadioGroup(service, identityPropTypes).getRootProps().onFocus as (
        event: unknown,
      ) => void;
      onFocus({ target: buttons[1], currentTarget: root });
      expect(document.activeElement).toBe(buttons[1]);
    });

    it("sends BLUR only when focus leaves the root", () => {
      const { service } = api();
      const { buttons } = mount(service, [{ value: "a" }, { value: "b" }]);
      service.send({ type: "FOCUS", value: "a" });
      const onBlur = connectRadioGroup(service, identityPropTypes).getItemProps({ value: "a" })
        .onBlur as (event: unknown) => void;
      onBlur({ target: buttons[0], currentTarget: buttons[0], relatedTarget: buttons[1] });
      expect(service.getSnapshot().context.focusedValue).toBe("a");
      onBlur({ target: buttons[0], currentTarget: buttons[0], relatedTarget: document.body });
      expect(service.getSnapshot().context.focusedValue).toBeNull();
      service.send({ type: "FOCUS", value: "a" });
      onBlur({ target: buttons[0], currentTarget: buttons[0], relatedTarget: null });
      expect(service.getSnapshot().context.focusedValue).toBeNull();
    });
  });

  describe("keyboard", () => {
    const three = [{ value: "a" }, { value: "b" }, { value: "c" }];

    it.each([
      ["ArrowDown", "a", "b"],
      ["ArrowRight", "a", "b"],
      ["ArrowUp", "b", "a"],
      ["ArrowLeft", "b", "a"],
      ["ArrowDown", "c", "a"],
      ["ArrowUp", "a", "c"],
    ])(
      "moves focus with %s from %s to %s, checks it, and prevents the default",
      (key, from, to) => {
        const { service, current } = api();
        const { buttons, keyDown } = mount(service, three);
        const event = keyDown(from, key);
        expect(event.preventDefault).toHaveBeenCalled();
        expect(document.activeElement).toBe(buttons[three.findIndex((item) => item.value === to)]);
        expect(current().value).toBe(to);
      },
    );

    it("moves with every arrow key in both orientations", () => {
      for (const orientation of ["horizontal", "vertical"] as const) {
        const { service, current } = api({ id: "plan", orientation });
        const { buttons, keyDown } = mount(service, three);
        keyDown("a", "ArrowDown");
        keyDown("b", "ArrowRight");
        expect(document.activeElement).toBe(buttons[2]);
        keyDown("c", "ArrowUp");
        keyDown("b", "ArrowLeft");
        expect(document.activeElement).toBe(buttons[0]);
        expect(current().value).toBe("a");
        document.body.innerHTML = "";
      }
    });

    it("mirrors ArrowLeft and ArrowRight in rtl, but not ArrowUp and ArrowDown", () => {
      const { service } = api({ id: "plan", dir: "rtl" });
      const { buttons, keyDown } = mount(service, three);
      keyDown("b", "ArrowLeft");
      expect(document.activeElement).toBe(buttons[2]);
      keyDown("b", "ArrowRight");
      expect(document.activeElement).toBe(buttons[0]);
      keyDown("b", "ArrowDown");
      expect(document.activeElement).toBe(buttons[2]);
    });

    it("stops at the ends when loop is false, without checking", () => {
      const onValueChange = vi.fn();
      const { service } = api({ id: "plan", loop: false, onValueChange });
      const { buttons, keyDown } = mount(service, three);
      buttons[2]!.focus();
      const event = keyDown("c", "ArrowDown");
      expect(event.preventDefault).toHaveBeenCalled();
      expect(document.activeElement).toBe(buttons[2]);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("skips disabled items", () => {
      const { service, current } = api();
      const { buttons, keyDown } = mount(service, [
        { value: "a" },
        { value: "b", disabled: true },
        { value: "c" },
      ]);
      keyDown("a", "ArrowDown");
      expect(document.activeElement).toBe(buttons[2]);
      expect(current().value).toBe("c");
    });

    it("moves focus without checking while read-only", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "plan", readOnly: true, onValueChange });
      const { buttons, keyDown } = mount(service, three);
      keyDown("a", "ArrowDown");
      expect(document.activeElement).toBe(buttons[1]);
      expect(current().value).toBe("");
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("moves between its own items only, not those of a nested group", () => {
      const outer = createRadioGroupMachine({ id: "outer" });
      const inner = createRadioGroupMachine({ id: "inner" });
      const { root, buttons, keyDown } = mount(outer, [{ value: "a" }, { value: "b" }]);
      mount(inner, [{ value: "x" }], root);
      root.append(buttons[1]!);
      keyDown("a", "ArrowDown");
      expect(document.activeElement).toBe(buttons[1]);
      keyDown("b", "ArrowDown");
      expect(document.activeElement).toBe(buttons[0]);
    });

    it("ignores modified arrows, Home, End, and other keys", () => {
      const { service, current } = api();
      const { buttons, keyDown } = mount(service, three);
      buttons[0]!.focus();
      expect(keyDown("a", "ArrowDown", { shiftKey: true }).preventDefault).not.toHaveBeenCalled();
      expect(keyDown("a", "ArrowDown", { ctrlKey: true }).preventDefault).not.toHaveBeenCalled();
      expect(keyDown("a", "End").preventDefault).not.toHaveBeenCalled();
      expect(keyDown("a", "Home").preventDefault).not.toHaveBeenCalled();
      expect(keyDown("a", "a").preventDefault).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(buttons[0]);
      expect(current().value).toBe("");
    });

    it("reads the live props, so an item that did not re-render still moves right", () => {
      const { service } = api();
      const { buttons, keyDown } = mount(service, three);
      service.setProps({ id: "plan", dir: "rtl" });
      keyDown("b", "ArrowLeft");
      expect(document.activeElement).toBe(buttons[2]);
    });

    it("prevents Enter without checking the item", () => {
      const onValueChange = vi.fn();
      const { service } = api({ id: "plan", onValueChange });
      const { keyDown } = mount(service, three);
      expect(keyDown("a", "Enter").preventDefault).toHaveBeenCalled();
      expect(onValueChange).not.toHaveBeenCalled();
    });
  });
});

describe("radio group state readers", () => {
  it("selects one item's slice, equal while the item is not involved", () => {
    const { service } = api({ id: "plan", name: "plan" });
    const before = selectRadioGroupItemState(service.getSnapshot(), "c");
    expect(before).toEqual({
      checked: false,
      focused: false,
      groupDisabled: false,
      readOnly: false,
      required: false,
      invalid: false,
      inputRequired: false,
      name: "plan",
      form: undefined,
    });
    service.send({ type: "CHECK", value: "a" });
    service.send({ type: "FOCUS", value: "b" });
    service.send({ type: "CHECK", value: "b" });
    expect(selectRadioGroupItemState(service.getSnapshot(), "c")).toEqual(before);
    expect(selectRadioGroupItemState(service.getSnapshot(), "a").checked).toBe(false);
    expect(selectRadioGroupItemState(service.getSnapshot(), "b")).toMatchObject({
      checked: true,
      focused: true,
    });
  });

  it("never treats an item with an empty value as checked", () => {
    const { service } = api();
    expect(selectRadioGroupItemState(service.getSnapshot(), "").checked).toBe(false);
  });
});
