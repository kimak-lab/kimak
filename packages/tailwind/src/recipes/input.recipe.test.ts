import { inputAnatomy, inputSizes } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import { collectSelectors, findRule, unscopedSelectors } from "../testing/recipe-css";
import { inputRecipe } from "./input.recipe";

const css = inputRecipe();
const selectors = collectSelectors(css);
const root = inputAnatomy.root.selector;

/** The heights of the Button recipe's sizes of the same names. */
const buttonHeights = { sm: "2rem", md: "2.25rem", lg: "2.5rem" } as const;

describe("inputRecipe", () => {
  it("only selects inside the input scope", () => {
    expect(unscopedSelectors(css, "input")).toEqual([]);
  });

  it("styles the root at the md size by default", () => {
    expect(findRule(css, root)).toMatchObject({ height: buttonHeights.md, width: "100%" });
  });

  it.each(inputSizes)("gives the %s size the height of the Button size", (size) => {
    expect(findRule(css, `${root}[data-size="${size}"]`)?.height).toBe(buttonHeights[size]);
  });

  it("styles focus, invalid, disabled, placeholder, and the file button", () => {
    expect(selectors).toEqual(
      expect.arrayContaining([
        `${root}:focus-visible`,
        `${root}[aria-invalid="true"], ${root}[data-invalid]`,
        `${root}[aria-invalid="true"]:focus-visible, ${root}[data-invalid]:focus-visible`,
        `${root}:disabled, ${root}[data-disabled]`,
        `${root}::placeholder`,
        `${root}::file-selector-button`,
      ]),
    );
    expect(findRule(css, `${root}:focus-visible`)).toMatchObject({ outline: "none" });
  });

  it("adjusts the surface and the invalid ring in dark mode", () => {
    expect(selectors).toEqual(
      expect.arrayContaining([
        `.dark ${root}`,
        `.dark ${root}[aria-invalid="true"]:focus-visible, .dark ${root}[data-invalid]:focus-visible`,
      ]),
    );
  });

  it("drops to the small font size from the md breakpoint, inside its own rule", () => {
    expect(findRule(css, root)?.["@media (min-width: 48rem)"]).toEqual({ fontSize: "0.875rem" });
  });
});
