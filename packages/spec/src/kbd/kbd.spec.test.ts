import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { kbdAnatomy } from "./kbd.anatomy.js";
import { kbdAttrs, kbdGroupAttrs } from "./kbd.look.js";
import { kbdSpec } from "./kbd.spec.js";

describe("kbdSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(kbdSpec, kbdAnatomy);
  });

  it("is a look-only pair of kbd elements with no keys", () => {
    expect(kbdSpec.kind).toBe("look");
    expect(kbdAnatomy.parts).toEqual(["root", "group"]);
    expect(kbdSpec.parts.root.tag).toBe("kbd");
    expect(kbdSpec.parts.group.tag).toBe("kbd");
    expect(kbdSpec.keyboard).toEqual([]);
    expect(kbdSpec).not.toHaveProperty("look");
  });
});

describe("kbd attrs", () => {
  it("writes the root anatomy", () => {
    expect(kbdAttrs()).toEqual({ "data-scope": "kbd", "data-slot": "root" });
  });

  it("writes the group anatomy", () => {
    expect(kbdGroupAttrs()).toEqual({ "data-scope": "kbd", "data-slot": "group" });
  });
});
