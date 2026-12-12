// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { tabsSpec } from "@kimak/spec";
import { expectConnectContract } from "@kimak/test-utils";
import { identityPropTypes } from "../normalize.js";
import type { Dict } from "../types.js";
import { connectTabs, getTabsContentId, getTabsIds, getTabsTriggerId } from "./tabs.connect.js";
import {
  createTabsMachine,
  getTabsValue,
  selectTabsContentState,
  selectTabsTriggerState,
  type TabsService,
} from "./tabs.machine.js";
import type { TabsProps } from "./tabs.types.js";

function api(props: TabsProps = { id: "settings" }) {
  const service = createTabsMachine(props);
  return {
    service,
    current: () => connectTabs(service, identityPropTypes),
  };
}

function click(service: TabsService, value: string, disabled?: boolean) {
  const props = connectTabs(service, identityPropTypes).getTriggerProps({ value, disabled });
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
 * Mounts a static DOM for the tabs: the list and one button per trigger, wired to the service's
 * refs and focus events, so the DOM-reading handlers have something to read.
 */
function mount(
  service: TabsService,
  triggers: { value: string; disabled?: boolean }[],
  container: HTMLElement = document.body,
) {
  const api = connectTabs(service, identityPropTypes);
  const list = document.createElement("div");
  const listProps = api.getListProps();
  applyAttrs(list, listProps);
  (listProps.ref as (node: HTMLElement) => void)(list);
  const buttons = triggers.map((trigger) => {
    const button = document.createElement("button");
    const triggerProps = api.getTriggerProps(trigger);
    applyAttrs(button, triggerProps);
    button.addEventListener("focus", () => {
      // Read the props anew: the handler must see the live activation mode.
      const live = connectTabs(service, identityPropTypes).getTriggerProps(trigger);
      (live.onFocus as () => void)();
    });
    list.append(button);
    return button;
  });
  container.append(list);
  const keyDown = (value: string, key: string, modifiers: Partial<KeyboardEvent> = {}) => {
    const event = {
      key,
      currentTarget: buttons[triggers.findIndex((trigger) => trigger.value === value)] ?? null,
      altKey: false,
      ctrlKey: false,
      metaKey: false,
      shiftKey: false,
      preventDefault: vi.fn(),
      ...modifiers,
    };
    const props = connectTabs(service, identityPropTypes).getTriggerProps({ value });
    (props.onKeyDown as (event: unknown) => void)(event);
    return event;
  };
  return { list, buttons, keyDown };
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("tabs connect", () => {
  it("emits exact spec data-* and aria on every machine part", () => {
    const { service, current } = api({ id: "settings", defaultValue: "account" });
    service.send({ type: "TRIGGER_RENDERED", value: "account", rendered: true });
    service.send({ type: "CONTENT_RENDERED", value: "account", rendered: true });
    expectConnectContract(tabsSpec, {
      root: current().getRootProps(),
      list: current().getListProps(),
      trigger: current().getTriggerProps({ value: "account", disabled: true }),
      content: current().getContentProps({ value: "account" }),
    });
  });

  it("renders the root with the id, the direction, and the orientation", () => {
    const root = api().current().getRootProps();
    expect(root).toMatchObject({
      "data-scope": "tabs",
      "data-slot": "root",
      id: "settings",
      dir: "ltr",
      "data-orientation": "horizontal",
    });
    expect(root).not.toHaveProperty("role");
  });

  it("renders the list as a horizontal tablist that is the tab stop", () => {
    expect(api().current().getListProps()).toMatchObject({
      "data-scope": "tabs",
      "data-slot": "list",
      id: "settings:list",
      role: "tablist",
      tabIndex: 0,
      "aria-orientation": "horizontal",
      "data-orientation": "horizontal",
    });
  });

  it("renders every trigger as an unselected tab button out of the tab order", () => {
    const trigger = api().current().getTriggerProps({ value: "account" });
    expect(trigger).toMatchObject({
      "data-scope": "tabs",
      "data-slot": "trigger",
      id: "settings:trigger:account",
      type: "button",
      role: "tab",
      tabIndex: -1,
      "aria-selected": false,
      "data-state": "inactive",
      "data-orientation": "horizontal",
      "data-value": "account",
    });
    expect(trigger.disabled).toBeUndefined();
    expect(trigger["data-disabled"]).toBeUndefined();
  });

  it("renders every panel as a focusable, inactive tabpanel while its tab is not selected", () => {
    const content = api().current().getContentProps({ value: "account" });
    expect(content).toMatchObject({
      "data-scope": "tabs",
      "data-slot": "content",
      id: "settings:content:account",
      role: "tabpanel",
      tabIndex: 0,
      "data-state": "inactive",
      "data-orientation": "horizontal",
    });
    expect(content.hidden).toBeUndefined();
  });

  it("hides an unselected panel only while forceMount keeps it mounted", () => {
    const { current } = api({ id: "settings", defaultValue: "account" });
    expect(current().getContentProps({ value: "team", forceMount: true }).hidden).toBe(true);
    expect(current().getContentProps({ value: "team", forceMount: false }).hidden).toBeUndefined();
    expect(current().getContentProps({ value: "team" }).hidden).toBeUndefined();
    expect(
      current().getContentProps({ value: "account", forceMount: true }).hidden,
    ).toBeUndefined();
  });

  it("marks the tab in defaultValue as selected and shows its panel", () => {
    const { current } = api({ id: "settings", defaultValue: "account" });
    expect(current().value).toBe("account");
    expect(current().getTriggerProps({ value: "account" })).toMatchObject({
      "aria-selected": true,
      "data-state": "active",
    });
    expect(current().getTriggerProps({ value: "password" })["aria-selected"]).toBe(false);
    const panel = current().getContentProps({ value: "account" });
    expect(panel).toMatchObject({ "data-state": "active" });
    expect(panel.hidden).toBeUndefined();
  });

  it("selects no tab and shows no panel without a value", () => {
    const { current } = api();
    expect(current().value).toBeNull();
    expect(current().getTriggerProps({ value: "account" })["aria-selected"]).toBe(false);
    expect(current().getContentProps({ value: "account" })["data-state"]).toBe("inactive");
    expect(current().getContentProps({ value: "account", forceMount: true }).hidden).toBe(true);
  });

  it("selects no tab and activates no panel for an empty value", () => {
    const { service, current } = api({ id: "settings", value: "" });
    expect(current().value).toBe("");
    for (const value of ["account", ""]) {
      expect(current().getTriggerProps({ value })["aria-selected"]).toBe(false);
      expect(current().getTriggerProps({ value })["data-state"]).toBe("inactive");
      expect(current().getContentProps({ value })["data-state"]).toBe("inactive");
    }
    expect(selectTabsTriggerState(service.getSnapshot(), "").active).toBe(false);
    expect(selectTabsContentState(service.getSnapshot(), "").active).toBe(false);
  });

  it("clears the selection with setValue and an empty string", () => {
    const onValueChange = vi.fn();
    const { current } = api({ id: "settings", defaultValue: "account", onValueChange });
    current().setValue("");
    expect(onValueChange).toHaveBeenCalledWith("");
    expect(current().getTriggerProps({ value: "account" })["aria-selected"]).toBe(false);
  });

  describe("ids", () => {
    it("derives the list id from the id, and lets ids override the root and the list", () => {
      expect(getTabsIds({ id: "settings" })).toEqual({
        root: "settings",
        list: "settings:list",
      });
      expect(
        getTabsIds({ id: "settings", ids: { root: "custom-root", list: "custom-list" } }),
      ).toEqual({ root: "custom-root", list: "custom-list" });
    });

    it("keeps trigger and panel ids derived from the id when ids.root overrides the root", () => {
      const { current } = api({ id: "settings", ids: { root: "custom-root" } });
      expect(current().getRootProps().id).toBe("custom-root");
      expect(current().getTriggerProps({ value: "a" }).id).toBe("settings:trigger:a");
      expect(current().getContentProps({ value: "a" }).id).toBe("settings:content:a");
    });

    it("makes ids for values with spaces and other characters that have no whitespace", () => {
      const { service, current } = api({ id: "settings" });
      const value = "my account / 1";
      service.send({ type: "TRIGGER_RENDERED", value, rendered: true });
      service.send({ type: "CONTENT_RENDERED", value, rendered: true });
      const trigger = current().getTriggerProps({ value });
      const content = current().getContentProps({ value });
      expect(trigger.id).toBe(getTabsTriggerId({ id: "settings" }, value));
      expect(content.id).toBe(getTabsContentId({ id: "settings" }, value));
      expect(trigger.id).not.toMatch(/\s/);
      expect(trigger["aria-controls"]).toBe(content.id);
      expect(content["aria-labelledby"]).toBe(trigger.id);
      expect(trigger["data-value"]).toBe(value);
    });

    it("gives different values different ids", () => {
      expect(getTabsTriggerId({ id: "t" }, "a b")).not.toBe(getTabsTriggerId({ id: "t" }, "a_b"));
      expect(getTabsTriggerId({ id: "t" }, "a")).not.toBe(getTabsContentId({ id: "t" }, "a"));
    });
  });

  describe("ARIA references", () => {
    it("references the panel from a trigger only while the panel is rendered", () => {
      const { service, current } = api({ id: "settings", defaultValue: "account" });
      expect(current().getTriggerProps({ value: "account" })["aria-controls"]).toBeUndefined();
      service.send({ type: "CONTENT_RENDERED", value: "account", rendered: true });
      expect(current().getTriggerProps({ value: "account" })["aria-controls"]).toBe(
        "settings:content:account",
      );
      expect(current().getTriggerProps({ value: "password" })["aria-controls"]).toBeUndefined();
      service.send({ type: "CONTENT_RENDERED", value: "account", rendered: false });
      expect(current().getTriggerProps({ value: "account" })["aria-controls"]).toBeUndefined();
    });

    it("references the trigger from a panel only while the trigger is rendered", () => {
      const { service, current } = api({ id: "settings", defaultValue: "account" });
      expect(current().getContentProps({ value: "account" })["aria-labelledby"]).toBeUndefined();
      service.send({ type: "TRIGGER_RENDERED", value: "account", rendered: true });
      expect(current().getContentProps({ value: "account" })["aria-labelledby"]).toBe(
        "settings:trigger:account",
      );
      service.send({ type: "TRIGGER_RENDERED", value: "account", rendered: false });
      expect(current().getContentProps({ value: "account" })["aria-labelledby"]).toBeUndefined();
    });

    it("does not notify when a part reports the state it already has", () => {
      const { service } = api();
      service.send({ type: "TRIGGER_RENDERED", value: "a", rendered: true });
      service.send({ type: "CONTENT_RENDERED", value: "a", rendered: true });
      const listener = vi.fn();
      service.subscribe(listener);
      service.send({ type: "TRIGGER_RENDERED", value: "a", rendered: true });
      service.send({ type: "CONTENT_RENDERED", value: "a", rendered: true });
      service.send({ type: "TRIGGER_RENDERED", value: "b", rendered: false });
      service.send({ type: "CONTENT_RENDERED", value: "b", rendered: false });
      expect(listener).not.toHaveBeenCalled();
    });
  });

  describe("controlled and uncontrolled", () => {
    it("selects uncontrolled from a click and reports onValueChange", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "settings", defaultValue: "a", onValueChange });
      click(service, "b");
      expect(current().value).toBe("b");
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("b");
    });

    it("does not report a click on the selected tab", () => {
      const onValueChange = vi.fn();
      const { service } = api({ id: "settings", defaultValue: "a", onValueChange });
      const listener = vi.fn();
      service.subscribe(listener);
      click(service, "a");
      expect(onValueChange).not.toHaveBeenCalled();
      expect(listener).not.toHaveBeenCalled();
    });

    it("follows the controlled value and only requests changes", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "settings", value: "a", onValueChange });
      click(service, "b");
      expect(onValueChange).toHaveBeenCalledWith("b");
      expect(current().value).toBe("a");
      service.setProps({ id: "settings", value: "b", onValueChange });
      expect(current().value).toBe("b");
      expect(current().getTriggerProps({ value: "b" })["aria-selected"]).toBe(true);
      expect(current().getContentProps({ value: "b" }).hidden).toBeUndefined();
    });

    it("sets the value with setValue and reports it", () => {
      const onValueChange = vi.fn();
      const { current } = api({ id: "settings", onValueChange });
      current().setValue("b");
      expect(current().value).toBe("b");
      expect(onValueChange).toHaveBeenCalledWith("b");
    });

    it("does not notify when setValue repeats the selected tab", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "settings", defaultValue: "a", onValueChange });
      const listener = vi.fn();
      service.subscribe(listener);
      current().setValue("a");
      expect(listener).not.toHaveBeenCalled();
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("reads the controlled value over the uncontrolled one", () => {
      const service = createTabsMachine({ id: "settings", defaultValue: "a" });
      const { context, props } = service.getSnapshot();
      expect(getTabsValue(context, props)).toBe("a");
      expect(getTabsValue(context, { ...props, value: "b" })).toBe("b");
      expect(getTabsValue({ ...context, value: null }, props)).toBeNull();
    });
  });

  describe("disabled", () => {
    it("ignores a click on a disabled trigger and renders it natively disabled", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "settings", onValueChange });
      click(service, "a", true);
      expect(onValueChange).not.toHaveBeenCalled();
      expect(current().getTriggerProps({ value: "a", disabled: true })).toMatchObject({
        disabled: true,
        "data-disabled": "",
        tabIndex: -1,
      });
      expect(current().getTriggerProps({ value: "b" }).disabled).toBeUndefined();
    });

    it("does not select a disabled trigger that receives focus", () => {
      const onValueChange = vi.fn();
      const { current } = api({ id: "settings", onValueChange });
      (current().getTriggerProps({ value: "a", disabled: true }).onFocus as () => void)();
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("keeps a focused disabled trigger out of the tab order", () => {
      const { service, current } = api();
      service.send({ type: "FOCUS", value: "a" });
      expect(current().getTriggerProps({ value: "a", disabled: true }).tabIndex).toBe(-1);
    });
  });

  describe("activation", () => {
    it("selects a trigger that receives focus in automatic mode", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "settings", defaultValue: "a", onValueChange });
      (current().getTriggerProps({ value: "b" }).onFocus as () => void)();
      expect(current().value).toBe("b");
      expect(service.getSnapshot().context.focusedValue).toBe("b");
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("b");
    });

    it("only moves focus in manual mode, and selects on click", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({
        id: "settings",
        defaultValue: "a",
        activationMode: "manual",
        onValueChange,
      });
      (current().getTriggerProps({ value: "b" }).onFocus as () => void)();
      expect(current().value).toBe("a");
      expect(service.getSnapshot().context.focusedValue).toBe("b");
      expect(onValueChange).not.toHaveBeenCalled();
      click(service, "b");
      expect(current().value).toBe("b");
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("b");
    });

    it("reads the live activation mode, so a trigger that did not re-render still obeys it", () => {
      const { service, current } = api({ id: "settings", defaultValue: "a" });
      const trigger = current().getTriggerProps({ value: "b" });
      service.setProps({ id: "settings", defaultValue: "a", activationMode: "manual" });
      (trigger.onFocus as () => void)();
      expect(current().value).toBe("a");
    });

    it("selects the first enabled tab when focus enters a tabs component with no value", () => {
      const { service } = api({ id: "settings" });
      const { list, buttons } = mount(service, [
        { value: "a", disabled: true },
        { value: "b" },
        { value: "c" },
      ]);
      const onFocus = connectTabs(service, identityPropTypes).getListProps().onFocus as (
        event: unknown,
      ) => void;
      onFocus({ target: list, currentTarget: list });
      expect(document.activeElement).toBe(buttons[1]);
      expect(service.getSnapshot().context.value).toBe("b");
    });
  });

  describe("roving tab stop", () => {
    it("moves the tab stop to the focused trigger and back to the list on BLUR", () => {
      const { service, current } = api({ id: "settings", activationMode: "manual" });
      service.send({ type: "FOCUS", value: "b" });
      expect(current().getListProps().tabIndex).toBe(-1);
      expect(current().getTriggerProps({ value: "b" }).tabIndex).toBe(0);
      expect(current().getTriggerProps({ value: "a" }).tabIndex).toBe(-1);
      service.send({ type: "BLUR" });
      expect(current().getListProps().tabIndex).toBe(0);
      expect(current().getTriggerProps({ value: "b" }).tabIndex).toBe(-1);
    });

    it("does not notify when the focused trigger is focused again", () => {
      const { service } = api();
      service.send({ type: "TRIGGER_RENDERED", value: "a", rendered: true });
      service.send({ type: "FOCUS", value: "a" });
      const listener = vi.fn();
      service.subscribe(listener);
      service.send({ type: "FOCUS", value: "a" });
      service.send({ type: "TRIGGER_RENDERED", value: "a", rendered: true });
      service.send({ type: "TRIGGER_RENDERED", value: "b", rendered: false });
      expect(listener).not.toHaveBeenCalled();
    });

    it("returns the tab stop to the list when the focused trigger leaves the DOM", () => {
      const { service, current } = api();
      service.send({ type: "TRIGGER_RENDERED", value: "a", rendered: true });
      service.send({ type: "FOCUS", value: "a" });
      service.send({ type: "TRIGGER_RENDERED", value: "a", rendered: false });
      expect(current().getListProps().tabIndex).toBe(0);
      expect(service.getSnapshot().context.triggers.has("a")).toBe(false);
    });

    it("forwards focus on the list to the active tab", () => {
      const { service } = api({ id: "settings", defaultValue: "c", activationMode: "manual" });
      const { list, buttons } = mount(service, [{ value: "a" }, { value: "b" }, { value: "c" }]);
      const onFocus = connectTabs(service, identityPropTypes).getListProps().onFocus as (
        event: unknown,
      ) => void;
      onFocus({ target: list, currentTarget: list });
      expect(document.activeElement).toBe(buttons[2]);
      expect(service.getSnapshot().context.focusedValue).toBe("c");
    });

    it("forwards focus on the list to the first enabled tab when none is active", () => {
      const { service } = api({ id: "settings", activationMode: "manual" });
      const { list, buttons } = mount(service, [
        { value: "a", disabled: true },
        { value: "b" },
        { value: "c" },
      ]);
      const onFocus = connectTabs(service, identityPropTypes).getListProps().onFocus as (
        event: unknown,
      ) => void;
      onFocus({ target: list, currentTarget: list });
      expect(document.activeElement).toBe(buttons[1]);
      expect(service.getSnapshot().context.value).toBeNull();
    });

    it("forwards focus on the list to the first enabled tab when the active tab is disabled", () => {
      const { service } = api({ id: "settings", defaultValue: "a", activationMode: "manual" });
      const { list, buttons } = mount(service, [{ value: "a", disabled: true }, { value: "b" }]);
      const onFocus = connectTabs(service, identityPropTypes).getListProps().onFocus as (
        event: unknown,
      ) => void;
      onFocus({ target: list, currentTarget: list });
      expect(document.activeElement).toBe(buttons[1]);
    });

    it("does not forward focus that bubbles from a trigger", () => {
      const { service } = api({ id: "settings", activationMode: "manual" });
      const { list, buttons } = mount(service, [{ value: "a" }, { value: "b" }]);
      buttons[1]!.focus();
      const onFocus = connectTabs(service, identityPropTypes).getListProps().onFocus as (
        event: unknown,
      ) => void;
      onFocus({ target: buttons[1], currentTarget: list });
      expect(document.activeElement).toBe(buttons[1]);
    });

    it("sends BLUR only when focus leaves the list", () => {
      const { service } = api({ id: "settings", activationMode: "manual" });
      const { buttons } = mount(service, [{ value: "a" }, { value: "b" }]);
      service.send({ type: "FOCUS", value: "a" });
      const onBlur = connectTabs(service, identityPropTypes).getTriggerProps({ value: "a" })
        .onBlur as (event: unknown) => void;
      onBlur({ target: buttons[0], currentTarget: buttons[0], relatedTarget: buttons[1] });
      expect(service.getSnapshot().context.focusedValue).toBe("a");
      onBlur({ target: buttons[0], currentTarget: buttons[0], relatedTarget: document.body });
      expect(service.getSnapshot().context.focusedValue).toBeNull();
      service.send({ type: "FOCUS", value: "a" });
      onBlur({ target: buttons[0], currentTarget: buttons[0], relatedTarget: null });
      expect(service.getSnapshot().context.focusedValue).toBeNull();
    });

    it("leaves the list without blur handlers that depend on bubbling", () => {
      expect(api().current().getListProps()).not.toHaveProperty("onBlur");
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
      const { service } = api({ id: "settings", dir: "rtl" });
      const { buttons, keyDown } = mount(service, three);
      keyDown("b", "ArrowLeft");
      expect(document.activeElement).toBe(buttons[2]);
      keyDown("b", "ArrowRight");
      expect(document.activeElement).toBe(buttons[0]);
    });

    it("uses ArrowUp and ArrowDown when vertical and ignores ArrowLeft and ArrowRight", () => {
      const { service, current } = api({ id: "settings", orientation: "vertical" });
      const { buttons, keyDown } = mount(service, three);
      expect(current().getListProps()).toMatchObject({
        "aria-orientation": "vertical",
        "data-orientation": "vertical",
      });
      keyDown("a", "ArrowDown");
      expect(document.activeElement).toBe(buttons[1]);
      keyDown("b", "ArrowUp");
      expect(document.activeElement).toBe(buttons[0]);
      const ignored = keyDown("a", "ArrowRight");
      expect(ignored.preventDefault).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(buttons[0]);
    });

    it("stops at the ends when loop is false", () => {
      const { service } = api({ id: "settings", loop: false });
      const { buttons, keyDown } = mount(service, three);
      buttons[2]!.focus();
      keyDown("c", "ArrowRight");
      expect(document.activeElement).toBe(buttons[2]);
    });

    it("skips disabled triggers", () => {
      const { service } = api();
      const { buttons, keyDown } = mount(service, [
        { value: "a" },
        { value: "b", disabled: true },
        { value: "c" },
      ]);
      keyDown("a", "ArrowRight");
      expect(document.activeElement).toBe(buttons[2]);
    });

    it("moves between its own triggers only, not those of nested tabs", () => {
      const outer = createTabsMachine({ id: "outer" });
      const inner = createTabsMachine({ id: "inner" });
      const { buttons, keyDown } = mount(outer, [{ value: "a" }, { value: "b" }]);
      const nested = mount(inner, [{ value: "x" }]);
      buttons[0]!.after(nested.list);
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

    it("reads the live orientation, so a trigger that did not re-render still moves right", () => {
      const { service } = api();
      const { buttons, keyDown } = mount(service, three);
      service.setProps({ id: "settings", orientation: "vertical" });
      keyDown("a", "ArrowDown");
      expect(document.activeElement).toBe(buttons[1]);
    });
  });
});

