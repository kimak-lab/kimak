import { badgeAnatomy, badgeVariants } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import { badgeRecipe } from "./badge.recipe";

const css = badgeRecipe();
const selectors = collectSelectors(css);
const root = badgeAnatomy.root.selector;
const interactive = `${root}:is(:any-link, :enabled)`;

describe("badgeRecipe", () => {
  it("only selects inside the badge scope", () => {
    expect(unscopedSelectors(css, "badge")).toEqual([]);
  });

  it("styles the root with the default look", () => {
    expect(selectors).toContain(root);
    expect(findRule(css, root)).toMatchObject({ backgroundColor: "var(--primary)" });
  });

  it("shows a focus ring after the variants and hovers only as a link or a button", () => {
    expect(findRule(css, `${root}:focus-visible`)).toMatchObject({ outline: "none" });
    expect(selectors.at(-1)).toBe(`${root}:focus-visible`);
    expect(selectors).toContain(`${interactive}:hover`);
    expect(selectors).not.toContain(`${root}:hover`);
  });

  it.each(badgeVariants)("styles the %s variant and its hover", (variant) => {
    expect(selectors).toContain(`${root}[data-variant="${variant}"]`);
    expect(selectors).toContain(`${interactive}[data-variant="${variant}"]:hover`);
  });

  it("sizes icons and trims the padding next to an edge icon on the logical side", () => {
    expect(findRule(css, `${root} svg, ${root} [data-icon]`)).toMatchObject({
      width: "0.75rem",
      height: "0.75rem",
    });
    expect(findRule(css, `${root}:has(> [data-icon="inline-start"])`)).toHaveProperty(
      "paddingInlineStart",
    );
    expect(findRule(css, `${root}:has(> [data-icon="inline-end"])`)).toHaveProperty(
      "paddingInlineEnd",
    );
  });

  it("adjusts the low-contrast variants in dark mode", () => {
    expect(selectors).toEqual(
      expect.arrayContaining([
        `.dark ${root}[data-variant="destructive"]`,
        `.dark ${root}[data-variant="outline"]`,
        `.dark ${interactive}[data-variant="outline"]:hover`,
        `.dark ${interactive}[data-variant="destructive"]:hover`,
      ]),
    );
  });

  it("has no motion", () => {
    expect(collectKeyframes(css)).toEqual([]);
  });
});
