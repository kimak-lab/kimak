import { toggleGroupAnatomy, toggleSizes, toggleVariants } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import { collectSelectors, findRule, unscopedSelectors } from "../testing/recipe-css";
import { toggleGroupRecipe } from "./toggle-group.recipe";
import { toggleLook } from "./toggle.recipe";

const css = toggleGroupRecipe();
const selectors = collectSelectors(css);
const root = toggleGroupAnatomy.root.selector;
const item = toggleGroupAnatomy.item.selector;

describe("toggleGroupRecipe", () => {
  it("only selects inside the toggle group scope", () => {
    expect(unscopedSelectors(css, "toggle-group")).toEqual([]);
  });

  it("styles every anatomy part, the items with the Toggle look", () => {
    expect(selectors).toContain(root);
    expect(findRule(css, item)).toEqual(toggleLook());
  });

  it("lays the items out in a column when vertical", () => {
    expect(findRule(css, `${root}[data-orientation="vertical"]`)).toMatchObject({
      flexDirection: "column",
    });
  });

  it("styles the item states", () => {
    expect(selectors).toEqual(
      expect.arrayContaining([
        `${item}[data-state="on"]`,
        `${item}:hover`,
        `${item}:disabled, ${item}[data-disabled]`,
        `${item}:focus-visible`,
      ]),
    );
  });

  it.each(toggleVariants)("styles the %s variant on items", (variant) => {
    expect(selectors).toContain(`${item}[data-variant="${variant}"]`);
  });

  it.each(toggleSizes)("styles the %s size on items", (size) => {
    expect(selectors).toContain(`${item}[data-size="${size}"]`);
  });

  it.each([
    ["horizontal", "borderInlineStartWidth"],
    ["vertical", "borderBlockStartWidth"],
  ])("joins %s items with square inner corners and one border", (orientation, border) => {
    const joined = `${item}[data-orientation="${orientation}"]`;
    expect(selectors).toContain(`${joined}:not(:first-child)`);
    expect(selectors).toContain(`${joined}:not(:last-child)`);
    expect(findRule(css, `${joined}[data-variant="outline"]:not(:first-child)`)).toEqual({
      [border]: "0",
    });
  });

  it("lifts the focused item and emits its ring after every variant rule", () => {
    const keys = Object.keys(css);
    expect(keys.at(-1)).toBe(`${item}:focus-visible`);
    expect(findRule(css, `${item}:focus-visible`)).toMatchObject({ outline: "none", zIndex: "1" });
  });
});
