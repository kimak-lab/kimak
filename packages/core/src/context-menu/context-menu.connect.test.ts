// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { contextMenuAnatomy, contextMenuSpec } from "@kimak/spec";
import { expectConnectContract } from "@kimak/test-utils";
import { createDropdownMenuMachine } from "../dropdown-menu/dropdown-menu.machine.js";
import { getDropdownMenuBehavior } from "../dropdown-menu/dropdown-menu.tree.js";
import { getDropdownMenuDefaults } from "../dropdown-menu/dropdown-menu.variant.js";
import { identityPropTypes } from "../normalize.js";
import { CONTEXT_MENU_LONG_PRESS_DELAY } from "./context-menu.types.js";
import { connectContextMenu } from "./context-menu.connect.js";
import { getContextMenuIds } from "./context-menu.ids.js";
import { createContextMenuMachine } from "./context-menu.machine.js";
import type { ContextMenuProps } from "./context-menu.types.js";
import { contextMenuVariant } from "./context-menu.variant.js";

function api(props: ContextMenuProps = { id: "page" }) {
  const service = createContextMenuMachine(props);
  return { service, current: () => connectContextMenu(service, identityPropTypes) };
}

/** A root menu with one submenu, as the adapters create them. */
function tree(props: ContextMenuProps = {}) {
  const root = createContextMenuMachine({ id: "page", ...props });
  const sub = createDropdownMenuMachine({ id: "more", parent: root });
  return {
    root,
    sub,
    rootApi: () => connectContextMenu(root, identityPropTypes),
    subApi: () => connectContextMenu(sub, identityPropTypes),
  };
}

describe("context menu connect", () => {
  it("emits exact spec data-* and aria on every machine part", () => {
    const { root, sub, rootApi, subApi } = tree();
    root.send({ type: "OPEN", point: { x: 1, y: 2 } });
    sub.send({ type: "OPEN", entry: "none" });
    root.send({ type: "PART_RENDERED", part: "content", rendered: true });
    sub.send({ type: "PART_RENDERED", part: "trigger", rendered: true });
    sub.send({ type: "PART_RENDERED", part: "content", rendered: true });
    root.send({ type: "HIGHLIGHT", id: "sub-item" });
    // Every conditional attribute at once: open, highlighted, disabled, and checked.
    expectConnectContract(contextMenuSpec, {
      trigger: rootApi().getTriggerProps({ disabled: true }),
      positioner: rootApi().getPositionerProps(),
      content: rootApi().getContentProps(),
      item: rootApi().getItemProps({ id: "item", disabled: true }),
      "checkbox-item": rootApi().getCheckboxItemProps({
        id: "check",
        checked: "indeterminate",
        disabled: true,
      }),
      "radio-group": rootApi().getRadioGroupProps(),
      "radio-item": rootApi().getRadioItemProps({
        id: "radio",
        value: "a",
        groupValue: "a",
        disabled: true,
      }),
      "item-indicator": rootApi().getItemIndicatorProps({ checked: true }),
      group: rootApi().getGroupProps({ labelId: "label" }),
      label: rootApi().getLabelProps({ id: "label" }),
      separator: rootApi().getSeparatorProps(),
      "sub-trigger": subApi().getSubTriggerProps({ disabled: true }),
      "sub-positioner": subApi().getSubPositionerProps(),
      "sub-content": subApi().getSubContentProps(),
    });
  });

  it("emits every part under the context-menu scope", () => {
    const { rootApi, subApi } = tree();
    const emitted = [
      rootApi().getTriggerProps(),
      rootApi().getPositionerProps(),
      rootApi().getContentProps(),
      rootApi().getItemProps({ id: "a" }),
      rootApi().getCheckboxItemProps({ id: "b" }),
      rootApi().getRadioGroupProps(),
      rootApi().getRadioItemProps({ id: "c", value: "c" }),
      rootApi().getItemIndicatorProps({ checked: true }),
      rootApi().getGroupProps({ labelId: "d" }),
      rootApi().getLabelProps({ id: "d" }),
      rootApi().getSeparatorProps(),
      subApi().getSubTriggerProps(),
      subApi().getSubPositionerProps(),
      subApi().getSubContentProps(),
    ];
    expect(new Set(emitted.map((props) => props["data-scope"]))).toEqual(new Set(["context-menu"]));
    expect(emitted.map((props) => props["data-slot"])).toEqual([
      "trigger",
      "positioner",
      "content",
      "item",
      "checkbox-item",
      "radio-group",
      "radio-item",
      "item-indicator",
      "group",
      "label",
      "separator",
      "sub-trigger",
      "sub-positioner",
      "sub-content",
    ]);
  });

  it("emits a div area with no ARIA, no type, and no tab stop", () => {
    const trigger = api().current().getTriggerProps();
    expect(trigger).toMatchObject({
      "data-scope": "context-menu",
      "data-slot": "trigger",
      "data-state": "closed",
      id: "page:trigger",
      dir: "ltr",
    });
    expect(Object.keys(trigger).filter((key) => key.startsWith("aria-") || key === "role")).toEqual(
      [],
    );
    expect(trigger).not.toHaveProperty("type");
    expect(trigger).not.toHaveProperty("tabIndex");
    expect(trigger).not.toHaveProperty("disabled");
    expect(trigger["data-disabled"]).toBeUndefined();
  });

  it("follows the open state and the disabled prop on the area", () => {
    const { service, current } = api();
    service.send({ type: "OPEN", point: { x: 1, y: 2 } });
    expect(current().getTriggerProps()["data-state"]).toBe("open");
    expect(current().getTriggerProps({ disabled: true })["data-disabled"]).toBe("");
    expect(current().getTriggerProps({ disabled: false })["data-disabled"]).toBeUndefined();
  });

  it("emits the handlers of the area and keeps their identity across calls", () => {
    const { current } = api();
    const first = current().getTriggerProps();
    const second = current().getTriggerProps();
    for (const key of [
      "onContextMenu",
      "onPointerDown",
      "onPointerMove",
      "onPointerUp",
      "onPointerCancel",
      "ref",
    ]) {
      expect(typeof first[key], key).toBe("function");
      expect(second[key], key).toBe(first[key]);
    }
    expect(first).not.toHaveProperty("onClick");
    expect(first).not.toHaveProperty("onKeyDown");
  });

  it("does not label the content by the area, and does not register it as a trigger", () => {
    const { service, current } = api();
    service.send({ type: "OPEN", point: { x: 1, y: 2 } });
    const area = document.createElement("div");
    const ref = current().getTriggerProps().ref as (node: HTMLElement | null) => void;
    ref(area);
    expect(service.refs.area).toBe(area);
    expect(service.refs.trigger).toBeUndefined();
    expect(service.getSnapshot().context.rendered.trigger).toBe(false);
    expect(current().getContentProps()["aria-labelledby"]).toBeUndefined();
  });

  it("labels the content of a submenu by its sub trigger", () => {
    const { sub, subApi } = tree();
    sub.send({ type: "PART_RENDERED", part: "trigger", rendered: true });
    expect(subApi().getSubContentProps()["aria-labelledby"]).toBe("more:sub-trigger");
  });

  it("has no arrow", () => {
    const current = api().current();
    expect(current).not.toHaveProperty("getArrowProps");
    expect(contextMenuAnatomy.parts).not.toContain("arrow");
  });

  it("drops the long press of an area that unmounts", async () => {
    vi.useFakeTimers();
    try {
      const { current } = api();
      const props = current().getTriggerProps();
      const area = document.createElement("div");
      const ref = props.ref as (node: HTMLElement | null) => void;
      ref(area);
      (props.onPointerDown as (event: unknown) => void)({
        currentTarget: area,
        target: area,
        pointerType: "touch",
        clientX: 1,
        clientY: 2,
        button: 0,
        preventDefault: () => {},
      });
      expect(vi.getTimerCount()).toBe(1);
      ref(null);
      await Promise.resolve();
      expect(vi.getTimerCount()).toBe(0);
      expect(CONTEXT_MENU_LONG_PRESS_DELAY).toBe(700);
    } finally {
      vi.useRealTimers();
    }
  });

  it("opens and closes through setOpen, with a point", () => {
    const { service, current } = api();
    current().setOpen(true, { point: { x: 10, y: 20 } });
    expect(current().open).toBe(true);
    expect(current().anchorPoint).toEqual({ x: 10, y: 20 });
    current().setOpen(false);
    expect(current().open).toBe(false);
    expect(service.getSnapshot().context.anchorPoint).toBeNull();
  });
});

