import { textareaAnatomy } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import { collectSelectors, findRule, unscopedSelectors } from "../testing/recipe-css";
import { textareaRecipe } from "./textarea.recipe";

const css = textareaRecipe();
const selectors = collectSelectors(css);
const root = textareaAnatomy.root.selector;

describe("textareaRecipe", () => {
  it("only selects inside the textarea scope", () => {
    expect(unscopedSelectors(css, "textarea")).toEqual([]);
  });

  it("grows with its content from a minimum height", () => {
    expect(findRule(css, root)).toMatchObject({ fieldSizing: "content", minHeight: "4rem" });
    expect(findRule(css, root)).not.toHaveProperty("height");
  });

  it("styles focus, invalid, disabled, and placeholder like the input", () => {
    expect(selectors).toEqual(
      expect.arrayContaining([
        `${root}:focus-visible`,
        `${root}[aria-invalid="true"], ${root}[data-invalid]`,
        `${root}:disabled, ${root}[data-disabled]`,
        `${root}::placeholder`,
        `.dark ${root}`,
      ]),
    );
  });
});
