// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { accordionSpec } from "@kimak/spec";
import { expectConnectContract } from "@kimak/test-utils";
import { identityPropTypes } from "../normalize.js";
import type { Dict } from "../types.js";
import {
  connectAccordion,
  getAccordionContentId,
  getAccordionIds,
  getAccordionTriggerId,
} from "./accordion.connect.js";
import {
  createAccordionMachine,
  getAccordionNextValue,
  getAccordionValue,
  selectAccordionItemState,
  type AccordionService,
} from "./accordion.machine.js";
import { accordionContentVars, accordionDefaults, type AccordionProps } from "./accordion.types.js";

function api(props: AccordionProps = { id: "faq" }) {
  const service = createAccordionMachine(props);
  return {
    service,
    current: () => connectAccordion(service, identityPropTypes),
  };
}

function click(service: AccordionService, value: string, disabled?: boolean) {
  const props = connectAccordion(service, identityPropTypes).getTriggerProps({ value, disabled });
  (props.onClick as () => void)();
}

/** Writes the string, number, and boolean attributes of a prop bag onto an element. */
function applyAttrs(element: HTMLElement, props: Dict) {
  for (const [key, value] of Object.entries(props)) {
    if (key === "disabled") (element as HTMLButtonElement).disabled = Boolean(value);
    else if (typeof value === "string" || typeof value === "number") {
      element.setAttribute(key, String(value));
    } else if (typeof value === "boolean" && key.startsWith("aria-")) {
      element.setAttribute(key, String(value));
    }
  }
}

/**
 * Mounts a static DOM for the accordion: the root and one trigger button per item, wired to the
 * service's refs, so the DOM-reading handlers have something to read.
 */
