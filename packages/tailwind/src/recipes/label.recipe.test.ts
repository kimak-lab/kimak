import { labelAnatomy } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import { collectSelectors, findRule, unscopedSelectors } from "../testing/recipe-css";
import { labelLook, labelRecipe } from "./label.recipe";

const css = labelRecipe();

describe("labelRecipe", () => {
  it("only selects inside the label scope", () => {
    expect(unscopedSelectors(css, "label")).toEqual([]);
  });

  it("styles the root with the shared label look", () => {
    expect(collectSelectors(css)).toEqual([labelAnatomy.root.selector]);
    expect(findRule(css, labelAnatomy.root.selector)).toEqual(labelLook());
    expect(labelLook()).toMatchObject({ fontSize: "0.875rem", fontWeight: "500" });
  });
});
