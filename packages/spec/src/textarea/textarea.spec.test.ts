import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { textareaAnatomy } from "./textarea.anatomy.js";
import { textareaAttrs } from "./textarea.look.js";
import { textareaSpec } from "./textarea.spec.js";

describe("textareaSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(textareaSpec, textareaAnatomy);
  });

  it("is a look-only native textarea that carries the field state", () => {
    expect(textareaSpec.kind).toBe("look");
    expect(textareaSpec.parts.root.tag).toBe("textarea");
    expect(textareaSpec.parts.root.ariaAttrs).toEqual(["aria-invalid", "aria-describedby"]);
    expect(textareaSpec.keyboard).toEqual([]);
  });
});

describe("textareaAttrs", () => {
  it("emits anatomy selectors", () => {
    expect(textareaAttrs()).toEqual({ "data-scope": "textarea", "data-slot": "root" });
  });
});
