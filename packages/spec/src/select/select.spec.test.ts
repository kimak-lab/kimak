import { describe, expect, it } from "vitest";
import { fieldStateDataAttrs } from "../field/field.parts.js";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { nativeSelectLook } from "../native-select/native-select.look.js";
import { selectAnatomy } from "./select.anatomy.js";
import {
  selectIconAttrs,
  selectItemAttrs,
  selectLook,
  selectSizes,
  selectTriggerAttrs,
} from "./select.look.js";
import { selectItemStates, selectOpenStates } from "./select.parts.js";
import { selectSpec } from "./select.spec.js";

const { parts } = selectSpec;

describe("selectSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(selectSpec, selectAnatomy);
  });

  it("names every part in anatomy order and scopes the selectors to the select", () => {
    expect(selectAnatomy.parts).toEqual([
      "trigger",
      "value",
      "icon",
      "positioner",
      "content",
      "item",
      "item-text",
      "item-indicator",
      "group",
      "label",
      "separator",
      "hiddenInput",
    ]);
    expect(selectAnatomy["item-text"].selector).toBe(
      '[data-scope="select"][data-slot="item-text"]',
    );
    expect(selectAnatomy.hiddenInput.selector).toBe(
      '[data-scope="select"][data-slot="hiddenInput"]',
    );
  });

  it("leaves one part to the adapter: the chevron slot", () => {
    const adapterParts = Object.entries(parts)
      .filter(([, part]) => "owner" in part)
      .map(([slot]) => slot);
    expect(adapterParts).toEqual(["icon"]);
    expect(parts.icon.ariaAttrs).toEqual(["aria-hidden"]);
  });

  it("makes the trigger a native button with role combobox that opens a listbox", () => {
    expect(parts.trigger.tag).toBe("button");
    expect(parts.trigger.role).toBe("combobox");
    expect(parts.trigger.ariaAttrs).toEqual([
      "aria-haspopup",
      "aria-expanded",
      "aria-controls",
      "aria-required",
      "aria-readonly",
      "aria-invalid",
    ]);
    expect(parts.content.role).toBe("listbox");
    expect(parts.content.ariaAttrs).toEqual(["aria-labelledby"]);
  });

  it("gives the list parts their roles", () => {
    expect(parts.item).toMatchObject({ role: "option" });
    expect(parts.item.ariaAttrs).toEqual(["aria-selected", "aria-disabled"]);
    expect(parts.group).toMatchObject({ role: "group" });
    expect(parts.group.ariaAttrs).toEqual(["aria-labelledby"]);
    // A listbox may contain only options and groups: the separator is decoration.
    expect(parts.separator).not.toHaveProperty("role");
    expect(parts.separator.ariaAttrs).toEqual(["aria-hidden"]);
    expect(parts["item-indicator"].ariaAttrs).toEqual(["aria-hidden"]);
  });

  it("writes data-placeholder on the trigger and the value, and the field flags on the trigger", () => {
    expect(parts.trigger.dataAttrs).toEqual([
      "data-state",
      "data-placeholder",
      ...fieldStateDataAttrs,
    ]);
    expect(parts.value.dataAttrs).toEqual(["data-placeholder"]);
    expect(parts.value.props.placeholder.type).toBe("string");
  });

  it("lists the data-state values of every part that writes one", () => {
    expect(selectOpenStates).toEqual(["open", "closed"]);
    expect(selectItemStates).toEqual(["checked", "unchecked"]);
    for (const slot of ["trigger", "positioner", "content"] as const) {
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
    expect(selectSpec.presence.parts).toEqual(["positioner", "content", "item-indicator"]);
    for (const slot of selectSpec.presence.parts) {
      expect(parts[slot].props.forceMount.default).toBe("false");
    }
    expect(Object.keys(selectSpec.props)).not.toContain("forceMount");
  });

  it("documents the positioner CSS variables, without the arrow's", () => {
    expect(Object.keys(parts.positioner.cssVars)).toEqual([
      "--kimak-available-width",
      "--kimak-available-height",
      "--kimak-anchor-width",
      "--kimak-anchor-height",
    ]);
    expect(parts.positioner.cssVars["--kimak-anchor-width"]).toContain("min-width");
  });

  it("puts the item props on the item, not on the root", () => {
    expect(Object.keys(parts.item.props)).toEqual(["value", "disabled", "textValue"]);
    expect(parts.item.props.value.required).toBe(true);
    // `disabled` is also a root prop, with another meaning; the others belong to the item only.
    expect(Object.keys(selectSpec.props)).not.toContain("textValue");
    expect(Object.keys(parts.trigger.props)).toEqual(["hiddenInputProps"]);
  });

  it("controls the value and the open state from the parent", () => {
    expect(selectSpec.props.value).toMatchObject({ controlled: true, type: "string" });
    expect(selectSpec.props.defaultValue.default).toBe("");
    expect(selectSpec.props.open).toMatchObject({ controlled: true });
    expect(selectSpec.props.defaultOpen.default).toBe("false");
    expect(Object.keys(selectSpec.events)).toEqual(["onValueChange", "onOpenChange"]);
    expect(selectSpec.events.onValueChange.payload).toBe("string");
  });

  it("documents the defaults of the root props", () => {
    const defaults = Object.fromEntries(
      Object.entries(selectSpec.props).map(([key, prop]) => [
        key,
        "default" in prop ? prop.default : undefined,
      ]),
    );
    expect(defaults).toMatchObject({
      dir: "ltr",
      defaultValue: "",
      defaultOpen: "false",
      disabled: "false",
      readOnly: "false",
      required: "false",
      invalid: "false",
      modal: "true",
      side: "bottom",
      align: "start",
      sideOffset: "4",
      alignOffset: "0",
      collisionPadding: "8",
      loopFocus: "false",
      closeOnEscape: "true",
      closeOnInteractOutside: "true",
    });
  });

  it("describes the labels the trigger shows through the items prop", () => {
    expect(selectSpec.props.items.type).toContain("label: string");
    expect(selectSpec.props.items.description).toContain("typeahead");
  });

  it("lists every key with the part that has focus", () => {
    expect(
      selectSpec.keyboard.map((binding) => [
        binding.code,
        "shift" in binding ? binding.shift : false,
        binding.slot,
      ]),
    ).toEqual([
      ["Enter", false, "trigger"],
      ["Space", false, "trigger"],
      ["ArrowDown", false, "trigger"],
      ["ArrowUp", false, "trigger"],
      ["Character", false, "trigger"],
      ["ArrowDown", false, "content"],
      ["ArrowUp", false, "content"],
      ["Home", false, "content"],
      ["End", false, "content"],
      ["Enter", false, "content"],
      ["Space", false, "content"],
      ["Escape", false, "content"],
      ["Tab", false, "content"],
      ["Tab", true, "content"],
      ["Character", false, "content"],
    ]);
  });

  it("tells the reader that the trigger is named by a label, not by its content", () => {
    expect(selectSpec.aria.some((rule) => rule.includes("name from a label"))).toBe(true);
    expect(parts.trigger.description).toContain("name comes from a label");
  });

  describe("look", () => {
    it("registers a size on the trigger, with the heights of Input and Native Select", () => {
      expect(selectSpec.look).toBe(selectLook);
      expect(selectLook.size).toMatchObject({
        attr: "data-size",
        slot: "trigger",
        default: "md",
      });
      expect(selectSizes).toEqual(["sm", "md"]);
      for (const size of selectSizes) expect(nativeSelectLook.size.values).toContain(size);
    });

    it("writes data-size only when a size is given", () => {
      expect(selectTriggerAttrs()).toEqual({ "data-scope": "select", "data-slot": "trigger" });
      expect(selectTriggerAttrs({ size: "sm" })).toEqual({
        "data-scope": "select",
        "data-slot": "trigger",
        "data-size": "sm",
      });
    });

    it("gives the other parts plain anatomy attrs", () => {
      expect(selectIconAttrs()).toEqual({ "data-scope": "select", "data-slot": "icon" });
      expect(selectItemAttrs()).toEqual({ "data-scope": "select", "data-slot": "item" });
    });

    it("keeps the size out of the machine props", () => {
      expect(Object.keys(selectSpec.props)).not.toContain("size");
    });
  });
});
