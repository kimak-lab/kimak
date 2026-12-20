// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { comboboxSpec } from "@kimak/spec";
import { expectConnectContract } from "@kimak/test-utils";
import { identityPropTypes } from "../normalize.js";
import { connectCombobox } from "./combobox.connect.js";
import { getComboboxHiddenValue } from "./combobox.form.js";
import { getComboboxIds, getComboboxItemId, getComboboxItemTextId } from "./combobox.ids.js";
import { getComboboxSettledText, getComboboxValueLabel } from "./combobox.labels.js";
import {
  createComboboxMachine,
  getComboboxInputValue,
  getComboboxValue,
  isComboboxOpen,
  selectComboboxItemState,
  shouldCloseOnSelect,
} from "./combobox.machine.js";
import { comboboxDefaults, type ComboboxProps } from "./combobox.types.js";

function api(props: ComboboxProps = { id: "fruit" }) {
  const service = createComboboxMachine(props);
  return {
    service,
    current: () => connectCombobox(service, identityPropTypes),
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

describe("combobox connect", () => {
  it("emits exact spec data-* and aria on every machine part", () => {
    const { service, current } = api({
      id: "fruit",
      defaultOpen: true,
      defaultValue: ["apple"],
      multiple: true,
      disabled: true,
      readOnly: true,
      required: true,
      invalid: true,
    });
    service.send({ type: "PART_RENDERED", part: "list", rendered: true });
    service.send({ type: "HIGHLIGHT", value: "apple", source: "keyboard" });
    service.send({ type: "LABEL_RENDERED", id: "group-label", rendered: true });
    service.send({ type: "FOCUS" });
    // Every conditional attribute at once: open, selected, highlighted, disabled, invalid.
    expectConnectContract(comboboxSpec, {
      control: current().getControlProps(),
      input: current().getInputProps(),
      trigger: current().getTriggerProps(),
      clear: current().getClearProps(),
      positioner: current().getPositionerProps(),
      content: current().getContentProps(),
      list: current().getListProps(),
      item: current().getItemProps({ value: "apple", disabled: true }),
      "item-text": current().getItemTextProps({ value: "apple" }),
      "item-indicator": current().getItemIndicatorProps({ selected: true }),
      empty: current().getEmptyProps(),
      group: current().getGroupProps({ labelId: "group-label" }),
      label: current().getLabelProps({ id: "group-label" }),
      separator: current().getSeparatorProps(),
      hiddenInput: current().getHiddenInputProps(),
    });
  });

  describe("control", () => {
    it("starts closed, unfocused, and without flags", () => {
      const control = api().current().getControlProps();
      expect(control).toMatchObject({
        "data-scope": "combobox",
        "data-slot": "control",
        id: "fruit:control",
        dir: "ltr",
        "data-state": "closed",
      });
      for (const key of [
        "data-focus",
        "data-disabled",
        "data-invalid",
        "data-readonly",
        "data-required",
      ]) {
        expect(control[key]).toBeUndefined();
      }
    });

    it("follows the open state and the focus of the input", () => {
      const { service, current } = api();
      service.send({ type: "FOCUS" });
      service.send({ type: "OPEN" });
      expect(current().getControlProps()).toMatchObject({ "data-state": "open", "data-focus": "" });
      service.send({ type: "BLUR" });
      expect(current().getControlProps()["data-focus"]).toBeUndefined();
    });

    it("carries the four field flags", () => {
      const control = api({
        id: "fruit",
        disabled: true,
        invalid: true,
        required: true,
        readOnly: true,
      })
        .current()
        .getControlProps();
      expect(control).toMatchObject({
        "data-disabled": "",
        "data-invalid": "",
        "data-required": "",
        "data-readonly": "",
      });
    });
  });

  describe("input", () => {
    it("starts closed as an editable combobox with list autocomplete", () => {
      const { current } = api();
      expect(current().open).toBe(false);
      const input = current().getInputProps();
      expect(input).toMatchObject({
        "data-scope": "combobox",
        "data-slot": "input",
        id: "fruit",
        dir: "ltr",
        type: "text",
        role: "combobox",
        value: "",
        autoComplete: "off",
        autoCorrect: "off",
        spellCheck: false,
        "aria-autocomplete": "list",
        "aria-expanded": false,
        "data-state": "closed",
      });
      for (const key of [
        "aria-controls",
        "aria-activedescendant",
        "aria-required",
        "aria-invalid",
        "aria-describedby",
        "disabled",
        "readOnly",
        "data-disabled",
        "data-readonly",
        "data-invalid",
        "data-required",
      ]) {
        expect(input[key]).toBeUndefined();
      }
    });

    it("never has a name, a native required, or a form: the hidden inputs submit", () => {
      const input = api({ id: "fruit", name: "fruit", form: "checkout", required: true })
        .current()
        .getInputProps();
      expect(input).not.toHaveProperty("name");
      expect(input).not.toHaveProperty("form");
      expect(input.required).toBeUndefined();
      expect(input["aria-required"]).toBe(true);
    });

    it("wires aria-expanded, data-state, and aria-controls to the list once it is rendered", () => {
      const { service, current } = api();
      (current().getInputProps().onClick as () => void)();
      expect(current().open).toBe(true);
      const open = current().getInputProps();
      expect(open["aria-expanded"]).toBe(true);
      expect(open["data-state"]).toBe("open");
      // Open, but the list has not reported that it is in the DOM yet.
      expect(open["aria-controls"]).toBeUndefined();

      service.send({ type: "PART_RENDERED", part: "list", rendered: true });
      expect(current().getInputProps()["aria-controls"]).toBe("fruit:list");
      expect(current().getTriggerProps()["aria-controls"]).toBe("fruit:list");

      service.send({ type: "PART_RENDERED", part: "list", rendered: false });
      expect(current().getInputProps()["aria-controls"]).toBeUndefined();
    });

    it("names the highlighted item with aria-activedescendant while open", () => {
      const { service, current } = api({ id: "fruit", defaultOpen: true });
      service.send({ type: "HIGHLIGHT", value: "apple", source: "keyboard" });
      expect(current().getInputProps()["aria-activedescendant"]).toBe("fruit:item:apple");
      service.send({ type: "HIGHLIGHT", value: null, source: "keyboard" });
      expect(current().getInputProps()["aria-activedescendant"]).toBeUndefined();
    });

    it("drops aria-activedescendant when the list is closed", () => {
      const { service, current } = api({ id: "fruit", defaultOpen: true });
      service.send({ type: "HIGHLIGHT", value: "apple", source: "keyboard" });
      service.send({ type: "CLOSE" });
      expect(current().getInputProps()["aria-activedescendant"]).toBeUndefined();
    });

    it("is natively disabled and marked data-disabled while disabled", () => {
      const input = api({ id: "fruit", disabled: true }).current().getInputProps();
      expect(input.disabled).toBe(true);
      expect(input["data-disabled"]).toBe("");
    });

    it("is natively read-only and marked data-readonly while read-only, and stays enabled", () => {
      const input = api({ id: "fruit", readOnly: true }).current().getInputProps();
      expect(input.readOnly).toBe(true);
      expect(input["data-readonly"]).toBe("");
      expect(input.disabled).toBeUndefined();
    });

    it("emits aria-invalid and data-invalid while invalid", () => {
      const input = api({ id: "fruit", invalid: true }).current().getInputProps();
      expect(input["aria-invalid"]).toBe(true);
      expect(input["data-invalid"]).toBe("");
    });

    it("emits aria-required and data-required while required", () => {
      const input = api({ id: "fruit", required: true }).current().getInputProps();
      expect(input["aria-required"]).toBe(true);
      expect(input["data-required"]).toBe("");
    });
  });

  describe("trigger and clear", () => {
    it("makes the trigger a button out of the tab order that names the popup", () => {
      const trigger = api().current().getTriggerProps();
      expect(trigger).toMatchObject({
        "data-slot": "trigger",
        id: "fruit:trigger",
        type: "button",
        tabIndex: -1,
        "aria-haspopup": "listbox",
        "aria-expanded": false,
        "data-state": "closed",
      });
      expect(trigger.disabled).toBeUndefined();
    });

    it("follows the open state and disables the trigger and the clear button natively", () => {
      const { current } = api({ id: "fruit", defaultOpen: true, disabled: true, readOnly: true });
      const trigger = current().getTriggerProps();
      expect(trigger).toMatchObject({
        "aria-expanded": true,
        "data-state": "open",
        disabled: true,
        "data-disabled": "",
        "data-readonly": "",
      });
      expect(current().getClearProps()).toMatchObject({
        type: "button",
        tabIndex: -1,
        disabled: true,
        "data-disabled": "",
        "data-readonly": "",
      });
    });

    it("is clearable while there is a selection or a text", () => {
      const { service, current } = api();
      expect(current().clearable).toBe(false);
      expect(current().getClearProps()["data-state"]).toBe("closed");
      service.send({ type: "SET_INPUT_VALUE", value: "ap" });
      expect(current().clearable).toBe(true);
      expect(current().getClearProps()["data-state"]).toBe("open");
      service.send({ type: "SET_INPUT_VALUE", value: "" });
      service.send({ type: "SET_VALUE", value: ["apple"] });
      expect(current().clearable).toBe(true);
    });

    it("hides a force-mounted clear button while there is nothing to clear", () => {
      const { service, current } = api();
      expect(current().getClearProps({ forceMount: true }).hidden).toBe(true);
      expect(current().getClearProps().hidden).toBeUndefined();
      service.send({ type: "SET_VALUE", value: ["apple"] });
      expect(current().getClearProps({ forceMount: true }).hidden).toBeUndefined();
    });
  });

  describe("ids", () => {
    it("gives the input the component id and every other part <id>:<part>", () => {
      expect(getComboboxIds({ id: "fruit" })).toEqual({
        control: "fruit:control",
        input: "fruit",
        trigger: "fruit:trigger",
        clear: "fruit:clear",
        positioner: "fruit:positioner",
        content: "fruit:content",
        list: "fruit:list",
        item: "fruit:item",
        "item-text": "fruit:item-text",
        "item-indicator": "fruit:item-indicator",
        empty: "fruit:empty",
        group: "fruit:group",
        label: "fruit:label",
        separator: "fruit:separator",
        hiddenInput: "fruit:hiddenInput",
      });
      expect(getComboboxIds({}).input).toBe("combobox");
    });

    it("identifies items and their texts by value", () => {
      const { current } = api();
      expect(current().getItemProps({ value: "apple" }).id).toBe("fruit:item:apple");
      expect(current().getItemProps({ value: "a b" }).id).toBe("fruit:item:a_20_b");
      expect(current().getItemTextProps({ value: "apple" }).id).toBe("fruit:item-text:apple");
      expect(getComboboxItemId({ id: "fruit" }, "x")).toBe("fruit:item:x");
      expect(getComboboxItemTextId({ id: "fruit" }, "x")).toBe("fruit:item-text:x");
    });

    it("lets ids override single parts, the input included", () => {
      const { current } = api({
        id: "fruit",
        ids: { input: "custom-input", list: "custom-list", control: "custom-control" },
      });
      expect(current().getInputProps().id).toBe("custom-input");
      expect(current().getListProps().id).toBe("custom-list");
      expect(current().getControlProps().id).toBe("custom-control");
      // Items are built from the component id, which a field may replace on the input.
      expect(current().getItemProps({ value: "apple" }).id).toBe("fruit:item:apple");
    });

    it("points aria-controls at an overridden list id", () => {
      const { service, current } = api({ id: "fruit", ids: { list: "custom-list" } });
      service.send({ type: "PART_RENDERED", part: "list", rendered: true });
      expect(current().getInputProps()["aria-controls"]).toBe("custom-list");
    });
  });

  describe("popup", () => {
    it("emits the positioner and content state, side, and align", () => {
      const { service, current } = api({ id: "fruit", side: "right", align: "center" });
      expect(current().getPositionerProps()).toMatchObject({
        "data-state": "closed",
        "data-side": "right",
        "data-align": "center",
        id: "fruit:positioner",
      });
      expect(current().getContentProps()).toMatchObject({
        "data-state": "closed",
        "data-side": "right",
        id: "fruit:content",
      });
      service.send({ type: "OPEN" });
      expect(current().getContentProps()["data-state"]).toBe("open");
    });

    it("uses the measured side and position, without notifying on equal positions", () => {
      const { service, current } = api({ id: "fruit" });
      service.send({ type: "OPEN" });
      service.send({ type: "POSITION", position });
      expect(current().side).toBe("top");
      expect(current().align).toBe("end");
      expect(current().getPositionerProps()["data-side"]).toBe("top");
      expect(current().getPositionerProps().style).toMatchObject({
        position: "fixed",
        transform: "translate3d(10px, 20px, 0)",
        "--kimak-anchor-width": "80px",
        "--kimak-anchor-height": "32px",
        "--kimak-available-width": "300px",
        "--kimak-available-height": "200px",
      });
      const listener = vi.fn();
      service.subscribe(listener);
      service.send({ type: "POSITION", position: { ...position } });
      expect(listener).not.toHaveBeenCalled();
    });

    it("renders the list as a listbox, named by the field's label only when one is given", () => {
      const { current } = api();
      const list = current().getListProps();
      expect(list).toMatchObject({ role: "listbox", id: "fruit:list", "data-slot": "list" });
      expect(list["aria-labelledby"]).toBeUndefined();
      expect(list["aria-multiselectable"]).toBeUndefined();
      expect(list).not.toHaveProperty("tabIndex");
      const labelled = api({ id: "fruit", labelledBy: "field:label", multiple: true })
        .current()
        .getListProps();
      expect(labelled["aria-labelledby"]).toBe("field:label");
      expect(labelled["aria-multiselectable"]).toBe(true);
    });

    it("keeps the popup out of the tab order and gives it no role", () => {
      const content = api().current().getContentProps();
      expect(content).not.toHaveProperty("role");
      expect(content).not.toHaveProperty("tabIndex");
      expect(content).toHaveProperty("onPointerDown");
      expect(content).toHaveProperty("onMouseDown");
    });
  });

  describe("items", () => {
    it("emits the option role, selected state, and no tab stop", () => {
      const { current } = api({ id: "fruit", defaultOpen: true, defaultValue: ["apple"] });
      const selected = current().getItemProps({ value: "apple" });
      expect(selected).toMatchObject({
        "data-slot": "item",
        role: "option",
        "aria-selected": true,
        "data-state": "checked",
        "data-value": "apple",
      });
      // The input keeps focus: no item ever takes it.
      expect(selected).not.toHaveProperty("tabIndex");
      expect(selected["data-highlighted"]).toBeUndefined();
      const other = current().getItemProps({ value: "pear" });
      expect(other).toMatchObject({ "aria-selected": false, "data-state": "unchecked" });
    });

    it("does not highlight anything while the list is closed", () => {
      const { service, current } = api({ id: "fruit", defaultOpen: true });
      service.send({ type: "HIGHLIGHT", value: "apple", source: "keyboard" });
      expect(current().getItemProps({ value: "apple" })["data-highlighted"]).toBe("");
      service.send({ type: "CLOSE" });
      expect(current().getItemProps({ value: "apple" })["data-highlighted"]).toBeUndefined();
    });

    it("marks a disabled item with aria-disabled and data-disabled", () => {
      const item = api().current().getItemProps({ value: "plum", disabled: true });
      expect(item["aria-disabled"]).toBe(true);
      expect(item["data-disabled"]).toBe("");
      const enabled = api().current().getItemProps({ value: "plum" });
      expect(enabled["aria-disabled"]).toBeUndefined();
      expect(enabled["data-disabled"]).toBeUndefined();
    });

    it("selects several items with multiple", () => {
      const { current } = api({ id: "fruit", multiple: true, defaultValue: ["apple", "pear"] });
      expect(current().getItemProps({ value: "apple" })["aria-selected"]).toBe(true);
      expect(current().getItemProps({ value: "pear" })["aria-selected"]).toBe(true);
      expect(current().getItemProps({ value: "plum" })["aria-selected"]).toBe(false);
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
      expect(current().getGroupProps({ labelId: "berries" })).toMatchObject({ role: "group" });
      expect(current().getGroupProps({ labelId: "berries" })["aria-labelledby"]).toBeUndefined();
      const label = document.createElement("div");
      (current().getLabelProps({ id: "berries" }).ref as (node: HTMLElement | null) => void)(label);
      expect(service.getSnapshot().context.labels.has("berries")).toBe(true);
      expect(current().getGroupProps({ labelId: "berries" })["aria-labelledby"]).toBe("berries");
      expect(current().getLabelProps({ id: "berries" }).id).toBe("berries");
    });

    it("hides the separator from assistive technology and gives it no role", () => {
      const separator = api().current().getSeparatorProps();
      expect(separator["aria-hidden"]).toBe(true);
      expect(separator).not.toHaveProperty("role");
    });
  });

  describe("empty", () => {
    it("is empty only while the list is rendered and holds no items", () => {
      const { service, current } = api({ id: "fruit", defaultOpen: true });
      expect(current().empty).toBe(false);
      service.send({ type: "ITEMS", count: 0, entries: [] });
      // The count is known, but the list is not rendered: there is nothing to be empty.
      expect(current().empty).toBe(false);
      service.send({ type: "PART_RENDERED", part: "list", rendered: true });
      expect(current().empty).toBe(true);
      service.send({ type: "ITEMS", count: 2, entries: [] });
      expect(current().empty).toBe(false);
    });

    it("forgets the count when the list unmounts", () => {
      const { service, current } = api({ id: "fruit", defaultOpen: true });
      service.send({ type: "PART_RENDERED", part: "list", rendered: true });
      service.send({ type: "ITEMS", count: 0, entries: [] });
      service.send({ type: "PART_RENDERED", part: "list", rendered: false });
      expect(service.getSnapshot().context.itemCount).toBeNull();
      service.send({ type: "PART_RENDERED", part: "list", rendered: true });
      expect(current().empty).toBe(false);
    });

    it("has a presence state, and is hidden while force-mounted and not empty", () => {
      const { service, current } = api({ id: "fruit", defaultOpen: true });
      service.send({ type: "PART_RENDERED", part: "list", rendered: true });
      expect(current().getEmptyProps()).toMatchObject({
        "data-slot": "empty",
        id: "fruit:empty",
        "data-state": "closed",
      });
      expect(current().getEmptyProps({ forceMount: true }).hidden).toBe(true);
      service.send({ type: "ITEMS", count: 0, entries: [] });
      expect(current().getEmptyProps()["data-state"]).toBe("open");
      expect(current().getEmptyProps({ forceMount: true }).hidden).toBeUndefined();
    });
  });

  describe("value", () => {
    it("is always an array, empty by default", () => {
      expect(api().current().value).toEqual([]);
      expect(api({ id: "fruit", multiple: true }).current().value).toEqual([]);
      expect(api({ id: "fruit", defaultValue: ["apple"] }).current().value).toEqual(["apple"]);
    });

    it("holds the uncontrolled value and reports onValueChange once per change", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "fruit", onValueChange });
      service.send({ type: "SELECT", value: "apple" });
      service.send({ type: "SELECT", value: "apple" });
      expect(current().value).toEqual(["apple"]);
      expect(onValueChange).toHaveBeenCalledTimes(1);
      expect(onValueChange).toHaveBeenLastCalledWith(["apple"]);
    });

    it("replaces the value without multiple, and toggles it with multiple", () => {
      const single = api({ id: "fruit" });
      single.service.send({ type: "SELECT", value: "apple" });
      single.service.send({ type: "SELECT", value: "pear" });
      expect(single.current().value).toEqual(["pear"]);

      const onValueChange = vi.fn();
      const multiple = api({ id: "fruit", multiple: true, onValueChange });
      multiple.service.send({ type: "SELECT", value: "apple" });
      multiple.service.send({ type: "SELECT", value: "pear" });
      expect(multiple.current().value).toEqual(["apple", "pear"]);
      multiple.service.send({ type: "SELECT", value: "apple" });
      expect(multiple.current().value).toEqual(["pear"]);
      expect(onValueChange).toHaveBeenLastCalledWith(["pear"]);
    });

    it("follows the controlled value and only requests changes", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ id: "fruit", value: ["apple"], onValueChange });
      service.send({ type: "SELECT", value: "pear" });
      expect(onValueChange).toHaveBeenCalledWith(["pear"]);
      expect(current().value).toEqual(["apple"]);
      service.setProps({ id: "fruit", value: ["pear"], onValueChange });
      expect(current().value).toEqual(["pear"]);
    });

    it("does not call onValueChange for an equal array", () => {
      const onValueChange = vi.fn();
      const { service } = api({ id: "fruit", value: ["apple"], onValueChange });
      service.send({ type: "SET_VALUE", value: ["apple"] });
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("sets the value programmatically, also while disabled or read-only, without recording a user change", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({
        id: "fruit",
        disabled: true,
        readOnly: true,
        onValueChange,
      });
      current().setValue(["pear"]);
      expect(current().value).toEqual(["pear"]);
      expect(onValueChange).toHaveBeenCalledWith(["pear"]);
      expect(service.getSnapshot().context.lastChange).toBeNull();
    });

    it("records each user choice as a new object, also when a controlled parent keeps its value", () => {
      const { service } = api({ id: "fruit", value: ["apple"], onValueChange: vi.fn() });
      service.send({ type: "SELECT", value: "pear" });
      const first = service.getSnapshot().context.lastChange;
      expect(first).toEqual({ value: ["pear"] });
      service.send({ type: "SELECT", value: "pear" });
      expect(service.getSnapshot().context.lastChange).not.toBe(first);
    });

    it("ignores a user choice while disabled or read-only", () => {
      const onValueChange = vi.fn();
      for (const flag of [{ disabled: true }, { readOnly: true }]) {
        const { service, current } = api({ id: "fruit", ...flag, onValueChange });
        service.send({ type: "SELECT", value: "apple" });
        service.send({ type: "REMOVE_LAST" });
        service.send({ type: "CLEAR", value: true });
        expect(current().value).toEqual([]);
      }
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("restores the initial value and text on reset and reports both", () => {
      const onValueChange = vi.fn();
      const onInputValueChange = vi.fn();
      const { service, current } = api({
        id: "fruit",
        defaultValue: ["apple"],
        items: fruits,
        onValueChange,
        onInputValueChange,
      });
      service.send({ type: "SELECT", value: "pear" });
      service.send({ type: "RESET" });
      expect(current().value).toEqual(["apple"]);
      expect(current().inputValue).toBe("Apple");
      expect(onValueChange).toHaveBeenLastCalledWith(["apple"]);
      expect(onInputValueChange).toHaveBeenLastCalledWith("Apple");
      expect(service.getSnapshot().context.initialValue).toEqual(["apple"]);
    });

    it("restores the controlled value a combobox was created with", () => {
      const { service } = api({ id: "fruit", value: ["pear"], onValueChange: vi.fn() });
      expect(service.getSnapshot().context.initialValue).toEqual(["pear"]);
    });

    it("does not trim a controlled array that is longer than one without multiple", () => {
      expect(api({ id: "fruit", value: ["a", "b"] }).current().value).toEqual(["a", "b"]);
    });
  });

  describe("input value", () => {
    it("starts empty, or with the label of the selected option", () => {
      expect(api().current().inputValue).toBe("");
      expect(api({ id: "fruit", defaultValue: ["apple"] }).current().inputValue).toBe("apple");
      expect(
        api({ id: "fruit", defaultValue: ["apple"], items: fruits }).current().inputValue,
      ).toBe("Apple");
      expect(
        api({ id: "fruit", defaultValue: ["apple"], multiple: true, items: fruits }).current()
          .inputValue,
      ).toBe("");
    });

    it("starts from defaultInputValue, which wins over the label", () => {
      const { current } = api({
        id: "fruit",
        defaultInputValue: "ap",
        defaultValue: ["apple"],
        items: fruits,
      });
      expect(current().inputValue).toBe("ap");
      expect(current().getInputProps().value).toBe("ap");
    });

    it("reports onInputValueChange once per change", () => {
      const onInputValueChange = vi.fn();
      const { service, current } = api({ id: "fruit", onInputValueChange });
      service.send({ type: "INPUT", value: "a" });
      service.send({ type: "INPUT", value: "a" });
      service.send({ type: "INPUT", value: "ap" });
      expect(current().inputValue).toBe("ap");
      expect(onInputValueChange).toHaveBeenCalledTimes(2);
      expect(onInputValueChange).toHaveBeenLastCalledWith("ap");
    });

    it("follows the controlled text and only requests changes", () => {
      const onInputValueChange = vi.fn();
      const { service, current } = api({ id: "fruit", inputValue: "ap", onInputValueChange });
      service.send({ type: "INPUT", value: "app" });
      expect(onInputValueChange).toHaveBeenCalledWith("app");
      expect(current().inputValue).toBe("ap");
      expect(current().getInputProps().value).toBe("ap");
      service.setProps({ id: "fruit", inputValue: "app", onInputValueChange });
      expect(current().inputValue).toBe("app");
      expect(
        getComboboxInputValue(service.getSnapshot().context, service.getSnapshot().props),
      ).toBe("app");
    });

    it("sets the text programmatically, also while disabled or read-only", () => {
      const { current } = api({ id: "fruit", disabled: true, readOnly: true });
      current().setInputValue("pear");
      expect(current().inputValue).toBe("pear");
    });

    it("ignores typing while disabled or read-only", () => {
      for (const flag of [{ disabled: true }, { readOnly: true }]) {
        const { service, current } = api({ id: "fruit", ...flag });
        service.send({ type: "INPUT", value: "a" });
        expect(current().inputValue).toBe("");
        expect(current().open).toBe(false);
      }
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
      expect(isComboboxOpen(service.getSnapshot().context, service.getSnapshot().props)).toBe(true);
      current().setOpen(false);
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
      expect(current().open).toBe(true);
    });

    it("keeps the highlight of a controlled list that refuses to close", () => {
      const { service, current } = api({ id: "fruit", open: true, onOpenChange: vi.fn() });
      service.send({ type: "HIGHLIGHT", value: "apple", source: "keyboard" });
      service.send({ type: "CLOSE" });
      expect(current().highlightedValue).toBe("apple");
    });

    it("does not open while disabled or read-only", () => {
      const onOpenChange = vi.fn();
      for (const flag of [{ disabled: true }, { readOnly: true }]) {
        const { service, current } = api({ id: "fruit", ...flag, onOpenChange });
        service.send({ type: "OPEN" });
        service.send({ type: "TOGGLE" });
        service.send({ type: "FOCUS" });
        current().setOpen(true);
        expect(current().open).toBe(false);
      }
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it("opens with an entry, and clears it and the highlight on close", () => {
      const { service } = api({ id: "fruit" });
      service.send({ type: "OPEN", entry: "last" });
      expect(service.getSnapshot().context.entry).toBe("last");
      service.send({ type: "HIGHLIGHT", value: "apple", source: "keyboard" });
      expect(service.getSnapshot().context.entry).toBeNull();
      service.send({ type: "CLOSE" });
      expect(service.getSnapshot().context.highlightedValue).toBeNull();
      service.send({ type: "OPEN" });
      expect(service.getSnapshot().context.entry).toBe("selected");
      expect(service.getSnapshot().context.highlightedValue).toBeNull();
    });

    it("closes the list when an item is chosen without multiple, and keeps it open with it", () => {
      const single = api({ id: "fruit", defaultOpen: true });
      single.service.send({ type: "SELECT", value: "apple" });
      expect(single.current().open).toBe(false);
      const multiple = api({ id: "fruit", defaultOpen: true, multiple: true });
      multiple.service.send({ type: "SELECT", value: "apple" });
      expect(multiple.current().open).toBe(true);
    });

    it("closes on select by closeOnSelect, whatever multiple says", () => {
      expect(shouldCloseOnSelect({})).toBe(true);
      expect(shouldCloseOnSelect({ multiple: true })).toBe(false);
      expect(shouldCloseOnSelect({ multiple: true, closeOnSelect: true })).toBe(true);
      expect(shouldCloseOnSelect({ closeOnSelect: false })).toBe(false);
      const { service, current } = api({ id: "fruit", defaultOpen: true, closeOnSelect: false });
      service.send({ type: "SELECT", value: "apple" });
      expect(current().open).toBe(true);
    });

    it("clears the highlight of an item that leaves the DOM", () => {
      const { service, current } = api({ id: "fruit", defaultOpen: true });
      service.send({ type: "HIGHLIGHT", value: "apple", source: "keyboard" });
      service.send({ type: "ITEM_RENDERED", value: "pear", rendered: false });
      expect(current().highlightedValue).toBe("apple");
      service.send({ type: "ITEM_RENDERED", value: "apple", rendered: true });
      expect(current().highlightedValue).toBe("apple");
      service.send({ type: "ITEM_RENDERED", value: "apple", rendered: false });
      expect(current().highlightedValue).toBeNull();
    });
  });

  describe("text and value rules", () => {
    it("sets the text to the label of the chosen item without multiple, and closes", () => {
      const { service, current } = api({ id: "fruit", defaultOpen: true });
      service.send({ type: "INPUT", value: "pe" });
      service.send({ type: "SELECT", value: "pear", label: "Pear" });
      expect(current().value).toEqual(["pear"]);
      expect(current().inputValue).toBe("Pear");
      expect(current().open).toBe(false);
      expect(current().filtering).toBe(false);
    });

    it("empties the text and keeps the list open when an item is chosen with multiple", () => {
      const { service, current } = api({ id: "fruit", defaultOpen: true, multiple: true });
      service.send({ type: "INPUT", value: "pe" });
      service.send({ type: "HIGHLIGHT", value: "pear", source: "keyboard" });
      service.send({ type: "SELECT", value: "pear", label: "Pear" });
      expect(current().value).toEqual(["pear"]);
      expect(current().inputValue).toBe("");
      expect(current().open).toBe(true);
      expect(current().filtering).toBe(false);
      // The highlight stays on the item that was chosen.
      expect(current().highlightedValue).toBe("pear");
    });

    it("snaps the text back to the label of the selection when the list closes without a choice", () => {
      const { service, current } = api({
        id: "fruit",
        defaultValue: ["apple"],
        defaultOpen: true,
        items: fruits,
      });
      service.send({ type: "INPUT", value: "xyz" });
      service.send({ type: "CLOSE" });
      expect(current().inputValue).toBe("Apple");
      expect(current().value).toEqual(["apple"]);
    });

    it("empties the text when nothing is selected and the list closes", () => {
      const { service, current } = api({ id: "fruit", defaultOpen: true });
      service.send({ type: "INPUT", value: "xyz" });
      service.send({ type: "CLOSE" });
      expect(current().inputValue).toBe("");
    });

    it("empties the search text of a multiple combobox when the list closes", () => {
      const { service, current } = api({
        id: "fruit",
        defaultOpen: true,
        multiple: true,
        defaultValue: ["apple"],
      });
      service.send({ type: "INPUT", value: "xyz" });
      service.send({ type: "CLOSE" });
      expect(current().inputValue).toBe("");
      expect(current().value).toEqual(["apple"]);
    });

    it("clears a single value when focus leaves with an empty text", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({
        id: "fruit",
        defaultValue: ["apple"],
        items: fruits,
        onValueChange,
      });
      service.send({ type: "FOCUS" });
      service.send({ type: "INPUT", value: "" });
      expect(current().value).toEqual(["apple"]);
      service.send({ type: "BLUR" });
      expect(current().value).toEqual([]);
      expect(current().inputValue).toBe("");
      expect(onValueChange).toHaveBeenLastCalledWith([]);
      expect(service.getSnapshot().context.lastChange).toEqual({ value: [] });
    });

    it("keeps the value when the list closes with an empty text but focus does not leave", () => {
      const { service, current } = api({ id: "fruit", defaultValue: ["apple"], items: fruits });
      service.send({ type: "INPUT", value: "" });
      service.send({ type: "CLOSE" });
      expect(current().value).toEqual(["apple"]);
      expect(current().inputValue).toBe("Apple");
    });

    it("clears the value when the list closes because focus is leaving with an empty text", () => {
      const { service, current } = api({ id: "fruit", defaultValue: ["apple"], items: fruits });
      service.send({ type: "INPUT", value: "" });
      service.send({ type: "CLOSE", leaving: true });
      expect(current().value).toEqual([]);
    });

    it("does not clear a value whose label is empty", () => {
      const { service, current } = api({
        id: "fruit",
        defaultValue: ["x"],
        items: [{ value: "x", label: "" }],
      });
      service.send({ type: "BLUR" });
      expect(current().value).toEqual(["x"]);
    });

    it("settles the text on blur even when the list was already closed", () => {
      const { service, current } = api({ id: "fruit", defaultValue: ["apple"], items: fruits });
      service.send({ type: "SET_INPUT_VALUE", value: "junk" });
      service.send({ type: "BLUR" });
      expect(current().inputValue).toBe("Apple");
    });

    it("leaves a controlled parent in charge of the text it refuses", () => {
      const onInputValueChange = vi.fn();
      const { service, current } = api({
        id: "fruit",
        inputValue: "ap",
        defaultValue: ["apple"],
        items: fruits,
        onInputValueChange,
      });
      service.send({ type: "BLUR" });
      expect(onInputValueChange).toHaveBeenCalledWith("Apple");
      expect(current().inputValue).toBe("ap");
    });

    it("removes the last value with REMOVE_LAST and reports it as a user change", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({
        id: "fruit",
        multiple: true,
        defaultValue: ["apple", "pear"],
        onValueChange,
      });
      service.send({ type: "REMOVE_LAST" });
      expect(current().value).toEqual(["apple"]);
      expect(onValueChange).toHaveBeenLastCalledWith(["apple"]);
      expect(service.getSnapshot().context.lastChange).toEqual({ value: ["apple"] });
      service.send({ type: "REMOVE_LAST" });
      service.send({ type: "REMOVE_LAST" });
      expect(current().value).toEqual([]);
    });

    it("clears the text and the value with CLEAR, or only the text", () => {
      const both = api({ id: "fruit", defaultValue: ["apple"], items: fruits });
      both.service.send({ type: "CLEAR", value: true });
      expect(both.current().value).toEqual([]);
      expect(both.current().inputValue).toBe("");
      const textOnly = api({ id: "fruit", defaultValue: ["apple"], items: fruits });
      textOnly.service.send({ type: "CLEAR", value: false });
      expect(textOnly.current().value).toEqual(["apple"]);
      expect(textOnly.current().inputValue).toBe("");
    });

    it("follows the label of the selection when the value changes from outside, unless the user is typing", () => {
      const { service, current } = api({ id: "fruit", items: fruits });
      service.send({ type: "SET_VALUE", value: ["pear"] });
      service.send({ type: "SYNC_INPUT" });
      expect(current().inputValue).toBe("Pear");
      service.send({ type: "INPUT", value: "p" });
      service.send({ type: "SET_VALUE", value: ["apple"] });
      service.send({ type: "SYNC_INPUT" });
      expect(current().inputValue).toBe("p");
    });
  });

  describe("highlight and filtering", () => {
    it("starts filtering when the user types, and stops when the list opens without typing", () => {
      const { service, current } = api();
      service.send({ type: "INPUT", value: "a" });
      expect(current().filtering).toBe(true);
      expect(current().open).toBe(true);
      service.send({ type: "CLOSE" });
      expect(current().filtering).toBe(false);
      service.send({ type: "INPUT", value: "ap" });
      service.send({ type: "SELECT", value: "apple", label: "Apple" });
      expect(current().filtering).toBe(false);
      service.send({ type: "INPUT", value: "x" });
      service.send({ type: "CLOSE" });
      service.send({ type: "OPEN" });
      expect(current().filtering).toBe(false);
    });

    it("keeps filtering when a list that is already open is typed into again", () => {
      const { service, current } = api({ id: "fruit", defaultOpen: true });
      service.send({ type: "INPUT", value: "a" });
      service.send({ type: "INPUT", value: "ap" });
      expect(current().filtering).toBe(true);
    });

    it("asks for the first item after typing with autoHighlight, and for none without it", () => {
      const on = api();
      on.service.send({ type: "INPUT", value: "a" });
      expect(on.service.getSnapshot().context.entry).toBe("auto");
      expect(on.service.getSnapshot().context.highlightedValue).toBeNull();
      const off = api({ id: "fruit", autoHighlight: false });
      off.service.send({ type: "INPUT", value: "a" });
      expect(off.service.getSnapshot().context.entry).toBeNull();
    });

    it("counts every user edit, so an effect can tell that the text changed", () => {
      const { service } = api();
      service.send({ type: "INPUT", value: "a" });
      service.send({ type: "INPUT", value: "ab" });
      expect(service.getSnapshot().context.edits).toBe(2);
      service.send({ type: "SET_INPUT_VALUE", value: "abc" });
      expect(service.getSnapshot().context.edits).toBe(2);
    });

    it("keeps an auto entry while the entry applies, and ends it when the user moves the highlight", () => {
      const { service } = api();
      service.send({ type: "INPUT", value: "a" });
      service.send({ type: "HIGHLIGHT", value: "apple", source: "entry" });
      expect(service.getSnapshot().context.entry).toBe("auto");
      service.send({ type: "HIGHLIGHT", value: "avocado", source: "keyboard" });
      expect(service.getSnapshot().context.entry).toBeNull();
    });

    it("uses up an entry that is not auto once it applied", () => {
      const { service } = api();
      service.send({ type: "OPEN", entry: "first" });
      service.send({ type: "HIGHLIGHT", value: "apple", source: "entry" });
      expect(service.getSnapshot().context.entry).toBeNull();
      expect(service.getSnapshot().context.highlightSource).toBe("entry");
    });

    it("records what set the highlight and forgets it with the highlight", () => {
      const { service } = api({ id: "fruit", defaultOpen: true });
      service.send({ type: "HIGHLIGHT", value: "apple", source: "pointer" });
      expect(service.getSnapshot().context.highlightSource).toBe("pointer");
      service.send({ type: "HIGHLIGHT", value: null, source: "pointer" });
      expect(service.getSnapshot().context.highlightSource).toBeNull();
    });
  });

  describe("labels", () => {
    it("takes the label of the items prop first, then the text last seen, then the value", () => {
      const { service, current } = api({ id: "fruit", items: fruits });
      expect(current().getValueLabel("apple")).toBe("Apple");
      expect(current().getValueLabel("kiwi")).toBe("kiwi");
      service.send({ type: "ITEMS", entries: [["kiwi", "Kiwi"]] });
      expect(current().getValueLabel("kiwi")).toBe("Kiwi");
      // The text seen in the DOM does not override the label the consumer gave.
      service.send({ type: "ITEMS", entries: [["apple", "An apple"]] });
      expect(current().getValueLabel("apple")).toBe("Apple");
    });

    it("keeps the seen text after the list closes and its items unmount", () => {
      const { service, current } = api({ id: "fruit", defaultOpen: true, defaultValue: ["kiwi"] });
      service.send({ type: "ITEMS", count: 1, entries: [["kiwi", "Kiwi"]] });
      service.send({ type: "ITEM_RENDERED", value: "kiwi", rendered: false });
      service.send({ type: "PART_RENDERED", part: "list", rendered: false });
      service.send({ type: "INPUT", value: "k" });
      service.send({ type: "CLOSE" });
      expect(current().inputValue).toBe("Kiwi");
    });

    it("takes the text of the item that was chosen", () => {
      const { service, current } = api({ id: "fruit", defaultOpen: true });
      service.send({ type: "SELECT", value: "pear", label: "Pear" });
      expect(current().getValueLabel("pear")).toBe("Pear");
      expect(current().inputValue).toBe("Pear");
    });

    it("notifies once for a batch of texts, and not at all when none changed", () => {
      const { service } = api({ id: "fruit" });
      const listener = vi.fn();
      service.subscribe(listener);
      const entries = [
        ["apple", "Apple"],
        ["pear", "Pear"],
      ] as const;
      service.send({ type: "ITEMS", count: 2, entries });
      service.send({ type: "ITEMS", count: 2, entries });
      expect(listener).toHaveBeenCalledTimes(1);
      expect(service.getSnapshot().context.itemTexts.get("pear")).toBe("Pear");
    });

    it("reads the label from the items prop for a controlled value", () => {
      const context = createComboboxMachine({ id: "fruit" }).getSnapshot().context;
      expect(getComboboxValueLabel(context, { items: fruits }, "pear")).toBe("Pear");
      expect(getComboboxValue(context, { value: ["pear"] })).toEqual(["pear"]);
      expect(getComboboxSettledText(context, { value: ["pear"], items: fruits })).toBe("Pear");
      expect(getComboboxSettledText(context, { value: ["pear"], multiple: true })).toBe("");
    });

    it("reports the text of an item text part as it mounts, for a selected value only", () => {
      const { service, current } = api({ id: "fruit", defaultValue: ["apple"] });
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
      expect(current().getValueLabel("apple")).toBe("Apple");
      expect(service.getSnapshot().context.itemTexts.get("apple")).toBe("Apple");
    });
  });

  describe("hidden inputs", () => {
    it("emits one visually hidden main input with the value, and the form attributes, and no id", () => {
      const input = api({
        id: "fruit",
        name: "fruit",
        form: "checkout",
        defaultValue: ["apple"],
        required: true,
      })
        .current()
        .getHiddenInputProps();
      expect(input).toMatchObject({
        "data-scope": "combobox",
        "data-slot": "hiddenInput",
        type: "text",
        name: "fruit",
        form: "checkout",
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

    it("renders no named input per value without multiple", () => {
      expect(api({ id: "fruit", defaultValue: ["apple"] }).current().hiddenInputValues).toEqual([]);
    });

    it("renders one named input per selected value with multiple, and leaves the main one unnamed", () => {
      const { current } = api({
        id: "fruit",
        name: "fruit",
        form: "checkout",
        multiple: true,
        required: true,
        defaultValue: ["apple", "pear"],
      });
      expect(current().hiddenInputValues).toEqual(["apple", "pear"]);
      const apple = current().getHiddenInputProps({ value: "apple" });
      expect(apple).toMatchObject({
        "data-slot": "hiddenInput",
        type: "text",
        name: "fruit",
        form: "checkout",
        value: "apple",
        readOnly: true,
        tabIndex: -1,
        "aria-hidden": true,
      });
      expect(apple).not.toHaveProperty("id");
      expect(apple).not.toHaveProperty("required");
      expect(apple).not.toHaveProperty("ref");
      const main = current().getHiddenInputProps();
      expect(main.name).toBeUndefined();
      expect(main.required).toBe(true);
      expect(main.defaultValue).toBe("apple,pear");
    });

    it("is disabled while the combobox is, so it is left out of the form", () => {
      const { current } = api({ id: "fruit", disabled: true, multiple: true, defaultValue: ["a"] });
      expect(current().getHiddenInputProps().disabled).toBe(true);
      expect(current().getHiddenInputProps({ value: "a" }).disabled).toBe(true);
    });

    it("keeps the default value of the first render when the value changes", () => {
      const { service, current } = api({ id: "fruit", defaultValue: ["apple"] });
      service.send({ type: "SET_VALUE", value: ["pear"] });
      expect(current().getHiddenInputProps().defaultValue).toBe("apple");
    });

    it("serializes the value for the main input", () => {
      expect(getComboboxHiddenValue([], false)).toBe("");
      expect(getComboboxHiddenValue(["a", "b"], false)).toBe("a");
      expect(getComboboxHiddenValue([], true)).toBe("");
      expect(getComboboxHiddenValue(["a", "b"], true)).toBe("a,b");
    });
  });

  it("applies the defaults of the behavior props", () => {
    expect(comboboxDefaults).toEqual({
      multiple: false,
      defaultValue: [],
      defaultInputValue: "",
      autoHighlight: true,
      openOnFocus: false,
      openOnClick: true,
      loopFocus: true,
      side: "bottom",
      align: "start",
      sideOffset: 4,
      alignOffset: 0,
      collisionPadding: 8,
      closeOnEscape: true,
    });
  });

  it("emits the kernel prop dialect adapters must remap", () => {
    const { current } = api();
    const input = current().getInputProps();
    for (const key of ["onKeyDown", "onInput", "onFocus", "onBlur", "onClick", "ref", "value"]) {
      expect(input).toHaveProperty(key);
    }
    const control = current().getControlProps();
    for (const key of ["onPointerDown", "onMouseDown", "ref"]) {
      expect(control).toHaveProperty(key);
    }
    const trigger = current().getTriggerProps();
    for (const key of ["onClick", "onPointerDown", "onMouseDown", "ref"]) {
      expect(trigger).toHaveProperty(key);
    }
    const item = current().getItemProps({ value: "apple" });
    for (const key of ["onClick", "onPointerMove", "onPointerLeave", "ref"]) {
      expect(item).toHaveProperty(key);
    }
    // No item takes focus, so there is no focus handler to remap.
    expect(item).not.toHaveProperty("onFocus");
    expect(current().getPositionerProps()).toHaveProperty("style");
    expect(current().getHiddenInputProps()).toHaveProperty("defaultValue");
    expect(current().getHiddenInputProps()).toHaveProperty("ref");
  });

  it("keeps the same handler identities across connect calls", () => {
    const { current } = api();
    const input = current().getInputProps();
    for (const key of ["onKeyDown", "onInput", "onFocus", "onBlur", "onClick", "ref"]) {
      expect(current().getInputProps()[key]).toBe(input[key]);
    }
    const control = current().getControlProps();
    for (const key of ["onPointerDown", "onMouseDown", "ref"]) {
      expect(current().getControlProps()[key]).toBe(control[key]);
    }
    const trigger = current().getTriggerProps();
    for (const key of ["onClick", "onPointerDown", "onMouseDown", "ref"]) {
      expect(current().getTriggerProps()[key]).toBe(trigger[key]);
    }
    const clear = current().getClearProps();
    for (const key of ["onClick", "onPointerDown", "onMouseDown", "ref"]) {
      expect(current().getClearProps()[key]).toBe(clear[key]);
    }
    const content = current().getContentProps();
    for (const key of ["onPointerDown", "onMouseDown", "ref"]) {
      expect(current().getContentProps()[key]).toBe(content[key]);
    }
    const item = current().getItemProps({ value: "apple" });
    for (const key of ["onClick", "onPointerMove", "onPointerLeave", "ref"]) {
      expect(current().getItemProps({ value: "apple" })[key]).toBe(item[key]);
    }
    expect(current().getHiddenInputProps().ref).toBe(current().getHiddenInputProps().ref);
    expect(current().getListProps().ref).toBe(current().getListProps().ref);
  });

  it("shares one set of handlers between all items, so an item getter allocates no listener", () => {
    const { current } = api();
    const first = current().getItemProps({ value: "apple" });
    const second = current().getItemProps({ value: "pear", disabled: true, textValue: "Pea" });
    for (const key of ["onClick", "onPointerMove", "onPointerLeave"]) {
      expect(second[key]).toBe(first[key]);
    }
    expect(second.ref).not.toBe(first.ref);
  });

  describe("item slices", () => {
    const slices = (service: ReturnType<typeof api>["service"]) =>
      ["apple", "pear", "plum"].map((value) =>
        selectComboboxItemState(service.getSnapshot(), value),
      );

    it("changes only for the two items involved when the highlight moves", () => {
      const { service } = api({ id: "fruit", defaultOpen: true });
      const first = slices(service);
      service.send({ type: "HIGHLIGHT", value: "apple", source: "keyboard" });
      const second = slices(service);
      expect(second[0]).toEqual({ selected: false, highlighted: true });
      expect(second[1]).toEqual(first[1]);
      expect(second[2]).toEqual(first[2]);
      service.send({ type: "HIGHLIGHT", value: "pear", source: "keyboard" });
      const third = slices(service);
      expect(third).toEqual([
        { selected: false, highlighted: false },
        { selected: false, highlighted: true },
        { selected: false, highlighted: false },
      ]);
      expect(third[2]).toEqual(second[2]);
    });

    it("changes only for the items involved when another value is selected", () => {
      const { service } = api({ id: "fruit", defaultValue: ["apple"] });
      const before = slices(service);
      expect(before[0]).toEqual({ selected: true, highlighted: false });
      service.send({ type: "SET_VALUE", value: ["pear"] });
      const after = slices(service);
      expect(after[0]).toEqual({ selected: false, highlighted: false });
      expect(after[1]).toEqual({ selected: true, highlighted: false });
      expect(after[2]).toEqual(before[2]);
    });

    it("selects several items with multiple, one change at a time", () => {
      const { service } = api({ id: "fruit", multiple: true });
      service.send({ type: "SELECT", value: "apple" });
      service.send({ type: "SELECT", value: "pear" });
      expect(slices(service).map((slice) => slice.selected)).toEqual([true, true, false]);
    });

    it("never selects an item while nothing is selected", () => {
      const { service } = api({ id: "fruit" });
      expect(selectComboboxItemState(service.getSnapshot(), "").selected).toBe(false);
    });

    it("builds item props from the slice, the item's options, and the id only", () => {
      const { service, current } = api({ id: "fruit", defaultOpen: true });
      const before = current().getItemProps({ value: "plum" });
      service.send({ type: "HIGHLIGHT", value: "apple", source: "keyboard" });
      service.send({ type: "POSITION", position });
      service.send({ type: "PART_RENDERED", part: "list", rendered: true });
      service.send({ type: "ITEMS", count: 3, entries: [["apple", "Apple"]] });
      service.send({ type: "INPUT", value: "a" });
      service.send({ type: "FOCUS" });
      const after = current().getItemProps({ value: "plum" });
      const { ref: _beforeRef, ...beforeRest } = before;
      const { ref: _afterRef, ...afterRest } = after;
      expect(afterRest).toEqual(beforeRest);
    });
  });
});
