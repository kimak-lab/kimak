import { alertDialogAnatomy, buttonSizes, buttonVariants } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import { alertDialogRecipe } from "./alert-dialog.recipe";
import { buttonChrome, buttonSizeLook, buttonVariantLook } from "./button.recipe";
import { dialogRecipe } from "./dialog.recipe";

const css = alertDialogRecipe();
const dialogCss = dialogRecipe();
const selectors = collectSelectors(css);
const overlay = alertDialogAnatomy.overlay.selector;
const content = alertDialogAnatomy.content.selector;
const action = alertDialogAnatomy.action.selector;
const cancel = alertDialogAnatomy.cancel.selector;
const both = (suffix: string, prefix = "") =>
  `${prefix}${action}${suffix}, ${prefix}${cancel}${suffix}`;
const motion = "@media (prefers-reduced-motion: no-preference)";

describe("alertDialogRecipe", () => {
  it("only selects inside the alert-dialog scope", () => {
    expect(unscopedSelectors(css, "alert-dialog")).toEqual([]);
    expect(selectors.some((selector) => selector.includes('data-scope="dialog"'))).toBe(false);
  });

  it("styles the overlay, content, header, title, description, and footer", () => {
    expect(selectors).toEqual(
      expect.arrayContaining([
        overlay,
        content,
        alertDialogAnatomy.header.selector,
        alertDialogAnatomy.title.selector,
        alertDialogAnatomy.description.selector,
        alertDialogAnatomy.footer.selector,
      ]),
    );
  });

  it("has no corner close button", () => {
    expect(selectors.filter((selector) => selector.includes('data-slot="close"'))).toEqual([]);
  });

  it("dims the whole viewport with the overlay", () => {
    expect(findRule(css, overlay)).toMatchObject({ position: "fixed", inset: "0" });
    expect(findRule(css, overlay)?.backgroundColor).toMatch(/^color-mix\(/);
  });

  it("centers the dialog panel, narrower: at most 28rem", () => {
    expect(findRule(css, content)).toMatchObject({
      position: "fixed",
      inset: "0",
      margin: "auto",
      inlineSize: "calc(100% - 2rem)",
      maxInlineSize: "28rem",
      blockSize: "fit-content",
      maxBlockSize: "calc(100% - 2rem)",
      overflowY: "auto",
    });
  });

  it("reuses the dialog look for everything but the width", () => {
    const { maxInlineSize: alertWidth, ...alertPanel } = findRule(css, content) ?? {};
    const { maxInlineSize: dialogWidth, ...dialogPanel } =
      findRule(dialogCss, dialogRecipeContent()) ?? {};
    expect(alertWidth).toBe("28rem");
    expect(dialogWidth).toBe("32rem");
    expect(alertPanel).toEqual(dialogPanel);
    for (const part of ["header", "title", "description", "footer"] as const) {
      const alertRule = findRule(css, alertDialogAnatomy[part].selector);
      expect(alertRule, part).toBeDefined();
      expect(alertRule).toEqual(findRule(dialogCss, dialogRecipeSelector(part)));
    }
  });

  it("stacks the footer on narrow screens and puts it at the end on wider ones", () => {
    const footer = alertDialogAnatomy.footer.selector;
    expect(findRule(css, footer)).toMatchObject({ flexDirection: "column-reverse" });
    expect(findRule(css, footer, "@media (min-width: 40rem)")).toMatchObject({
      flexDirection: "row",
      justifyContent: "flex-end",
    });
  });

  it("animates in on open and out on closed, only without a reduced-motion preference", () => {
    // The keyframes are the dialog's: the plugin keeps one copy of identical keyframes.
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

  it("ignores the pointer while closing", () => {
    expect(
      findRule(css, `${overlay}[data-state="closed"], ${content}[data-state="closed"]`),
    ).toEqual({ pointerEvents: "none" });
  });

  it("gives the action the default Button look and the cancel button the outline one, in md", () => {
    expect(findRule(css, action)).toEqual(buttonChrome());
    expect(findRule(css, cancel)).toEqual({
      ...buttonChrome(),
      ...buttonVariantLook("outline").rest,
    });
    expect(findRule(css, `${action}:hover`)).toEqual(buttonVariantLook("default").hover);
    expect(findRule(css, `${cancel}:hover`)).toEqual(buttonVariantLook("outline").hover);
    expect(findRule(css, `.dark ${cancel}`)).toEqual(buttonVariantLook("outline").dark);
    expect(findRule(css, `.dark ${cancel}:hover`)).toEqual(buttonVariantLook("outline").darkHover);
    expect(findRule(css, action)?.height).toBe(buttonSizeLook("md").height);
  });

  it("styles every Button variant on both buttons, with the dark rules after the light ones", () => {
    const order = Object.keys(css);
    for (const variant of buttonVariants) {
      const look = buttonVariantLook(variant);
      expect(findRule(css, both(`[data-variant="${variant}"]`))).toEqual(look.rest);
      expect(findRule(css, both(`[data-variant="${variant}"]:hover`))).toEqual(look.hover);
      if (look.dark) {
        const dark = both(`[data-variant="${variant}"]`, ".dark ");
        expect(findRule(css, dark)).toEqual(look.dark);
        expect(order.indexOf(dark)).toBeGreaterThan(order.indexOf(both(`[data-variant="link"]`)));
      }
    }
  });

  it("styles every Button size on both buttons, after the variants", () => {
    const order = Object.keys(css);
    for (const size of buttonSizes) {
      const selector = both(`[data-size="${size}"]`);
      expect(findRule(css, selector)).toEqual(buttonSizeLook(size));
      expect(order.indexOf(selector)).toBeGreaterThan(
        order.indexOf(both(`[data-variant="link"]:hover`)),
      );
    }
  });

  it("dims a disabled button and ignores the pointer", () => {
    expect(findRule(css, both(":disabled"))).toEqual({ pointerEvents: "none", opacity: "0.5" });
    expect(findRule(css, both("[data-disabled]"))).toEqual({
      pointerEvents: "none",
      opacity: "0.5",
    });
  });

  it("shows a focus ring on both buttons, after every variant rule", () => {
    const selector = both(":focus-visible");
    const focus = findRule(css, selector);
    expect(focus?.boxShadow).toMatch(/^0 0 0 3px /);
    expect(focus?.outline).toBe("none");
    const order = Object.keys(css);
    expect(order.indexOf(selector)).toBeGreaterThan(
      order.indexOf(both(`[data-size="${buttonSizes.at(-1)}"]`)),
    );
  });

  it("never selects the button scope", () => {
    expect(selectors.some((selector) => selector.includes('data-scope="button"'))).toBe(false);
  });
});

function dialogRecipeContent(): string {
  return '[data-scope="dialog"][data-slot="content"]';
}

function dialogRecipeSelector(part: string): string {
  return `[data-scope="dialog"][data-slot="${part}"]`;
}