function mount(
  service: AccordionService,
  items: { value: string; disabled?: boolean }[],
  container: HTMLElement = document.body,
) {
  const api = connectAccordion(service, identityPropTypes);
  const root = document.createElement("div");
  const rootProps = api.getRootProps();
  applyAttrs(root, rootProps);
  (rootProps.ref as (node: HTMLElement) => void)(root);
  const buttons = items.map((item) => {
    const button = document.createElement("button");
    applyAttrs(button, api.getTriggerProps(item));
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
    const props = connectAccordion(service, identityPropTypes).getTriggerProps({ value });
    (props.onKeyDown as (event: unknown) => void)(event);
    return event;
  };
  return { root, buttons, keyDown };
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("accordion connect", () => {
  it("emits exact spec data-* and aria on every machine part", () => {
    const { service, current } = api({ id: "faq", disabled: true, defaultValue: ["a"] });
    service.send({ type: "TRIGGER_RENDERED", value: "a", rendered: true });
    service.send({ type: "CONTENT_RENDERED", value: "a", rendered: true });
    const item = { value: "a", disabled: true };
    expectConnectContract(accordionSpec, {
      root: current().getRootProps(),
      item: current().getItemProps(item),
      header: current().getHeaderProps(item),
      trigger: current().getTriggerProps(item),
      content: current().getContentProps(item),
      body: current().getBodyProps(item),
    });
  });

  it("renders the root with the id, the direction, and the orientation", () => {
    const root = api().current().getRootProps();
    expect(root).toMatchObject({
      "data-scope": "accordion",
      "data-slot": "root",
      id: "faq",
      dir: "ltr",
      "data-orientation": "vertical",
    });
    expect(root["data-disabled"]).toBeUndefined();
    expect(root).not.toHaveProperty("role");
    expect(root).not.toHaveProperty("tabIndex");
  });

  it("marks the root disabled while the whole accordion is", () => {
    expect(api({ id: "faq", disabled: true }).current().getRootProps()["data-disabled"]).toBe("");
  });

  it("renders a closed item, header, trigger, content, and body", () => {
    const { current } = api();
    const item = { value: "a" };
    expect(current().getItemProps(item)).toMatchObject({
      "data-scope": "accordion",
      "data-slot": "item",
      "data-state": "closed",
      "data-orientation": "vertical",
    });
    expect(current().getItemProps(item)).not.toHaveProperty("id");
    expect(current().getHeaderProps(item)).toMatchObject({
      "data-slot": "header",
      "data-state": "closed",
    });
    const trigger = current().getTriggerProps(item);
    expect(trigger).toMatchObject({
      "data-slot": "trigger",
      id: "faq:trigger:a",
      type: "button",
      "aria-expanded": false,
      "data-state": "closed",
      "data-orientation": "vertical",
      "data-value": "a",
    });
    expect(trigger.disabled).toBeUndefined();
    expect(trigger["data-disabled"]).toBeUndefined();
    const content = current().getContentProps(item);
    expect(content).toMatchObject({
      "data-slot": "content",
      id: "faq:content:a",
      role: "region",
      "data-state": "closed",
      "data-orientation": "vertical",
    });
    expect(content.hidden).toBeUndefined();
    expect(current().getBodyProps(item)).toEqual({
      "data-scope": "accordion",
      "data-slot": "body",
    });
  });

  it("keeps every trigger in the tab order without managing tabIndex", () => {
    const { current } = api({ id: "faq", defaultValue: ["a"] });
    expect(current().getTriggerProps({ value: "a" })).not.toHaveProperty("tabIndex");
    expect(current().getTriggerProps({ value: "b" })).not.toHaveProperty("tabIndex");
  });

  it("marks the items in defaultValue as open", () => {
    const { current } = api({ id: "faq", defaultValue: ["a"] });
    expect(current().value).toEqual(["a"]);
    for (const part of ["getItemProps", "getHeaderProps", "getContentProps"] as const) {
      expect(current()[part]({ value: "a" })["data-state"]).toBe("open");
      expect(current()[part]({ value: "b" })["data-state"]).toBe("closed");
    }
    expect(current().getTriggerProps({ value: "a" })).toMatchObject({
      "aria-expanded": true,
      "data-state": "open",
    });
  });

  it("hides a closed content only while forceMount keeps it mounted", () => {
    const { current } = api({ id: "faq", defaultValue: ["a"] });
    expect(current().getContentProps({ value: "b", forceMount: true }).hidden).toBe(true);
    expect(current().getContentProps({ value: "b", forceMount: false }).hidden).toBeUndefined();
    expect(current().getContentProps({ value: "b" }).hidden).toBeUndefined();
    expect(current().getContentProps({ value: "a", forceMount: true }).hidden).toBeUndefined();
  });

  it("never opens an item with an empty value", () => {
    const { service, current } = api({ id: "faq", value: [""] });
    expect(current().getTriggerProps({ value: "" })["aria-expanded"]).toBe(false);
    expect(selectAccordionItemState(service.getSnapshot(), "").open).toBe(false);
    const toggle = api({ id: "faq" });
    click(toggle.service, "");
    expect(toggle.current().value).toEqual([]);
  });

  describe("single mode", () => {
    it("opens one item at a time and reports the value as an array", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "faq", onValueChange });
      click(service, "a");
      expect(current().value).toEqual(["a"]);
      click(service, "b");
      expect(current().value).toEqual(["b"]);
      expect(onValueChange.mock.calls).toEqual([[["a"]], [["b"]]]);
    });

    it("closes the open item when its trigger is pressed again", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "faq", defaultValue: ["a"], onValueChange });
      click(service, "a");
      expect(current().value).toEqual([]);
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith([]);
    });
  });

  describe("multiple mode", () => {
    it("opens several items and closes them independently", () => {
      const { service, current } = api({ id: "faq", multiple: true });
      click(service, "a");
      click(service, "b");
      expect(current().value).toEqual(["a", "b"]);
      expect(current().multiple).toBe(true);
      click(service, "a");
      expect(current().value).toEqual(["b"]);
    });
  });

  describe("controlled and uncontrolled", () => {
    it("follows the controlled value and only requests changes", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "faq", value: ["a"], onValueChange });
      click(service, "b");
      expect(onValueChange).toHaveBeenCalledWith(["b"]);
      expect(current().value).toEqual(["a"]);
      service.setProps({ id: "faq", value: ["b"], onValueChange });
      expect(current().value).toEqual(["b"]);
      expect(current().getTriggerProps({ value: "b" })["aria-expanded"]).toBe(true);
    });

    it("sets the value with setValue, even while disabled", () => {
      const onValueChange = vi.fn();
      const { current } = api({ id: "faq", disabled: true, onValueChange });
      current().setValue(["a", "b"]);
      expect(current().value).toEqual(["a", "b"]);
      expect(onValueChange).toHaveBeenCalledWith(["a", "b"]);
    });

    it("does not notify when setValue repeats an equal array", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "faq", defaultValue: ["a"], onValueChange });
      const listener = vi.fn();
      service.subscribe(listener);
      current().setValue(["a"]);
      expect(onValueChange).not.toHaveBeenCalled();
      expect(listener).not.toHaveBeenCalled();
    });

    it("toggles an item with toggle as a user would", () => {
      const { current } = api();
      current().toggle("a");
      expect(current().value).toEqual(["a"]);
    });

    it("resolves the value from the controlled prop first", () => {
      const service = createAccordionMachine({ id: "faq", value: ["x"], defaultValue: ["y"] });
      expect(getAccordionValue(service.getSnapshot().context, service.getSnapshot().props)).toEqual(
        ["x"],
      );
    });
  });

  describe("disabled", () => {
    it("ignores toggles on a disabled accordion and disables every trigger", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "faq", disabled: true, onValueChange });
      click(service, "a");
      current().toggle("a");
      expect(onValueChange).not.toHaveBeenCalled();
      expect(current().value).toEqual([]);
      expect(current().disabled).toBe(true);
      const trigger = current().getTriggerProps({ value: "a" });
      expect(trigger).toMatchObject({ disabled: true, "data-disabled": "" });
      for (const part of ["getItemProps", "getContentProps"] as const) {
        expect(current()[part]({ value: "a" })["data-disabled"]).toBe("");
      }
    });

    it("ignores clicks on a disabled item and disables only its parts", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "faq", onValueChange });
      click(service, "a", true);
      expect(onValueChange).not.toHaveBeenCalled();
      const item = { value: "a", disabled: true };
      expect(current().getTriggerProps(item)).toMatchObject({
        disabled: true,
        "data-disabled": "",
      });
      expect(current().getItemProps(item)["data-disabled"]).toBe("");
      expect(current().getContentProps(item)["data-disabled"]).toBe("");
      expect(current().getTriggerProps({ value: "b" }).disabled).toBeUndefined();
      expect(current().getItemProps({ value: "b" })["data-disabled"]).toBeUndefined();
    });
  });

  describe("ids", () => {
    it("derives the root id from the id, and lets ids override it", () => {
      expect(getAccordionIds({ id: "faq" })).toEqual({ root: "faq" });
      expect(getAccordionIds({ id: "faq", ids: { root: "custom-root" } })).toEqual({
        root: "custom-root",
      });
    });

    it("keeps trigger and content ids derived from the id when ids.root overrides the root", () => {
      const { current } = api({ id: "faq", ids: { root: "custom-root" } });
      expect(current().getRootProps().id).toBe("custom-root");
      expect(current().getTriggerProps({ value: "a" }).id).toBe("faq:trigger:a");
      expect(current().getContentProps({ value: "a" }).id).toBe("faq:content:a");
    });

    it("makes ids for values with spaces and other characters that have no whitespace", () => {
      const { service, current } = api({ id: "faq" });
      const value = "my question / 1";
      service.send({ type: "TRIGGER_RENDERED", value, rendered: true });
      service.send({ type: "CONTENT_RENDERED", value, rendered: true });
      const trigger = current().getTriggerProps({ value });
      const content = current().getContentProps({ value });
      expect(trigger.id).toBe(getAccordionTriggerId({ id: "faq" }, value));
      expect(content.id).toBe(getAccordionContentId({ id: "faq" }, value));
      expect(trigger.id).not.toMatch(/\s/);
      expect(trigger["aria-controls"]).toBe(content.id);
      expect(content["aria-labelledby"]).toBe(trigger.id);
      expect(trigger["data-value"]).toBe(value);
    });

    it("gives different values different ids", () => {
      expect(getAccordionTriggerId({ id: "f" }, "a b")).not.toBe(
        getAccordionTriggerId({ id: "f" }, "a_b"),
      );
      expect(getAccordionTriggerId({ id: "f" }, "a")).not.toBe(
        getAccordionContentId({ id: "f" }, "a"),
      );
    });
  });

  describe("ARIA references", () => {
    it("references the content from a trigger only while the content is rendered", () => {
      const { service, current } = api({ id: "faq", defaultValue: ["a"] });
      expect(current().getTriggerProps({ value: "a" })["aria-controls"]).toBeUndefined();
      service.send({ type: "CONTENT_RENDERED", value: "a", rendered: true });
      expect(current().getTriggerProps({ value: "a" })["aria-controls"]).toBe("faq:content:a");
      expect(current().getTriggerProps({ value: "b" })["aria-controls"]).toBeUndefined();
      service.send({ type: "CONTENT_RENDERED", value: "a", rendered: false });
      expect(current().getTriggerProps({ value: "a" })["aria-controls"]).toBeUndefined();
    });

    it("references the trigger from a content only while the trigger is rendered", () => {
      const { service, current } = api({ id: "faq", defaultValue: ["a"] });
      expect(current().getContentProps({ value: "a" })["aria-labelledby"]).toBeUndefined();
      service.send({ type: "TRIGGER_RENDERED", value: "a", rendered: true });
      expect(current().getContentProps({ value: "a" })["aria-labelledby"]).toBe("faq:trigger:a");
      service.send({ type: "TRIGGER_RENDERED", value: "a", rendered: false });
      expect(current().getContentProps({ value: "a" })["aria-labelledby"]).toBeUndefined();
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

    it("reports the trigger and content refs of each item as they mount and unmount", async () => {
      const { service, current } = api();
      const triggerRef = current().getTriggerProps({ value: "a" }).ref as (
        node: HTMLElement | null,
      ) => void;
      const contentRef = current().getContentProps({ value: "a" }).ref as (
        node: HTMLElement | null,
      ) => void;
      const trigger = document.createElement("button");
      const content = document.createElement("div");
      triggerRef(trigger);
      contentRef(content);
      expect(service.getSnapshot().context.triggers.has("a")).toBe(true);
      expect(service.getSnapshot().context.contents.has("a")).toBe(true);
      triggerRef(null);
      contentRef(null);
      // A detached ref is reported a microtask later, so a detach and re-attach pair is not a leave.
      await Promise.resolve();
      expect(service.getSnapshot().context.triggers.has("a")).toBe(false);
      expect(service.getSnapshot().context.contents.has("a")).toBe(false);
    });
  });

  describe("keyboard", () => {
    const three = [{ value: "a" }, { value: "b" }, { value: "c" }];

    it.each([
      ["ArrowDown", "a", "b"],
      ["ArrowUp", "b", "a"],
      ["ArrowDown", "c", "a"],
      ["ArrowUp", "a", "c"],
      ["Home", "c", "a"],
      ["End", "a", "c"],
    ])("moves focus with %s from %s to %s and prevents the default", (key, from, to) => {
      const { service } = api();
      const { buttons, keyDown } = mount(service, three);
      const event = keyDown(from, key);
      expect(event.preventDefault).toHaveBeenCalled();
      expect(document.activeElement).toBe(buttons[three.findIndex((item) => item.value === to)]);
    });

    it("ignores ArrowLeft and ArrowRight while vertical", () => {
      const { service } = api();
      const { buttons, keyDown } = mount(service, three);
      buttons[0]!.focus();
      const event = keyDown("a", "ArrowRight");
      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(buttons[0]);
    });

    it("uses ArrowLeft and ArrowRight when horizontal and ignores ArrowUp and ArrowDown", () => {
      const { service } = api({ id: "faq", orientation: "horizontal" });
      const { buttons, keyDown } = mount(service, three);
      keyDown("a", "ArrowRight");
      expect(document.activeElement).toBe(buttons[1]);
      keyDown("b", "ArrowLeft");
      expect(document.activeElement).toBe(buttons[0]);
      const ignored = keyDown("a", "ArrowDown");
      expect(ignored.preventDefault).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(buttons[0]);
    });

    it("mirrors ArrowLeft and ArrowRight in rtl when horizontal", () => {
      const { service } = api({ id: "faq", orientation: "horizontal", dir: "rtl" });
      const { buttons, keyDown } = mount(service, three);
      keyDown("b", "ArrowLeft");
      expect(document.activeElement).toBe(buttons[2]);
      keyDown("b", "ArrowRight");
      expect(document.activeElement).toBe(buttons[0]);
    });

    it("does not mirror ArrowUp and ArrowDown in rtl when vertical", () => {
      const { service } = api({ id: "faq", dir: "rtl" });
      const { buttons, keyDown } = mount(service, three);
      keyDown("a", "ArrowDown");
      expect(document.activeElement).toBe(buttons[1]);
    });

    it("stops at the ends when loop is false", () => {
      const { service } = api({ id: "faq", loop: false });
      const { buttons, keyDown } = mount(service, three);
      buttons[2]!.focus();
      keyDown("c", "ArrowDown");
      expect(document.activeElement).toBe(buttons[2]);
      buttons[0]!.focus();
      keyDown("a", "ArrowUp");
      expect(document.activeElement).toBe(buttons[0]);
    });

    it("skips disabled triggers", () => {
      const { service } = api();
      const { buttons, keyDown } = mount(service, [
        { value: "a" },
        { value: "b", disabled: true },
        { value: "c" },
      ]);
      keyDown("a", "ArrowDown");
      expect(document.activeElement).toBe(buttons[2]);
    });

    it("moves between its own triggers only, not those of a nested accordion", () => {
      const outer = createAccordionMachine({ id: "outer" });
      const inner = createAccordionMachine({ id: "inner" });
      const { root, buttons, keyDown } = mount(outer, [{ value: "a" }, { value: "b" }]);
      const nested = mount(inner, [{ value: "x" }, { value: "y" }], root);
      // The nested accordion sits between the outer triggers, as it does inside a content.
      root.insertBefore(nested.root, buttons[1]!);
      keyDown("a", "ArrowDown");
      expect(document.activeElement).toBe(buttons[1]);
      nested.keyDown("x", "ArrowDown");
      expect(document.activeElement).toBe(nested.buttons[1]);
      nested.keyDown("y", "ArrowDown");
      expect(document.activeElement).toBe(nested.buttons[0]);
    });

    it.each([
      ["a", { shiftKey: true }],
      ["ArrowDown", { shiftKey: true }],
      ["ArrowDown", { altKey: true }],
      ["ArrowDown", { ctrlKey: true }],
      ["ArrowDown", { metaKey: true }],
      ["Tab", {}],
    ])("ignores %s with %j", (key, modifiers) => {
      const { service } = api();
      const { buttons, keyDown } = mount(service, three);
      buttons[0]!.focus();
      expect(keyDown("a", key, modifiers).preventDefault).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(buttons[0]);
    });

    it("reads the live orientation, so a trigger that did not re-render still moves right", () => {
      const { service } = api();
      const { buttons, keyDown } = mount(service, three);
      service.setProps({ id: "faq", orientation: "horizontal" });
      keyDown("a", "ArrowRight");
      expect(document.activeElement).toBe(buttons[1]);
    });

    it("sends no event for a key that moves focus", () => {
      const { service } = api();
      const { keyDown } = mount(service, three);
      const listener = vi.fn();
      service.subscribe(listener);
      keyDown("a", "ArrowDown");
      expect(listener).not.toHaveBeenCalled();
    });
  });
});

