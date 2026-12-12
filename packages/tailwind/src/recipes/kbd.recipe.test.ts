import { kbdAnatomy } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import { kbdRecipe } from "./kbd.recipe";

const css = kbdRecipe();
const root = kbdAnatomy.root.selector;
const group = kbdAnatomy.group.selector;

describe("kbdRecipe", () => {
  it("only selects inside the kbd scope", () => {
    expect(unscopedSelectors(css, "kbd")).toEqual([]);
  });

  it("styles the key as a bordered, muted keycap in the surrounding font", () => {
    expect(findRule(css, root)).toMatchObject({
      backgroundColor: "var(--muted)",
      borderColor: "var(--border)",
      color: "var(--muted-foreground)",
      fontFamily: "inherit",
      minWidth: "1.25rem",
    });
  });

  it("styles the group and icons inside a key", () => {
    expect(collectSelectors(css)).toEqual([root, `${root} svg`, group]);
    expect(findRule(css, group)).toMatchObject({ display: "inline-flex", gap: "0.25rem" });
  });

  it("has no motion", () => {
    expect(collectKeyframes(css)).toEqual([]);
  });
});
