import { avatarAnatomy, avatarSizes } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import { avatarRecipe } from "./avatar.recipe";

const css = avatarRecipe();
const selectors = collectSelectors(css);
const root = avatarAnatomy.root.selector;
const image = avatarAnatomy.image.selector;
const fallback = avatarAnatomy.fallback.selector;

describe("avatarRecipe", () => {
  it("only selects inside the avatar scope", () => {
    expect(unscopedSelectors(css, "avatar")).toEqual([]);
  });

  it("styles the root as a clipped, non-shrinking muted circle", () => {
    expect(findRule(css, root)).toMatchObject({
      display: "inline-flex",
      flexShrink: "0",
      overflow: "hidden",
      borderRadius: "9999px",
      backgroundColor: "var(--muted)",
      textAlign: "center",
    });
  });

  it.each(avatarSizes)("styles the %s size", (size) => {
    expect(selectors).toContain(`${root}[data-size="${size}"]`);
    expect(selectors).toContain(`${root}[data-size="${size}"] ${fallback}`);
  });

  it("sizes the circle at 1.5rem, 2rem, and 2.5rem, with md as the default", () => {
    expect(findRule(css, `${root}[data-size="sm"]`)).toEqual({ width: "1.5rem", height: "1.5rem" });
    expect(findRule(css, `${root}[data-size="md"]`)).toEqual({ width: "2rem", height: "2rem" });
    expect(findRule(css, `${root}[data-size="lg"]`)).toEqual({ width: "2.5rem", height: "2.5rem" });
    expect(findRule(css, root)).toMatchObject({ width: "2rem", height: "2rem" });
  });

  it("makes the image fill the root and cover it", () => {
    expect(findRule(css, image)).toEqual({ width: "100%", height: "100%", objectFit: "cover" });
  });

  it("leaves the hidden image hidden whatever else sets its display", () => {
    expect(findRule(css, image)).not.toHaveProperty("display");
    expect(findRule(css, `${image}[hidden]`)).toEqual({ display: "none" });
  });

  it("centers small medium-weight muted text in a fallback that fills the root", () => {
    expect(findRule(css, fallback)).toMatchObject({
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      width: "100%",
      height: "100%",
      color: "var(--muted-foreground)",
      fontWeight: "500",
      fontSize: "0.875rem",
    });
  });

  it("scales the fallback text with the size", () => {
    expect(findRule(css, `${root}[data-size="sm"] ${fallback}`)).toEqual({ fontSize: "0.75rem" });
    expect(findRule(css, `${root}[data-size="lg"] ${fallback}`)).toEqual({ fontSize: "1rem" });
  });

  it("has no motion and nothing directional", () => {
    expect(collectKeyframes(css)).toEqual([]);
    expect(Object.keys(css).some((key) => key.startsWith("@"))).toBe(false);
    expect(JSON.stringify(css)).not.toMatch(/"(left|right|marginLeft|marginRight)"/);
  });
});
