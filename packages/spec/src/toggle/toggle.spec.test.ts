import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { toggleAnatomy } from "./toggle.anatomy.js";
import { toggleAttrs, toggleSizes, toggleVariants } from "./toggle.look.js";
import { toggleDataStates } from "./toggle.parts.js";
import { toggleSpec } from "./toggle.spec.js";

describe("toggleSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(toggleSpec, toggleAnatomy);
  });

  it("names the root as the only part, owned by the machine", () => {
    expect(toggleAnatomy.parts).toEqual(["root"]);
    expect(toggleAnatomy.root.selector).toBe('[data-scope="toggle"][data-slot="root"]');
    expect(Object.values(toggleSpec.parts).filter((part) => "owner" in part)).toEqual([]);
  });

  it("makes the root a native button with aria-pressed and an on / off data-state", () => {
    expect(toggleSpec.parts.root.tag).toBe("button");
    expect(toggleSpec.parts.root).not.toHaveProperty("role");
    expect(toggleSpec.parts.root.ariaAttrs).toEqual(["aria-pressed"]);
    expect(toggleSpec.parts.root.dataAttrs).toEqual(["data-state", "data-disabled"]);
    expect(toggleDataStates).toEqual(["on", "off"]);
  });

  it("makes pressed controllable with onPressedChange", () => {
    expect(toggleSpec.props.pressed.controlled).toBe(true);
    expect(toggleSpec.props.defaultPressed.default).toBe("false");
    expect(Object.keys(toggleSpec.events)).toEqual(["onPressedChange"]);
  });

  it("toggles on native Space and Enter on the root", () => {
    expect(
      toggleSpec.keyboard.map((binding) => [
        binding.code,
        binding.slot,
        "preventDefault" in binding ? binding.preventDefault : false,
      ]),
    ).toEqual([
      ["Space", "root", false],
      ["Enter", "root", false],
    ]);
  });

  it("declares variant and size as look vocabulary, not machine props", () => {
    expect(toggleSpec.look.variant.values).toBe(toggleVariants);
    expect(toggleSpec.look.size.values).toBe(toggleSizes);
    expect(toggleVariants).toEqual(["default", "outline"]);
    expect(toggleSizes).toEqual(["sm", "md", "lg"]);
    expect(Object.keys(toggleSpec.props)).not.toContain("variant");
    expect(Object.keys(toggleSpec.props)).not.toContain("size");
  });
});

describe("toggleAttrs", () => {
  it("emits anatomy selectors and look data attributes", () => {
    expect(toggleAttrs({ variant: "outline", size: "sm" })).toEqual({
      "data-scope": "toggle",
      "data-slot": "root",
      "data-variant": "outline",
      "data-size": "sm",
    });
  });

  it("omits look attributes for omitted props", () => {
    expect(toggleAttrs()).toEqual({ "data-scope": "toggle", "data-slot": "root" });
  });
});
