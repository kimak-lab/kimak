import { alertAnatomy, alertVariants } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import { alertRecipe } from "./alert.recipe";

const css = alertRecipe();
const selectors = collectSelectors(css);
const root = alertAnatomy.root.selector;
const icon = alertAnatomy.icon.selector;
const withIcon = `${root}:has(> ${icon})`;

describe("alertRecipe", () => {
  it("only selects inside the alert scope", () => {
    expect(unscopedSelectors(css, "alert")).toEqual([]);
  });

  it("styles the root with the default look", () => {
    expect(findRule(css, root)).toMatchObject({
      display: "grid",
      backgroundColor: "var(--card)",
      color: "var(--card-foreground)",
      borderColor: "var(--border)",
      paddingInline: "1rem",
    });
  });

  it("styles every part", () => {
    for (const part of alertAnatomy.parts) {
      expect(selectors).toContain(alertAnatomy[part].selector);
    }
  });

  it.each(alertVariants)("styles the %s variant", (variant) => {
    expect(selectors).toContain(`${root}[data-variant="${variant}"]`);
  });

  it("colors the destructive variant and its description", () => {
    expect(findRule(css, `${root}[data-variant="destructive"]`)).toMatchObject({
      color: "var(--destructive)",
    });
    expect(
      findRule(css, `${root}[data-variant="destructive"] > ${alertAnatomy.description.selector}`),
    ).toHaveProperty("color");
  });

  it("adds an icon column only when there is an icon", () => {
    expect(findRule(css, withIcon)).toMatchObject({
      gridTemplateColumns: "1rem minmax(0, 1fr)",
    });
    expect(findRule(css, `${withIcon} > :not(${icon})`)).toEqual({ gridColumnStart: "2" });
    expect(findRule(css, icon)).toMatchObject({ gridRow: "span 2", color: "currentColor" });
  });

  it("mutes the description", () => {
    expect(findRule(css, alertAnatomy.description.selector)).toMatchObject({
      color: "var(--muted-foreground)",
    });
  });

  it("has no motion", () => {
    expect(collectKeyframes(css)).toEqual([]);
  });
});
