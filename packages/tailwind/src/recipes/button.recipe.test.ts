import { buttonAnatomy, buttonSizes, buttonVariants } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import { buttonRecipe } from "./button.recipe";

const css = buttonRecipe();
const selectors = collectSelectors(css);
const root = buttonAnatomy.root.selector;
const indicator = buttonAnatomy.indicator.selector;

describe("buttonRecipe", () => {
  it("only selects inside the button scope", () => {
    expect(unscopedSelectors(css, "button")).toEqual([]);
  });

  it("styles every anatomy part", () => {
    expect(selectors).toContain(root);
    expect(selectors).toContain(indicator);
  });

  it("styles the interaction and state selectors", () => {
    expect(selectors).toEqual(
      expect.arrayContaining([
        `${root}:hover`,
        `${root}:focus-visible`,
        `${root}[data-disabled]`,
        `${root}[data-loading]`,
      ]),
    );
    expect(findRule(css, `${root}:focus-visible`)).toMatchObject({ outline: "none" });
  });

  it.each(buttonVariants)("styles the %s variant and its hover", (variant) => {
    expect(selectors).toContain(`${root}[data-variant="${variant}"]`);
    expect(selectors).toContain(`${root}[data-variant="${variant}"]:hover`);
  });

  it.each(buttonSizes)("styles the %s size, its icons, and its indicator", (size) => {
    expect(selectors).toContain(`${root}[data-size="${size}"]`);
    expect(selectors).toContain(`${root}[data-size="${size}"] ${indicator}:empty`);
    expect(selectors).toContain(
      `${root}[data-size="${size}"] svg, ${root}[data-size="${size}"] [data-icon]`,
    );
  });

  it("emits the focus ring after every variant rule so no variant overrides it", () => {
    const keys = Object.keys(css);
    const focusIndex = keys.indexOf(`${buttonAnatomy.root.selector}:focus-visible`);
    expect(focusIndex).toBeGreaterThan(-1);
    for (const variant of buttonVariants) {
      const variantIndex = keys.indexOf(
        `${buttonAnatomy.root.selector}[data-variant="${variant}"]`,
      );
      expect(variantIndex).toBeGreaterThan(-1);
      expect(focusIndex).toBeGreaterThan(variantIndex);
    }
  });

  it("spaces inline icons on the logical side", () => {
    expect(findRule(css, `${root} [data-icon="inline-start"]`)).toHaveProperty("marginInlineEnd");
    expect(findRule(css, `${root} [data-icon="inline-end"]`)).toHaveProperty("marginInlineStart");
  });

  it("spins an empty loading indicator with the shared keyframes", () => {
    expect(collectKeyframes(css)).toEqual(["kimak-spin"]);
    const spinner = findRule(
      css,
      `${root}[data-loading] ${indicator}:empty, ${indicator}[data-loading]:empty`,
    );
    expect(spinner?.animation).toMatch(/^kimak-spin /);
  });

  it("adjusts the low-contrast variants in dark mode", () => {
    expect(selectors).toEqual(
      expect.arrayContaining([
        `.dark ${root}[data-variant="destructive"]`,
        `.dark ${root}[data-variant="outline"]`,
        `.dark ${root}[data-variant="outline"]:hover`,
        `.dark ${root}[data-variant="ghost"]:hover`,
      ]),
    );
  });
});
