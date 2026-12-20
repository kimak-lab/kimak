import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { dropdownMenuAnatomy } from "../dropdown-menu/dropdown-menu.anatomy.js";
import { dropdownMenuKeyboard } from "../dropdown-menu/dropdown-menu.a11y.js";
import { dropdownMenuSpec } from "../dropdown-menu/dropdown-menu.spec.js";
import { contextMenuAnatomy } from "./context-menu.anatomy.js";
import {
  contextMenuContentAttrs,
  contextMenuGroupAttrs,
  contextMenuItemAttrs,
  contextMenuItemVariants,
  contextMenuLabelAttrs,
  contextMenuSubContentAttrs,
  contextMenuSubTriggerAttrs,
  contextMenuTriggerAttrs,
} from "./context-menu.look.js";
import { contextMenuSpec } from "./context-menu.spec.js";

const { parts } = contextMenuSpec;

describe("contextMenuSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(contextMenuSpec, contextMenuAnatomy);
  });

  it("has the parts of the dropdown menu without the arrow, under the context menu scope", () => {
    expect(contextMenuAnatomy.parts).toEqual(
      dropdownMenuAnatomy.parts.filter((part) => part !== "arrow"),
    );
    expect(contextMenuAnatomy.parts).not.toContain("arrow");
    expect(contextMenuAnatomy["sub-content"].selector).toBe(
      '[data-scope="context-menu"][data-slot="sub-content"]',
    );
    expect(contextMenuSpec.name).toBe("context-menu");
    expect(contextMenuSpec.kind).toBe("machine");
  });

  it("leaves two parts to the adapter: the shortcut text and the submenu root", () => {
    const adapterParts = Object.entries(parts)
      .filter(([, part]) => "owner" in part)
      .map(([slot]) => slot);
    expect(adapterParts).toEqual(["shortcut", "sub"]);
  });

  it("takes every part but the trigger, the positioner, and the content from the dropdown menu", () => {
    for (const slot of contextMenuAnatomy.parts) {
      if (slot === "trigger" || slot === "positioner" || slot === "content") continue;
      expect(parts[slot], slot).toBe(dropdownMenuSpec.parts[slot]);
    }
  });

  it("makes the trigger a div that marks the area, without ARIA", () => {
    expect(parts.trigger.tag).toBe("div");
    expect(parts.trigger).not.toHaveProperty("role");
    expect(parts.trigger).not.toHaveProperty("ariaAttrs");
    expect(parts.trigger.dataAttrs).toEqual(["data-state", "data-disabled"]);
    expect(parts.trigger.dataStates).toEqual(["open", "closed"]);
    expect(Object.keys(parts.trigger.props)).toEqual(["disabled"]);
    expect(parts.trigger.props.disabled.default).toBe("false");
  });

  it("does not label the content by a trigger", () => {
    expect(parts.content).toMatchObject({ role: "menu" });
    expect(parts.content.ariaAttrs).toEqual(["aria-orientation"]);
    expect(parts.content.description).toContain("aria-label");
    expect(contextMenuSpec.aria.join(" ")).toContain("`aria-label`");
    // A submenu is labelled by its sub trigger, as in the dropdown menu.
    expect(parts["sub-content"].ariaAttrs).toEqual(["aria-labelledby", "aria-orientation"]);
  });

  it("gives the menu parts their roles and the sub trigger its ARIA", () => {
    expect(parts.item).toMatchObject({ role: "menuitem" });
    expect(parts["checkbox-item"]).toMatchObject({ role: "menuitemcheckbox" });
    expect(parts["radio-item"]).toMatchObject({ role: "menuitemradio" });
    expect(parts["sub-trigger"].ariaAttrs).toEqual([
      "aria-haspopup",
      "aria-expanded",
      "aria-controls",
      "aria-disabled",
    ]);
  });

  it("lists the data-state values of every part that writes one", () => {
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

  it("documents the positioner CSS variables without the arrow's, and an anchor of zero size", () => {
    expect(Object.keys(parts.positioner.cssVars)).toEqual([
      "--kimak-available-width",
      "--kimak-available-height",
      "--kimak-anchor-width",
      "--kimak-anchor-height",
    ]);
    expect(parts.positioner.cssVars["--kimak-anchor-width"]).toContain("always 0");
  });

  it("marks the presence parts and puts forceMount on each of them", () => {
    expect(contextMenuSpec.presence.parts).toEqual([
      "positioner",
      "content",
      "item-indicator",
      "sub-positioner",
      "sub-content",
    ]);
    for (const slot of contextMenuSpec.presence.parts) {
      expect(parts[slot].props.forceMount.default).toBe("false");
    }
    expect(Object.keys(contextMenuSpec.props)).not.toContain("forceMount");
  });

  it("has no open state: the menu opens at a point", () => {
    for (const key of ["open", "defaultOpen", "side", "align", "sideOffset", "alignOffset"]) {
      expect(Object.keys(contextMenuSpec.props), key).not.toContain(key);
    }
    expect(Object.keys(contextMenuSpec.events)).toEqual(["onOpenChange"]);
  });

  it("documents the root props and their defaults", () => {
    expect(Object.keys(contextMenuSpec.props)).toEqual([
      "id",
      "ids",
      "dir",
      "modal",
      "collisionPadding",
      "loopFocus",
      "closeOnEscape",
      "closeOnInteractOutside",
    ]);
    const defaults = Object.fromEntries(
      Object.entries(contextMenuSpec.props).map(([key, prop]) => [
        key,
        "default" in prop ? prop.default : undefined,
      ]),
    );
    expect(defaults).toMatchObject({
      dir: "ltr",
      modal: "true",
      collisionPadding: "8",
      loopFocus: "false",
      closeOnEscape: "true",
      closeOnInteractOutside: "true",
    });
    expect(Object.keys(contextMenuSpec.parts.sub.props)).toEqual(
      Object.keys(dropdownMenuSpec.parts.sub.props),
    );
  });

  it("has the keyboard rows of the dropdown menu's content and submenus, and none for the trigger", () => {
    const rows = (bindings: readonly { code: string; slot: string; shift?: boolean }[]) =>
      bindings.map((binding) => [binding.code, binding.shift ?? false, binding.slot]);
    expect(rows(contextMenuSpec.keyboard)).toEqual(
      rows(dropdownMenuKeyboard.filter((binding) => binding.slot !== "trigger")),
    );
    expect(contextMenuSpec.keyboard.some((binding) => binding.slot === "trigger")).toBe(false);
  });

  it("returns focus to the element that had it, not to a trigger", () => {
    const text = contextMenuSpec.keyboard.map((binding) => binding.then).join(" ");
    expect(text).not.toContain("to the trigger");
    const escape = contextMenuSpec.keyboard.find(
      (binding) => binding.code === "Escape" && binding.slot === "content",
    );
    expect(escape?.then).toContain("element that had focus before the menu opened");
  });

  it("describes the look props on the parts that take them, as the dropdown menu does", () => {
    expect(parts.item.props.variant.type).toBe('"default" | "destructive"');
    expect(parts.label.props.inset.type).toBe("boolean");
    expect(parts["sub-trigger"].props.inset.type).toBe("boolean");
    expect(contextMenuSpec).not.toHaveProperty("look");
  });
});

