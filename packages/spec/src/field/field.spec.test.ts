import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { fieldAnatomy } from "./field.anatomy.js";
import { fieldAttrs, fieldOrientations } from "./field.look.js";
import { fieldStateDataAttrs } from "./field.parts.js";
import { fieldSpec } from "./field.spec.js";

describe("fieldSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(fieldSpec, fieldAnatomy);
  });

  it("names every field part as a machine part", () => {
    expect(fieldAnatomy.parts).toEqual([
      "root",
      "label",
      "control",
      "description",
      "error",
      "content",
    ]);
    expect(fieldAnatomy.control.selector).toBe('[data-scope="field"][data-slot="control"]');
    expect(Object.values(fieldSpec.parts).filter((part) => "owner" in part)).toEqual([]);
  });

  it("puts the field state data attributes on every part", () => {
    for (const part of Object.values(fieldSpec.parts)) {
      expect(part.dataAttrs).toEqual(fieldStateDataAttrs);
    }
  });

  it("wires the control with aria-invalid and aria-describedby and announces the error", () => {
    expect(fieldSpec.parts.label.tag).toBe("label");
    expect(fieldSpec.parts.control.ariaAttrs).toEqual(["aria-invalid", "aria-describedby"]);
    expect(fieldSpec.parts.error.role).toBe("alert");
  });

  it("marks the error as the presence part with forceMount", () => {
    expect(fieldSpec.presence.parts).toEqual(["error"]);
    expect(fieldSpec.parts.error.props.forceMount.default).toBe("false");
    expect(Object.keys(fieldSpec.props)).not.toContain("forceMount");
  });

  it("has no keys and no events of its own", () => {
    expect(fieldSpec.keyboard).toEqual([]);
    expect(fieldSpec.events).toEqual({});
  });

  it("declares orientation as look vocabulary on root", () => {
    expect(fieldSpec.look.orientation.values).toBe(fieldOrientations);
    expect(Object.keys(fieldSpec.props)).not.toContain("orientation");
  });
});

describe("fieldAttrs", () => {
  it("defaults orientation to vertical", () => {
    expect(fieldAttrs()).toEqual({
      "data-scope": "field",
      "data-slot": "root",
      "data-orientation": "vertical",
    });
    expect(fieldAttrs({ orientation: "horizontal" })["data-orientation"]).toBe("horizontal");
  });
});
