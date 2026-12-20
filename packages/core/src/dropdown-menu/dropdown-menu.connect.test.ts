// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { createAnatomy, dropdownMenuAnatomy, dropdownMenuSpec } from "@kimak/spec";
import { expectConnectContract } from "@kimak/test-utils";
import { identityPropTypes } from "../normalize.js";
import { connectDropdownMenu } from "./dropdown-menu.connect.js";
import { getDropdownMenuIds } from "./dropdown-menu.ids.js";
import {
  createDropdownMenuMachine,
  isDropdownMenuOpen,
  selectDropdownMenuItemState,
  type DropdownMenuService,
} from "./dropdown-menu.machine.js";
import { dropdownMenuDefaults, type DropdownMenuProps } from "./dropdown-menu.types.js";
import { getDropdownMenuDefaults, type DropdownMenuVariant } from "./dropdown-menu.variant.js";

function api(props: DropdownMenuProps = { id: "menu" }, variant?: DropdownMenuVariant) {
  const service = createDropdownMenuMachine(props);
  return {
    service,
    current: () => connectDropdownMenu(service, identityPropTypes, variant),
  };
}

/** A root menu with one submenu, as the adapters create them. */
function tree(props: DropdownMenuProps = {}, subProps: DropdownMenuProps = {}) {
  const root = createDropdownMenuMachine({ id: "menu", ...props });
  const sub = createDropdownMenuMachine({ id: "more", parent: root, ...subProps });
  return {
    root,
    sub,
    rootApi: () => connectDropdownMenu(root, identityPropTypes),
    subApi: () => connectDropdownMenu(sub, identityPropTypes),
  };
}

const position = {
  x: 10,
  y: 20,
  side: "top" as const,
  align: "end" as const,
  availableWidth: 300,
  availableHeight: 200,
  anchorWidth: 80,
  anchorHeight: 32,
  arrowX: 12,
  arrowY: null,
};

