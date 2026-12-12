import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { toggleDataStates } from "../toggle/toggle.parts.js";
import { toggleSizes, toggleVariants } from "../toggle/toggle.look.js";
import { toggleGroupAnatomy } from "./toggle-group.anatomy.js";
import { toggleGroupAttrs, toggleGroupItemAttrs } from "./toggle-group.look.js";
import { toggleGroupSpec } from "./toggle-group.spec.js";

describe("toggleGroupSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(toggleGroupSpec, toggleGroupAnatomy);
  });

  it("names the root and the item as machine parts", () => {
    expect(toggleGroupAnatomy.parts).toEqual(["root", "item"]);
    expect(toggleGroupAnatomy.item.selector).toBe('[data-scope="toggle-group"][data-slot="item"]');
    expect(Object.values(toggleGroupSpec.parts).filter((part) => "owner" in part)).toEqual([]);
  });

  it("makes the root a group and every item a native button with aria-pressed", () => {
    expect(toggleGroupSpec.parts.root.tag).toBe("div");
    expect(toggleGroupSpec.parts.root.role).toBe("group");
    expect(toggleGroupSpec.parts.root.dataAttrs).toEqual(["data-orientation", "data-disabled"]);
    expect(toggleGroupSpec.parts.item.tag).toBe("button");
    expect(toggleGroupSpec.parts.item).not.toHaveProperty("role");
    expect(toggleGroupSpec.parts.item.ariaAttrs).toEqual(["aria-pressed"]);
  });

  it("writes data-value on items so the DOM gives the item order", () => {
    expect(toggleGroupSpec.parts.item.dataAttrs).toEqual([
      "data-state",
      "data-disabled",
      "data-orientation",
      "data-value",
    ]);
    expect(toggleGroupSpec.parts.item.dataStates).toBe(toggleDataStates);
  });

  it("puts value, disabled, and the item look on the item, not on the root", () => {
    expect(Object.keys(toggleGroupSpec.parts.item.props)).toEqual([
      "value",
      "disabled",
      "variant",
      "size",
    ]);
    expect(toggleGroupSpec.parts.item.props.value.required).toBe(true);
    expect(Object.keys(toggleGroupSpec.props)).not.toContain("variant");
  });

  it("models the value as an array with or without multiple, controllable with onValueChange", () => {
    expect(toggleGroupSpec.props.value).toMatchObject({ type: "string[]", controlled: true });
    expect(toggleGroupSpec.props.defaultValue.default).toBe("[]");
    expect(toggleGroupSpec.props.multiple).toMatchObject({ type: "boolean", default: "false" });
    expect(Object.keys(toggleGroupSpec.props)).not.toContain("type");
    expect(Object.keys(toggleGroupSpec.events)).toEqual(["onValueChange"]);
  });

  it("lists every key with the part that has focus", () => {
    expect(
      toggleGroupSpec.keyboard.map((binding) => [
        binding.code,
        "shift" in binding ? binding.shift : false,
        binding.slot,
        "preventDefault" in binding ? binding.preventDefault : false,
      ]),
    ).toEqual([
      ["Tab", false, "root", false],
      ["Tab", false, "item", false],
      ["Tab", true, "item", false],
      ["ArrowRight", false, "item", true],
      ["ArrowLeft", false, "item", true],
      ["ArrowDown", false, "item", true],
      ["ArrowUp", false, "item", true],
      ["Home", false, "item", true],
      ["End", false, "item", true],
      ["Space", false, "item", false],
      ["Enter", false, "item", false],
    ]);
  });

  it("shares the Toggle look values", () => {
    expect(toggleGroupSpec.look.variant.values).toBe(toggleVariants);
    expect(toggleGroupSpec.look.size.values).toBe(toggleSizes);
  });
});

describe("toggle group attrs", () => {
  it("writes the look on the root only when set", () => {
    expect(toggleGroupAttrs()).toEqual({ "data-scope": "toggle-group", "data-slot": "root" });
    expect(toggleGroupAttrs({ variant: "outline", size: "sm" })).toEqual({
      "data-scope": "toggle-group",
      "data-slot": "root",
      "data-variant": "outline",
      "data-size": "sm",
    });
  });

  it("writes the look on an item", () => {
    expect(toggleGroupItemAttrs({ variant: "outline", size: "lg" })).toEqual({
      "data-scope": "toggle-group",
      "data-slot": "item",
      "data-variant": "outline",
      "data-size": "lg",
    });
    expect(toggleGroupItemAttrs()).toEqual({ "data-scope": "toggle-group", "data-slot": "item" });
  });
});
