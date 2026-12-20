import { toastAnatomy, toastPlacements, toastTypes } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import type { CssInJs } from "../types";
import { buttonSizeLook, buttonVariantLook } from "./button.recipe";
import { recipes } from "./index";
import { popoverSurfaceLook } from "./popover.recipe";
import { toastRecipe } from "./toast.recipe";

const css = toastRecipe();
const selectors = collectSelectors(css);
const viewport = toastAnatomy.viewport.selector;
const root = toastAnatomy.root.selector;
const title = toastAnatomy.title.selector;
const description = toastAnatomy.description.selector;
const action = toastAnatomy.action.selector;
const close = toastAnatomy.close.selector;
const motion = "@media (prefers-reduced-motion: no-preference)";
const contentColumn = "--kimak-toast-content-column";
const markedTypes = toastTypes.filter((type) => type !== "default");

const isBlock = (value: unknown): value is CssInJs =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Every declaration (name and value) of every rule of `block`, at any depth. */
function declarations(block: CssInJs): Array<[string, string]> {
  const found: Array<[string, string]> = [];
  for (const [key, value] of Object.entries(block)) {
    if (isBlock(value)) found.push(...declarations(value));
    else if (typeof value === "string") found.push([key, value]);
  }
  return found;
}

/** The z-index of every recipe but the toast's, so the test follows the recipes that exist. */
function otherLayers(): number[] {
  return Object.entries(recipes)
    .filter(([name]) => name !== "toast")
    .flatMap(([, recipe]) => declarations(recipe()))
    .filter(([name]) => name === "zIndex")
    .map(([, value]) => Number(value))
    .filter((value) => Number.isFinite(value));
}

