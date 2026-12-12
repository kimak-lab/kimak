import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { buttonAnatomy } from "./button.anatomy.js";
import { buttonAttrs, buttonSizes, buttonVariants } from "./button.look.js";
import { buttonSpec } from "./button.spec.js";

describe("buttonSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(buttonSpec, buttonAnatomy);
  });

  it("names every button part as a stable styling surface", () => {
    expect(buttonAnatomy.root.attrs()).toEqual({
      "data-scope": "button",
      "data-slot": "root",
    });
    expect(buttonAnatomy.indicator.selector).toBe('[data-scope="button"][data-slot="indicator"]');
    expect(Object.values(buttonSpec.parts).filter((part) => "owner" in part)).toEqual([]);
  });

  it("binds button keyboard to native Enter and Space on root", () => {
    expect(buttonSpec.keyboard.map((binding) => [binding.code, binding.slot])).toEqual([
      ["Enter", "root"],
      ["Space", "root"],
    ]);
  });

  it("declares variant and size as look vocabulary on root", () => {
    expect(buttonSpec.look.variant.values).toBe(buttonVariants);
    expect(buttonSpec.look.size.values).toBe(buttonSizes);
    expect(Object.keys(buttonSpec.props)).not.toContain("variant");
    expect(Object.keys(buttonSpec.props)).not.toContain("size");
  });
});

describe("buttonAttrs", () => {
  it("emits anatomy selectors and look data attributes", () => {
    expect(buttonAttrs({ variant: "outline", size: "sm" })).toEqual({
      "data-scope": "button",
      "data-slot": "root",
      "data-variant": "outline",
      "data-size": "sm",
    });
  });

  it("omits look attributes for omitted props", () => {
    expect(buttonAttrs()).toEqual({ "data-scope": "button", "data-slot": "root" });
    expect(buttonAttrs({ variant: undefined, size: "lg" })).toEqual({
      "data-scope": "button",
      "data-slot": "root",
      "data-size": "lg",
    });
  });
});
