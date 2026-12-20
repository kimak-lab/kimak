import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { dropdownMenuAnatomy } from "./dropdown-menu.anatomy.js";
import {
  dropdownMenuContentAttrs,
  dropdownMenuItemAttrs,
  dropdownMenuItemVariants,
  dropdownMenuLabelAttrs,
  dropdownMenuSubTriggerAttrs,
} from "./dropdown-menu.look.js";
import { dropdownMenuSpec } from "./dropdown-menu.spec.js";

const { parts } = dropdownMenuSpec;

describe("dropdownMenuSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(dropdownMenuSpec, dropdownMenuAnatomy);
  });

  it("names every part in anatomy order and scopes the selectors to the dropdown menu", () => {
    expect(dropdownMenuAnatomy.parts).toEqual([
      "trigger",
      "positioner",
      "content",
      "arrow",
      "item",
      "checkbox-item",
      "radio-group",
      "radio-item",
      "item-indicator",
      "group",
      "label",
      "separator",
      "shortcut",
      "sub",
      "sub-trigger",
      "sub-positioner",
      "sub-content",
    ]);
    expect(dropdownMenuAnatomy["sub-content"].selector).toBe(
      '[data-scope="dropdown-menu"][data-slot="sub-content"]',
    );
  });

  it("leaves two parts to the adapter: the shortcut text and the submenu root", () => {
    const adapterParts = Object.entries(parts)
      .filter(([, part]) => "owner" in part)
      .map(([slot]) => slot);
    expect(adapterParts).toEqual(["shortcut", "sub"]);
  });

  it("gives the menu parts their roles", () => {
    expect(parts.content).toMatchObject({ role: "menu" });
    expect(parts["sub-content"]).toMatchObject({ role: "menu" });
    expect(parts.item).toMatchObject({ role: "menuitem" });
    expect(parts["sub-trigger"]).toMatchObject({ role: "menuitem" });
    expect(parts["checkbox-item"]).toMatchObject({ role: "menuitemcheckbox" });
    expect(parts["radio-item"]).toMatchObject({ role: "menuitemradio" });
    expect(parts["radio-group"]).toMatchObject({ role: "group" });
    expect(parts.group).toMatchObject({ role: "group" });
    expect(parts.separator).toMatchObject({ role: "separator" });
    expect(parts.trigger).not.toHaveProperty("role");
  });

  it("wires the trigger and the sub trigger to the menu they open", () => {
    expect(parts.trigger.ariaAttrs).toEqual(["aria-haspopup", "aria-expanded", "aria-controls"]);
    expect(parts["sub-trigger"].ariaAttrs).toEqual([
      "aria-haspopup",
      "aria-expanded",
      "aria-controls",
      "aria-disabled",
    ]);
    expect(parts.content.ariaAttrs).toEqual(["aria-labelledby", "aria-orientation"]);
    expect(parts["sub-content"].ariaAttrs).toEqual(["aria-labelledby", "aria-orientation"]);
    expect(parts.group.ariaAttrs).toEqual(["aria-labelledby"]);
  });

  it("lists highlighted and disabled on every item-like part", () => {
    for (const slot of ["item", "checkbox-item", "radio-item", "sub-trigger"] as const) {
      expect(parts[slot].dataAttrs).toEqual(
        expect.arrayContaining(["data-highlighted", "data-disabled"]),
      );
      expect(parts[slot].ariaAttrs).toContain("aria-disabled");
    }
  });

  it("lists the data-state values of every part that writes one", () => {
    expect(parts["checkbox-item"].dataStates).toEqual(["checked", "unchecked", "indeterminate"]);
    expect(parts["radio-item"].dataStates).toEqual(["checked", "unchecked"]);
    expect(parts["item-indicator"].dataStates).toEqual(["checked", "unchecked", "indeterminate"]);
    for (const slot of [
      "trigger",
      "positioner",
      "content",
      "sub-trigger",
      "sub-positioner",
      "sub-content",
    ] as const) {
      expect(parts[slot].dataStates).toEqual(["open", "closed"]);
    }
  });

  it("writes data-side and data-align on the positioners, contents, and arrow", () => {
    for (const slot of [
      "positioner",
      "content",
      "arrow",
      "sub-positioner",
      "sub-content",
    ] as const) {
      expect(parts[slot].dataAttrs).toEqual(expect.arrayContaining(["data-side", "data-align"]));
    }
  });

  it("marks the presence parts and puts forceMount on each of them", () => {
    expect(dropdownMenuSpec.presence.parts).toEqual([
      "positioner",
      "content",
      "item-indicator",
      "sub-positioner",
      "sub-content",
    ]);
    for (const slot of dropdownMenuSpec.presence.parts) {
      expect(parts[slot].props.forceMount.default).toBe("false");
    }
    expect(Object.keys(dropdownMenuSpec.props)).not.toContain("forceMount");
  });

  it("documents the positioner CSS variables", () => {
    expect(Object.keys(parts.positioner.cssVars)).toEqual([
      "--kimak-available-width",
      "--kimak-available-height",
      "--kimak-anchor-width",
      "--kimak-anchor-height",
      "--kimak-arrow-x",
      "--kimak-arrow-y",
    ]);
    expect(Object.keys(parts["sub-positioner"].cssVars)).toEqual([
      "--kimak-available-width",
      "--kimak-available-height",
      "--kimak-anchor-width",
      "--kimak-anchor-height",
    ]);
  });

  it("puts the item props on the parts, not on the root", () => {
    expect(Object.keys(parts.item.props)).toEqual([
      "disabled",
      "closeOnSelect",
      "textValue",
      "variant",
      "inset",
    ]);
    expect(parts.item.props.closeOnSelect.default).toBe("true");
    expect(Object.keys(parts["checkbox-item"].props)).toEqual([
      "checked",
      "onCheckedChange",
      "disabled",
      "closeOnSelect",
      "textValue",
    ]);
    expect(parts["checkbox-item"].props.closeOnSelect.default).toBe("false");
    expect(Object.keys(parts["radio-group"].props)).toEqual(["value", "onValueChange"]);
    expect(Object.keys(parts["radio-item"].props)).toEqual([
      "value",
      "disabled",
      "closeOnSelect",
      "textValue",
    ]);
    expect(parts["radio-item"].props.value.required).toBe(true);
    expect(parts["radio-item"].props.closeOnSelect.default).toBe("false");
    expect(Object.keys(parts["sub-trigger"].props)).toEqual(["disabled", "textValue", "inset"]);
    expect(Object.keys(parts.sub.props)).toEqual([
      "open",
      "defaultOpen",
      "onOpenChange",
      "sideOffset",
      "alignOffset",
      "collisionPadding",
      "loopFocus",
    ]);
    for (const key of ["disabled", "closeOnSelect", "textValue", "checked", "value"]) {
      expect(Object.keys(dropdownMenuSpec.props)).not.toContain(key);
    }
  });

  it("controls the checked state and the group value from the parent", () => {
    expect(parts["checkbox-item"].props.checked).toMatchObject({ controlled: true });
    expect(parts["radio-group"].props.value).toMatchObject({ controlled: true });
    expect(Object.keys(parts["checkbox-item"].props)).not.toContain("defaultChecked");
  });

  it("controls the open state with onOpenChange", () => {
    expect(dropdownMenuSpec.props.open).toMatchObject({ controlled: true });
    expect(dropdownMenuSpec.props.defaultOpen.default).toBe("false");
    expect(Object.keys(dropdownMenuSpec.events)).toEqual(["onOpenChange"]);
  });

  it("documents the defaults of the root props", () => {
    const defaults = Object.fromEntries(
      Object.entries(dropdownMenuSpec.props).map(([key, prop]) => [
        key,
        "default" in prop ? prop.default : undefined,
      ]),
    );
    expect(defaults).toMatchObject({
      dir: "ltr",
      defaultOpen: "false",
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

  it("lists every key with the part that has focus", () => {
    expect(
      dropdownMenuSpec.keyboard.map((binding) => [
        binding.code,
        "shift" in binding ? binding.shift : false,
        binding.slot,
      ]),
    ).toEqual([
      ["Enter", false, "trigger"],
      ["Space", false, "trigger"],
      ["ArrowDown", false, "trigger"],
      ["ArrowUp", false, "trigger"],
      ["ArrowDown", false, "content"],
      ["ArrowUp", false, "content"],
      ["Home", false, "content"],
      ["End", false, "content"],
      ["Enter", false, "content"],
      ["Space", false, "content"],
      ["Escape", false, "content"],
      ["Escape", false, "sub-content"],
      ["Tab", false, "content"],
      ["Tab", true, "content"],
      ["Character", false, "content"],
      ["ArrowRight", false, "sub-trigger"],
      ["ArrowLeft", false, "sub-trigger"],
      ["Enter", false, "sub-trigger"],
      ["Space", false, "sub-trigger"],
      ["ArrowLeft", false, "sub-content"],
      ["ArrowRight", false, "sub-content"],
    ]);
  });

  it("describes the look props on the parts that take them, not as machine props or data attrs", () => {
    expect(Object.keys(parts.item.props)).toEqual(expect.arrayContaining(["variant", "inset"]));
    expect(parts.item.props.variant.type).toBe('"default" | "destructive"');
    expect(parts.label.props.inset.type).toBe("boolean");
    expect(parts["sub-trigger"].props.inset.type).toBe("boolean");
    // `connect()` does not emit them, so they are not data attrs of the part.
    for (const slot of ["item", "label", "sub-trigger"] as const) {
      expect(parts[slot].dataAttrs).not.toContain("data-inset");
      expect(parts[slot].dataAttrs).not.toContain("data-variant");
    }
    expect(dropdownMenuSpec).not.toHaveProperty("look");
  });
});

describe("dropdown menu look helpers", () => {
  it("lists the item variants", () => {
    expect(dropdownMenuItemVariants).toEqual(["default", "destructive"]);
  });

  it("writes the anatomy attrs, and a variant or inset only when it is set", () => {
    expect(dropdownMenuItemAttrs()).toEqual({ "data-scope": "dropdown-menu", "data-slot": "item" });
    expect(dropdownMenuItemAttrs({ variant: "destructive", inset: true })).toEqual({
      "data-scope": "dropdown-menu",
      "data-slot": "item",
      "data-variant": "destructive",
      "data-inset": "",
    });
    expect(dropdownMenuItemAttrs({ inset: false })).not.toHaveProperty("data-inset");
  });

  it("writes data-inset on a label and a sub trigger", () => {
    expect(dropdownMenuLabelAttrs({ inset: true })).toEqual({
      "data-scope": "dropdown-menu",
      "data-slot": "label",
      "data-inset": "",
    });
    expect(dropdownMenuLabelAttrs()).not.toHaveProperty("data-inset");
    expect(dropdownMenuSubTriggerAttrs({ inset: true })).toEqual({
      "data-scope": "dropdown-menu",
      "data-slot": "sub-trigger",
      "data-inset": "",
    });
  });

  it("writes the anatomy attrs of the other parts", () => {
    expect(dropdownMenuContentAttrs()).toEqual({
      "data-scope": "dropdown-menu",
      "data-slot": "content",
    });
  });
});
