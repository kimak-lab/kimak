// Small icons drawn in CSS, shared by several recipes. A part shows its glyph while it is
// empty (`:empty::before`), so an icon passed as content replaces it and the default look needs
// no icon library. Every glyph uses the current text color.

import { assertNever } from "./assert-never";
import type { CssInJs } from "./types";

/** The direction a chevron points to. Inline directions follow the text direction. */
export type ChevronDirection = "inline-start" | "inline-end" | "block-end";

/**
 * A chevron drawn with two borders of a small square turned 45 degrees, in the current text
 * color. Spread it into a `::before` or `::after` rule of an empty part, and spread
 * {@link chevronGlyphRtl} into the same rule under `:dir(rtl)` for an inline direction.
 *
 * @param direction - Where the chevron points.
 * @param size - The side of the square. The chevron is about 1.4 times as wide.
 */
export function chevronGlyph(direction: ChevronDirection, size: string): CssInJs {
  const box: CssInJs = {
    content: '""',
    position: "relative",
    display: "block",
    boxSizing: "border-box",
    flexShrink: "0",
    width: size,
    height: size,
    borderStyle: "solid",
    borderColor: "currentColor",
    borderWidth: "0",
  };
  switch (direction) {
    // Logical sides, so the open side of the chevron follows the text direction; only the turn
    // must flip in right-to-left text (see `chevronGlyphRtl`). The small offset centers the
    // visible arms, which sit on the side of the tip.
    case "inline-end":
      return {
        ...box,
        borderBlockStartWidth: "1.5px",
        borderInlineEndWidth: "1.5px",
        insetInlineStart: "-0.0625rem",
        transform: "rotate(45deg)",
      };
    case "inline-start":
      return {
        ...box,
        borderBlockStartWidth: "1.5px",
        borderInlineStartWidth: "1.5px",
        insetInlineStart: "0.0625rem",
        transform: "rotate(-45deg)",
      };
    case "block-end":
      // Physical sides on purpose: a downward chevron keeps its shape in right-to-left text.
      return {
        ...box,
        borderRightWidth: "1.5px",
        borderBottomWidth: "1.5px",
        top: "-0.0625rem",
        transform: "rotate(45deg)",
      };
    default:
      return assertNever(direction, "chevron direction");
  }
}

/**
 * The turn of an inline chevron in right-to-left text. Its logical borders already moved to
 * the other side; turning the other way makes it point to the mirrored direction.
 */
export function chevronGlyphRtl(direction: "inline-start" | "inline-end"): CssInJs {
  return { transform: direction === "inline-end" ? "rotate(-45deg)" : "rotate(45deg)" };
}

/**
 * Three dots in a row, in the current text color, 14px wide: the horizontal ellipsis icon.
 * Spread it into a `::before` rule of an empty part.
 */
export function dotsGlyph(): CssInJs {
  return {
    content: '""',
    display: "block",
    flexShrink: "0",
    width: "0.875rem",
    height: "0.25rem",
    backgroundImage: "radial-gradient(circle, currentColor 1.25px, transparent 1.5px)",
    backgroundSize: "calc(100% / 3) 100%",
    backgroundRepeat: "repeat-x",
  };
}

/**
 * A check mark in the current text color: the bottom and end borders of a narrow box, turned 45
 * degrees. Spread it into a `::before` or `::after` rule of an empty part.
 */
export function checkGlyph(): CssInJs {
  return {
    content: '""',
    display: "block",
    boxSizing: "border-box",
    width: "0.375rem",
    height: "0.625rem",
    borderStyle: "solid",
    borderColor: "currentColor",
    // Physical sides on purpose: a check mark keeps its shape in right-to-left text.
    borderWidth: "0 2px 2px 0",
    transform: "translateY(-1px) rotate(45deg)",
  };
}

/**
 * A filled dot in the current text color: the mark of a selected radio item. Spread it into a
 * `::before` or `::after` rule of an empty part.
 *
 * @param size - The diameter.
 * @default "0.5rem"
 */
export function dotGlyph(size = "0.5rem"): CssInJs {
  return {
    content: '""',
    display: "block",
    flexShrink: "0",
    width: size,
    height: size,
    borderRadius: "9999px",
    backgroundColor: "currentColor",
  };
}

/**
 * A short horizontal bar in the current text color: the mark of an indeterminate state. Spread
 * it into a `::before` or `::after` rule of an empty part.
 */
export function dashGlyph(): CssInJs {
  return {
    content: '""',
    display: "block",
    width: "0.5rem",
    height: "2px",
    borderRadius: "1px",
    backgroundColor: "currentColor",
  };
}

/** One bar of {@link crossGlyph}: a thin rounded line turned by `angle`. */
function crossBar(angle: string): CssInJs {
  return {
    content: '""',
    gridArea: "1 / 1",
    display: "block",
    inlineSize: "1rem",
    blockSize: "2px",
    borderRadius: "1px",
    backgroundColor: "currentColor",
    transform: `rotate(${angle})`,
  };
}

/**
 * A cross, the close icon, in the current text color: two thin bars turned 45 degrees in
 * opposite directions. It takes both pseudo-elements of a part that lays its content out as a
 * grid, so the bars share one cell and cross at its center: spread `before` into the part's
 * `::before` rule and `after` into its `::after` rule. A cross is symmetric, so it needs no
 * mirroring in right-to-left text.
 *
 * @example
 * ```ts
 * const cross = crossGlyph();
 * return {
 *   [`${close}:empty::before`]: cross.before,
 *   [`${close}:empty::after`]: cross.after,
 * };
 * ```
 */
export function crossGlyph(): { before: CssInJs; after: CssInJs } {
  return { before: crossBar("45deg"), after: crossBar("-45deg") };
}
