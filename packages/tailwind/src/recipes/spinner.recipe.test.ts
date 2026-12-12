import { spinnerAnatomy } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import { spinnerRecipe } from "./spinner.recipe";

const css = spinnerRecipe();
const root = spinnerAnatomy.root.selector;

describe("spinnerRecipe", () => {
  it("only selects inside the spinner scope", () => {
    expect(unscopedSelectors(css, "spinner")).toEqual([]);
  });

  it("styles the root", () => {
    expect(collectSelectors(css)).toEqual([root]);
  });

  it("carries the shared spin keyframes so it works without the Button recipe", () => {
    expect(collectKeyframes(css)).toEqual(["kimak-spin"]);
    expect(findRule(css, root)?.animation).toMatch(/^kimak-spin /);
  });
});
