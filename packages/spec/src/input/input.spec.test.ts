import { describe, expect, it } from "vitest";
import { buttonSizes } from "../button/button.look.js";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { inputAnatomy } from "./input.anatomy.js";
import { inputAttrs, inputSizes } from "./input.look.js";
import { inputSpec } from "./input.spec.js";

describe("inputSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(inputSpec, inputAnatomy);
  });

  it("is a look-only native input that carries the field state", () => {
    expect(inputSpec.kind).toBe("look");
    expect(inputSpec.parts.root.tag).toBe("input");
    expect(inputSpec.parts.root.dataAttrs).toEqual([
      "data-invalid",
      "data-disabled",
      "data-required",
      "data-readonly",
    ]);
    expect(inputSpec.keyboard).toEqual([]);
  });

  it("declares size as look vocabulary that reuses Button size names", () => {
    expect(inputSpec.look.size.values).toBe(inputSizes);
    for (const size of inputSizes) expect(buttonSizes).toContain(size);
    expect(Object.keys(inputSpec.props)).not.toContain("size");
  });
});

describe("inputAttrs", () => {
  it("emits anatomy selectors and the size attribute", () => {
    expect(inputAttrs({ size: "sm" })).toEqual({
      "data-scope": "input",
      "data-slot": "root",
      "data-size": "sm",
    });
  });

  it("omits the size attribute when size is omitted", () => {
    expect(inputAttrs()).toEqual({ "data-scope": "input", "data-slot": "root" });
  });
});
