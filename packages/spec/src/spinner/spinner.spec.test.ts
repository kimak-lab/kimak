import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { spinnerAnatomy } from "./spinner.anatomy.js";
import { spinnerAttrs } from "./spinner.look.js";
import { spinnerSpec } from "./spinner.spec.js";

describe("spinnerSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(spinnerSpec, spinnerAnatomy);
  });

  it("is a decorative look-only part", () => {
    expect(spinnerSpec.kind).toBe("look");
    expect(spinnerSpec.parts.root.ariaAttrs).toEqual(["aria-hidden"]);
    expect(spinnerSpec.keyboard).toEqual([]);
  });

  it("emits anatomy selectors", () => {
    expect(spinnerAttrs()).toEqual({
      "data-scope": "spinner",
      "data-slot": "root",
    });
  });
});
