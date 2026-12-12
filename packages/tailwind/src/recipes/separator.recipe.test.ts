import { separatorAnatomy, separatorOrientations } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import { separatorRecipe } from "./separator.recipe";

const css = separatorRecipe();
const selectors = collectSelectors(css);
const root = separatorAnatomy.root.selector;

describe("separatorRecipe", () => {
  it("only selects inside the separator scope", () => {
    expect(unscopedSelectors(css, "separator")).toEqual([]);
  });

  it("draws the root in the border color", () => {
    expect(findRule(css, root)).toMatchObject({ backgroundColor: "var(--border)", border: "0" });
  });

  it.each(separatorOrientations)("sizes a %s line", (orientation) => {
    expect(selectors).toContain(`${root}[data-orientation="${orientation}"]`);
  });

  it("fills the width when horizontal and stretches when vertical", () => {
    expect(findRule(css, `${root}[data-orientation="horizontal"]`)).toEqual({
      width: "100%",
      height: "1px",
    });
    expect(findRule(css, `${root}[data-orientation="vertical"]`)).toEqual({
      width: "1px",
      alignSelf: "stretch",
    });
  });

  it("has no motion", () => {
    expect(collectKeyframes(css)).toEqual([]);
  });
});
