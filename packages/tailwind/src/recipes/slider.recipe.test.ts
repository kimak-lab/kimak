import { sliderAnatomy } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import { collectSelectors, findRule, unscopedSelectors } from "../testing/recipe-css";
import { mix, tokens } from "../theme";
import { sliderRecipe } from "./slider.recipe";

const css = sliderRecipe();
const selectors = collectSelectors(css);
const root = sliderAnatomy.root.selector;
const track = sliderAnatomy.track.selector;
const range = sliderAnatomy.range.selector;
const thumb = sliderAnatomy.thumb.selector;
const motion = "@media (prefers-reduced-motion: no-preference)";

describe("sliderRecipe", () => {
  it("only selects inside the slider scope", () => {
    expect(unscopedSelectors(css, "slider")).toEqual([]);
  });

  it("makes the root the positioning context and centers the thumbs across the track", () => {
    expect(findRule(css, root)).toMatchObject({
      position: "relative",
      display: "flex",
      alignItems: "center",
    });
  });

  it("styles the track, the range, and the thumb in shadcn/ui's look", () => {
    expect(findRule(css, track)).toMatchObject({
      position: "relative",
      borderRadius: "9999px",
      backgroundColor: mix(tokens.foreground, 12),
    });
    expect(findRule(css, range)).toEqual({ backgroundColor: tokens.primary });
    expect(findRule(css, thumb)).toMatchObject({
      width: "1rem",
      height: "1rem",
      borderColor: tokens.primary,
      borderRadius: "9999px",
      backgroundColor: tokens.background,
    });
  });

  it("lays out both orientations from data-orientation", () => {
    expect(findRule(css, `${root}[data-orientation="horizontal"]`)).toEqual({ width: "100%" });
    expect(findRule(css, `${root}[data-orientation="vertical"]`)).toMatchObject({
      flexDirection: "column",
      height: "100%",
    });
    expect(findRule(css, `${track}[data-orientation="horizontal"]`)).toMatchObject({
      height: "0.375rem",
    });
    expect(findRule(css, `${track}[data-orientation="vertical"]`)).toMatchObject({
      width: "0.375rem",
    });
    expect(findRule(css, `${range}[data-orientation="horizontal"]`)).toEqual({ height: "100%" });
    expect(findRule(css, `${range}[data-orientation="vertical"]`)).toEqual({ width: "100%" });
  });

  it("leaves positions to the machine's inline styles, with no physical side or direction rule", () => {
    for (const selector of selectors) {
      expect(selector).not.toContain('[dir="rtl"]');
      const rule = findRule(css, selector) ?? {};
      for (const property of ["left", "right", "top", "bottom", "insetInlineStart", "translate"]) {
        expect(rule).not.toHaveProperty(property);
      }
    }
  });

  it("styles focus, hover, invalid, read-only, dragging, and disabled, with focus after the state rules", () => {
    const focus = `${thumb}:focus-visible`;
    const invalid = `${thumb}[aria-invalid="true"], ${thumb}[data-invalid]`;
    const hover = `${thumb}:hover:not([data-disabled], [data-readonly])`;
    expect(selectors).toEqual(
      expect.arrayContaining([
        focus,
        invalid,
        hover,
        `${thumb}[data-dragging]`,
        `${thumb}[data-readonly]`,
        `${thumb}[data-disabled]`,
        `${root}[data-disabled]`,
      ]),
    );
    expect(findRule(css, focus)).toMatchObject({ outline: "none" });
    expect(findRule(css, `${root}[data-disabled]`)).toMatchObject({ opacity: "0.5" });
    expect(selectors.indexOf(focus)).toBeGreaterThan(selectors.indexOf(invalid));
    expect(selectors.indexOf(focus)).toBeGreaterThan(selectors.indexOf(hover));
  });

  it("animates the thumb's ring only without a reduced-motion preference", () => {
    expect(findRule(css, thumb, motion)).toHaveProperty("transition");
    expect(findRule(css, thumb)).not.toHaveProperty("transition");
    expect(String(findRule(css, thumb, motion)?.transition)).not.toContain("inset");
  });

  it("leaves the hidden inputs to their inline style", () => {
    expect(selectors.some((selector) => selector.includes('[data-slot="hiddenInput"]'))).toBe(
      false,
    );
  });
});