describe("accordion state readers", () => {
  it.each([
    ["single", false, "a", [], ["a"]],
    ["single", false, "b", ["a"], ["b"]],
    ["single", false, "a", ["a"], []],
    ["single", false, "a", ["a", "b"], []],
    ["multiple", true, "a", [], ["a"]],
    ["multiple", true, "b", ["a"], ["a", "b"]],
    ["multiple", true, "a", ["a", "b"], ["b"]],
  ] as const)(
    "in %s mode (multiple: %s), toggling %s on %j gives %j",
    (_mode, multiple, item, value, next) => {
      expect(getAccordionNextValue(value, item, multiple)).toEqual(next);
    },
  );

  it("does not mutate the value it is given", () => {
    const value = ["a"];
    getAccordionNextValue(value, "b", true);
    getAccordionNextValue(value, "a", true);
    expect(value).toEqual(["a"]);
  });

  it("selects one item's slice, equal while the item is not involved", () => {
    const { service } = api({ id: "faq", multiple: true });
    const before = selectAccordionItemState(service.getSnapshot(), "c");
    expect(before).toEqual({
      open: false,
      accordionDisabled: false,
      orientation: "vertical",
      triggerRendered: false,
      contentRendered: false,
    });
    service.send({ type: "TOGGLE", value: "a" });
    service.send({ type: "TRIGGER_RENDERED", value: "b", rendered: true });
    expect(selectAccordionItemState(service.getSnapshot(), "c")).toEqual(before);
    expect(selectAccordionItemState(service.getSnapshot(), "a").open).toBe(true);
    expect(selectAccordionItemState(service.getSnapshot(), "b").triggerRendered).toBe(true);
  });

  it("puts the accordion's disabled flag and orientation in every slice", () => {
    const { service } = api({ id: "faq", disabled: true, orientation: "horizontal" });
    expect(selectAccordionItemState(service.getSnapshot(), "a")).toMatchObject({
      accordionDisabled: true,
      orientation: "horizontal",
    });
  });

  it("exposes the defaults and the content size variables", () => {
    expect(accordionDefaults).toEqual({
      multiple: false,
      disabled: false,
      orientation: "vertical",
      loop: true,
    });
    expect(accordionContentVars).toEqual({
      height: "--kimak-accordion-content-height",
      width: "--kimak-accordion-content-width",
    });
    expect(Object.keys(accordionSpec.parts.content.cssVars)).toEqual(
      Object.values(accordionContentVars),
    );
  });
});