describe("context menu ids", () => {
  it("derives every part id from the id, and lets ids override them", () => {
    expect(getContextMenuIds({ id: "page" }).content).toBe("page:content");
    expect(getContextMenuIds({ id: "page" })["sub-trigger"]).toBe("page:sub-trigger");
    expect(getContextMenuIds({}).trigger).toBe("context-menu:trigger");
    expect(getContextMenuIds({ id: "page", ids: { content: "custom" } }).content).toBe("custom");
    expect(Object.keys(getContextMenuIds({}))).toEqual([...contextMenuAnatomy.parts]);
  });
});

describe("context menu variant", () => {
  it("opens with the top start corner on the point: bottom, start, no gap", () => {
    expect(getDropdownMenuDefaults(contextMenuVariant)).toMatchObject({
      side: "bottom",
      align: "start",
      sideOffset: 0,
      alignOffset: 0,
      modal: true,
      collisionPadding: 8,
      loopFocus: false,
      closeOnEscape: true,
      closeOnInteractOutside: true,
    });
    expect(api().current().side).toBe("bottom");
    expect(api().current().align).toBe("start");
  });

  it("lets the props win over the defaults", () => {
    const { service } = api({ id: "page", modal: false, closeOnEscape: false });
    expect(getDropdownMenuBehavior(service, contextMenuVariant)).toEqual({
      modal: false,
      closeOnEscape: false,
      closeOnInteractOutside: true,
    });
  });

  it("is the variant the service was connected with", () => {
    expect(contextMenuVariant.anatomy).toBe(contextMenuAnatomy);
  });
});

describe("context menu machine", () => {
  it("is the dropdown menu machine: opening at a point, then moving it, reports one change", () => {
    const onOpenChange = vi.fn();
    const service = createContextMenuMachine({ id: "page", onOpenChange });
    service.send({ type: "OPEN", point: { x: 1, y: 2 } });
    service.send({ type: "OPEN", point: { x: 3, y: 4 } });
    expect(service.getSnapshot().context.anchorPoint).toEqual({ x: 3, y: 4 });
    expect(onOpenChange.mock.calls).toEqual([[true]]);
    service.send({ type: "CLOSE" });
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    expect(service.getSnapshot().context.anchorPoint).toBeNull();
  });
});
