import { accordionAnatomy, accordionSpec } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import { chevronGlyph } from "../glyphs";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import { ACCORDION_HEIGHT_VAR, accordionRecipe } from "./accordion.recipe";
import {
  collapsibleContentLook,
  collapsibleKeyframes,
  collapsibleMotion,
  collapsibleRecipe,
} from "./collapsible.recipe";

const css = accordionRecipe();
const selectors = collectSelectors(css);
const root = accordionAnatomy.root.selector;
const item = accordionAnatomy.item.selector;
const header = accordionAnatomy.header.selector;
const trigger = accordionAnatomy.trigger.selector;
const content = accordionAnatomy.content.selector;
const body = accordionAnatomy.body.selector;
const motion = "@media (prefers-reduced-motion: no-preference)";

describe("accordionRecipe", () => {
  it("only selects inside the accordion scope", () => {
    expect(unscopedSelectors(css, "accordion")).toEqual([]);
  });

  it("styles the item, header, trigger, content, and body", () => {
    expect(selectors).toEqual(expect.arrayContaining([item, header, trigger, content, body]));
  });

  it("separates the items with a bottom border and leaves the last one without", () => {
    expect(findRule(css, item)).toEqual({ borderBlockEnd: "1px solid var(--border)" });
    expect(findRule(css, `${item}:last-child`)).toEqual({ borderBlockEndWidth: "0" });
  });

  it("gives the header no margin", () => {
    expect(findRule(css, header)).toMatchObject({ display: "flex", margin: "0" });
  });

  it("makes the trigger a full-width row with the text at the start and the chevron at the end", () => {
    expect(findRule(css, trigger)).toMatchObject({
      display: "flex",
      flex: "1 1 0%",
      justifyContent: "space-between",
      textAlign: "start",
      fontWeight: "500",
      paddingBlock: "1rem",
      paddingInline: "0",
    });
  });

  it("underlines the trigger on hover", () => {
    expect(findRule(css, `${trigger}:hover`)).toEqual({ textDecorationLine: "underline" });
  });

  it("dims disabled triggers and ignores the pointer on them", () => {
    expect(findRule(css, `${trigger}:disabled, ${trigger}[data-disabled]`)).toEqual({
      pointerEvents: "none",
      opacity: "0.5",
    });
  });

  it("draws a downward chevron in CSS on the trigger", () => {
    const chevron = findRule(css, `${trigger}::after`)!;
    expect(chevron).toMatchObject(chevronGlyph("block-end", "0.5rem"));
    expect(chevron).toMatchObject({ content: '""', transform: "rotate(45deg)" });
  });

  it("turns the chevron half a turn while the item is open", () => {
    expect(findRule(css, `${trigger}[data-state="open"]::after`)).toEqual({
      transform: "rotate(225deg)",
    });
    expect(findRule(css, `${trigger}[data-state="closed"]::after`)).toBeUndefined();
  });

  it("animates the chevron only without a reduced-motion preference", () => {
    expect(findRule(css, `${trigger}::after`, motion)).toEqual({
      transition: "transform 200ms ease-out",
    });
    expect(findRule(css, `${trigger}::after`)).not.toHaveProperty("transition");
  });

  it("lets an icon in the trigger replace the chevron and turn the same way", () => {
    expect(findRule(css, `${trigger}:has(> svg)::after`)).toEqual({ display: "none" });
    expect(findRule(css, `${trigger}[data-state="open"] > svg`)).toEqual({
      transform: "rotate(180deg)",
    });
    expect(findRule(css, `${trigger} > svg`, motion)).toHaveProperty("transition");
  });

  it("clips the content and puts the padding and the small text size on the body", () => {
    expect(findRule(css, content)).toEqual(collapsibleContentLook());
    expect(findRule(css, content)).not.toHaveProperty("paddingBlockEnd");
    expect(findRule(css, body)).toEqual({
      paddingBlockEnd: "1rem",
      fontSize: "0.875rem",
      lineHeight: "1.25rem",
    });
  });

  it("lays the items out in a row with an end border when horizontal", () => {
    expect(findRule(css, `${root}[data-orientation="horizontal"]`)).toMatchObject({
      display: "flex",
      flexDirection: "row",
    });
    expect(findRule(css, `${item}[data-orientation="horizontal"]`)).toMatchObject({
      borderBlockEndWidth: "0",
      borderInlineEnd: "1px solid var(--border)",
    });
    expect(findRule(css, `${item}[data-orientation="horizontal"]:last-child`)).toEqual({
      borderInlineEndWidth: "0",
    });
  });

  it("uses logical properties and no physical sides outside the glyph", () => {
    const rules = [item, header, trigger, body].map((selector) => findRule(css, selector)!);
    for (const rule of rules) {
      for (const property of Object.keys(rule)) {
        expect(property).not.toMatch(/(Left|Right|Top|Bottom)/);
      }
    }
  });
});

describe("accordionRecipe motion", () => {
  it("reuses the Collapsible keyframes without restating them", () => {
    expect(collectKeyframes(css)).toEqual(collectKeyframes(collapsibleRecipe()));
    for (const [key, value] of Object.entries(collapsibleKeyframes())) {
      expect(css[key]).toEqual(value);
    }
  });

  it("reuses the Collapsible motion rules under the accordion's own height variable", () => {
    expect(ACCORDION_HEIGHT_VAR).toBe("--kimak-accordion-content-height");
    expect(Object.keys(accordionSpec.parts.content.cssVars)).toContain(ACCORDION_HEIGHT_VAR);
    const shared = collapsibleMotion(content, ACCORDION_HEIGHT_VAR);
    for (const [selector, rule] of Object.entries(shared)) {
      expect(findRule(css, selector, motion)).toEqual(rule);
    }
    expect(findRule(css, content, motion)).toEqual({
      "--kimak-collapsible-content-height": "var(--kimak-accordion-content-height)",
    });
  });

  it("animates the content in on open and out on closed, only without a reduced-motion preference", () => {
    expect(findRule(css, `${content}[data-state="open"]`, motion)?.animation).toMatch(
      /^kimak-collapsible-down /,
    );
    expect(findRule(css, `${content}[data-state="closed"]`, motion)).toMatchObject({
      animation: expect.stringMatching(/^kimak-collapsible-up .* forwards$/),
      pointerEvents: "none",
    });
    expect(findRule(css, `${content}[data-state="open"]`)).toBeUndefined();
    expect(findRule(css, `${content}[data-state="closed"]`)).toBeUndefined();
  });

  it("does not animate anything outside the reduced-motion block", () => {
    const outside = Object.entries(css).filter(([key]) => !key.startsWith("@")) as [
      string,
      Record<string, unknown>,
    ][];
    for (const [, rule] of outside) {
      expect(rule).not.toHaveProperty("animation");
      expect(rule).not.toHaveProperty("transition");
    }
  });
});

describe("accordionRecipe focus", () => {
  it("emits the focus ring of the trigger last", () => {
    expect(Object.keys(css).at(-1)).toBe(`${trigger}:focus-visible`);
    expect(findRule(css, `${trigger}:focus-visible`)).toMatchObject({ outline: "none" });
    expect(findRule(css, `${trigger}:focus-visible`)).toHaveProperty("boxShadow");
  });
});
