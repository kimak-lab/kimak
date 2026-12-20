// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { selectSpec } from "@kimak/spec";
import { expectConnectContract } from "@kimak/test-utils";
import { identityPropTypes } from "../normalize.js";
import { connectSelect } from "./select.connect.js";
import { getSelectIds, getSelectItemId, getSelectItemTextId } from "./select.ids.js";
import { getSelectValueLabel } from "./select.labels.js";
import {
  createSelectMachine,
  getSelectValue,
  isSelectOpen,
  selectSelectItemState,
} from "./select.machine.js";
import { selectDefaults, type SelectProps } from "./select.types.js";

function api(props: SelectProps = { id: "fruit" }) {
  const service = createSelectMachine(props);
  return {
    service,
    current: () => connectSelect(service, identityPropTypes),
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
  arrowX: null,
  arrowY: null,
};

const fruits = [
  { value: "apple", label: "Apple" },
  { value: "pear", label: "Pear" },
  { value: "plum", label: "Plum", disabled: true },
];

describe("select connect", () => {
  it("emits exact spec data-* and aria on every machine part", () => {
    const { service, current } = api({
      id: "fruit",
      defaultOpen: true,
      defaultValue: "apple",
      disabled: true,
      readOnly: true,
      required: true,
      invalid: true,
    });
    service.send({ type: "PART_RENDERED", part: "content", rendered: true });
    service.send({ type: "PART_RENDERED", part: "trigger", rendered: true });
    service.send({ type: "HIGHLIGHT", value: "apple" });
    service.send({ type: "LABEL_RENDERED", id: "group-label", rendered: true });
    // Every conditional attribute at once: open, selected, highlighted, disabled, invalid.
    expectConnectContract(selectSpec, {
      trigger: current().getTriggerProps(),
      value: current().getValueProps(),
      positioner: current().getPositionerProps(),
      content: current().getContentProps(),
      item: current().getItemProps({ value: "apple", disabled: true }),
      "item-text": current().getItemTextProps({ value: "apple" }),
      "item-indicator": current().getItemIndicatorProps({ selected: true }),
      group: current().getGroupProps({ labelId: "group-label" }),
      label: current().getLabelProps({ id: "group-label" }),
      separator: current().getSeparatorProps(),
      hiddenInput: current().getHiddenInputProps(),
    });
  });

  describe("trigger", () => {
    it("starts closed with the combobox aria and the placeholder state", () => {
      const { current } = api();
      expect(current().open).toBe(false);
      const trigger = current().getTriggerProps();
      expect(trigger).toMatchObject({
        "data-scope": "select",
        "data-slot": "trigger",
        id: "fruit",
        dir: "ltr",
        type: "button",
        role: "combobox",
        "aria-haspopup": "listbox",
        "aria-expanded": false,
        "data-state": "closed",
        "data-placeholder": "",
      });
      expect(trigger["aria-controls"]).toBeUndefined();
      expect(trigger.disabled).toBeUndefined();
      for (const key of ["aria-required", "aria-readonly", "aria-invalid", "data-disabled"]) {
        expect(trigger[key]).toBeUndefined();
      }
    });

    it("drops the placeholder state once a value is selected", () => {
      const { service, current } = api({ id: "fruit", defaultValue: "apple" });
      expect(current().getTriggerProps()["data-placeholder"]).toBeUndefined();
      expect(current().getValueProps()["data-placeholder"]).toBeUndefined();
      service.send({ type: "SET_VALUE", value: "" });
      expect(current().getTriggerProps()["data-placeholder"]).toBe("");
      expect(current().getValueProps()["data-placeholder"]).toBe("");
    });

    it("wires aria-expanded, data-state, and aria-controls to the list once it is rendered", () => {
      const { service, current } = api();
      (current().getTriggerProps().onClick as () => void)();
      expect(current().open).toBe(true);
      const open = current().getTriggerProps();
      expect(open["aria-expanded"]).toBe(true);
      expect(open["data-state"]).toBe("open");
      // Open, but the content has not reported that it is in the DOM yet.
      expect(open["aria-controls"]).toBeUndefined();

      service.send({ type: "PART_RENDERED", part: "content", rendered: true });
      expect(current().getTriggerProps()["aria-controls"]).toBe("fruit:content");

      service.send({ type: "CLOSE" });
      expect(current().getTriggerProps()["aria-controls"]).toBeUndefined();
    });

    it("is natively disabled and marked data-disabled while disabled", () => {
      const trigger = api({ id: "fruit", disabled: true }).current().getTriggerProps();
      expect(trigger.disabled).toBe(true);
      expect(trigger["data-disabled"]).toBe("");
    });

    it("emits aria-readonly and data-readonly while read-only, and keeps the trigger enabled", () => {
      const trigger = api({ id: "fruit", readOnly: true }).current().getTriggerProps();
      expect(trigger["aria-readonly"]).toBe(true);
      expect(trigger["data-readonly"]).toBe("");
      expect(trigger.disabled).toBeUndefined();
    });

    it("emits aria-invalid and data-invalid while invalid", () => {
      const trigger = api({ id: "fruit", invalid: true }).current().getTriggerProps();
      expect(trigger["aria-invalid"]).toBe(true);
      expect(trigger["data-invalid"]).toBe("");
    });

    it("emits aria-required and data-required while required", () => {
      const trigger = api({ id: "fruit", required: true }).current().getTriggerProps();
      expect(trigger["aria-required"]).toBe(true);
      expect(trigger["data-required"]).toBe("");
    });
  });

  describe("ids", () => {
    it("gives the trigger the component id and every other part <id>:<part>", () => {
      const { current } = api();
      expect(current().getTriggerProps().id).toBe("fruit");
      expect(current().getValueProps().id).toBe("fruit:value");
      expect(current().getPositionerProps().id).toBe("fruit:positioner");
      expect(current().getContentProps().id).toBe("fruit:content");
      expect(getSelectIds({ id: "fruit" })).toMatchObject({
        trigger: "fruit",
        icon: "fruit:icon",
        "item-text": "fruit:item-text",
      });
      expect(getSelectIds({})).toMatchObject({ trigger: "select", content: "select:content" });
    });

    it("identifies items and their texts by value", () => {
      const { current } = api();
      expect(current().getItemProps({ value: "apple" }).id).toBe(
        getSelectItemId({ id: "fruit" }, "apple"),
      );
      expect(current().getItemProps({ value: "apple" }).id).toBe("fruit:item:apple");
      expect(current().getItemTextProps({ value: "apple" }).id).toBe(
        getSelectItemTextId({ id: "fruit" }, "apple"),
      );
      expect(current().getItemTextProps({ value: "apple" }).id).toBe("fruit:item-text:apple");
      // A value with white space would break an id reference.
      expect(current().getItemProps({ value: "red apple" }).id).toBe("fruit:item:red_20_apple");
    });

    it("lets ids override single parts, the trigger included", () => {
      const { current } = api({
        id: "fruit",
        ids: { trigger: "my-trigger", content: "my-content" },
      });
      expect(current().getTriggerProps().id).toBe("my-trigger");
      expect(current().getContentProps().id).toBe("my-content");
      expect(current().getPositionerProps().id).toBe("fruit:positioner");
      // Items keep deriving from the component id.
      expect(current().getItemProps({ value: "apple" }).id).toBe("fruit:item:apple");
    });
  });

  describe("list", () => {
    it("renders the content as a listbox labelled by the trigger while it is rendered", () => {
      const { service, current } = api();
      const content = current().getContentProps();
      expect(content).toMatchObject({
        "data-scope": "select",
        "data-slot": "content",
        id: "fruit:content",
        dir: "ltr",
        role: "listbox",
        tabIndex: -1,
        "data-state": "closed",
      });
      expect(content["aria-labelledby"]).toBeUndefined();
      service.send({ type: "PART_RENDERED", part: "trigger", rendered: true });
      expect(current().getContentProps()["aria-labelledby"]).toBe("fruit");
    });

    it("labels the content by the field's label when the adapter passes one", () => {
      const { service, current } = api({ id: "fruit", labelledBy: "field:label" });
      expect(current().getContentProps()["aria-labelledby"]).toBe("field:label");
      service.send({ type: "PART_RENDERED", part: "trigger", rendered: true });
      expect(current().getContentProps()["aria-labelledby"]).toBe("field:label");
    });

    it("labels the content by the overridden trigger id", () => {
      const { service, current } = api({ id: "fruit", ids: { trigger: "my-trigger" } });
      service.send({ type: "PART_RENDERED", part: "trigger", rendered: true });
      expect(current().getContentProps()["aria-labelledby"]).toBe("my-trigger");
    });

    it("emits the option role, tab stop, and selected state of an item", () => {
      const { service, current } = api({ id: "fruit", defaultOpen: true, defaultValue: "pear" });
      service.send({ type: "HIGHLIGHT", value: "apple" });
      expect(current().getItemProps({ value: "apple" })).toMatchObject({
        "data-slot": "item",
        id: "fruit:item:apple",
        role: "option",
        tabIndex: -1,
        "aria-selected": false,
        "data-state": "unchecked",
        "data-value": "apple",
        "data-highlighted": "",
      });
      expect(current().getItemProps({ value: "pear" })).toMatchObject({
        "aria-selected": true,
        "data-state": "checked",
      });
      expect(current().getItemProps({ value: "pear" })["data-highlighted"]).toBeUndefined();
    });

    it("does not highlight anything while the list is closed", () => {
      const { service, current } = api({ id: "fruit", defaultOpen: true });
      service.send({ type: "HIGHLIGHT", value: "apple" });
      expect(current().getItemProps({ value: "apple" })["data-highlighted"]).toBe("");
      service.send({ type: "CLOSE" });
      expect(current().getItemProps({ value: "apple" })["data-highlighted"]).toBeUndefined();
      expect(current().highlightedValue).toBeNull();
    });

    it("marks a disabled item with aria-disabled and data-disabled and takes it out of the focus order", () => {
      const disabled = api().current().getItemProps({ value: "apple", disabled: true });
      expect(disabled["aria-disabled"]).toBe(true);
      expect(disabled["data-disabled"]).toBe("");
      expect(disabled).not.toHaveProperty("tabIndex", -1);
      const enabled = api().current().getItemProps({ value: "apple" });
      expect(enabled["aria-disabled"]).toBeUndefined();
      expect(enabled["data-disabled"]).toBeUndefined();
    });

    it("gives the item indicator the state of its item and hides it from assistive technology", () => {
      const { current } = api();
      expect(current().getItemIndicatorProps({ selected: true })).toMatchObject({
        "data-slot": "item-indicator",
        "aria-hidden": true,
        "data-state": "checked",
      });
      expect(current().getItemIndicatorProps({ selected: false })["data-state"]).toBe("unchecked");
    });

    it("labels a group by its label only while the label is rendered", () => {
      const { service, current } = api();
      expect(current().getGroupProps({ labelId: "berries" })["aria-labelledby"]).toBeUndefined();
      const label = current().getLabelProps({ id: "berries" });
      expect(label.id).toBe("berries");
      (label.ref as (node: HTMLElement | null) => void)(document.createElement("div"));
      expect(current().getGroupProps({ labelId: "berries" })).toMatchObject({
        role: "group",
        "aria-labelledby": "berries",
      });
      expect(service.getSnapshot().context.labels.has("berries")).toBe(true);
    });

    it("hides the separator from assistive technology and gives it no role", () => {
      const separator = api().current().getSeparatorProps();
      expect(separator["aria-hidden"]).toBe(true);
      expect(separator).not.toHaveProperty("role");
    });

    it("uses the measured side and position, without notifying on equal positions", () => {
      const { service, current } = api({ id: "fruit", defaultOpen: true });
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
      expect(current().getPositionerProps().style).toMatchObject({
        transform: "translate3d(10px, 20px, 0)",
        "--kimak-anchor-width": "80px",
        "--kimak-available-height": "200px",
      });
    });
  });

  describe("value", () => {
    it("holds the uncontrolled value and reports onValueChange once per change", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "fruit", onValueChange });
      expect(current().value).toBe("");
      service.send({ type: "SELECT", value: "apple" });
      service.send({ type: "SELECT", value: "apple" });
      expect(current().value).toBe("apple");
      expect(onValueChange).toHaveBeenCalledTimes(1);
      expect(onValueChange).toHaveBeenLastCalledWith("apple");
    });

    it("starts from defaultValue", () => {
      expect(api({ id: "fruit", defaultValue: "pear" }).current().value).toBe("pear");
    });

    it("follows the controlled value and only requests changes", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "fruit", value: "apple", onValueChange });
      service.send({ type: "SELECT", value: "pear" });
      expect(onValueChange).toHaveBeenCalledWith("pear");
      expect(current().value).toBe("apple");
      service.setProps({ id: "fruit", value: "pear", onValueChange });
      expect(current().value).toBe("pear");
    });

    it("selects nothing with an empty controlled value", () => {
      const { current } = api({ id: "fruit", value: "", defaultValue: "apple" });
      expect(current().value).toBe("");
      expect(current().valueLabel).toBeNull();
    });

    it("sets the value programmatically, also while disabled or read-only, without recording a user change", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({
        id: "fruit",
        disabled: true,
        readOnly: true,
        onValueChange,
      });
      current().setValue("pear");
      expect(current().value).toBe("pear");
      expect(onValueChange).toHaveBeenCalledWith("pear");
      expect(service.getSnapshot().context.lastChange).toBeNull();
    });

    it("records each user choice as a new object, also when a controlled parent keeps its value", () => {
      const { service } = api({ id: "fruit", value: "apple", onValueChange: vi.fn() });
      service.send({ type: "SELECT", value: "pear" });
      const first = service.getSnapshot().context.lastChange;
      expect(first).toEqual({ value: "pear" });
      service.send({ type: "SELECT", value: "pear" });
      expect(service.getSnapshot().context.lastChange).not.toBe(first);
    });

    it("ignores a user choice while disabled and does not change the value while read-only", () => {
      const onValueChange = vi.fn();
      const disabled = api({ id: "fruit", disabled: true, onValueChange });
      disabled.service.send({ type: "SELECT", value: "apple" });
      expect(disabled.current().value).toBe("");

      const readOnly = api({ id: "fruit", readOnly: true, defaultOpen: true, onValueChange });
      readOnly.service.send({ type: "SELECT", value: "apple" });
      expect(readOnly.current().value).toBe("");
      expect(readOnly.current().open).toBe(false);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("restores the initial value on reset and reports it", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "fruit", defaultValue: "apple", onValueChange });
      service.send({ type: "SELECT", value: "pear" });
      service.send({ type: "RESET" });
      expect(current().value).toBe("apple");
      expect(onValueChange).toHaveBeenLastCalledWith("apple");
      expect(service.getSnapshot().context.initialValue).toBe("apple");
    });

    it("restores the controlled value a select was created with", () => {
      const { service } = api({ id: "fruit", value: "pear", onValueChange: vi.fn() });
      expect(service.getSnapshot().context.initialValue).toBe("pear");
    });
  });

  describe("open state", () => {
    it("toggles uncontrolled state and reports onOpenChange once per change", () => {
      const onOpenChange = vi.fn();
      const { current } = api({ id: "fruit", onOpenChange });
      current().setOpen(true);
      current().setOpen(true);
      expect(onOpenChange).toHaveBeenCalledTimes(1);
      expect(onOpenChange).toHaveBeenLastCalledWith(true);
      current().setOpen(false);
      expect(current().open).toBe(false);
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
    });

    it("starts open with defaultOpen", () => {
      expect(api({ id: "fruit", defaultOpen: true }).current().open).toBe(true);
    });

    it("follows the controlled open prop and only requests changes", () => {
      const onOpenChange = vi.fn();
      const { service, current } = api({ id: "fruit", open: false, onOpenChange });
      current().setOpen(true);
      expect(onOpenChange).toHaveBeenCalledWith(true);
      expect(current().open).toBe(false);
      service.setProps({ id: "fruit", open: true, onOpenChange });
      expect(isSelectOpen(service.getSnapshot().context, service.getSnapshot().props)).toBe(true);
      current().setOpen(false);
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
      expect(current().open).toBe(true);
    });

    it("keeps the highlight of a controlled list that refuses to close", () => {
      const { service, current } = api({ id: "fruit", open: true, onOpenChange: vi.fn() });
      service.send({ type: "HIGHLIGHT", value: "apple" });
      service.send({ type: "CLOSE" });
      expect(current().highlightedValue).toBe("apple");
    });

    it("does not open while disabled", () => {
      const onOpenChange = vi.fn();
      const { service, current } = api({ id: "fruit", disabled: true, onOpenChange });
      service.send({ type: "OPEN" });
      service.send({ type: "TOGGLE" });
      current().setOpen(true);
      expect(current().open).toBe(false);
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it("opens with an entry, and clears it and the highlight on close", () => {
      const { service } = api({ id: "fruit" });
      service.send({ type: "OPEN", entry: "last" });
      expect(service.getSnapshot().context.entry).toBe("last");
      service.send({ type: "HIGHLIGHT", value: "apple" });
      service.send({ type: "CLOSE" });
      expect(service.getSnapshot().context.entry).toBe("content");
      service.send({ type: "OPEN" });
      expect(service.getSnapshot().context.highlightedValue).toBeNull();
    });

    it("closes the list when an item is selected, in one change", () => {
      const onOpenChange = vi.fn();
      const { service, current } = api({ id: "fruit", defaultOpen: true, onOpenChange });
      service.send({ type: "SELECT", value: "apple" });
      expect(current().open).toBe(false);
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it("clears the highlight of an item that leaves the DOM", () => {
      const { service, current } = api({ id: "fruit", defaultOpen: true });
      service.send({ type: "HIGHLIGHT", value: "apple" });
      service.send({ type: "ITEM_RENDERED", value: "pear", rendered: false });
      expect(current().highlightedValue).toBe("apple");
      service.send({ type: "ITEM_RENDERED", value: "apple", rendered: true });
      expect(current().highlightedValue).toBe("apple");
      service.send({ type: "ITEM_RENDERED", value: "apple", rendered: false });
      expect(current().highlightedValue).toBeNull();
    });
  });

  describe("label", () => {
    it("is null while nothing is selected", () => {
      expect(api().current().valueLabel).toBeNull();
    });

    it("falls back to the value itself", () => {
      expect(api({ id: "fruit", defaultValue: "apple" }).current().valueLabel).toBe("apple");
    });

    it("takes the label of the items prop first", () => {
      const { service, current } = api({ id: "fruit", defaultValue: "apple", items: fruits });
      expect(current().valueLabel).toBe("Apple");
      // The text seen in the DOM does not override the label the consumer gave.
      service.send({ type: "ITEM_TEXTS", entries: [["apple", "An apple"]] });
      expect(current().valueLabel).toBe("Apple");
    });

    it("takes the text of the item as last seen when there is no label in items", () => {
      const { service, current } = api({ id: "fruit", defaultValue: "apple" });
      service.send({ type: "ITEM_TEXTS", entries: [["apple", "Apple"]] });
      expect(current().valueLabel).toBe("Apple");
      service.send({ type: "ITEM_TEXTS", entries: [["apple", "Apple (red)"]] });
      expect(current().valueLabel).toBe("Apple (red)");
    });

    it("keeps the seen text after the list closes and its items unmount", () => {
      const { service, current } = api({ id: "fruit", defaultOpen: true, defaultValue: "apple" });
      service.send({ type: "ITEM_TEXTS", entries: [["apple", "Apple"]] });
      service.send({ type: "ITEM_RENDERED", value: "apple", rendered: false });
      service.send({ type: "PART_RENDERED", part: "content", rendered: false });
      service.send({ type: "CLOSE" });
      expect(current().valueLabel).toBe("Apple");
    });

    it("takes the text of the item that was chosen", () => {
      const { service, current } = api({ id: "fruit", defaultOpen: true });
      service.send({ type: "SELECT", value: "pear", label: "Pear" });
      expect(current().valueLabel).toBe("Pear");
    });

    it("keeps the text of every item seen, so a value selected later gets its label back", () => {
      const { service, current } = api({ id: "fruit", defaultValue: "apple" });
      service.send({
        type: "ITEM_TEXTS",
        entries: [
          ["apple", "Apple"],
          ["pear", "Pear"],
        ],
      });
      expect(current().valueLabel).toBe("Apple");
      service.send({ type: "SET_VALUE", value: "pear" });
      expect(current().valueLabel).toBe("Pear");
      service.send({ type: "SET_VALUE", value: "plum" });
      expect(current().valueLabel).toBe("plum");
    });

    it("notifies once for a batch of texts, and not at all when none changed", () => {
      const { service } = api({ id: "fruit" });
      const listener = vi.fn();
      service.subscribe(listener);
      const entries = [
        ["apple", "Apple"],
        ["pear", "Pear"],
      ] as const;
      service.send({ type: "ITEM_TEXTS", entries });
      service.send({ type: "ITEM_TEXTS", entries });
      expect(listener).toHaveBeenCalledTimes(1);
      expect(service.getSnapshot().context.itemTexts.get("pear")).toBe("Pear");
    });

    it("reads the label from the items prop for a controlled value", () => {
      const context = createSelectMachine({ id: "fruit" }).getSnapshot().context;
      expect(getSelectValueLabel(context, { value: "pear", items: fruits })).toBe("Pear");
      expect(getSelectValue(context, { value: "pear" })).toBe("pear");
    });

    it("reports the text of an item text part as it mounts, for the selected value only", () => {
      const { service, current } = api({ id: "fruit", defaultValue: "apple" });
      const mount = (value: string, text: string) => {
        const element = document.createElement("span");
        element.textContent = `  ${text} `;
        (current().getItemTextProps({ value }).ref as (node: HTMLElement | null) => void)(element);
      };
      const listener = vi.fn();
      service.subscribe(listener);
      mount("pear", "Pear");
      expect(listener).not.toHaveBeenCalled();
      mount("apple", "Apple");
      expect(current().valueLabel).toBe("Apple");
      expect(service.getSnapshot().context.itemTexts.get("apple")).toBe("Apple");
    });
  });

  describe("hidden input", () => {
    it("emits a visually hidden text input with the form attributes and no id", () => {
      const input = api({
        id: "fruit",
        name: "fruit",
        form: "checkout",
        autoComplete: "country",
        defaultValue: "apple",
        required: true,
      })
        .current()
        .getHiddenInputProps();
      expect(input).toMatchObject({
        "data-scope": "select",
        "data-slot": "hiddenInput",
        type: "text",
        name: "fruit",
        form: "checkout",
        autoComplete: "country",
        defaultValue: "apple",
        required: true,
        tabIndex: -1,
        "aria-hidden": true,
      });
      expect(input).not.toHaveProperty("id");
      expect(input).not.toHaveProperty("value");
      expect(input).not.toHaveProperty("readOnly");
      expect(input.style).toMatchObject({ position: "absolute", width: "1px", height: "1px" });
      expect(input.disabled).toBeUndefined();
    });

    it("is disabled while the select is, so it is left out of the form", () => {
      expect(api({ id: "fruit", disabled: true }).current().getHiddenInputProps().disabled).toBe(
        true,
      );
    });

    it("keeps the default value of the first render when the value changes", () => {
      const { service, current } = api({ id: "fruit", defaultValue: "apple" });
      service.send({ type: "SET_VALUE", value: "pear" });
      expect(current().getHiddenInputProps().defaultValue).toBe("apple");
    });
  });

  it("applies the defaults of the behavior props", () => {
    expect(selectDefaults).toEqual({
      defaultValue: "",
      modal: true,
      side: "bottom",
      align: "start",
      sideOffset: 4,
      alignOffset: 0,
      collisionPadding: 8,
      loopFocus: false,
      closeOnEscape: true,
      closeOnInteractOutside: true,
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
    const item = current().getItemProps({ value: "apple" });
    for (const key of ["onClick", "onPointerMove", "onPointerLeave", "onFocus", "ref"]) {
      expect(item).toHaveProperty(key);
    }
    expect(current().getPositionerProps()).toHaveProperty("style");
    expect(current().getHiddenInputProps()).toHaveProperty("defaultValue");
    expect(current().getHiddenInputProps()).toHaveProperty("ref");
  });

  it("keeps the same handler identities across connect calls", () => {
    const { current } = api();
    const trigger = current().getTriggerProps();
    for (const key of ["onClick", "onKeyDown", "onKeyUp", "ref"]) {
      expect(current().getTriggerProps()[key]).toBe(trigger[key]);
    }
    const content = current().getContentProps();
    for (const key of ["onKeyDown", "onFocus", "ref"]) {
      expect(current().getContentProps()[key]).toBe(content[key]);
    }
    const item = current().getItemProps({ value: "apple" });
    for (const key of ["onClick", "onPointerMove", "onPointerLeave", "onFocus", "ref"]) {
      expect(current().getItemProps({ value: "apple" })[key]).toBe(item[key]);
    }
    const input = current().getHiddenInputProps();
    expect(current().getHiddenInputProps().ref).toBe(input.ref);
  });

  it("shares one set of handlers between all items, so an item getter allocates no listener", () => {
    const { current } = api();
    const first = current().getItemProps({ value: "apple" });
    const second = current().getItemProps({ value: "pear", disabled: true, textValue: "Pea" });
    for (const key of ["onClick", "onPointerMove", "onPointerLeave", "onFocus"]) {
      expect(second[key]).toBe(first[key]);
    }
    expect(second.ref).not.toBe(first.ref);
  });

  describe("item value", () => {
    it("throws for an item whose value is the empty string, which means that nothing is selected", () => {
      const { current } = api();
      expect(() => current().getItemProps({ value: "" })).toThrow(
        '[kimak] A select item needs a non-empty value: "" means that nothing is selected',
      );
    });

    it("accepts any other value, a space and a zero included", () => {
      const { current } = api();
      expect(() => current().getItemProps({ value: " " })).not.toThrow();
      expect(() => current().getItemProps({ value: "0" })).not.toThrow();
    });
  });

  describe("item slices", () => {
    it("changes only for the two items involved when the highlight moves", () => {
      const { service } = api({ id: "fruit", defaultOpen: true });
      const slices = () =>
        ["apple", "pear", "plum"].map((value) =>
          selectSelectItemState(service.getSnapshot(), value),
        );
      const first = slices();
      service.send({ type: "HIGHLIGHT", value: "apple" });
      const second = slices();
      expect(second[0]).toEqual({ selected: false, highlighted: true });
      expect(second[1]).toEqual(first[1]);
      expect(second[2]).toEqual(first[2]);
      service.send({ type: "HIGHLIGHT", value: "pear" });
      const third = slices();
      expect(third).toEqual([
        { selected: false, highlighted: false },
        { selected: false, highlighted: true },
        { selected: false, highlighted: false },
      ]);
      expect(third[2]).toEqual(second[2]);
    });

    it("changes only for the items involved when another value is selected", () => {
      const { service } = api({ id: "fruit", defaultValue: "apple" });
      const slices = () =>
        ["apple", "pear", "plum"].map((value) =>
          selectSelectItemState(service.getSnapshot(), value),
        );
      const before = slices();
      expect(before[0]).toEqual({ selected: true, highlighted: false });
      service.send({ type: "SET_VALUE", value: "pear" });
      const after = slices();
      expect(after[0]).toEqual({ selected: false, highlighted: false });
      expect(after[1]).toEqual({ selected: true, highlighted: false });
      expect(after[2]).toEqual(before[2]);
    });

    it("never selects an item while nothing is selected", () => {
      const { service } = api({ id: "fruit" });
      expect(selectSelectItemState(service.getSnapshot(), "").selected).toBe(false);
    });

    it("builds item props from the slice, the item's options, and the id only", () => {
      const { service, current } = api({ id: "fruit", defaultOpen: true });
      const before = current().getItemProps({ value: "plum" });
      service.send({ type: "HIGHLIGHT", value: "apple" });
      service.send({ type: "POSITION", position });
      service.send({ type: "PART_RENDERED", part: "content", rendered: true });
      service.send({ type: "PART_RENDERED", part: "trigger", rendered: true });
      service.send({ type: "ITEM_TEXTS", entries: [["apple", "Apple"]] });
      const after = current().getItemProps({ value: "plum" });
      const { ref: _beforeRef, ...beforeRest } = before;
      const { ref: _afterRef, ...afterRest } = after;
      expect(afterRest).toEqual(beforeRest);
    });
  });
});
