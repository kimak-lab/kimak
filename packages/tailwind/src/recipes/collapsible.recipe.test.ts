import { collapsibleAnatomy, collapsibleSpec } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import type { CssInJs } from "../types";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import {
  COLLAPSIBLE_HEIGHT_VAR,
  collapsibleContentLook,
  collapsibleKeyframes,
  collapsibleMotion,
  collapsibleRecipe,
} from "./collapsible.recipe";

const css = collapsibleRecipe();
const content = collapsibleAnatomy.content.selector;
const motion = "@media (prefers-reduced-motion: no-preference)";

describe("collapsibleRecipe", () => {
  it("only selects inside the collapsible scope", () => {
    expect(unscopedSelectors(css, "collapsible")).toEqual([]);
  });

  it("styles only the content: the root and the trigger stay unstyled", () => {
    expect(collectSelectors(css).filter((selector) => !selector.startsWith(content))).toEqual([]);
    expect(findRule(css, collapsibleAnatomy.root.selector)).toBeUndefined();
    expect(findRule(css, collapsibleAnatomy.trigger.selector)).toBeUndefined();
  });

  it("clips the overflow of the content", () => {
    expect(findRule(css, content)).toEqual({ overflow: "hidden" });
  });

  it("animates in on open and out on closed, only without a reduced-motion preference", () => {
    expect(collectKeyframes(css)).toEqual(["kimak-collapsible-down", "kimak-collapsible-up"]);
    expect(findRule(css, `${content}[data-state="open"]`, motion)?.animation).toMatch(
      /^kimak-collapsible-down /,
    );
    expect(findRule(css, `${content}[data-state="closed"]`, motion)?.animation).toMatch(
      /^kimak-collapsible-up .* forwards$/,
    );
    expect(findRule(css, `${content}[data-state="open"]`)).toBeUndefined();
    expect(findRule(css, `${content}[data-state="closed"]`)).toBeUndefined();
  });

  it("ignores the pointer while closing", () => {
    expect(findRule(css, `${content}[data-state="closed"]`, motion)).toMatchObject({
      pointerEvents: "none",
    });
  });

  it("animates the height between 0 and the measured content height", () => {
    const down = css["@keyframes kimak-collapsible-down"] as Record<string, unknown>;
    const up = css["@keyframes kimak-collapsible-up"] as Record<string, unknown>;
    expect(down).toEqual({
      from: { height: "0" },
      to: { height: "var(--kimak-collapsible-content-height)" },
    });
    expect(up).toEqual({
      from: { height: "var(--kimak-collapsible-content-height)" },
      to: { height: "0" },
    });
  });

  it("reads the variable the spec documents", () => {
    expect(COLLAPSIBLE_HEIGHT_VAR).toBe("--kimak-collapsible-content-height");
    expect(Object.keys(collapsibleSpec.parts.content.cssVars)).toContain(COLLAPSIBLE_HEIGHT_VAR);
  });

  it("does not point the default variable at itself", () => {
    expect(findRule(css, content, motion)).toBeUndefined();
  });
});

describe("collapsibleMotion", () => {
  const other = '[data-scope="accordion"][data-slot="content"]';

  it("returns the open and closed rules for another content selector", () => {
    const rules = collapsibleMotion(other);
    expect(Object.keys(rules)).toEqual([
      `${other}[data-state="open"]`,
      `${other}[data-state="closed"]`,
    ]);
    expect(rules[`${other}[data-state="open"]`]).toEqual(
      findRule(css, `${content}[data-state="open"]`, motion),
    );
    expect(rules[`${other}[data-state="closed"]`]).toEqual(
      findRule(css, `${content}[data-state="closed"]`, motion),
    );
  });

  it("points the keyframes' height variable at the variable of another scope", () => {
    const rules = collapsibleMotion(other, "--kimak-accordion-content-height");
    expect(rules[other]).toEqual({
      "--kimak-collapsible-content-height": "var(--kimak-accordion-content-height)",
    });
  });

  it("is spread whole into another recipe without restating the values", () => {
    const accordion: CssInJs = {
      ...collapsibleKeyframes(),
      [other]: collapsibleContentLook(),
      [motion]: collapsibleMotion(other, "--kimak-accordion-content-height"),
    };
    expect(collectKeyframes(accordion)).toEqual(collectKeyframes(css));
    expect(accordion["@keyframes kimak-collapsible-down"]).toEqual(
      css["@keyframes kimak-collapsible-down"],
    );
    expect(unscopedSelectors(accordion, "accordion")).toEqual([]);
  });
});