describe("context menu look helpers", () => {
  it("lists the item variants", () => {
    expect(contextMenuItemVariants).toEqual(["default", "destructive"]);
  });

  it("writes the context menu scope, and a variant or inset only when it is set", () => {
    expect(contextMenuItemAttrs()).toEqual({ "data-scope": "context-menu", "data-slot": "item" });
    expect(contextMenuItemAttrs({ variant: "destructive", inset: true })).toEqual({
      "data-scope": "context-menu",
      "data-slot": "item",
      "data-variant": "destructive",
      "data-inset": "",
    });
    expect(contextMenuItemAttrs({ inset: false })).not.toHaveProperty("data-inset");
  });

  it("writes data-inset on a label and a sub trigger", () => {
    expect(contextMenuLabelAttrs({ inset: true })).toEqual({
      "data-scope": "context-menu",
      "data-slot": "label",
      "data-inset": "",
    });
    expect(contextMenuSubTriggerAttrs({ inset: true })).toEqual({
      "data-scope": "context-menu",
      "data-slot": "sub-trigger",
      "data-inset": "",
    });
    expect(contextMenuSubTriggerAttrs()).not.toHaveProperty("data-inset");
  });

  it("writes the anatomy attrs of the other parts", () => {
    expect(contextMenuTriggerAttrs()).toEqual({
      "data-scope": "context-menu",
      "data-slot": "trigger",
    });
    expect(contextMenuContentAttrs()).toEqual({
      "data-scope": "context-menu",
      "data-slot": "content",
    });
    expect(contextMenuSubContentAttrs()["data-slot"]).toBe("sub-content");
    expect(contextMenuGroupAttrs()["data-scope"]).toBe("context-menu");
  });
});
