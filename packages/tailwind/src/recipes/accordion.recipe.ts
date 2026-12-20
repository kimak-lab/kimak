// Styles Accordion in the shadcn/ui look: items separated by a bottom border, a full-width
// trigger row with the text at the start and a chevron at the end that turns while the item is
// open, and a content that animates its height. The content's own motion is the Collapsible's:
// the keyframes, the clipping, and the rules come from `collapsible.recipe.ts` and only read the
// accordion's own height variable.

// Deep imports: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { accordionAnatomy } from "../../../spec/src/accordion/accordion.anatomy";
import { chevronGlyph } from "../glyphs";
import { focusRing, tokens } from "../theme";
import type { CssInJs } from "../types";
import {
  collapsibleContentLook,
  collapsibleKeyframes,
  collapsibleMotion,
} from "./collapsible.recipe";

/**
 * The custom property the content's natural height is written to. It is the
 * `--kimak-accordion-content-height` of the spec.
 */
export const ACCORDION_HEIGHT_VAR = "--kimak-accordion-content-height";

/** The Accordion recipe, close to shadcn/ui's accordion. */
export function accordionRecipe(): CssInJs {
  const root = accordionAnatomy.root.selector;
  const item = accordionAnatomy.item.selector;
  const header = accordionAnatomy.header.selector;
  const trigger = accordionAnatomy.trigger.selector;
  const content = accordionAnatomy.content.selector;
  const body = accordionAnatomy.body.selector;

  return {
    ...collapsibleKeyframes(),
    [item]: {
      borderBlockEnd: `1px solid ${tokens.border}`,
    },
    // The last item has no border below it. After the base rule, which has less specificity.
    [`${item}:last-child`]: {
      borderBlockEndWidth: "0",
    },
    // Horizontal: the items sit in a row and are separated by an end border.
    [`${root}[data-orientation="horizontal"]`]: {
      display: "flex",
      flexDirection: "row",
    },
    [`${item}[data-orientation="horizontal"]`]: {
      flex: "1 1 0%",
      minWidth: "0",
      borderBlockEndWidth: "0",
      borderInlineEnd: `1px solid ${tokens.border}`,
    },
    [`${item}[data-orientation="horizontal"]:last-child`]: {
      borderInlineEndWidth: "0",
    },
    [header]: {
      display: "flex",
      margin: "0",
    },
    [trigger]: {
      boxSizing: "border-box",
      display: "flex",
      flex: "1 1 0%",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: "1rem",
      margin: "0",
      paddingBlock: "1rem",
      paddingInline: "0",
      textAlign: "start",
      font: "inherit",
      fontSize: "0.875rem",
      fontWeight: "500",
      lineHeight: "1.25rem",
      color: "inherit",
      backgroundColor: "transparent",
      borderWidth: "0",
      borderStyle: "solid",
      borderColor: "transparent",
      borderRadius: tokens.radiusMd,
      outline: "none",
      boxShadow: "none",
      cursor: "pointer",
    },
    [`${trigger}:hover`]: {
      textDecorationLine: "underline",
    },
    [`${trigger}:disabled, ${trigger}[data-disabled]`]: {
      pointerEvents: "none",
      opacity: "0.5",
    },
    // The chevron: it points down, and the margin centers it on the first line of text.
    [`${trigger}::after`]: {
      ...chevronGlyph("block-end", "0.5rem"),
      marginBlockStart: "0.375rem",
    },
    // 45 degrees of the glyph plus the half turn.
    [`${trigger}[data-state="open"]::after`]: {
      transform: "rotate(225deg)",
    },
    // An icon the consumer puts in the trigger replaces the drawn chevron and turns the same way.
    [`${trigger}:has(> svg)::after`]: {
      display: "none",
    },
    [`${trigger} > svg`]: {
      pointerEvents: "none",
      flexShrink: "0",
      width: "1rem",
      height: "1rem",
      marginBlockStart: "0.125rem",
    },
    [`${trigger}[data-state="open"] > svg`]: {
      transform: "rotate(180deg)",
    },
    [content]: collapsibleContentLook(),
    [body]: {
      paddingBlockEnd: "1rem",
      fontSize: "0.875rem",
      lineHeight: "1.25rem",
    },
    // Before the focus ring: the motion rules set no border or shadow, so the ring is safe.
    "@media (prefers-reduced-motion: no-preference)": {
      ...collapsibleMotion(content, ACCORDION_HEIGHT_VAR),
      [`${trigger}::after`]: {
        transition: "transform 200ms ease-out",
      },
      [`${trigger} > svg`]: {
        transition: "transform 200ms ease-out",
      },
    },
    // Last, after the rules that set `border-color` and `box-shadow` with the same specificity,
    // so the ring is not overridden.
    [`${trigger}:focus-visible`]: focusRing(),
  };
}
