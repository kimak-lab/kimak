import { paginationAnatomy } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import { paginationRecipe } from "./pagination.recipe";

const css = paginationRecipe();
const selectors = collectSelectors(css);
const { root, content, link, previous, next, ellipsis } = Object.fromEntries(
  paginationAnatomy.parts.map((slot) => [slot, paginationAnatomy[slot].selector]),
) as Record<(typeof paginationAnatomy.parts)[number], string>;
const links = [link, previous, next];
const every = (suffix: string) => links.map((selector) => `${selector}${suffix}`).join(", ");

describe("paginationRecipe", () => {
  it("only selects inside the pagination scope", () => {
    expect(unscopedSelectors(css, "pagination")).toEqual([]);
  });

  it("centers a row of items without list markers", () => {
    expect(findRule(css, root)).toMatchObject({ display: "flex", justifyContent: "center" });
    expect(findRule(css, content)).toMatchObject({ display: "flex", listStyle: "none" });
  });

  it("gives every link the ghost button look at the md height", () => {
    expect(findRule(css, every(""))).toMatchObject({
      height: "2.25rem",
      backgroundColor: "transparent",
      borderColor: "transparent",
      borderRadius: "var(--radius-md)",
    });
    expect(findRule(css, every(":hover"))).toMatchObject({ backgroundColor: "var(--accent)" });
  });

  it("draws the current page as an outline button, from data-active or aria-current", () => {
    expect(findRule(css, `${link}[data-active], ${link}[aria-current="page"]`)).toMatchObject({
      borderColor: "var(--border)",
      backgroundColor: "var(--background)",
    });
    expect(selectors).toContain(`.dark ${link}[data-active], .dark ${link}[aria-current="page"]`);
  });

  it("dims disabled links", () => {
    expect(findRule(css, every("[data-disabled]"))).toEqual({
      pointerEvents: "none",
      opacity: "0.5",
    });
  });

  it("draws chevrons on previous and next while they hold no icon, mirrored in right-to-left text", () => {
    expect(selectors).toEqual(
      expect.arrayContaining([
        `${previous}:not(:has(svg))::before`,
        `${previous}:not(:has(svg)):dir(rtl)::before`,
        `${next}:not(:has(svg))::after`,
        `${next}:not(:has(svg)):dir(rtl)::after`,
      ]),
    );
  });

  it("draws three dots in an empty ellipsis", () => {
    expect(selectors).toContain(`${ellipsis}:empty::before`);
  });

  it("shows a focus ring on every link, after the state rules", () => {
    expect(selectors.at(-1)).toBe(every(":focus-visible"));
    expect(findRule(css, every(":focus-visible"))).toMatchObject({ outline: "none" });
  });

  it("has no motion", () => {
    expect(collectKeyframes(css)).toEqual([]);
  });
});
