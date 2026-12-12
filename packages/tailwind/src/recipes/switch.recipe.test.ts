import { switchAnatomy, switchSizes } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import { collectSelectors, findRule, unscopedSelectors } from "../testing/recipe-css";
import { tokens } from "../theme";
import { switchRecipe } from "./switch.recipe";

const css = switchRecipe();
const selectors = collectSelectors(css);
const root = switchAnatomy.root.selector;
const thumb = switchAnatomy.thumb.selector;
const motion = "@media (prefers-reduced-motion: no-preference)";

describe("switchRecipe", () => {
  it("only selects inside the switch scope", () => {
    expect(unscopedSelectors(css, "switch")).toEqual([]);
  });

  it("styles the root as a pill track in the md size by default", () => {
    expect(findRule(css, root)).toMatchObject({
      width: "2rem",
      height: "1.15rem",
      borderRadius: "9999px",
      backgroundColor: tokens.input,
    });
    expect(findRule(css, thumb)).toMatchObject({
      width: "1rem",
      height: "1rem",
      borderRadius: "9999px",
      backgroundColor: tokens.background,
    });
  });

  it("fills the track with the primary color while checked", () => {
    expect(findRule(css, `${root}[data-state="checked"]`)).toMatchObject({
      backgroundColor: tokens.primary,
    });
  });

  it("slides the thumb to the end while checked, mirrored in RTL", () => {
    expect(findRule(css, `${thumb}[data-state="checked"]`)).toEqual({
      transform: "translateX(calc(100% - 2px))",
    });
    expect(findRule(css, `${root}[dir="rtl"] ${thumb}[data-state="checked"]`)).toEqual({
      transform: "translateX(calc(-100% + 2px))",
    });
  });

  it("animates the thumb only without a reduced-motion preference", () => {
    expect(findRule(css, thumb, motion)).toHaveProperty("transition");
    expect(findRule(css, thumb)).not.toHaveProperty("transition");
  });

  it.each(switchSizes)("sizes the track and the thumb for size=%s", (size) => {
    expect(findRule(css, `${root}[data-size="${size}"]`)).toHaveProperty("width");
    expect(findRule(css, `${root}[data-size="${size}"] ${thumb}`)).toHaveProperty("width");
  });

  it("styles focus, invalid, and disabled, with focus after the state and size rules", () => {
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
    for (const size of switchSizes) {
      expect(selectors.indexOf(focus)).toBeGreaterThan(
        selectors.indexOf(`${root}[data-size="${size}"]`),
      );
    }
  });

  it("keeps the dark surface, the checked fill, and the thumb colors in dark mode", () => {
    expect(selectors).toContain(`.dark ${root}`);
    expect(selectors.indexOf(`.dark ${root}[data-state="checked"]`)).toBeGreaterThan(
      selectors.indexOf(`.dark ${root}`),
    );
    expect(findRule(css, `.dark ${thumb}`)).toHaveProperty("backgroundColor", tokens.foreground);
    expect(findRule(css, `.dark ${thumb}[data-state="checked"]`)).toHaveProperty(
      "backgroundColor",
      tokens.primaryForeground,
    );
  });

  it("leaves the hidden input to its inline style", () => {
    expect(selectors.some((selector) => selector.includes('[data-slot="hiddenInput"]'))).toBe(
      false,
    );
  });
});
