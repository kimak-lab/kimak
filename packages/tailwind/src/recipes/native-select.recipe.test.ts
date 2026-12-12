import { nativeSelectAnatomy, nativeSelectSizes } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import { nativeSelectRecipe } from "./native-select.recipe";

const css = nativeSelectRecipe();
const selectors = collectSelectors(css);
const root = nativeSelectAnatomy.root.selector;
const select = nativeSelectAnatomy.select.selector;
const icon = nativeSelectAnatomy.icon.selector;

/** The heights of the Input recipe's sizes of the same names. */
const inputHeights = { sm: "2rem", md: "2.25rem", lg: "2.5rem" } as const;

describe("nativeSelectRecipe", () => {
  it("only selects inside the native select scope", () => {
    expect(unscopedSelectors(css, "native-select")).toEqual([]);
  });

  it("removes the browser arrow and leaves room for the chevron", () => {
    expect(findRule(css, select)).toMatchObject({
      appearance: "none",
      paddingInlineEnd: "2.25rem",
      height: inputHeights.md,
    });
  });

  it.each(nativeSelectSizes)("gives the %s size the height of the Input size", (size) => {
    expect(findRule(css, `${root}[data-size="${size}"] > ${select}`)?.height).toBe(
      inputHeights[size],
    );
  });

  it("shares the Input focus, invalid, and dark states", () => {
    expect(selectors).toEqual(
      expect.arrayContaining([
        `${select}:focus-visible`,
        `${select}[aria-invalid="true"], ${select}[data-invalid]`,
        `.dark ${select}`,
      ]),
    );
    expect(findRule(css, `.dark ${select}`)).toMatchObject({ colorScheme: "dark" });
  });

  it("dims the wrapper, not the select, while disabled", () => {
    expect(findRule(css, `${root}:has(> ${select}:disabled)`)).toEqual({ opacity: "0.5" });
    expect(findRule(css, `${select}:disabled, ${select}[data-disabled]`)).toMatchObject({
      opacity: "1",
    });
  });

  it("draws a chevron in the empty icon and lets clicks through", () => {
    expect(findRule(css, icon)).toMatchObject({ position: "absolute", pointerEvents: "none" });
    expect(findRule(css, `${icon}:empty::before`)).toMatchObject({ content: '""' });
  });

  it("drops the chevron for a multiple select", () => {
    expect(findRule(css, `${root}:has(> ${select}[multiple]) > ${icon}`)).toEqual({
      display: "none",
    });
    expect(selectors.indexOf(`${root} > ${select}[multiple]`)).toBeGreaterThan(
      selectors.indexOf(`${root}[data-size="lg"] > ${select}`),
    );
  });

  it("has no motion", () => {
    expect(collectKeyframes(css)).toEqual([]);
  });
});