describe("tabs state readers", () => {
  it("selects one trigger's slice, equal while the trigger is not involved", () => {
    const { service } = api({ id: "settings", defaultValue: "a" });
    const before = selectTabsTriggerState(service.getSnapshot(), "c");
    expect(before).toEqual({
      active: false,
      focused: false,
      contentRendered: false,
      orientation: "horizontal",
    });
    service.send({ type: "SELECT", value: "b" });
    service.send({ type: "FOCUS", value: "b" });
    service.send({ type: "CONTENT_RENDERED", value: "b", rendered: true });
    service.send({ type: "TRIGGER_RENDERED", value: "b", rendered: true });
    expect(selectTabsTriggerState(service.getSnapshot(), "c")).toEqual(before);
    expect(selectTabsTriggerState(service.getSnapshot(), "b")).toEqual({
      active: true,
      focused: true,
      contentRendered: true,
      orientation: "horizontal",
    });
  });

  it("selects one panel's slice, equal while the panel is not involved", () => {
    const { service } = api({ id: "settings", defaultValue: "a", orientation: "vertical" });
    const before = selectTabsContentState(service.getSnapshot(), "c");
    expect(before).toEqual({ active: false, triggerRendered: false, orientation: "vertical" });
    service.send({ type: "SELECT", value: "b" });
    service.send({ type: "FOCUS", value: "b" });
    service.send({ type: "CONTENT_RENDERED", value: "b", rendered: true });
    service.send({ type: "TRIGGER_RENDERED", value: "b", rendered: true });
    expect(selectTabsContentState(service.getSnapshot(), "c")).toEqual(before);
    expect(selectTabsContentState(service.getSnapshot(), "b")).toEqual({
      active: true,
      triggerRendered: true,
      orientation: "vertical",
    });
  });

  it("keeps the context object when nothing changes", () => {
    const { service } = api({ id: "settings", defaultValue: "a" });
    const context = service.getSnapshot().context;
    service.send({ type: "SELECT", value: "a" });
    service.send({ type: "SET_VALUE", value: "a" });
    service.send({ type: "BLUR" });
    expect(service.getSnapshot().context).toBe(context);
  });
});
