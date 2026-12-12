import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { cardAnatomy } from "./card.anatomy.js";
import {
  cardActionAttrs,
  cardAttrs,
  cardContentAttrs,
  cardDescriptionAttrs,
  cardFooterAttrs,
  cardHeaderAttrs,
  cardSizes,
  cardTitleAttrs,
} from "./card.look.js";
import { cardSpec } from "./card.spec.js";

describe("cardSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(cardSpec, cardAnatomy);
  });

  it("is a look-only set of divs with no role and no keys", () => {
    expect(cardSpec.kind).toBe("look");
    expect(cardAnatomy.parts).toEqual([
      "root",
      "header",
      "title",
      "description",
      "action",
      "content",
      "footer",
    ]);
    for (const part of Object.values(cardSpec.parts)) {
      expect(part.tag).toBe("div");
      expect(part).not.toHaveProperty("role");
      expect(part.dataAttrs).toEqual([]);
    }
    expect(cardSpec.keyboard).toEqual([]);
  });

  it("documents the spacing variable and the md default size", () => {
    expect(Object.keys(cardSpec.parts.root.cssVars)).toEqual(["--kimak-card-spacing"]);
    expect(cardSpec.look.size.default).toBe("md");
    expect(cardSpec.look.size).not.toHaveProperty("reflectDefault");
  });
});

describe("card attrs", () => {
  it("writes only the anatomy when size is omitted", () => {
    expect(cardAttrs()).toEqual({ "data-scope": "card", "data-slot": "root" });
  });

  it.each(cardSizes)("writes the %s size as data-size", (size) => {
    expect(cardAttrs({ size })).toEqual({
      "data-scope": "card",
      "data-slot": "root",
      "data-size": size,
    });
  });

  it.each([
    ["header", cardHeaderAttrs],
    ["title", cardTitleAttrs],
    ["description", cardDescriptionAttrs],
    ["action", cardActionAttrs],
    ["content", cardContentAttrs],
    ["footer", cardFooterAttrs],
  ] as const)("writes the %s anatomy", (slot, attrs) => {
    expect(attrs()).toEqual({ "data-scope": "card", "data-slot": slot });
  });
});
