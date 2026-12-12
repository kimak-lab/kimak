// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { toggleGroupSpec } from "@kimak/spec";
import { expectConnectContract } from "@kimak/test-utils";
import { identityPropTypes } from "../normalize.js";
import type { Dict } from "../types.js";
import { connectToggleGroup } from "./toggle-group.connect.js";
import {
  createToggleGroupMachine,
  getToggleGroupNextValue,
  selectToggleGroupItemState,
  type ToggleGroupService,
} from "./toggle-group.machine.js";
import type { ToggleGroupProps } from "./toggle-group.types.js";

function api(props: ToggleGroupProps = { id: "format" }) {
  const service = createToggleGroupMachine(props);
  return {
    service,
    current: () => connectToggleGroup(service, identityPropTypes),
  };
}

function click(service: ToggleGroupService, value: string, disabled?: boolean) {
  const props = connectToggleGroup(service, identityPropTypes).getItemProps({ value, disabled });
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
  service: ToggleGroupService,
  items: { value: string; disabled?: boolean }[],
  container: HTMLElement = document.body,
) {
  const api = connectToggleGroup(service, identityPropTypes);
  const root = document.createElement("div");
  const rootProps = api.getRootProps();
  applyAttrs(root, rootProps);
  (rootProps.ref as (node: HTMLElement) => void)(root);
  const buttons = items.map((item) => {
    const button = document.createElement("button");
    const itemProps = api.getItemProps(item);
    applyAttrs(button, itemProps);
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
    const props = connectToggleGroup(service, identityPropTypes).getItemProps({ value });
    (props.onKeyDown as (event: unknown) => void)(event);
    return event;
  };
  return { root, buttons, keyDown };
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("toggle group connect", () => {
  it("emits exact spec data-* and aria on every machine part", () => {
    const { current } = api({ id: "format", disabled: true, defaultValue: ["bold"] });
    expectConnectContract(toggleGroupSpec, {
      root: current().getRootProps(),
      item: current().getItemProps({ value: "bold" }),
    });
  });

  it("renders the root as a horizontal group that is the tab stop", () => {
    const root = api().current().getRootProps();
    expect(root).toMatchObject({
      "data-scope": "toggle-group",
      "data-slot": "root",
      id: "format",
      dir: "ltr",
      role: "group",
      tabIndex: 0,
      "data-orientation": "horizontal",
    });
    expect(root["data-disabled"]).toBeUndefined();
  });

  it("renders every item as an unpressed button out of the tab order", () => {
    const item = api().current().getItemProps({ value: "bold" });
    expect(item).toMatchObject({
      "data-scope": "toggle-group",
      "data-slot": "item",
      type: "button",
      tabIndex: -1,
      "aria-pressed": false,
      "data-state": "off",
      "data-orientation": "horizontal",
      "data-value": "bold",
    });
    expect(item).not.toHaveProperty("role");
    expect(item).not.toHaveProperty("id");
    expect(item.disabled).toBeUndefined();
  });

  it("marks the items in defaultValue as pressed", () => {
    const { current } = api({ id: "format", defaultValue: ["bold"] });
    expect(current().value).toEqual(["bold"]);
    expect(current().getItemProps({ value: "bold" })).toMatchObject({
      "aria-pressed": true,
      "data-state": "on",
    });
    expect(current().getItemProps({ value: "italic" })["aria-pressed"]).toBe(false);
  });

  describe("single mode", () => {
    it("presses one item at a time and reports the value as an array", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "align", onValueChange });
      expect(current().multiple).toBe(false);
      click(service, "left");
      expect(current().value).toEqual(["left"]);
      click(service, "center");
      expect(current().value).toEqual(["center"]);
      expect(onValueChange.mock.calls).toEqual([[["left"]], [["center"]]]);
    });

    it("turns the pressed item off when it is pressed again", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "align", defaultValue: ["left"], onValueChange });
      click(service, "left");
      expect(current().value).toEqual([]);
      expect(onValueChange).toHaveBeenCalledWith([]);
    });
  });

  describe("multiple mode", () => {
    it("presses several items and releases them independently", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "format", multiple: true, onValueChange });
      click(service, "bold");
      click(service, "italic");
      expect(current().value).toEqual(["bold", "italic"]);
      click(service, "bold");
      expect(current().value).toEqual(["italic"]);
      expect(onValueChange).toHaveBeenLastCalledWith(["italic"]);
    });
  });

  it("follows the controlled value and only requests changes", () => {
    const onValueChange = vi.fn();
    const { service, current } = api({ id: "align", value: ["left"], onValueChange });
    click(service, "center");
    expect(onValueChange).toHaveBeenCalledWith(["center"]);
    expect(current().value).toEqual(["left"]);
    service.setProps({ id: "align", value: ["center"], onValueChange });
    expect(current().value).toEqual(["center"]);
    expect(current().getItemProps({ value: "center" })["aria-pressed"]).toBe(true);
  });

  it("sets the value with setValue, even while disabled", () => {
    const onValueChange = vi.fn();
    const { current } = api({ id: "format", disabled: true, onValueChange });
    current().setValue(["bold", "italic"]);
    expect(current().value).toEqual(["bold", "italic"]);
    expect(onValueChange).toHaveBeenCalledWith(["bold", "italic"]);
  });

  it("does not notify when setValue repeats an equal array", () => {
    const onValueChange = vi.fn();
    const { service, current } = api({ id: "format", defaultValue: ["bold"], onValueChange });
    const listener = vi.fn();
    service.subscribe(listener);
    current().setValue(["bold"]);
    expect(listener).not.toHaveBeenCalled();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("presses an item with toggle as a user would", () => {
    const { current } = api({ id: "format", multiple: true });
    current().toggle("bold");
    expect(current().value).toEqual(["bold"]);
  });

  describe("disabled", () => {
    it("ignores presses on a disabled group and disables every item", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "format", disabled: true, onValueChange });
      const listener = vi.fn();
      service.subscribe(listener);
      click(service, "bold");
      current().toggle("bold");
      expect(current().value).toEqual([]);
      expect(onValueChange).not.toHaveBeenCalled();
      expect(listener).not.toHaveBeenCalled();
      expect(current().disabled).toBe(true);
      expect(current().getRootProps()).toMatchObject({ tabIndex: -1, "data-disabled": "" });
      expect(current().getItemProps({ value: "bold" })).toMatchObject({
        disabled: true,
        "data-disabled": "",
      });
    });

    it("ignores presses on a disabled item", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "format", onValueChange });
      click(service, "bold", true);
      expect(onValueChange).not.toHaveBeenCalled();
      expect(current().getItemProps({ value: "bold", disabled: true })).toMatchObject({
        disabled: true,
        "data-disabled": "",
      });
      expect(current().getItemProps({ value: "italic" }).disabled).toBeUndefined();
    });
  });

  describe("roving tab stop", () => {
    it("moves the tab stop to the focused item and back to the root on BLUR", () => {
      const { service, current } = api();
      service.send({ type: "FOCUS", value: "italic" });
      expect(current().getRootProps().tabIndex).toBe(-1);
      expect(current().getItemProps({ value: "italic" }).tabIndex).toBe(0);
      expect(current().getItemProps({ value: "bold" }).tabIndex).toBe(-1);
      service.send({ type: "BLUR" });
      expect(current().getRootProps().tabIndex).toBe(0);
      expect(current().getItemProps({ value: "italic" }).tabIndex).toBe(-1);
    });

    it("does not notify when the focused item is focused again", () => {
      const { service } = api();
      service.send({ type: "FOCUS", value: "bold" });
      const listener = vi.fn();
      service.subscribe(listener);
      service.send({ type: "FOCUS", value: "bold" });
      service.send({ type: "ITEM_RENDERED", value: "bold", rendered: true });
      service.send({ type: "ITEM_RENDERED", value: "italic", rendered: false });
      expect(listener).not.toHaveBeenCalled();
    });

    it("returns the tab stop to the root when the focused item leaves the DOM", () => {
      const { service, current } = api();
      service.send({ type: "FOCUS", value: "bold" });
      service.send({ type: "ITEM_RENDERED", value: "bold", rendered: false });
      expect(current().getRootProps().tabIndex).toBe(0);
    });

    it("keeps a focused disabled item out of the tab order", () => {
      const { service, current } = api();
      service.send({ type: "FOCUS", value: "bold" });
      expect(current().getItemProps({ value: "bold", disabled: true }).tabIndex).toBe(-1);
    });

    it("forwards focus on the root to the first pressed item", () => {
      const { service } = api({ id: "format", multiple: true, defaultValue: ["c", "b"] });
      const { root, buttons } = mount(service, [{ value: "a" }, { value: "b" }, { value: "c" }]);
      const onFocus = connectToggleGroup(service, identityPropTypes).getRootProps().onFocus as (
        event: unknown,
      ) => void;
      onFocus({ target: root, currentTarget: root });
      expect(document.activeElement).toBe(buttons[1]);
      expect(service.getSnapshot().context.focusedValue).toBe("b");
    });

    it("forwards focus on the root to the first enabled item when none is pressed", () => {
      const { service } = api();
      const { root, buttons } = mount(service, [
        { value: "a", disabled: true },
        { value: "b" },
        { value: "c" },
      ]);
      const onFocus = connectToggleGroup(service, identityPropTypes).getRootProps().onFocus as (
        event: unknown,
      ) => void;
      onFocus({ target: root, currentTarget: root });
      expect(document.activeElement).toBe(buttons[1]);
    });

    it("does not forward focus that bubbles from an item", () => {
      const { service } = api();
      const { root, buttons } = mount(service, [{ value: "a" }, { value: "b" }]);
      buttons[1]!.focus();
      const onFocus = connectToggleGroup(service, identityPropTypes).getRootProps().onFocus as (
        event: unknown,
      ) => void;
      onFocus({ target: buttons[1], currentTarget: root });
      expect(document.activeElement).toBe(buttons[1]);
    });

    it("sends BLUR only when focus leaves the root", () => {
      const { service } = api();
      const { buttons } = mount(service, [{ value: "a" }, { value: "b" }]);
      service.send({ type: "FOCUS", value: "a" });
      const onBlur = connectToggleGroup(service, identityPropTypes).getItemProps({ value: "a" })
        .onBlur as (event: unknown) => void;
      onBlur({ target: buttons[0], currentTarget: buttons[0], relatedTarget: buttons[1] });
      expect(service.getSnapshot().context.focusedValue).toBe("a");
      onBlur({ target: buttons[0], currentTarget: buttons[0], relatedTarget: document.body });
      expect(service.getSnapshot().context.focusedValue).toBeNull();
      service.send({ type: "FOCUS", value: "a" });
      onBlur({ target: buttons[0], currentTarget: buttons[0], relatedTarget: null });
      expect(service.getSnapshot().context.focusedValue).toBeNull();
    });

    it("leaves the root without focus handlers that depend on bubbling", () => {
      const root = api().current().getRootProps();
      expect(root).not.toHaveProperty("onBlur");
    });
  });

  describe("keyboard", () => {
    const three = [{ value: "a" }, { value: "b" }, { value: "c" }];

    it.each([
      ["ArrowRight", "a", "b"],
      ["ArrowLeft", "b", "a"],
      ["ArrowRight", "c", "a"],
      ["ArrowLeft", "a", "c"],
      ["Home", "c", "a"],
      ["End", "a", "c"],
    ])("moves focus with %s from %s to %s and prevents the default", (key, from, to) => {
      const { service } = api();
      const { buttons, keyDown } = mount(service, three);
      const event = keyDown(from, key);
      expect(event.preventDefault).toHaveBeenCalled();
      expect(document.activeElement).toBe(buttons[three.findIndex((item) => item.value === to)]);
    });

    it("mirrors ArrowLeft and ArrowRight in rtl", () => {
      const { service } = api({ id: "format", dir: "rtl" });
      const { buttons, keyDown } = mount(service, three);
      keyDown("b", "ArrowLeft");
      expect(document.activeElement).toBe(buttons[2]);
      keyDown("b", "ArrowRight");
      expect(document.activeElement).toBe(buttons[0]);
    });

    it("uses ArrowUp and ArrowDown when vertical and ignores ArrowLeft and ArrowRight", () => {
      const { service } = api({ id: "format", orientation: "vertical" });
      const { buttons, keyDown } = mount(service, three);
      keyDown("a", "ArrowDown");
      expect(document.activeElement).toBe(buttons[1]);
      keyDown("b", "ArrowUp");
      expect(document.activeElement).toBe(buttons[0]);
      const ignored = keyDown("a", "ArrowRight");
      expect(ignored.preventDefault).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(buttons[0]);
    });

    it("stops at the ends when loop is false", () => {
      const { service } = api({ id: "format", loop: false });
      const { buttons, keyDown } = mount(service, three);
      buttons[2]!.focus();
      keyDown("c", "ArrowRight");
      expect(document.activeElement).toBe(buttons[2]);
    });

    it("skips disabled items", () => {
      const { service } = api();
      const { buttons, keyDown } = mount(service, [
        { value: "a" },
        { value: "b", disabled: true },
        { value: "c" },
      ]);
      keyDown("a", "ArrowRight");
      expect(document.activeElement).toBe(buttons[2]);
    });

    it("moves between its own items only, not those of a nested group", () => {
      const outer = createToggleGroupMachine({ id: "outer" });
      const inner = createToggleGroupMachine({ id: "inner" });
      const { root, buttons, keyDown } = mount(outer, [{ value: "a" }, { value: "b" }]);
      mount(inner, [{ value: "x" }], root);
      root.append(buttons[1]!);
      keyDown("a", "ArrowRight");
      expect(document.activeElement).toBe(buttons[1]);
      keyDown("b", "ArrowRight");
      expect(document.activeElement).toBe(buttons[0]);
    });

    it("ignores modified arrows and other keys", () => {
      const { service } = api();
      const { buttons, keyDown } = mount(service, three);
      buttons[0]!.focus();
      expect(keyDown("a", "ArrowRight", { shiftKey: true }).preventDefault).not.toHaveBeenCalled();
      expect(keyDown("a", "a").preventDefault).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(buttons[0]);
    });

    it("reads the live orientation, so an item that did not re-render still moves right", () => {
      const { service } = api();
      const { buttons, keyDown } = mount(service, three);
      service.setProps({ id: "format", orientation: "vertical" });
      keyDown("a", "ArrowDown");
      expect(document.activeElement).toBe(buttons[1]);
    });
  });
});