describe("toastRecipe", () => {
  it("only selects inside the toast scope", () => {
    expect(unscopedSelectors(css, "toast")).toEqual([]);
  });

  it("styles every anatomy part", () => {
    for (const part of toastAnatomy.parts) expect(selectors).toContain(toastAnatomy[part].selector);
  });

  describe("the viewport", () => {
    it("is fixed, a column with a gap, about 22rem wide and never wider than the screen minus the inset", () => {
      expect(findRule(css, viewport)).toMatchObject({
        position: "fixed",
        display: "flex",
        flexDirection: "column",
        gap: "0.5rem",
        inlineSize: "22rem",
        maxInlineSize: "calc(100% - 2 * 1rem)",
      });
    });

    it("stacks above dialogs, sheets, popovers, tooltips, and hover cards", () => {
      const layers = otherLayers();
      expect(layers.length).toBeGreaterThan(0);
      expect(Number(findRule(css, viewport)?.zIndex)).toBeGreaterThan(Math.max(...layers));
    });

    it("ignores the pointer, and each toast takes it back", () => {
      expect(findRule(css, viewport)).toMatchObject({ pointerEvents: "none" });
      expect(findRule(css, root)).toMatchObject({ pointerEvents: "auto" });
    });

    it.each(toastPlacements)("sits against the edges of the %s placement", (placement) => {
      const rule = findRule(css, `${viewport}[data-placement="${placement}"]`);
      expect(rule).toBeDefined();
      const [block, inline] = placement.split("-");
      expect(rule).toHaveProperty(block === "top" ? "insetBlockStart" : "insetBlockEnd", "1rem");
      if (inline === "start") expect(rule).toHaveProperty("insetInlineStart", "1rem");
      else if (inline === "end") expect(rule).toHaveProperty("insetInlineEnd", "1rem");
      else expect(rule).toMatchObject({ insetInline: "0", marginInline: "auto" });
    });

    it("places the region with logical properties only, so start and end mirror in right-to-left text", () => {
      const names = toastPlacements.flatMap((placement) =>
        declarations(findRule(css, `${viewport}[data-placement="${placement}"]`) ?? {}).map(
          ([name]) => name,
        ),
      );
      expect(names.length).toBeGreaterThan(0);
      for (const name of names) expect(name).not.toMatch(/^(top|bottom|left|right)$/);
      for (const name of names) expect(name).toMatch(/^(inset|margin)(Block|Inline)/);
    });

    it("takes no outline from a click and shows the focus ring for keyboard focus", () => {
      expect(findRule(css, viewport)).toMatchObject({ outline: "none" });
      expect(findRule(css, `${viewport}:focus-visible`)).toMatchObject({
        outline: "none",
        borderColor: "var(--ring)",
      });
      expect(findRule(css, `${viewport}:focus-visible`)?.boxShadow).toMatch(/var\(--ring\)/);
      expect(findRule(css, `${viewport}:focus`)).toBeUndefined();
    });
  });

  describe("one toast", () => {
    it("has the surface of a popover", () => {
      const surface = popoverSurfaceLook();
      expect(findRule(css, root)).toMatchObject({
        backgroundColor: surface.backgroundColor,
        color: surface.color,
        borderColor: surface.borderColor,
        borderRadius: surface.borderRadius,
        boxShadow: surface.boxShadow,
      });
      expect(surface.backgroundColor).toBe("var(--popover)");
    });

    it("is a grid with its own padding, and wraps long text", () => {
      expect(findRule(css, root)).toMatchObject({
        display: "grid",
        paddingBlock: "0.75rem",
        paddingInlineStart: "1rem",
        paddingInlineEnd: "0.75rem",
        overflowWrap: "anywhere",
      });
    });

    it("gives the title a medium weight and the description a smaller, muted look under it", () => {
      expect(findRule(css, title)).toMatchObject({ fontWeight: "500", margin: "0" });
      expect(findRule(css, description)).toMatchObject({
        fontSize: "0.8125rem",
        color: "var(--muted-foreground)",
      });
      expect(findRule(css, `${description}:first-child`)).toMatchObject({ marginBlockStart: "0" });
    });

    it("places the text by the same rule as any other content, not by a rule of its own", () => {
      // Rows come from the document order; a column on the part would also win over the rule that
      // places custom content.
      for (const part of [title, description]) {
        expect(findRule(css, part)).not.toHaveProperty("gridColumn");
        expect(findRule(css, part)).not.toHaveProperty("gridRow");
      }
      expect(findRule(css, `${description}:first-child`)).not.toHaveProperty("gridRow");
    });

    it("places custom content in the content column", () => {
      // Every direct child that is not the action or the close button goes to the content column,
      // so the wrapper of a custom renderer fills it and its children stack in rows.
      expect(findRule(css, `${root} > *`)).toEqual({ gridColumn: `var(${contentColumn})` });
      expect(findRule(css, root)).toMatchObject({ [contentColumn]: "1" });
      expect(findRule(css, `${root} > *`)).not.toHaveProperty("gridRow");
      // The action and the close button keep the columns after it, at the end, whatever the
      // content is, and override the rule above: same specificity, later in the sheet.
      expect(findRule(css, action)).toMatchObject({
        gridColumn: `calc(var(${contentColumn}) + 1)`,
        gridRow: "1 / span 2",
      });
      expect(findRule(css, close)).toMatchObject({
        gridColumn: `calc(var(${contentColumn}) + 2)`,
        gridRow: "1 / span 2",
      });
      const order = collectSelectors(css);
      expect(order.indexOf(`${root} > *`)).toBeLessThan(order.indexOf(action));
      expect(order.indexOf(`${root} > *`)).toBeLessThan(order.indexOf(close));
      // No explicit columns beyond the content: the columns after it exist only when a button
      // is there, and carry their gap as a margin, so a missing action leaves no empty gap.
      expect(findRule(css, root)).toMatchObject({ gridTemplateColumns: "minmax(0, 1fr)" });
      expect(findRule(css, root)).not.toHaveProperty("columnGap");
      expect(findRule(css, action)).toHaveProperty("marginInlineStart", "0.75rem");
      expect(findRule(css, close)).toHaveProperty("marginInlineStart", "0.75rem");
    });

    it("keeps the mark's column for a typed toast with custom content", () => {
      for (const type of markedTypes) {
        expect(findRule(css, `${root}[data-type="${type}"]`)).toBeUndefined();
      }
      const list = markedTypes.map((type) => `${root}[data-type="${type}"]`).join(", ");
      // The mark and the space after it come first; the content, and the buttons after it, move
      // by changing the one property they all read, so no per-part override is needed.
      expect(findRule(css, list)).toEqual({
        gridTemplateColumns: "1rem 0.75rem minmax(0, 1fr)",
        [contentColumn]: "3",
      });
      for (const type of markedTypes) {
        expect(findRule(css, `${root}[data-type="${type}"]::before`)).toMatchObject({
          gridColumn: "1",
          gridRow: "1 / span 2",
        });
      }
      // Nothing selects the text of a typed toast on its own any more.
      expect(selectors.filter((selector) => selector.includes("> "))).toEqual([`${root} > *`]);
    });

    it("shows the focus ring when it has keyboard focus", () => {
      expect(findRule(css, `${root}:focus-visible`)).toMatchObject({ outline: "none" });
      expect(findRule(css, `${root}:focus-visible`)?.boxShadow).toMatch(/var\(--ring\)/);
    });
  });

  describe("the mark of a type", () => {
    it("draws no mark for the plain type", () => {
      expect(findRule(css, `${root}[data-type="default"]::before`)).toBeUndefined();
    });

    it.each(markedTypes)("draws a mark at the start of a %s toast", (type) => {
      expect(findRule(css, `${root}[data-type="${type}"]::before`)).toMatchObject({
        content: '""',
        gridColumn: "1",
        justifySelf: "center",
      });
    });

    it.each([
      ["success", "var(--success)"],
      ["error", "var(--destructive)"],
      ["warning", "var(--warning)"],
      ["info", "var(--info)"],
      ["loading", "var(--muted-foreground)"],
    ] as const)("colors the %s mark with the token %s", (type, token) => {
      expect(findRule(css, `${root}[data-type="${type}"]::before`)).toHaveProperty("color", token);
    });

    it("gives every type its own shape, so color is not the only sign", () => {
      const shapes = markedTypes.map((type) => {
        const rule = findRule(css, `${root}[data-type="${type}"]::before`) ?? {};
        return JSON.stringify({
          borderWidth: rule.borderWidth,
          borderRadius: rule.borderRadius,
          clipPath: rule.clipPath,
          backgroundColor: rule.backgroundColor,
          borderRightColor: rule.borderRightColor,
          width: rule.width,
        });
      });
      expect(new Set(shapes).size).toBe(markedTypes.length);
    });

    it("takes every color from the theme's tokens, never a literal one", () => {
      for (const [name, value] of declarations(css)) {
        // The shadow of the Button look is shared and neutral; colors are what the theme owns.
        if (!/color/i.test(name)) continue;
        expect(value, `${name}: ${value}`).not.toMatch(/#[0-9a-f]{3,8}\b|oklch\(|rgb\(|hsl\(/i);
      }
    });

    it("turns the loading mark with the shared keyframes only without a reduced-motion preference", () => {
      expect(collectKeyframes(css)).toContain("kimak-spin");
      const ring = findRule(css, `${root}[data-type="loading"]::before`);
      expect(ring).toMatchObject({
        borderRadius: "50%",
        borderRightColor: "transparent",
        width: "1rem",
      });
      expect(ring).not.toHaveProperty("animation");
      expect(findRule(css, `${root}[data-type="loading"]::before`, motion)?.animation).toMatch(
        /^kimak-spin /,
      );
    });
  });

  describe("the action", () => {
    it("wears the small outline Button look", () => {
      const outline = buttonVariantLook("outline");
      const small = buttonSizeLook("sm");
      expect(findRule(css, action)).toMatchObject({
        ...outline.rest,
        height: small.height,
        padding: small.padding,
        fontSize: small.fontSize,
      });
      expect(findRule(css, `${action}:hover`)).toEqual(outline.hover);
      expect(findRule(css, `.dark ${action}`)).toEqual(outline.dark);
      expect(findRule(css, `.dark ${action}:hover`)).toEqual(outline.darkHover);
    });

    it("shows the focus ring after its resting look", () => {
      expect(findRule(css, `${action}:focus-visible`)).toMatchObject({ outline: "none" });
      expect(selectors.indexOf(`${action}:focus-visible`)).toBeGreaterThan(
        selectors.indexOf(action),
      );
    });
  });

  describe("the close button", () => {
    it("is a small ghost square button at the end", () => {
      const ghost = buttonVariantLook("ghost");
      const square = buttonSizeLook("icon-xs");
      expect(findRule(css, close)).toMatchObject({
        ...ghost.rest,
        width: square.width,
        height: square.height,
        display: "grid",
        placeItems: "center",
      });
      expect(findRule(css, `${close}:hover`)).toMatchObject(ghost.hover);
      expect(findRule(css, `.dark ${close}:hover`)).toEqual(ghost.darkHover);
    });

    it("draws the cross only while it is empty, and sizes an svg child", () => {
      expect(selectors).toContain(`${close}:empty::before`);
      expect(selectors).toContain(`${close}:empty::after`);
      expect(selectors).not.toContain(`${close}::before`);
      expect(selectors).not.toContain(`${close}::after`);
      expect(findRule(css, `${close} svg`)).toMatchObject({
        width: "1rem",
        height: "1rem",
        pointerEvents: "none",
      });
    });

    it("shows the focus ring after its resting look", () => {
      expect(findRule(css, `${close}:focus-visible`)).toMatchObject({ outline: "none" });
      expect(selectors.indexOf(`${close}:focus-visible`)).toBeGreaterThan(selectors.indexOf(close));
    });
  });

  describe("motion", () => {
    it("slides a toast in from the edge of its placement, and fades it in", () => {
      expect(collectKeyframes(css)).toEqual(
        expect.arrayContaining(["kimak-toast-in", "kimak-toast-out"]),
      );
      expect(findRule(css, `${root}[data-state="open"]`, motion)?.animation).toMatch(
        /^kimak-toast-in /,
      );
      const enter = css["@keyframes kimak-toast-in"] as CssInJs;
      expect(enter.from).toMatchObject({
        opacity: "0",
        transform: "translateY(var(--kimak-toast-enter, 3rem))",
      });
      for (const placement of toastPlacements) {
        expect(
          findRule(css, `${root}[data-placement="${placement}"]`, motion)?.["--kimak-toast-enter"],
        ).toBe(placement.startsWith("top") ? "-3rem" : "3rem");
      }
    });

    it("grows an entering toast from no height, so the others glide out of its way", () => {
      const enter = css["@keyframes kimak-toast-in"] as CssInJs;
      // The same properties the exit collapses, so a toast leaves the way it came.
      expect(enter.from).toMatchObject({ height: "0", paddingBlock: "0", borderBlockWidth: "0" });
      const exit = (css["@keyframes kimak-toast-out"] as CssInJs).to as CssInJs;
      for (const name of ["height", "paddingBlock", "borderBlockWidth"]) {
        expect(enter.from).toHaveProperty(name, exit[name]);
      }
      // The target is the toast's own height, which `interpolate-size` lets the animation reach.
      expect(enter.to).not.toHaveProperty("height");
      expect(findRule(css, root)).toMatchObject({ interpolateSize: "allow-keywords" });
      // A length, because a percentage of a height that starts at zero would not slide at all.
      expect(JSON.stringify(enter.from)).not.toMatch(/100%/);
    });

    it("clips the content of an entering toast only while it animates", () => {
      const enter = css["@keyframes kimak-toast-in"] as CssInJs;
      expect(enter.from).toHaveProperty("overflow", "hidden");
      expect(enter.to).toEqual({ overflow: "hidden" });
      // The clip lives in the keyframes: the animation does not fill forwards, so at rest the
      // toast does not clip its content or the focus ring of its buttons.
      const animation = findRule(css, `${root}[data-state="open"]`, motion)?.animation;
      expect(animation).toMatch(/^kimak-toast-in /);
      expect(animation).not.toMatch(/forwards|both/);
      expect(findRule(css, root)).not.toHaveProperty("overflow");
      expect(findRule(css, `${root}[data-state="open"]`)).toBeUndefined();
    });

    it("fades a closed toast out and collapses its height, so the others do not jump", () => {
      expect(findRule(css, `${root}[data-state="closed"]`, motion)?.animation).toMatch(
        /^kimak-toast-out .* forwards$/,
      );
      expect(css["@keyframes kimak-toast-out"]).toEqual({
        to: expect.objectContaining({ opacity: "0", height: "0", paddingBlock: "0" }),
      });
      expect(findRule(css, root)).toMatchObject({ interpolateSize: "allow-keywords" });
    });

    it("ignores the pointer while closing", () => {
      expect(findRule(css, `${root}[data-state="closed"]`)).toMatchObject({
        pointerEvents: "none",
        overflow: "hidden",
      });
    });

    it("animates nothing for a user who asked for reduced motion", () => {
      const outside: CssInJs = { ...css };
      delete outside[motion];
      expect(declarations(outside).filter(([name]) => name === "animation")).toEqual([]);
      expect(findRule(css, `${root}[data-state="open"]`)).toBeUndefined();
      expect(findRule(css, `${root}[data-state="closed"]`)).not.toHaveProperty("animation");
    });
  });
});
