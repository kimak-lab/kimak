import { skeletonAnatomy } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import { skeletonRecipe } from "./skeleton.recipe";

const css = skeletonRecipe();
const root = skeletonAnatomy.root.selector;
const motion = "@media (prefers-reduced-motion: no-preference)";

describe("skeletonRecipe", () => {
  it("only selects inside the skeleton scope", () => {
    expect(unscopedSelectors(css, "skeleton")).toEqual([]);
  });

  it("tints the root with the text color so it shows on any surface", () => {
    expect(findRule(css, root)).toEqual({
      borderRadius: "var(--radius-md)",
      backgroundColor: "color-mix(in oklab, var(--foreground) 10%, transparent)",
    });
  });

  it("pulses only when the user has not asked for reduced motion", () => {
    expect(collectKeyframes(css)).toEqual(["kimak-skeleton-pulse"]);
    expect(findRule(css, root)).not.toHaveProperty("animation");
    expect(findRule(css, root, motion)?.animation).toMatch(/^kimak-skeleton-pulse /);
    expect(collectSelectors(css)).toEqual([root, root]);
  });
});
