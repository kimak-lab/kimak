import { hoverCardAnatomy, popoverAnatomy } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import { tokens } from "../theme";
import { hoverCardRecipe } from "./hover-card.recipe";
import { popoverRecipe, popoverSurfaceLook } from "./popover.recipe";

const css = hoverCardRecipe();
const selectors = collectSelectors(css);
const positioner = hoverCardAnatomy.positioner.selector;
const content = hoverCardAnatomy.content.selector;
const arrow = hoverCardAnatomy.arrow.selector;
const motion = "@media (prefers-reduced-motion: no-preference)";
const sides = ["top", "right", "bottom", "left"] as const;

describe("hoverCardRecipe", () => {
  it("only selects inside the hover card scope", () => {
    expect(unscopedSelectors(css, "hover-card")).toEqual([]);
  });

  it("does not select the scope of the popover whose look it shares", () => {
    expect(JSON.stringify(css)).not.toContain('data-scope="popover"');
    expect(selectors).not.toContain(popoverAnatomy.content.selector);
  });

  it("styles the positioner, the content, and the arrow", () => {
    expect(selectors).toEqual(expect.arrayContaining([positioner, content, arrow]));
  });

  it("does not style the trigger, which is the consumer's link", () => {
    expect(selectors).not.toContain(hoverCardAnatomy.trigger.selector);
  });

  it("stacks the positioner above dialogs and popovers", () => {
    expect(Number(findRule(css, positioner)?.zIndex)).toBeGreaterThan(50);
    expect(findRule(popoverRecipe(), popoverAnatomy.positioner.selector)?.zIndex).toBe("50");
  });

  it("gives the content the surface of a popover", () => {
    expect(findRule(css, content)).toMatchObject({
      ...popoverSurfaceLook(),
      backgroundColor: tokens.popover,
      color: tokens.popoverForeground,
      borderColor: tokens.border,
      borderRadius: tokens.radiusMd,
    });
  });

  it("makes the content about 16rem wide, capped at the available width", () => {
    expect(findRule(css, content)).toMatchObject({
      width: "16rem",
      maxWidth: "var(--kimak-available-width, 100%)",
    });
  });

  it("lets the arrow stand out of the content: no clipping, and a positioned parent", () => {
    const rule = findRule(css, content);
    expect(rule).not.toHaveProperty("overflow");
    expect(rule?.position).toBe("relative");
  });

  it("draws the arrow as a rotated square with the background and border of the content", () => {
    expect(findRule(css, arrow)).toMatchObject({
      position: "absolute",
      backgroundColor: tokens.popover,
      borderColor: tokens.border,
      borderStyle: "solid",
      transform: "translate(-50%, -50%) rotate(45deg)",
    });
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

  it.each([
    ["top", ["borderBottomWidth", "borderRightWidth"]],
    ["right", ["borderBottomWidth", "borderLeftWidth"]],
    ["bottom", ["borderTopWidth", "borderLeftWidth"]],
    ["left", ["borderTopWidth", "borderRightWidth"]],
  ] as const)(
    "borders only the two edges of the arrow that point at the trigger on the %s side",
    (side, edges) => {
      const rule = findRule(css, `${arrow}[data-side="${side}"]`) ?? {};
      const borders = Object.keys(rule).filter((key) => /^border.*Width$/.test(key));
      expect(borders.sort()).toEqual([...edges].sort());
      expect(findRule(css, arrow)?.borderWidth).toBe("0");
    },
  );

  it("animates in on open and out on closed, only without a reduced-motion preference", () => {
    expect(collectKeyframes(css)).toEqual(["kimak-hover-card-in", "kimak-hover-card-out"]);
    expect(findRule(css, `${content}[data-state="open"]`, motion)?.animation).toMatch(
      /^kimak-hover-card-in /,
    );
    expect(findRule(css, `${content}[data-state="closed"]`, motion)?.animation).toMatch(
      /^kimak-hover-card-out .* forwards$/,
    );
    expect(findRule(css, `${content}[data-state="open"]`)).toBeUndefined();
    expect(findRule(css, `${content}[data-state="closed"]`)).toBeUndefined();
  });

  it("keys the motion off data-state only", () => {
    expect(JSON.stringify(css)).not.toContain("data-instant");
  });

  it("exits to the same hidden frame it enters from", () => {
    const enter = css["@keyframes kimak-hover-card-in"] as Record<string, unknown>;
    const exit = css["@keyframes kimak-hover-card-out"] as Record<string, unknown>;
    expect(exit.to).toEqual(enter.from);
  });

  it.each(sides)("offsets the motion toward the trigger on the %s side", (side) => {
    expect(findRule(css, `${content}[data-side="${side}"]`, motion)).toMatchObject({
      "--kimak-hover-card-enter": expect.any(String),
      transformOrigin: expect.any(String),
    });
  });

  it("ignores the pointer while closing", () => {
    expect(
      findRule(css, `${positioner}[data-state="closed"], ${content}[data-state="closed"]`),
    ).toEqual({ pointerEvents: "none" });
  });
});
