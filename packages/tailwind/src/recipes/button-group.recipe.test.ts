import { buttonGroupAnatomy, buttonGroupOrientations } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import { buttonGroupRecipe } from "./button-group.recipe";

const css = buttonGroupRecipe();
const selectors = collectSelectors(css);
const group = buttonGroupAnatomy.root.selector;
const separator = buttonGroupAnatomy.separator.selector;
const text = buttonGroupAnatomy.text.selector;

describe("buttonGroupRecipe", () => {
  it("only selects inside the button group scope", () => {
    expect(unscopedSelectors(css, "button-group")).toEqual([]);
  });

  it("styles every anatomy part", () => {
    expect(selectors).toEqual(expect.arrayContaining([group, separator, text]));
  });

  it.each(buttonGroupOrientations)("lays out and joins the children when %s", (orientation) => {
    const root = `${group}[data-orientation="${orientation}"]`;
    expect(selectors).toEqual(
      expect.arrayContaining([
        root,
        `${root} > *:not(:first-child)`,
        `${root} > *:not(:last-child)`,
      ]),
    );
  });

  it.each(buttonGroupOrientations)("sizes a %s separator", (orientation) => {
    expect(selectors).toContain(`${separator}[data-orientation="${orientation}"]`);
  });

  it("joins with logical properties so RTL needs no override", () => {
    const joined = findRule(css, `${group}[data-orientation="horizontal"] > *:not(:first-child)`);
    expect(joined).toMatchObject({ borderStartStartRadius: "0", borderInlineStartWidth: "0" });
  });

  it("lifts a focused child and spaces nested groups", () => {
    expect(selectors).toContain(`${group} > *:focus-visible`);
    expect(selectors).toContain(`${group}:has(> ${group})`);
  });

  it("has no motion", () => {
    expect(collectKeyframes(css)).toEqual([]);
  });
});
