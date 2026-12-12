import { checkboxAnatomy } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import { collectSelectors, findRule, unscopedSelectors } from "../testing/recipe-css";
import { tokens } from "../theme";
import { checkboxRecipe } from "./checkbox.recipe";

const css = checkboxRecipe();
const selectors = collectSelectors(css);
const root = checkboxAnatomy.root.selector;
const indicator = checkboxAnatomy.indicator.selector;

describe("checkboxRecipe", () => {
  it("only selects inside the checkbox scope", () => {
    expect(unscopedSelectors(css, "checkbox")).toEqual([]);
  });

  it("styles the root as a small bordered square", () => {
    expect(findRule(css, root)).toMatchObject({
      width: "1rem",
      height: "1rem",
      borderColor: tokens.controlBorder,
    });
  });

  it("fills the root with the primary color while checked or indeterminate", () => {
    expect(
      findRule(css, `${root}[data-state="checked"], ${root}[data-state="indeterminate"]`),
    ).toMatchObject({ backgroundColor: tokens.primary, borderColor: tokens.primary });
  });

  it("draws a check and a dash only in an empty indicator", () => {
    expect(findRule(css, `${indicator}[data-state="checked"]:empty::after`)).toHaveProperty(
      "transform",
    );
    expect(findRule(css, `${indicator}[data-state="indeterminate"]:empty::after`)).toHaveProperty(
      "backgroundColor",
      "currentColor",
    );
    expect(selectors).toContain(`${indicator} svg`);
  });

  it("styles focus, invalid, and disabled, with focus after the state rules", () => {
    const focus = `${root}:focus-visible`;
    const invalid = `${root}[aria-invalid="true"], ${root}[data-invalid]`;
    expect(selectors).toEqual(
      expect.arrayContaining([
        focus,
        invalid,
        `${root}[aria-invalid="true"]:focus-visible, ${root}[data-invalid]:focus-visible`,
        `${root}:disabled, ${root}[data-disabled]`,
      ]),
    );
    expect(findRule(css, focus)).toMatchObject({ outline: "none" });
    expect(selectors.indexOf(focus)).toBeGreaterThan(selectors.indexOf(invalid));
  });

  it("keeps the dark surface and the checked fill in dark mode", () => {
    const darkFilled = `.dark ${root}[data-state="checked"], .dark ${root}[data-state="indeterminate"]`;
    expect(selectors).toContain(`.dark ${root}`);
    expect(selectors.indexOf(darkFilled)).toBeGreaterThan(selectors.indexOf(`.dark ${root}`));
  });

  it("leaves the hidden input to its inline style", () => {
    expect(selectors.some((selector) => selector.includes('[data-slot="hiddenInput"]'))).toBe(
      false,
    );
  });
});
