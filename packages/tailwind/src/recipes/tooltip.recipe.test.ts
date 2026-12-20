import { tooltipAnatomy } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import { tokens } from "../theme";
import { tooltipRecipe } from "./tooltip.recipe";

const css = tooltipRecipe();
const selectors = collectSelectors(css);
const positioner = tooltipAnatomy.positioner.selector;
const content = tooltipAnatomy.content.selector;
const arrow = tooltipAnatomy.arrow.selector;
const motion = "@media (prefers-reduced-motion: no-preference)";
const sides = ["top", "right", "bottom", "left"] as const;

describe("tooltipRecipe", () => {
  it("only selects inside the tooltip scope", () => {
    expect(unscopedSelectors(css, "tooltip")).toEqual([]);
  });

  it("styles the positioner, the content, and the arrow", () => {
    expect(selectors).toEqual(expect.arrayContaining([positioner, content, arrow]));
  });

  it("does not style the trigger, which is the consumer's element", () => {
    expect(selectors).not.toContain(tooltipAnatomy.trigger.selector);
  });

  it("stacks the positioner above the other layers", () => {
    expect(Number(findRule(css, positioner)?.zIndex)).toBeGreaterThan(50);
  });

  it("inverts the colors of the content: foreground background, background text", () => {
    expect(findRule(css, content)).toMatchObject({
      backgroundColor: tokens.foreground,
      color: tokens.background,
      fontSize: "0.75rem",
    });
  });

  it("keeps the content compact and uses logical padding", () => {
    const rule = findRule(css, content);
    expect(rule).toMatchObject({ paddingBlock: "0.375rem", paddingInline: "0.75rem" });
    expect(rule).not.toHaveProperty("paddingLeft");
    expect(rule).not.toHaveProperty("paddingRight");
  });

  it("caps the width at the space the positioner measured", () => {
    expect(findRule(css, content)?.maxWidth).toContain("var(--kimak-available-width");
  });

  it("draws the arrow as a rotated square in the color of the content", () => {
    expect(findRule(css, arrow)).toMatchObject({
      position: "absolute",
      backgroundColor: tokens.foreground,
      transform: "translate(-50%, -50%) rotate(45deg)",
    });
    // It sits behind the text of the content, in the content's own stacking context.
    expect(findRule(css, content)?.isolation).toBe("isolate");
    expect(findRule(css, arrow)?.zIndex).toBe("-1");
  });

  it.each([
    ["top", "left", "var(--kimak-arrow-x)"],
    ["bottom", "left", "var(--kimak-arrow-x)"],
    ["left", "top", "var(--kimak-arrow-y)"],
    ["right", "top", "var(--kimak-arrow-y)"],
  ] as const)(
    "places the arrow on the %s side along %s with the arrow variable",
    (side, property, value) => {
      expect(findRule(css, `${arrow}[data-side="${side}"]`)?.[property]).toBe(value);
    },
  );

  it("puts the arrow on the edge that faces the trigger", () => {
    expect(findRule(css, `${arrow}[data-side="top"]`)?.top).toMatch(/^calc\(100% - /);
    expect(findRule(css, `${arrow}[data-side="bottom"]`)?.top).toBe("1px");
    expect(findRule(css, `${arrow}[data-side="left"]`)?.left).toMatch(/^calc\(100% - /);
    expect(findRule(css, `${arrow}[data-side="right"]`)?.left).toBe("1px");
  });

  it("animates in on open and out on closed, only without a reduced-motion preference", () => {
    expect(collectKeyframes(css)).toEqual(["kimak-tooltip-in", "kimak-tooltip-out"]);
    expect(
      findRule(css, `${content}[data-state="open"]:not([data-instant])`, motion)?.animation,
    ).toMatch(/^kimak-tooltip-in /);
    expect(findRule(css, `${content}[data-state="closed"]`, motion)?.animation).toMatch(
      /^kimak-tooltip-out .* forwards$/,
    );
    expect(findRule(css, `${content}[data-state="open"]:not([data-instant])`)).toBeUndefined();
    expect(findRule(css, `${content}[data-state="closed"]`)).toBeUndefined();
  });

  it("does not animate an instant opening in", () => {
    // The enter animation excludes `data-instant`, and nothing animates it by another rule.
    expect(findRule(css, `${content}[data-state="open"]`, motion)).toBeUndefined();
    expect(findRule(css, `${content}[data-instant]`, motion)).toBeUndefined();
    expect(JSON.stringify(css)).not.toContain('[data-state="instant"]');
  });

  it("exits to the same hidden frame it enters from", () => {
    const enter = css["@keyframes kimak-tooltip-in"] as Record<string, unknown>;
    const exit = css["@keyframes kimak-tooltip-out"] as Record<string, unknown>;
    expect(exit.to).toEqual(enter.from);
  });

  it.each(sides)("offsets the motion toward the trigger on the %s side", (side) => {
    expect(findRule(css, `${content}[data-side="${side}"]`, motion)).toMatchObject({
      "--kimak-tooltip-enter": expect.any(String),
      transformOrigin: expect.any(String),
    });
  });

  it("ignores the pointer while closing", () => {
    expect(
      findRule(css, `${positioner}[data-state="closed"], ${content}[data-state="closed"]`),
    ).toEqual({ pointerEvents: "none" });
  });
});
