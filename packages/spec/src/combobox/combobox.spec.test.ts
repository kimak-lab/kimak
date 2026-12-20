import { describe, expect, it } from "vitest";
import { fieldStateDataAttrs } from "../field/field.parts.js";
import { selectSizes } from "../select/select.look.js";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { comboboxAnatomy } from "./combobox.anatomy.js";
import {
  comboboxControlAttrs,
  comboboxItemAttrs,
  comboboxLook,
  comboboxSizes,
} from "./combobox.look.js";
import { comboboxItemStates, comboboxOpenStates } from "./combobox.parts.js";
import { comboboxSpec } from "./combobox.spec.js";

const { parts } = comboboxSpec;

describe("comboboxSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(comboboxSpec, comboboxAnatomy);
  });

  it("names every part in anatomy order and scopes the selectors to the combobox", () => {
    expect(comboboxAnatomy.parts).toEqual([
      "control",
      "input",
      "trigger",
      "clear",
      "positioner",
      "content",
      "list",
      "item",
      "item-text",
      "item-indicator",
      "empty",
      "group",
      "label",
      "separator",
      "hiddenInput",
    ]);
    expect(comboboxAnatomy["item-text"].selector).toBe(
      '[data-scope="combobox"][data-slot="item-text"]',
    );
    expect(comboboxAnatomy.hiddenInput.selector).toBe(
      '[data-scope="combobox"][data-slot="hiddenInput"]',
    );
  });

  it("leaves no part to the adapter: the machine emits every one of them", () => {
    expect(Object.values(parts).filter((part) => "owner" in part)).toEqual([]);
  });

  it("makes the input a native text input with role combobox that opens a listbox", () => {
    expect(parts.input.tag).toBe("input");
    expect(parts.input.role).toBe("combobox");
    expect(parts.input.ariaAttrs).toEqual([
      "aria-autocomplete",
      "aria-expanded",
      "aria-controls",
      "aria-activedescendant",
      "aria-required",
      "aria-invalid",
      "aria-describedby",
    ]);
    expect(parts.list.role).toBe("listbox");
    expect(parts.list.ariaAttrs).toEqual(["aria-labelledby", "aria-multiselectable"]);
    // The popup surface is not the listbox: the empty message sits next to the list.
    expect(parts.content).not.toHaveProperty("role");
    expect(parts.empty).not.toHaveProperty("role");
  });

  it("gives the buttons their popup aria and keeps them out of the tab order by contract", () => {
    expect(parts.trigger.tag).toBe("button");
    expect(parts.trigger.ariaAttrs).toEqual(["aria-haspopup", "aria-expanded", "aria-controls"]);
    expect(parts.clear.tag).toBe("button");
    expect(parts.trigger.description).toContain("out of the tab order");
    expect(parts.clear.description).toContain("out of the tab order");
  });

  it("gives the list parts their roles", () => {
    expect(parts.item).toMatchObject({ role: "option" });
    expect(parts.item.ariaAttrs).toEqual(["aria-selected", "aria-disabled"]);
    expect(parts.group).toMatchObject({ role: "group" });
    expect(parts.group.ariaAttrs).toEqual(["aria-labelledby"]);
    expect(parts.separator).not.toHaveProperty("role");
    expect(parts.separator.ariaAttrs).toEqual(["aria-hidden"]);
    expect(parts["item-indicator"].ariaAttrs).toEqual(["aria-hidden"]);
  });

  it("writes the focus and field flags on the control, and the field flags on the input", () => {
    expect(parts.control.dataAttrs).toEqual(["data-state", "data-focus", ...fieldStateDataAttrs]);
    expect(parts.input.dataAttrs).toEqual(["data-state", ...fieldStateDataAttrs]);
    expect(parts.trigger.dataAttrs).toEqual(["data-state", "data-disabled", "data-readonly"]);
    expect(parts.clear.dataAttrs).toEqual(["data-state", "data-disabled", "data-readonly"]);
  });

  it("lists the data-state values of every part that writes one", () => {
    expect(comboboxOpenStates).toEqual(["open", "closed"]);
    expect(comboboxItemStates).toEqual(["checked", "unchecked"]);
    for (const slot of [
      "control",
      "input",
      "trigger",
      "clear",
      "positioner",
      "content",
      "empty",
    ] as const) {
      expect(parts[slot].dataStates).toEqual(["open", "closed"]);
    }
    for (const slot of ["item", "item-indicator"] as const) {
      expect(parts[slot].dataStates).toEqual(["checked", "unchecked"]);
    }
  });

  it("lists highlighted, disabled, and the value on the item", () => {
    expect(parts.item.dataAttrs).toEqual([
      "data-state",
      "data-value",
      "data-highlighted",
      "data-disabled",
    ]);
  });

  it("marks the presence parts and puts forceMount on each of them", () => {
    expect(comboboxSpec.presence.parts).toEqual([
      "positioner",
      "content",
      "item-indicator",
      "empty",
      "clear",
    ]);
    for (const slot of comboboxSpec.presence.parts) {
      expect(parts[slot].props.forceMount.default).toBe("false");
    }
    expect(Object.keys(comboboxSpec.props)).not.toContain("forceMount");
  });

  it("documents the positioner CSS variables against the control, without the arrow's", () => {
    expect(Object.keys(parts.positioner.cssVars)).toEqual([
      "--kimak-available-width",
      "--kimak-available-height",
      "--kimak-anchor-width",
      "--kimak-anchor-height",
    ]);
    expect(parts.positioner.cssVars["--kimak-anchor-width"]).toContain("control");
  });

  it("puts the item props on the item and the hidden input props on the input", () => {
    expect(Object.keys(parts.item.props)).toEqual(["value", "disabled", "textValue"]);
    expect(parts.item.props.value.required).toBe(true);
    expect(Object.keys(comboboxSpec.props)).not.toContain("textValue");
    expect(Object.keys(parts.input.props)).toEqual(["hiddenInputProps"]);
  });

  it("does not model the placeholder, which is the native attribute", () => {
    expect(Object.keys(comboboxSpec.props)).not.toContain("placeholder");
    expect(parts.input.description).toContain("`placeholder` is the native attribute");
  });

  it("has no modal prop: the page stays interactive", () => {
    expect(Object.keys(comboboxSpec.props)).not.toContain("modal");
  });

  it("models value as an array with or without multiple, and controls value, text, and open", () => {
    expect(comboboxSpec.props.value).toMatchObject({ type: "string[]", controlled: true });
    expect(comboboxSpec.props.defaultValue).toMatchObject({ type: "string[]", default: "[]" });
    expect(comboboxSpec.props.multiple).toMatchObject({ type: "boolean", default: "false" });
    expect(comboboxSpec.props.inputValue).toMatchObject({ type: "string", controlled: true });
    expect(comboboxSpec.props.defaultInputValue.default).toBe("");
    expect(comboboxSpec.props.open).toMatchObject({ controlled: true });
    expect(comboboxSpec.props.defaultOpen.default).toBe("false");
    expect(Object.keys(comboboxSpec.props)).not.toContain("type");
    expect(Object.keys(comboboxSpec.events)).toEqual([
      "onValueChange",
      "onInputValueChange",
      "onOpenChange",
    ]);
    expect(comboboxSpec.events.onValueChange.payload).toBe("string[]");
    expect(comboboxSpec.events.onInputValueChange.payload).toBe("string");
  });

  it("documents the defaults of the root props", () => {
    const defaults = Object.fromEntries(
      Object.entries(comboboxSpec.props).map(([key, prop]) => [
        key,
        "default" in prop ? prop.default : undefined,
      ]),
    );
    expect(defaults).toMatchObject({
      dir: "ltr",
      multiple: "false",
      defaultValue: "[]",
      defaultInputValue: "",
      defaultOpen: "false",
      disabled: "false",
      readOnly: "false",
      required: "false",
      invalid: "false",
      autoHighlight: "true",
      openOnFocus: "false",
      openOnClick: "true",
      loopFocus: "true",
      side: "bottom",
      align: "start",
      sideOffset: "4",
      alignOffset: "0",
      collisionPadding: "8",
      closeOnEscape: "true",
    });
  });

  it("writes the default of closeOnSelect as text, because it depends on multiple", () => {
    expect(comboboxSpec.props.closeOnSelect).not.toHaveProperty("default");
    expect(comboboxSpec.props.closeOnSelect.description).toContain(
      "`true` without `multiple` and `false` with it",
    );
  });

  it("types the labels of the items prop like the options of a select", () => {
    expect(comboboxSpec.props.items.type).toContain("label: string");
  });

  it("lists every key with the part that has focus: the input, always", () => {
    expect(
      comboboxSpec.keyboard.map((binding) => [
        binding.code,
        "shift" in binding ? binding.shift : false,
        binding.slot,
      ]),
    ).toEqual([
      ["ArrowDown", false, "input"],
      ["ArrowUp", false, "input"],
      ["Enter", false, "input"],
      ["Escape", false, "input"],
      ["Tab", false, "input"],
      ["Tab", true, "input"],
      ["Backspace", false, "input"],
      ["Character", false, "input"],
    ]);
  });

  it("leaves the caret keys to the browser and says so", () => {
    const codes = comboboxSpec.keyboard.map((binding) => binding.code as string);
    for (const code of ["Home", "End", "ArrowLeft", "ArrowRight"]) {
      expect(codes).not.toContain(code);
    }
    expect(
      comboboxSpec.aria.some((rule) => rule.includes("Home, End, Arrow Left, and Arrow Right")),
    ).toBe(true);
  });

  it("tells the reader that the input is named by a label and the list needs a name", () => {
    expect(comboboxSpec.aria.some((rule) => rule.includes("takes its name from a label"))).toBe(
      true,
    );
    expect(comboboxSpec.aria.some((rule) => rule.includes("needs a name"))).toBe(true);
  });

  it("says that the component does not filter and what is submitted", () => {
    expect(comboboxSpec.aria.some((rule) => rule.includes("does not filter"))).toBe(true);
    expect(comboboxSpec.aria.some((rule) => rule.includes("one entry per selected value"))).toBe(
      true,
    );
    expect(comboboxSpec.aria.some((rule) => rule.includes("not shown inside the input"))).toBe(
      true,
    );
  });

  describe("look", () => {
    it("registers a size on the control, with the heights of Input and Select", () => {
      expect(comboboxSpec.look).toBe(comboboxLook);
      expect(comboboxLook.size).toMatchObject({
        attr: "data-size",
        slot: "control",
        default: "md",
      });
      expect(comboboxSizes).toEqual(selectSizes);
    });

    it("writes data-size only when a size is given", () => {
      expect(comboboxControlAttrs()).toEqual({ "data-scope": "combobox", "data-slot": "control" });
      expect(comboboxControlAttrs({ size: "sm" })).toEqual({
        "data-scope": "combobox",
        "data-slot": "control",
        "data-size": "sm",
      });
      expect(comboboxItemAttrs()).toEqual({ "data-scope": "combobox", "data-slot": "item" });
    });

    it("keeps the size out of the machine props", () => {
      expect(Object.keys(comboboxSpec.props)).not.toContain("size");
    });
  });
});