describe("dropdown menu connect", () => {
  it("emits exact spec data-* and aria on every machine part", () => {
    const { root, sub, rootApi, subApi } = tree({ defaultOpen: true }, { defaultOpen: true });
    root.send({ type: "PART_RENDERED", part: "content", rendered: true });
    root.send({ type: "PART_RENDERED", part: "trigger", rendered: true });
    sub.send({ type: "PART_RENDERED", part: "content", rendered: true });
    root.send({ type: "HIGHLIGHT", id: "sub-item" });
    // Every conditional attribute at once: open, highlighted, disabled, and checked.
    expectConnectContract(dropdownMenuSpec, {
      trigger: rootApi().getTriggerProps({ disabled: true }),
      positioner: rootApi().getPositionerProps(),
      content: rootApi().getContentProps(),
      arrow: rootApi().getArrowProps(),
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

  it("starts closed and wires the trigger aria to the content", () => {
    const { service, current } = api();
    expect(current().open).toBe(false);
    const closed = current().getTriggerProps();
    expect(closed["aria-haspopup"]).toBe("menu");
    expect(closed["aria-expanded"]).toBe(false);
    expect(closed["aria-controls"]).toBeUndefined();
    expect(closed["data-state"]).toBe("closed");
    expect(closed.type).toBe("button");
    expect(current().getContentProps()["data-state"]).toBe("closed");

    (closed.onClick as () => void)();
    expect(current().open).toBe(true);
    const open = current().getTriggerProps();
    expect(open["aria-expanded"]).toBe(true);
    expect(open["data-state"]).toBe("open");
    // Open, but the content has not reported that it is in the DOM yet.
    expect(open["aria-controls"]).toBeUndefined();

    service.send({ type: "PART_RENDERED", part: "content", rendered: true });
    expect(current().getTriggerProps()["aria-controls"]).toBe("menu:content");

    service.send({ type: "CLOSE" });
    expect(current().getTriggerProps()["aria-controls"]).toBeUndefined();
  });

  it("gives the parts the ids <id>:<part> and lets ids override them", () => {
    const { current } = api({ id: "menu", ids: { arrow: "my-arrow", content: "my-content" } });
    expect(current().getTriggerProps().id).toBe("menu:trigger");
    expect(current().getPositionerProps().id).toBe("menu:positioner");
    expect(current().getContentProps().id).toBe("my-content");
    expect(current().getArrowProps().id).toBe("my-arrow");
    expect(getDropdownMenuIds({ id: "menu" })["sub-content"]).toBe("menu:sub-content");
    expect(getDropdownMenuIds({})).toMatchObject({ trigger: "dropdown-menu:trigger" });
  });

  it("renders the content as a vertical menu labelled by the trigger only while it is rendered", () => {
    const { service, current } = api();
    const content = current().getContentProps();
    expect(content).toMatchObject({
      "data-scope": "dropdown-menu",
      "data-slot": "content",
      id: "menu:content",
      dir: "ltr",
      role: "menu",
      tabIndex: -1,
      "aria-orientation": "vertical",
    });
    expect(content["aria-labelledby"]).toBeUndefined();
    service.send({ type: "PART_RENDERED", part: "trigger", rendered: true });
    expect(current().getContentProps()["aria-labelledby"]).toBe("menu:trigger");
  });

  it("emits the role, tab stop, and highlight of every kind of item", () => {
    const { service, current } = api({ id: "menu", defaultOpen: true });
    service.send({ type: "HIGHLIGHT", id: "b" });
    expect(current().getItemProps({ id: "a" })).toMatchObject({
      "data-slot": "item",
      id: "a",
      role: "menuitem",
      tabIndex: -1,
    });
    expect(current().getItemProps({ id: "a" })["data-highlighted"]).toBeUndefined();
    expect(current().getItemProps({ id: "b" })["data-highlighted"]).toBe("");
    expect(current().getCheckboxItemProps({ id: "c" })).toMatchObject({
      "data-slot": "checkbox-item",
      role: "menuitemcheckbox",
    });
    expect(current().getRadioItemProps({ id: "d", value: "d" })).toMatchObject({
      "data-slot": "radio-item",
      role: "menuitemradio",
    });
    expect(current().getRadioGroupProps()).toMatchObject({ role: "group" });
    expect(current().getSeparatorProps()).toMatchObject({
      role: "separator",
      "aria-orientation": "horizontal",
    });
    expect(current().getItemIndicatorProps({ checked: true })["aria-hidden"]).toBe(true);
  });

  it("does not highlight anything while the menu is closed", () => {
    const { service, current } = api({ id: "menu", defaultOpen: true });
    service.send({ type: "HIGHLIGHT", id: "b" });
    expect(current().getItemProps({ id: "b" })["data-highlighted"]).toBe("");
    service.send({ type: "CLOSE" });
    expect(current().getItemProps({ id: "b" })["data-highlighted"]).toBeUndefined();
    expect(current().highlightedId).toBeNull();
  });

  it("marks a disabled item with aria-disabled and data-disabled and takes it out of the focus order", () => {
    const item = api().current().getItemProps({ id: "a", disabled: true });
    expect(item["aria-disabled"]).toBe(true);
    expect(item["data-disabled"]).toBe("");
    expect(item).not.toHaveProperty("tabIndex", -1);
    const enabled = api().current().getItemProps({ id: "a" });
    expect(enabled["aria-disabled"]).toBeUndefined();
    expect(enabled["data-disabled"]).toBeUndefined();
  });

  it("emits the checked, unchecked, and indeterminate state of a checkbox item", () => {
    const { current } = api();
    expect(current().getCheckboxItemProps({ id: "a" })).toMatchObject({
      "aria-checked": false,
      "data-state": "unchecked",
    });
    expect(current().getCheckboxItemProps({ id: "a", checked: true })).toMatchObject({
      "aria-checked": true,
      "data-state": "checked",
    });
    expect(current().getCheckboxItemProps({ id: "a", checked: "indeterminate" })).toMatchObject({
      "aria-checked": "mixed",
      "data-state": "indeterminate",
    });
  });

  it("checks a radio item while its group's value equals its own", () => {
    const { current } = api();
    expect(current().getRadioItemProps({ id: "a", value: "a", groupValue: "a" })).toMatchObject({
      "aria-checked": true,
      "data-state": "checked",
    });
    expect(current().getRadioItemProps({ id: "b", value: "b", groupValue: "a" })).toMatchObject({
      "aria-checked": false,
      "data-state": "unchecked",
    });
    expect(current().getRadioItemProps({ id: "b", value: "b" })["aria-checked"]).toBe(false);
  });

  it("gives the item indicator the state of its item", () => {
    const { current } = api();
    for (const [checked, state] of [
      [true, "checked"],
      [false, "unchecked"],
      ["indeterminate", "indeterminate"],
    ] as const) {
      expect(current().getItemIndicatorProps({ checked })["data-state"]).toBe(state);
    }
  });

  it("labels a group by its label only while the label is rendered", () => {
    const { service, current } = api();
    expect(current().getGroupProps({ labelId: "share" })["aria-labelledby"]).toBeUndefined();
    const label = current().getLabelProps({ id: "share" });
    expect(label.id).toBe("share");
    (label.ref as (node: HTMLElement | null) => void)(document.createElement("div"));
    expect(current().getGroupProps({ labelId: "share" })).toMatchObject({
      role: "group",
      "aria-labelledby": "share",
    });
    expect(service.getSnapshot().context.labels.has("share")).toBe(true);
  });

  it("toggles uncontrolled state and reports onOpenChange once per change", () => {
    const onOpenChange = vi.fn();
    const { current } = api({ id: "menu", onOpenChange });
    current().setOpen(true);
    current().setOpen(true);
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    current().setOpen(false);
    expect(current().open).toBe(false);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("starts open with defaultOpen", () => {
    expect(api({ id: "menu", defaultOpen: true }).current().open).toBe(true);
  });

  it("follows the controlled open prop and only requests changes", () => {
    const onOpenChange = vi.fn();
    const { service, current } = api({ id: "menu", open: false, onOpenChange });
    current().setOpen(true);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(current().open).toBe(false);
    service.setProps({ id: "menu", open: true, onOpenChange });
    expect(current().open).toBe(true);
    current().setOpen(false);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(current().open).toBe(true);
  });

  it("keeps the highlight of a controlled menu that refuses to close", () => {
    const { service, current } = api({ id: "menu", open: true, onOpenChange: vi.fn() });
    service.send({ type: "HIGHLIGHT", id: "a" });
    service.send({ type: "CLOSE" });
    expect(current().highlightedId).toBe("a");
  });

  it("opens with an entry and a point, and clears both on close", () => {
    const { service, current } = api();
    service.send({ type: "OPEN", entry: "last", point: { x: 5, y: 6 } });
    expect(service.getSnapshot().context.entry).toBe("last");
    expect(current().anchorPoint).toEqual({ x: 5, y: 6 });
    service.send({ type: "CLOSE" });
    expect(service.getSnapshot().context.entry).toBe("content");
    expect(current().anchorPoint).toBeNull();
  });

  it("moves an open menu to another point without reporting a change", () => {
    const onOpenChange = vi.fn();
    const { service, current } = api({ id: "menu", onOpenChange });
    current().setOpen(true, { point: { x: 1, y: 2 } });
    const first = service.getSnapshot().context.anchorPoint;
    current().setOpen(true, { point: { x: 1, y: 2 } });
    expect(service.getSnapshot().context.anchorPoint).toBe(first);
    current().setOpen(true, { point: { x: 30, y: 40 } });
    expect(current().anchorPoint).toEqual({ x: 30, y: 40 });
    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });

  it("starts a new opening without a highlight", () => {
    const { service, current } = api();
    service.send({ type: "OPEN" });
    service.send({ type: "HIGHLIGHT", id: "a" });
    service.send({ type: "CLOSE" });
    service.send({ type: "OPEN" });
    expect(current().highlightedId).toBeNull();
  });

  it("toggles with the trigger and opens with the entry it is given", () => {
    const { service, current } = api();
    service.send({ type: "TOGGLE", entry: "first" });
    expect(current().open).toBe(true);
    expect(service.getSnapshot().context.entry).toBe("first");
    service.send({ type: "TOGGLE" });
    expect(current().open).toBe(false);
  });

  it("uses the measured side and position, without notifying on equal positions", () => {
    const { service, current } = api({ id: "menu", defaultOpen: true });
    expect(current().side).toBe("bottom");
    expect(current().align).toBe("start");
    expect(current().getPositionerProps().style).toMatchObject({
      position: "fixed",
      transform: undefined,
    });

    const listener = vi.fn();
    service.subscribe(listener);
    service.send({ type: "POSITION", position });
    service.send({ type: "POSITION", position: { ...position } });
    expect(listener).toHaveBeenCalledTimes(1);

    expect(current().side).toBe("top");
    expect(current().getContentProps()["data-side"]).toBe("top");
    expect(current().getContentProps()["data-align"]).toBe("end");
    expect(current().getArrowProps()["data-side"]).toBe("top");
    expect(current().getPositionerProps().style).toMatchObject({
      transform: "translate3d(10px, 20px, 0)",
      "--kimak-available-height": "200px",
      "--kimak-arrow-x": "12px",
    });
  });

  it("clears the highlight of an item that leaves the DOM", () => {
    const { service, current } = api({ id: "menu", defaultOpen: true });
    service.send({ type: "HIGHLIGHT", id: "a" });
    service.send({ type: "ITEM_RENDERED", id: "b", rendered: false });
    expect(current().highlightedId).toBe("a");
    service.send({ type: "ITEM_RENDERED", id: "a", rendered: true });
    expect(current().highlightedId).toBe("a");
    service.send({ type: "ITEM_RENDERED", id: "a", rendered: false });
    expect(current().highlightedId).toBeNull();
  });

  describe("submenu", () => {
    it("derives its own ids and labels the submenu by the sub trigger", () => {
      const { sub, subApi } = tree();
      sub.send({ type: "PART_RENDERED", part: "trigger", rendered: true });
      expect(subApi().getSubTriggerProps().id).toBe("more:sub-trigger");
      expect(subApi().getSubPositionerProps().id).toBe("more:sub-positioner");
      const content = subApi().getSubContentProps();
      expect(content).toMatchObject({
        "data-slot": "sub-content",
        id: "more:sub-content",
        role: "menu",
        tabIndex: -1,
        "aria-orientation": "vertical",
        "aria-labelledby": "more:sub-trigger",
      });
      expect(subApi().isSubmenu).toBe(true);
    });

    it("gives the sub trigger the menu item role and the aria of the submenu it opens", () => {
      const { sub, subApi } = tree();
      const closed = subApi().getSubTriggerProps();
      expect(closed).toMatchObject({
        "data-slot": "sub-trigger",
        role: "menuitem",
        tabIndex: -1,
        "aria-haspopup": "menu",
        "aria-expanded": false,
        "data-state": "closed",
      });
      expect(closed["aria-controls"]).toBeUndefined();
      (closed.onClick as (event: unknown) => void)({
        currentTarget: { id: "more:sub-trigger" },
        preventDefault: () => {},
      });
      sub.send({ type: "PART_RENDERED", part: "content", rendered: true });
      expect(subApi().getSubTriggerProps()).toMatchObject({
        "aria-expanded": true,
        "aria-controls": "more:sub-content",
        "data-state": "open",
      });
    });

    it("highlights the sub trigger with the state of the menu around it", () => {
      const { root, subApi } = tree({ defaultOpen: true });
      expect(subApi().getSubTriggerProps()["data-highlighted"]).toBeUndefined();
      root.send({ type: "HIGHLIGHT", id: "more:sub-trigger" });
      expect(subApi().getSubTriggerProps()["data-highlighted"]).toBe("");
    });

    it("disables the sub trigger like an item", () => {
      const props = tree().subApi().getSubTriggerProps({ disabled: true });
      expect(props["aria-disabled"]).toBe(true);
      expect(props["data-disabled"]).toBe("");
      expect(props).not.toHaveProperty("tabIndex", -1);
    });

    it("places the submenu on the inline-end side, aligned to its start", () => {
      expect(tree().subApi()).toMatchObject({ side: "right", align: "start" });
      expect(tree({ dir: "rtl" }, { dir: "rtl" }).subApi().side).toBe("left");
    });

    it("keeps its own open state, separate from the menu around it", () => {
      const onOpenChange = vi.fn();
      const { root, sub, subApi } = tree({}, { onOpenChange });
      subApi().setOpen(true);
      expect(isDropdownMenuOpen(sub.getSnapshot().context, sub.getSnapshot().props)).toBe(true);
      expect(isDropdownMenuOpen(root.getSnapshot().context, root.getSnapshot().props)).toBe(false);
      expect(onOpenChange).toHaveBeenCalledWith(true);
    });
  });

  it("emits the kernel prop dialect adapters must remap", () => {
    const { current } = api();
    const trigger = current().getTriggerProps();
    for (const key of ["onClick", "onKeyDown", "onKeyUp", "ref"]) {
      expect(trigger).toHaveProperty(key);
    }
    const content = current().getContentProps();
    for (const key of ["onKeyDown", "onFocus", "ref"]) expect(content).toHaveProperty(key);
    const item = current().getItemProps({ id: "a" });
    for (const key of ["onClick", "onPointerMove", "onPointerLeave", "onFocus", "ref"]) {
      expect(item).toHaveProperty(key);
    }
    expect(current().getPositionerProps()).toHaveProperty("style");
  });

  it("keeps the same handler identities across connect calls", () => {
    const { sub, current } = (() => {
      const menu = tree();
      return { sub: menu.subApi, current: menu.rootApi };
    })();
    const trigger = current().getTriggerProps();
    const next = current().getTriggerProps();
    for (const key of ["onClick", "onKeyDown", "onKeyUp", "ref"]) {
      expect(next[key]).toBe(trigger[key]);
    }
    const content = current().getContentProps();
    for (const key of ["onKeyDown", "onFocus", "ref"]) {
      expect(current().getContentProps()[key]).toBe(content[key]);
    }
    const item = current().getItemProps({ id: "a" });
    for (const key of ["onClick", "onPointerMove", "onPointerLeave", "onFocus", "ref"]) {
      expect(current().getItemProps({ id: "a" })[key]).toBe(item[key]);
    }
    const subTrigger = sub().getSubTriggerProps();
    for (const key of [
      "onClick",
      "onKeyDown",
      "onPointerMove",
      "onPointerLeave",
      "onFocus",
      "ref",
    ]) {
      expect(sub().getSubTriggerProps()[key]).toBe(subTrigger[key]);
    }
  });

  it("shares one set of handlers between all items, so an item getter allocates no listener", () => {
    const { current } = api();
    const first = current().getItemProps({ id: "a" });
    const second = current().getItemProps({ id: "b", disabled: true, closeOnSelect: false });
    const checkbox = current().getCheckboxItemProps({ id: "c", checked: true });
    const radio = current().getRadioItemProps({ id: "d", value: "d" });
    for (const key of ["onClick", "onPointerMove", "onPointerLeave", "onFocus"]) {
      expect(second[key]).toBe(first[key]);
      expect(checkbox[key]).toBe(first[key]);
      expect(radio[key]).toBe(first[key]);
    }
    expect(second.ref).not.toBe(first.ref);
    expect(current().getItemProps({ id: "a" }).ref).toBe(first.ref);
  });

  describe("item slices", () => {
    it("changes only for the two items involved when the highlight moves", () => {
      const { service } = api({ id: "menu", defaultOpen: true });
      const slices = () =>
        ["a", "b", "c"].map((id) => selectDropdownMenuItemState(service.getSnapshot(), id));
      const first = slices();
      service.send({ type: "HIGHLIGHT", id: "a" });
      const second = slices();
      expect(second[0]).toEqual({ highlighted: true });
      expect(second[1]).toEqual(first[1]);
      expect(second[2]).toEqual(first[2]);
      service.send({ type: "HIGHLIGHT", id: "b" });
      const third = slices();
      expect(third).toEqual([
        { highlighted: false },
        { highlighted: true },
        { highlighted: false },
      ]);
      expect(third[2]).toEqual(second[2]);
    });

    it("builds item props from the slice and the item's own options only", () => {
      const { service, current } = api({ id: "menu", defaultOpen: true });
      const before = current().getItemProps({ id: "c" });
      service.send({ type: "HIGHLIGHT", id: "a" });
      service.send({ type: "POSITION", position });
      service.send({ type: "PART_RENDERED", part: "content", rendered: true });
      const after = current().getItemProps({ id: "c" });
      const { ref: _beforeRef, ...beforeRest } = before;
      const { ref: _afterRef, ...afterRest } = after;
      expect(afterRest).toEqual(beforeRest);
    });
  });

  describe("variant", () => {
    const contextAnatomy = createAnatomy("context-menu", dropdownMenuAnatomy.parts);
    const contextVariant: DropdownMenuVariant = {
      anatomy: contextAnatomy,
      defaults: { side: "right", sideOffset: 0, modal: false },
    };

    it("emits the parts under the variant's data-scope and ids", () => {
      const { current } = api({ id: "ctx" }, contextVariant);
      expect(current().getContentProps()).toMatchObject({
        "data-scope": "context-menu",
        "data-slot": "content",
        id: "ctx:content",
      });
      expect(current().getItemProps({ id: "a" })["data-scope"]).toBe("context-menu");
      expect(current().getSeparatorProps()["data-scope"]).toBe("context-menu");
      expect(getDropdownMenuIds({}, contextVariant).content).toBe("context-menu:content");
    });

    it("starts from the variant's defaults and lets the props win", () => {
      expect(getDropdownMenuDefaults(contextVariant)).toMatchObject({
        side: "right",
        sideOffset: 0,
        modal: false,
        align: dropdownMenuDefaults.align,
        loopFocus: false,
      });
      expect(api({ id: "ctx" }, contextVariant).current().side).toBe("right");
      expect(api({ id: "ctx", side: "top" }, contextVariant).current().side).toBe("top");
      expect(api({ id: "menu" }).current().side).toBe("bottom");
    });
  });
});

describe("dropdown menu machine", () => {
  const open = (service: DropdownMenuService) =>
    isDropdownMenuOpen(service.getSnapshot().context, service.getSnapshot().props);

  it("returns the same context for events that change nothing", () => {
    const service = createDropdownMenuMachine({ id: "menu" });
    service.send({ type: "HIGHLIGHT", id: "a" });
    const before = service.getSnapshot();
    service.send({ type: "HIGHLIGHT", id: "a" });
    service.send({ type: "LABEL_RENDERED", id: "x", rendered: false });
    service.send({ type: "PART_RENDERED", part: "trigger", rendered: false });
    service.send({ type: "ITEM_RENDERED", id: "x", rendered: true });
    expect(service.getSnapshot()).toBe(before);
  });

  it("does not notify when closing a menu that is already closed", () => {
    const service = createDropdownMenuMachine({ id: "menu" });
    const listener = vi.fn();
    service.subscribe(listener);
    service.send({ type: "CLOSE" });
    expect(listener).not.toHaveBeenCalled();
    expect(open(service)).toBe(false);
  });

  it("tracks which labels are rendered", () => {
    const service = createDropdownMenuMachine({ id: "menu" });
    service.send({ type: "LABEL_RENDERED", id: "a", rendered: true });
    service.send({ type: "LABEL_RENDERED", id: "b", rendered: true });
    service.send({ type: "LABEL_RENDERED", id: "a", rendered: false });
    expect([...service.getSnapshot().context.labels]).toEqual(["b"]);
  });
});
