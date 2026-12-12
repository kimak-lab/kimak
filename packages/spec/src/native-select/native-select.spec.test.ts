import { describe, expect, it } from "vitest";
import { inputSizes } from "../input/input.look.js";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { nativeSelectAnatomy } from "./native-select.anatomy.js";
import {
  nativeSelectAttrs,
  nativeSelectIconAttrs,
  nativeSelectSelectAttrs,
  nativeSelectSizes,
} from "./native-select.look.js";
import { nativeSelectSpec } from "./native-select.spec.js";

describe("nativeSelectSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(nativeSelectSpec, nativeSelectAnatomy);
  });

  it("is a look-only native select that carries the field state", () => {
    expect(nativeSelectSpec.kind).toBe("look");
    expect(nativeSelectAnatomy.parts).toEqual(["root", "select", "icon"]);
    expect(nativeSelectSpec.parts.select.tag).toBe("select");
    expect(nativeSelectSpec.parts.select.dataAttrs).toEqual([
      "data-invalid",
      "data-disabled",
      "data-required",
      "data-readonly",
    ]);
    expect(nativeSelectSpec.parts.icon.ariaAttrs).toEqual(["aria-hidden"]);
    expect(nativeSelectSpec.keyboard).toEqual([]);
  });

  it("declares size as look vocabulary that reuses the Input sizes", () => {
    expect(nativeSelectSpec.look.size.values).toBe(nativeSelectSizes);
    expect(nativeSelectSizes).toEqual(inputSizes);
    expect(nativeSelectSpec.look.size.default).toBe("md");
    expect(Object.keys(nativeSelectSpec.props)).not.toContain("size");
  });
});

describe("native select attrs", () => {
  it("writes the size on the root only when set", () => {
    expect(nativeSelectAttrs()).toEqual({ "data-scope": "native-select", "data-slot": "root" });
    expect(nativeSelectAttrs({ size: "sm" })).toEqual({
      "data-scope": "native-select",
      "data-slot": "root",
      "data-size": "sm",
    });
  });

  it("writes the select and icon anatomy", () => {
    expect(nativeSelectSelectAttrs()).toEqual({
      "data-scope": "native-select",
      "data-slot": "select",
    });
    expect(nativeSelectIconAttrs()).toEqual({ "data-scope": "native-select", "data-slot": "icon" });
  });
});
