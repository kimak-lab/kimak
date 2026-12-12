import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { labelAnatomy } from "./label.anatomy.js";
import { labelAttrs } from "./label.look.js";
import { labelSpec } from "./label.spec.js";

describe("labelSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(labelSpec, labelAnatomy);
  });

  it("is a look-only native label with no keys", () => {
    expect(labelSpec.kind).toBe("look");
    expect(labelSpec.parts.root.tag).toBe("label");
    expect(labelSpec.keyboard).toEqual([]);
  });
});

describe("labelAttrs", () => {
  it("emits anatomy selectors", () => {
    expect(labelAttrs()).toEqual({ "data-scope": "label", "data-slot": "root" });
  });
});
