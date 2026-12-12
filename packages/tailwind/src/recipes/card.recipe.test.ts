import { cardAnatomy, cardSizes } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import { cardRecipe } from "./card.recipe";

const css = cardRecipe();
const selectors = collectSelectors(css);
const root = cardAnatomy.root.selector;

describe("cardRecipe", () => {
  it("only selects inside the card scope", () => {
    expect(unscopedSelectors(css, "card")).toEqual([]);
  });

  it("styles the root in the card colors with the md spacing", () => {
    expect(findRule(css, root)).toMatchObject({
      "--kimak-card-spacing": "1.5rem",
      backgroundColor: "var(--card)",
      color: "var(--card-foreground)",
      borderColor: "var(--border)",
      gap: "var(--kimak-card-spacing)",
    });
  });

  it("styles every part", () => {
    for (const part of cardAnatomy.parts) {
      expect(selectors).toContain(cardAnatomy[part].selector);
    }
  });

  it.each(cardSizes)("sets the spacing of the %s size", (size) => {
    expect(findRule(css, `${root}[data-size="${size}"]`)).toHaveProperty("--kimak-card-spacing");
  });

  it("pads header, content, and footer on the logical inline axis", () => {
    for (const part of ["header", "content", "footer"] as const) {
      expect(findRule(css, cardAnatomy[part].selector)).toMatchObject({
        paddingInline: "var(--kimak-card-spacing)",
      });
    }
  });

  it("adds an end column to the header only when it has an action", () => {
    expect(findRule(css, cardAnatomy.header.selector)).not.toHaveProperty("gridTemplateColumns");
    expect(
      findRule(css, `${cardAnatomy.header.selector}:has(> ${cardAnatomy.action.selector})`),
    ).toMatchObject({ gridTemplateColumns: "minmax(0, 1fr) auto" });
    expect(findRule(css, cardAnatomy.action.selector)).toMatchObject({ justifySelf: "end" });
  });

  it("mutes the description", () => {
    expect(findRule(css, cardAnatomy.description.selector)).toMatchObject({
      color: "var(--muted-foreground)",
    });
  });

  it("has no motion", () => {
    expect(collectKeyframes(css)).toEqual([]);
  });
});
