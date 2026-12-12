import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { skeletonAnatomy } from "./skeleton.anatomy.js";
import { skeletonAttrs } from "./skeleton.look.js";
import { skeletonSpec } from "./skeleton.spec.js";

describe("skeletonSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(skeletonSpec, skeletonAnatomy);
  });

  it("is a look-only div with no keys and no look props", () => {
    expect(skeletonSpec.kind).toBe("look");
    expect(skeletonAnatomy.parts).toEqual(["root"]);
    expect(skeletonSpec.parts.root.tag).toBe("div");
    expect(skeletonSpec.parts.root.dataAttrs).toEqual([]);
    expect(skeletonSpec.keyboard).toEqual([]);
    expect(skeletonSpec).not.toHaveProperty("look");
  });

  it("is hidden from assistive technology", () => {
    expect(skeletonSpec.parts.root.ariaAttrs).toEqual(["aria-hidden"]);
  });
});

describe("skeletonAttrs", () => {
  it("writes the anatomy", () => {
    expect(skeletonAttrs()).toEqual({ "data-scope": "skeleton", "data-slot": "root" });
  });
});
