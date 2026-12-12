import { popoverAnatomy } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import { popoverRecipe } from "./popover.recipe";

const css = popoverRecipe();
const selectors = collectSelectors(css);
const positioner = popoverAnatomy.positioner.selector;
const content = popoverAnatomy.content.selector;
const motion = "@media (prefers-reduced-motion: no-preference)";
const sides = ["top", "right", "bottom", "left"] as const;

describe("popoverRecipe", () => {
  it("only selects inside the popover scope", () => {
    expect(unscopedSelectors(css, "popover")).toEqual([]);
  });

  it("styles the positioner, content, title, and description", () => {
    expect(selectors).toEqual(
      expect.arrayContaining([
        positioner,
        content,
        popoverAnatomy.title.selector,
        popoverAnatomy.description.selector,
      ]),
    );
  });

  it("animates in on open and out on closed, only without a reduced-motion preference", () => {
    expect(collectKeyframes(css)).toEqual(["kimak-popover-in", "kimak-popover-out"]);
    expect(findRule(css, `${content}[data-state="open"]`, motion)?.animation).toMatch(
      /^kimak-popover-in /,
    );
    expect(findRule(css, `${content}[data-state="closed"]`, motion)?.animation).toMatch(
      /^kimak-popover-out .* forwards$/,
    );
    expect(findRule(css, `${content}[data-state="open"]`)).toBeUndefined();
    expect(findRule(css, `${content}[data-state="closed"]`)).toBeUndefined();
  });

  it("exits to the same hidden frame it enters from", () => {
    const enter = css["@keyframes kimak-popover-in"] as Record<string, unknown>;
    const exit = css["@keyframes kimak-popover-out"] as Record<string, unknown>;
    expect(exit.to).toEqual(enter.from);
  });

  it.each(sides)("offsets the motion toward the trigger on the %s side", (side) => {
    expect(findRule(css, `${content}[data-side="${side}"]`, motion)).toHaveProperty(
      "--kimak-popover-enter",
    );
  });

  it("ignores the pointer while closing", () => {
    expect(
      findRule(css, `${positioner}[data-state="closed"], ${content}[data-state="closed"]`),
    ).toEqual({ pointerEvents: "none" });
  });

  it("caps the content at the space the positioner measured", () => {
    expect(findRule(css, content)).toMatchObject({
      maxWidth: "var(--kimak-available-width, none)",
      maxHeight: "var(--kimak-available-height, none)",
    });
  });
});