describe("toggle group state readers", () => {
  it.each([
    ["single", false, "a", [], ["a"]],
    ["single", false, "b", ["a"], ["b"]],
    ["single", false, "a", ["a"], []],
    ["multiple", true, "a", [], ["a"]],
    ["multiple", true, "b", ["a"], ["a", "b"]],
    ["multiple", true, "a", ["a", "b"], ["b"]],
  ] as const)(
    "in %s mode (multiple: %s), pressing %s on %j gives %j",
    (_mode, multiple, item, value, next) => {
      expect(getToggleGroupNextValue(value, item, multiple)).toEqual(next);
    },
  );

  it("selects one item's slice, equal while the item is not involved", () => {
    const { service } = api({ id: "format", multiple: true });
    const before = selectToggleGroupItemState(service.getSnapshot(), "c");
    expect(before).toEqual({
      pressed: false,
      focused: false,
      groupDisabled: false,
      orientation: "horizontal",
    });
    service.send({ type: "TOGGLE", value: "a" });
    service.send({ type: "FOCUS", value: "b" });
    expect(selectToggleGroupItemState(service.getSnapshot(), "c")).toEqual(before);
    expect(selectToggleGroupItemState(service.getSnapshot(), "a").pressed).toBe(true);
    expect(selectToggleGroupItemState(service.getSnapshot(), "b").focused).toBe(true);
  });
});
