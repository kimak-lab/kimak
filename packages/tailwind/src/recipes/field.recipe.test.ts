import { fieldAnatomy, fieldOrientations } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import { collectSelectors, findRule, unscopedSelectors } from "../testing/recipe-css";
import { fieldRecipe } from "./field.recipe";
import { labelLook } from "./label.recipe";

const css = fieldRecipe();
const selectors = collectSelectors(css);
const root = fieldAnatomy.root.selector;
const label = fieldAnatomy.label.selector;
const content = fieldAnatomy.content.selector;

describe("fieldRecipe", () => {
  it("only selects inside the field scope", () => {
    expect(unscopedSelectors(css, "field")).toEqual([]);
  });

  it("styles the root, label, description, and error, and leaves the control to its own recipe", () => {
    expect(selectors).toEqual(
      expect.arrayContaining([
        root,
        label,
        fieldAnatomy.description.selector,
        fieldAnatomy.error.selector,
      ]),
    );
    expect(selectors.some((selector) => selector.includes('[data-slot="control"]'))).toBe(false);
  });

  it("gives the label the Label look, with room for wrapped lines", () => {
    expect(findRule(css, label)).toMatchObject({ ...labelLook(), lineHeight: "1.375" });
  });

  it.each(fieldOrientations)("lays out the %s orientation", (orientation) => {
    expect(selectors).toContain(`${root}[data-orientation="${orientation}"]`);
  });

  it("makes the content a column that takes the free space and can shrink", () => {
    expect(findRule(css, content)).toMatchObject({
      display: "flex",
      flexDirection: "column",
      flex: "1",
      minWidth: "0",
    });
  });

  it("aligns the control of a horizontal field with the first line of its content", () => {
    const horizontal = `${root}[data-orientation="horizontal"]`;
    expect(findRule(css, `${horizontal}:has(> ${content})`)).toEqual({ alignItems: "flex-start" });
    expect(findRule(css, `${horizontal}:has(> ${content}) > :not(${content})`)).toHaveProperty(
      "marginBlockStart",
    );
  });

  it("styles the label from the field state", () => {
    expect(findRule(css, `${label}[data-invalid]`)).toHaveProperty("color");
    expect(findRule(css, `${label}[data-disabled]`)).toEqual({ opacity: "0.5" });
  });
});
