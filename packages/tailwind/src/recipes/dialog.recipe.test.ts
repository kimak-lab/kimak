import { dialogAnatomy } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import type { CssInJs } from "../types";
import { dialogRecipe } from "./dialog.recipe";

const css = dialogRecipe();
const selectors = collectSelectors(css);
const overlay = dialogAnatomy.overlay.selector;
const content = dialogAnatomy.content.selector;
const close = `${dialogAnatomy.close.selector}:empty`;
const motion = "@media (prefers-reduced-motion: no-preference)";

/** Every declaration name of every rule of `block`, at any depth. */
function propertyNames(block: CssInJs): string[] {
  const names: string[] = [];
  for (const [key, value] of Object.entries(block)) {
    if (typeof value === "object" && !Array.isArray(value)) names.push(...propertyNames(value));
    else if (!key.startsWith("@")) names.push(key);
  }
  return names;
}

describe("dialogRecipe", () => {
  it("only selects inside the dialog scope", () => {
    expect(unscopedSelectors(css, "dialog")).toEqual([]);
  });

  it("styles the overlay, content, header, title, description, footer, and close", () => {
    expect(selectors).toEqual(
      expect.arrayContaining([
        overlay,
        content,
        dialogAnatomy.header.selector,
        dialogAnatomy.title.selector,
        dialogAnatomy.description.selector,
        dialogAnatomy.footer.selector,
        close,
      ]),
    );
  });

  it("dims the whole viewport with the overlay", () => {
    expect(findRule(css, overlay)).toMatchObject({ position: "fixed", inset: "0" });
    expect(findRule(css, overlay)?.backgroundColor).toMatch(/^color-mix\(/);
  });

  it("centers a panel of at most 32rem that never outgrows the viewport and scrolls", () => {
    expect(findRule(css, content)).toMatchObject({
      position: "fixed",
      inset: "0",
      margin: "auto",
      inlineSize: "calc(100% - 2rem)",
      maxInlineSize: "32rem",
      blockSize: "fit-content",
      maxBlockSize: "calc(100% - 2rem)",
      overflowY: "auto",
    });
  });

  it("stacks the footer on narrow screens and puts it at the end on wider ones", () => {
    const footer = dialogAnatomy.footer.selector;
    expect(findRule(css, footer)).toMatchObject({ flexDirection: "column-reverse" });
    expect(findRule(css, footer, "@media (min-width: 40rem)")).toMatchObject({
      flexDirection: "row",
      justifyContent: "flex-end",
    });
  });

  it("puts the empty close button in the top end corner", () => {
    expect(findRule(css, close)).toMatchObject({
      position: "absolute",
      insetBlockStart: "1rem",
      insetInlineEnd: "1rem",
    });
  });

  it("draws the cross with two bars turned 45 degrees in opposite directions", () => {
    expect(findRule(css, `${close}::before`)).toMatchObject({
      content: '""',
      transform: "rotate(45deg)",
    });
    expect(findRule(css, `${close}::after`)).toMatchObject({
      content: '""',
      transform: "rotate(-45deg)",
    });
  });

  it("shows a focus ring on the close button, after its resting rule", () => {
    const focus = findRule(css, `${close}:focus-visible`);
    expect(focus?.boxShadow).toMatch(/^0 0 0 3px /);
    expect(focus?.outline).toBe("none");
    const order = Object.keys(css);
    expect(order.indexOf(`${close}:focus-visible`)).toBeGreaterThan(order.indexOf(close));
  });

  it("animates in on open and out on closed, only without a reduced-motion preference", () => {
    expect(collectKeyframes(css)).toEqual([
      "kimak-dialog-overlay-in",
      "kimak-dialog-overlay-out",
      "kimak-dialog-in",
      "kimak-dialog-out",
    ]);
    expect(findRule(css, `${overlay}[data-state="open"]`, motion)?.animation).toMatch(
      /^kimak-dialog-overlay-in /,
    );
    expect(findRule(css, `${overlay}[data-state="closed"]`, motion)?.animation).toMatch(
      /^kimak-dialog-overlay-out .* forwards$/,
    );
    expect(findRule(css, `${content}[data-state="open"]`, motion)?.animation).toMatch(
      /^kimak-dialog-in /,
    );
    expect(findRule(css, `${content}[data-state="closed"]`, motion)?.animation).toMatch(
      /^kimak-dialog-out .* forwards$/,
    );
    for (const state of ["open", "closed"]) {
      expect(findRule(css, `${overlay}[data-state="${state}"]`)).toBeUndefined();
      expect(findRule(css, `${content}[data-state="${state}"]`)).toBeUndefined();
    }
  });

  it("exits to the same hidden frame it enters from", () => {
    const enter = css["@keyframes kimak-dialog-in"] as Record<string, unknown>;
    const exit = css["@keyframes kimak-dialog-out"] as Record<string, unknown>;
    expect(exit.to).toEqual(enter.from);
    const overlayEnter = css["@keyframes kimak-dialog-overlay-in"] as Record<string, unknown>;
    const overlayExit = css["@keyframes kimak-dialog-overlay-out"] as Record<string, unknown>;
    expect(overlayExit.to).toEqual(overlayEnter.from);
  });

  it("ignores the pointer while closing", () => {
    expect(
      findRule(css, `${overlay}[data-state="closed"], ${content}[data-state="closed"]`),
    ).toEqual({ pointerEvents: "none" });
  });

  it("uses logical properties only", () => {
    const physical = propertyNames(css).filter((name) =>
      /^(top|right|bottom|left|width|height|(min|max)(Width|Height)|(margin|padding)(Top|Right|Bottom|Left)|border(Top|Right|Bottom|Left))/.test(
        name,
      ),
    );
    expect(physical).toEqual([]);
  });
});
