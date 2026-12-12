import { describe, expect, it } from "vitest";
import { buttonVariants } from "../button/button.look.js";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { badgeAnatomy } from "./badge.anatomy.js";
import { badgeAttrs, badgeVariants } from "./badge.look.js";
import { badgeSpec } from "./badge.spec.js";

describe("badgeSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(badgeSpec, badgeAnatomy);
  });

  it("is a look-only span with no keys", () => {
    expect(badgeSpec.kind).toBe("look");
    expect(badgeAnatomy.parts).toEqual(["root"]);
    expect(badgeSpec.parts.root.tag).toBe("span");
    expect(badgeSpec.parts.root.dataAttrs).toEqual([]);
    expect(badgeSpec.keyboard).toEqual([]);
  });

  it("uses a subset of the button variants", () => {
    expect(buttonVariants).toEqual(expect.arrayContaining([...badgeVariants]));
    expect(badgeSpec.look.variant.default).toBe("default");
  });
});

describe("badgeAttrs", () => {
  it("writes only the anatomy when variant is omitted", () => {
    expect(badgeAttrs()).toEqual({ "data-scope": "badge", "data-slot": "root" });
  });

  it.each(badgeVariants)("writes the %s variant as data-variant", (variant) => {
    expect(badgeAttrs({ variant })).toEqual({
      "data-scope": "badge",
      "data-slot": "root",
      "data-variant": variant,
    });
  });
});
