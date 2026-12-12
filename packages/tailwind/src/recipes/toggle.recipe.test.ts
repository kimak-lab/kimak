import { toggleAnatomy, toggleSizes, toggleVariants } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import { collectSelectors, findRule, unscopedSelectors } from "../testing/recipe-css";
import { toggleLook, toggleRecipe, toggleStates } from "./toggle.recipe";

const css = toggleRecipe();
const selectors = collectSelectors(css);
const root = toggleAnatomy.root.selector;

describe("toggleRecipe", () => {
  it("only selects inside the toggle scope", () => {
    expect(unscopedSelectors(css, "toggle")).toEqual([]);
  });

  it("styles the root with the shared resting look", () => {
    expect(findRule(css, root)).toEqual(toggleLook());
    expect(findRule(css, root)).toMatchObject({
      height: "2.25rem",
      borderRadius: expect.any(String),
    });
  });

  it("styles the on state, hover, disabled, and focus", () => {
    expect(selectors).toEqual(
      expect.arrayContaining([
        `${root}[data-state="on"]`,
        `${root}:hover`,
        `${root}:disabled, ${root}[data-disabled]`,
        `${root}:focus-visible`,
      ]),
    );
    expect(findRule(css, `${root}:focus-visible`)).toMatchObject({ outline: "none" });
  });

  it.each(toggleVariants)("styles the %s variant and its hover", (variant) => {
    expect(selectors).toContain(`${root}[data-variant="${variant}"]`);
    expect(selectors).toContain(`${root}[data-variant="${variant}"]:hover`);
  });

  it.each(toggleSizes)("styles the %s size", (size) => {
    expect(selectors).toContain(`${root}[data-size="${size}"]`);
  });

  it("matches the Button heights for sm, md, and lg", () => {
    expect(findRule(css, `${root}[data-size="sm"]`)).toMatchObject({ height: "2rem" });
    expect(findRule(css, `${root}[data-size="md"]`)).toMatchObject({ height: "2.25rem" });
    expect(findRule(css, `${root}[data-size="lg"]`)).toMatchObject({ height: "2.5rem" });
  });

  it("emits the on state after the variants and the focus ring last", () => {
    const keys = Object.keys(css);
    const on = keys.indexOf(`${root}[data-state="on"]`);
    for (const variant of toggleVariants) {
      expect(on).toBeGreaterThan(keys.indexOf(`${root}[data-variant="${variant}"]:hover`));
    }
    expect(keys.at(-1)).toBe(`${root}:focus-visible`);
  });

  it("builds its state rules for any selector, so Toggle Group items can share them", () => {
    const shared = toggleStates('[data-scope="x"][data-slot="item"]');
    expect(Object.keys(shared)).toContain('[data-scope="x"][data-slot="item"][data-state="on"]');
    expect(Object.keys(shared).some((key) => key.includes(":focus-visible"))).toBe(false);
  });
});
