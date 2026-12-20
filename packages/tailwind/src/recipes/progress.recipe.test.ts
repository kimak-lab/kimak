import { progressAnatomy, progressSizes } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import { mix, tokens } from "../theme";
import { progressRecipe } from "./progress.recipe";

const css = progressRecipe();
const selectors = collectSelectors(css);
const root = progressAnatomy.root.selector;
const indicator = progressAnatomy.indicator.selector;
const indeterminate = `${root}[data-state="indeterminate"] ${indicator}`;
const motion = "@media (prefers-reduced-motion: no-preference)";

describe("progressRecipe", () => {
  it("only selects inside the progress scope", () => {
    expect(unscopedSelectors(css, "progress")).toEqual([]);
  });

  it("styles the root as a full-width pill track in the Slider's track color that clips the indicator", () => {
    expect(findRule(css, root)).toMatchObject({
      width: "100%",
      overflow: "hidden",
      borderRadius: "9999px",
      backgroundColor: mix(tokens.foreground, 12),
    });
  });

  it("styles the indicator in the primary color", () => {
    expect(findRule(css, indicator)).toMatchObject({
      height: "100%",
      backgroundColor: "var(--primary)",
    });
  });

  it("fills the share written to --kimak-progress-value, from the start side", () => {
    const rule = findRule(css, indicator);
    expect(rule?.width).toBe("var(--kimak-progress-value, 0%)");
    // A block in flow grows from the inline-start edge; nothing here may hard-code a side.
    expect(JSON.stringify(css)).not.toMatch(/"(left|right|marginLeft|marginRight)"/);
  });

  it.each(progressSizes)("styles the %s thickness", (size) => {
    expect(selectors).toContain(`${root}[data-size="${size}"]`);
  });

  it("makes sm thinner than md, and md the default", () => {
    expect(findRule(css, `${root}[data-size="sm"]`)).toEqual({ height: "0.25rem" });
    expect(findRule(css, `${root}[data-size="md"]`)).toEqual({ height: "0.5rem" });
    expect(findRule(css, root)).toMatchObject({ height: "0.5rem" });
  });

  it("eases the width only when the user has not asked for reduced motion", () => {
    expect(findRule(css, indicator)).not.toHaveProperty("transition");
    expect(findRule(css, indicator, motion)).toEqual({ transition: "width 300ms ease" });
  });

  it("shows a static partial fill while indeterminate", () => {
    expect(selectors).toContain(indeterminate);
    expect(findRule(css, indeterminate)).toEqual({ width: "40%" });
    expect(findRule(css, indeterminate)).not.toHaveProperty("animation");
  });

  it("slides a segment across the track only when the user has not asked for reduced motion", () => {
    expect(collectKeyframes(css)).toEqual(["kimak-progress-indeterminate"]);
    expect(findRule(css, indeterminate, motion)).toMatchObject({
      position: "absolute",
      insetInlineStart: "-40%",
      animation: expect.stringMatching(/^kimak-progress-indeterminate .* infinite$/),
    });
    expect(css["@keyframes kimak-progress-indeterminate"]).toEqual({
      from: { insetInlineStart: "-40%" },
      to: { insetInlineStart: "100%" },
    });
  });

  it("keeps complete without a look of its own", () => {
    expect(selectors.some((selector) => selector.includes('"complete"'))).toBe(false);
  });
});
