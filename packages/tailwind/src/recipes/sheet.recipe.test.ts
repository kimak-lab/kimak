import { sheetAnatomy, sheetSides } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import type { CssInJs } from "../types";
import { dialogRecipe } from "./dialog.recipe";
import { sheetRecipe } from "./sheet.recipe";

const css = sheetRecipe();
const dialogCss = dialogRecipe();
const selectors = collectSelectors(css);
const overlay = sheetAnatomy.overlay.selector;
const content = sheetAnatomy.content.selector;
const close = `${sheetAnatomy.close.selector}:empty`;
const motion = "@media (prefers-reduced-motion: no-preference)";

const bySide = (side: string) => `${content}[data-side="${side}"]`;

/** Every declaration name of every rule of `block`, at any depth. */
function propertyNames(block: CssInJs): string[] {
  const names: string[] = [];
  for (const [key, value] of Object.entries(block)) {
    if (typeof value === "object" && !Array.isArray(value)) names.push(...propertyNames(value));
    else if (!key.startsWith("@")) names.push(key);
  }
  return names;
}

describe("sheetRecipe", () => {
  it("only selects inside the sheet scope", () => {
    expect(unscopedSelectors(css, "sheet")).toEqual([]);
    expect(selectors.some((selector) => selector.includes('data-scope="dialog"'))).toBe(false);
  });

  it("styles the overlay, content, header, title, description, footer, and close", () => {
    expect(selectors).toEqual(
      expect.arrayContaining([
        overlay,
        content,
        sheetAnatomy.header.selector,
        sheetAnatomy.title.selector,
        sheetAnatomy.description.selector,
        sheetAnatomy.footer.selector,
        close,
      ]),
    );
  });

  it("dims the whole viewport with the overlay", () => {
    expect(findRule(css, overlay)).toMatchObject({ position: "fixed", inset: "0" });
    expect(findRule(css, overlay)?.backgroundColor).toMatch(/^color-mix\(/);
  });

  it("fixes a column panel with the dialog surface, no border, and square corners", () => {
    const panel = findRule(css, content);
    expect(panel).toMatchObject({
      position: "fixed",
      display: "flex",
      flexDirection: "column",
      overflowY: "auto",
      borderWidth: "0",
      borderRadius: "0",
    });
    const surface = findRule(dialogCss, '[data-scope="dialog"][data-slot="content"]');
    expect(panel).toMatchObject({
      backgroundColor: surface?.backgroundColor,
      color: surface?.color,
      boxShadow: surface?.boxShadow,
      borderColor: surface?.borderColor,
    });
  });

  it("fixes the left and right sheets to the full height, 75% wide up to 24rem", () => {
    expect(findRule(css, bySide("right"))).toMatchObject({
      top: "0",
      right: "0",
      bottom: "0",
      height: "100%",
      width: "75%",
      maxWidth: "24rem",
      borderLeftWidth: "1px",
    });
    expect(findRule(css, bySide("left"))).toMatchObject({
      top: "0",
      left: "0",
      bottom: "0",
      height: "100%",
      width: "75%",
      maxWidth: "24rem",
      borderRightWidth: "1px",
    });
  });

  it("fixes the top and bottom sheets to the full width and the height of their content", () => {
    expect(findRule(css, bySide("top"))).toMatchObject({
      top: "0",
      left: "0",
      right: "0",
      height: "auto",
      borderBottomWidth: "1px",
    });
    expect(findRule(css, bySide("bottom"))).toMatchObject({
      bottom: "0",
      left: "0",
      right: "0",
      height: "auto",
      borderTopWidth: "1px",
    });
    expect(findRule(css, bySide("top"))).not.toHaveProperty("width");
    expect(findRule(css, bySide("bottom"))).not.toHaveProperty("width");
  });

  it.each(sheetSides)("styles the %s side, and only that edge has a border", (side) => {
    const rule = findRule(css, bySide(side));
    expect(rule).toBeDefined();
    const borders = Object.keys(rule ?? {}).filter((name) =>
      /^border(Top|Right|Bottom|Left)Width$/.test(name),
    );
    expect(borders).toHaveLength(1);
  });

  it("lays out the header and the footer with padding, the footer at the end", () => {
    expect(findRule(css, sheetAnatomy.header.selector)).toMatchObject({
      display: "flex",
      flexDirection: "column",
      padding: "1rem",
    });
    expect(findRule(css, sheetAnatomy.footer.selector)).toMatchObject({
      display: "flex",
      flexDirection: "column",
      marginBlockStart: "auto",
      padding: "1rem",
    });
  });

  it("puts the empty close button in the top end corner and draws the cross", () => {
    expect(findRule(css, close)).toMatchObject({
      position: "absolute",
      insetBlockStart: "1rem",
      insetInlineEnd: "1rem",
    });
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

  it("slides in from the edge on open and out to it on closed, only without a reduced-motion preference", () => {
    expect(collectKeyframes(css)).toEqual([
      "kimak-dialog-overlay-in",
      "kimak-dialog-overlay-out",
      ...sheetSides.flatMap((side) => [`kimak-sheet-in-${side}`, `kimak-sheet-out-${side}`]),
    ]);
    for (const side of sheetSides) {
      const open = `${bySide(side)}[data-state="open"]`;
      const closed = `${bySide(side)}[data-state="closed"]`;
      expect(findRule(css, open, motion)?.animation).toMatch(
        new RegExp(`^kimak-sheet-in-${side} `),
      );
      expect(findRule(css, closed, motion)?.animation).toMatch(
        new RegExp(`^kimak-sheet-out-${side} .* forwards$`),
      );
      expect(findRule(css, open)).toBeUndefined();
      expect(findRule(css, closed)).toBeUndefined();
    }
    expect(findRule(css, `${overlay}[data-state="open"]`, motion)?.animation).toMatch(
      /^kimak-dialog-overlay-in /,
    );
    expect(findRule(css, `${overlay}[data-state="closed"]`, motion)?.animation).toMatch(
      /^kimak-dialog-overlay-out .* forwards$/,
    );
  });

  it("exits to the edge it enters from", () => {
    const hidden = {
      top: "translateY(-100%)",
      right: "translateX(100%)",
      bottom: "translateY(100%)",
      left: "translateX(-100%)",
    };
    for (const side of sheetSides) {
      const enter = css[`@keyframes kimak-sheet-in-${side}`] as Record<string, unknown>;
      const exit = css[`@keyframes kimak-sheet-out-${side}`] as Record<string, unknown>;
      expect(enter.from).toEqual({ transform: hidden[side] });
      expect(exit.to).toEqual(enter.from);
    }
  });

  it("ignores the pointer while closing", () => {
    expect(
      findRule(css, `${overlay}[data-state="closed"], ${content}[data-state="closed"]`),
    ).toEqual({ pointerEvents: "none" });
  });

  it("uses physical properties only for what ties the sheet to a screen edge", () => {
    const physical = propertyNames(css).filter((name) =>
      /^(top|right|bottom|left|width|height|(min|max)(Width|Height)|(margin|padding)(Top|Right|Bottom|Left)|border(Top|Right|Bottom|Left))/.test(
        name,
      ),
    );
    expect(new Set(physical)).toEqual(
      new Set([
        "top",
        "right",
        "bottom",
        "left",
        "width",
        "height",
        "maxWidth",
        "maxHeight",
        "borderTopWidth",
        "borderRightWidth",
        "borderBottomWidth",
        "borderLeftWidth",
      ]),
    );
  });
});
