import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { separatorAnatomy } from "./separator.anatomy.js";
import { separatorAriaAttrs, separatorAttrs, separatorOrientations } from "./separator.look.js";
import { separatorSpec } from "./separator.spec.js";

describe("separatorSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(separatorSpec, separatorAnatomy);
  });

  it("is a look-only div with no keys", () => {
    expect(separatorSpec.kind).toBe("look");
    expect(separatorAnatomy.parts).toEqual(["root"]);
    expect(separatorSpec.parts.root.tag).toBe("div");
    expect(separatorSpec.parts.root.dataAttrs).toEqual([]);
    expect(separatorSpec.parts.root.ariaAttrs).toEqual(["aria-orientation"]);
    expect(separatorSpec.keyboard).toEqual([]);
  });

  it("is decorative and horizontal by default", () => {
    expect(separatorSpec.props.decorative.default).toBe("true");
    expect(separatorSpec.look.orientation.default).toBe("horizontal");
  });
});

describe("separatorAttrs", () => {
  it("writes the horizontal default", () => {
    expect(separatorAttrs()).toEqual({
      "data-scope": "separator",
      "data-slot": "root",
      "data-orientation": "horizontal",
    });
  });

  it.each(separatorOrientations)("writes the %s orientation as data-orientation", (orientation) => {
    expect(separatorAttrs({ orientation })["data-orientation"]).toBe(orientation);
  });
});

describe("separatorAriaAttrs", () => {
  it("is role=none while decorative, whatever the orientation", () => {
    expect(separatorAriaAttrs()).toEqual({ role: "none" });
    expect(separatorAriaAttrs({ orientation: "vertical" })).toEqual({ role: "none" });
    expect(separatorAriaAttrs({ decorative: undefined })).toEqual({ role: "none" });
  });

  it("is role=separator without aria-orientation when horizontal", () => {
    expect(separatorAriaAttrs({ decorative: false })).toEqual({ role: "separator" });
    expect(separatorAriaAttrs({ decorative: false, orientation: "horizontal" })).toEqual({
      role: "separator",
    });
  });

  it("adds aria-orientation when vertical and not decorative", () => {
    expect(separatorAriaAttrs({ decorative: false, orientation: "vertical" })).toEqual({
      role: "separator",
      "aria-orientation": "vertical",
    });
  });
});
