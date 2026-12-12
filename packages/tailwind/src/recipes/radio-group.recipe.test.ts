import { radioGroupAnatomy } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import { collectSelectors, findRule, unscopedSelectors } from "../testing/recipe-css";
import { tokens } from "../theme";
import { radioGroupRecipe } from "./radio-group.recipe";

const css = radioGroupRecipe();
const selectors = collectSelectors(css);
const root = radioGroupAnatomy.root.selector;
const item = radioGroupAnatomy.item.selector;
const indicator = radioGroupAnatomy.indicator.selector;

describe("radioGroupRecipe", () => {
  it("only selects inside the radio group scope", () => {
    expect(unscopedSelectors(css, "radio-group")).toEqual([]);
  });

  it("lays the group out as a grid with a gap, in a column flow when horizontal", () => {
    expect(findRule(css, root)).toMatchObject({ display: "grid", gap: "0.75rem" });
    expect(findRule(css, `${root}[data-orientation="horizontal"]`)).toMatchObject({
      gridAutoFlow: "column",
    });
  });

  it("styles the item as a small round bordered control", () => {
    expect(findRule(css, item)).toMatchObject({
      width: "1rem",
      height: "1rem",
      borderRadius: "9999px",
      borderColor: tokens.controlBorder,
    });
  });

  it("takes the border color from one token, with no dark override", () => {
    expect(findRule(css, `.dark ${item}`)).not.toHaveProperty("borderColor");
  });

  it("colors the border primary while checked", () => {
    expect(findRule(css, `${item}[data-state="checked"]`)).toMatchObject({
      borderColor: tokens.primary,
    });
  });

  it("draws a dot only in an empty checked indicator", () => {
    expect(findRule(css, `${indicator}[data-state="checked"]:empty::after`)).toMatchObject({
      borderRadius: "9999px",
      backgroundColor: "currentColor",
    });
    expect(selectors).toContain(`${indicator} svg`);
  });

  it("styles focus, invalid, and disabled, with focus after the state rules", () => {
    const focus = `${item}:focus-visible`;
    const invalid = `${item}[aria-invalid="true"], ${item}[data-invalid]`;
    expect(selectors).toEqual(
      expect.arrayContaining([
        focus,
        invalid,
        `${item}[aria-invalid="true"]:focus-visible, ${item}[data-invalid]:focus-visible`,
        `${item}:disabled, ${item}[data-disabled]`,
      ]),
    );
    expect(findRule(css, focus)).toMatchObject({ outline: "none" });
    expect(selectors.indexOf(focus)).toBeGreaterThan(selectors.indexOf(invalid));
  });

  it("leaves the hidden input to its inline style", () => {
    expect(selectors.some((selector) => selector.includes('[data-slot="hiddenInput"]'))).toBe(
      false,
    );
  });
});
