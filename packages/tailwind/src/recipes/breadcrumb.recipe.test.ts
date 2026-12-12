import { breadcrumbAnatomy } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import { chevronGlyph, chevronGlyphRtl, dotsGlyph } from "../glyphs";
import { breadcrumbRecipe } from "./breadcrumb.recipe";

const css = breadcrumbRecipe();
const selectors = collectSelectors(css);
const { list, item, link, page, separator, ellipsis } = Object.fromEntries(
  breadcrumbAnatomy.parts.map((slot) => [slot, breadcrumbAnatomy[slot].selector]),
) as Record<(typeof breadcrumbAnatomy.parts)[number], string>;

describe("breadcrumbRecipe", () => {
  it("only selects inside the breadcrumb scope", () => {
    expect(unscopedSelectors(css, "breadcrumb")).toEqual([]);
  });

  it("lays the list out as a wrapping row of muted text", () => {
    expect(findRule(css, list)).toMatchObject({
      display: "flex",
      flexWrap: "wrap",
      listStyle: "none",
      color: "var(--muted-foreground)",
    });
    expect(selectors).toContain(item);
  });

  it("brightens links on hover, shows a focus ring, and draws the page in the foreground color", () => {
    expect(findRule(css, `${link}:hover`)).toEqual({ color: "var(--foreground)" });
    expect(findRule(css, `${link}:focus-visible`)).toMatchObject({ outline: "none" });
    expect(findRule(css, page)).toMatchObject({ color: "var(--foreground)" });
  });

  it("draws a chevron in an empty separator that mirrors in right-to-left text", () => {
    expect(findRule(css, `${separator}:empty::before`)).toMatchObject({
      content: '""',
      borderBlockStartWidth: "1.5px",
      borderInlineEndWidth: "1.5px",
    });
    expect(findRule(css, `${separator}:empty:dir(rtl)::before`)).toEqual({
      transform: "rotate(-45deg)",
    });
    expect(selectors).toContain(`${separator} > svg`);
  });

  it("draws three dots in an empty ellipsis", () => {
    expect(findRule(css, `${ellipsis}:empty::before`)).toEqual(dotsGlyph());
    expect(selectors).toContain(`${ellipsis} > svg`);
  });

  it("has no motion", () => {
    expect(collectKeyframes(css)).toEqual([]);
  });
});

describe("glyph helpers", () => {
  it("turns an inline chevron the other way in right-to-left text", () => {
    expect(chevronGlyph("inline-end", "1px").transform).toBe("rotate(45deg)");
    expect(chevronGlyphRtl("inline-end")).toEqual({ transform: "rotate(-45deg)" });
    expect(chevronGlyph("inline-start", "1px").transform).toBe("rotate(-45deg)");
    expect(chevronGlyphRtl("inline-start")).toEqual({ transform: "rotate(45deg)" });
  });

  it("keeps a downward chevron on physical sides, since it does not mirror", () => {
    expect(chevronGlyph("block-end", "1px")).toMatchObject({
      borderRightWidth: "1.5px",
      borderBottomWidth: "1.5px",
    });
  });
});
