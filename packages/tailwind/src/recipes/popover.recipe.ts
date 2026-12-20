// Styles Popover: the positioner's stacking, the content surface with its title and
// description, and the enter / exit motion of the content per side.

// Deep import: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { popoverAnatomy } from "../../../spec/src/popover/popover.anatomy";
import type { PopoverSide } from "../../../spec/src/popover/popover.types";
import { mix, tokens } from "../theme";
import type { CssInJs } from "../types";

/**
 * Where the content sits, relative to its resting place, when it is hidden: nudged back toward
 * the trigger. It enters from this offset and exits to it. Typed as a record over the spec's
 * `PopoverSide`, so a new side fails typecheck until it has an offset.
 */
export const popoverHiddenOffset = {
  top: "0, 0.25rem",
  right: "-0.25rem, 0",
  bottom: "0, -0.25rem",
  left: "0.25rem, 0",
} as const satisfies Record<PopoverSide, string>;

/**
 * The hidden end of both animations: faded out, slightly smaller, at the side's offset. The offset
 * comes from the custom property named by `offsetVariable`, which a rule per side sets from
 * {@link popoverHiddenOffset}.
 *
 * Shared with the recipes that animate a popover-like surface (Hover Card).
 */
export function popoverHiddenFrame(offsetVariable: string): CssInJs {
  return {
    opacity: "0",
    transform: `translate(var(${offsetVariable}, 0, 0)) scale(0.96)`,
  };
}

/**
 * The surface of a popover-like card: padding, border, radius, background, foreground, shadow.
 * It leaves out the box sizing and size limits, which differ per component. Shared with the
 * recipes that look like a popover (Hover Card), so the two cannot drift apart.
 */
export function popoverSurfaceLook(): CssInJs {
  return {
    padding: "1rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: tokens.border,
    borderRadius: tokens.radiusMd,
    backgroundColor: tokens.popover,
    color: tokens.popoverForeground,
    boxShadow: `0 4px 6px -1px ${mix("black", 10)}, 0 2px 4px -2px ${mix("black", 10)}`,
    outline: "none",
  };
}

/** The edge of the trigger a popover-like content grows from, so it scales away from the trigger. */
export const popoverOrigin = {
  top: "bottom",
  right: "left",
  bottom: "top",
  left: "right",
} as const satisfies Record<PopoverSide, string>;

/**
 * Which two edges of the arrow carry the border: the ones that, once the square is turned 45°,
 * form the tip that points at the trigger. The inner two edges lie inside the content and have
 * none, so the arrow joins the content's own border without a seam. The sides are physical
 * (`top` stays on top in right-to-left text), so these are physical properties on purpose.
 */
const ARROW_BORDER = {
  top: ["borderBottomWidth", "borderRightWidth"],
  right: ["borderBottomWidth", "borderLeftWidth"],
  bottom: ["borderTopWidth", "borderLeftWidth"],
  left: ["borderTopWidth", "borderRightWidth"],
} as const satisfies Record<PopoverSide, readonly [string, string]>;

/**
 * How far the arrow's center sits inside the content's padding edge. The arrow is a square of
 * 0.5rem turned 45°, so about 5.7px of its half-diagonal reaches toward the trigger. With the
 * content's 1px border, that leaves its tip about 3.7px past the outer edge, inside the default
 * 4px `sideOffset`.
 */
const ARROW_INSET = "1px";

/**
 * The rules of the arrow of a popover-like card: the arrow's own look, and one rule per side that
 * places it against the edge of its containing block, from `--kimak-arrow-x` or
 * `--kimak-arrow-y`, and gives the tip its border. The containing block is the content (Hover
 * Card, which sets `position: relative` on it) or the positioner (Dropdown Menu, whose content
 * scrolls and would clip an arrow that sticks out of it).
 *
 * Shared by the recipes that draw an arrow on a popover surface, so the two cannot drift apart.
 *
 * @param arrow - The selector of the arrow part.
 */
export function popoverArrowLook(arrow: string): CssInJs {
  // The placement sides are physical, and so are the arrow variables: `--kimak-arrow-x` is
  // measured from the left edge of the positioner.
  const position = {
    top: { top: `calc(100% - ${ARROW_INSET})`, left: "var(--kimak-arrow-x)" },
    bottom: { top: ARROW_INSET, left: "var(--kimak-arrow-x)" },
    left: { top: "var(--kimak-arrow-y)", left: `calc(100% - ${ARROW_INSET})` },
    right: { top: "var(--kimak-arrow-y)", left: ARROW_INSET },
  } as const satisfies Record<PopoverSide, CssInJs>;

  const rules: CssInJs = {
    [arrow]: {
      position: "absolute",
      boxSizing: "border-box",
      width: "0.5rem",
      height: "0.5rem",
      borderStyle: "solid",
      borderColor: tokens.border,
      borderWidth: "0",
      borderRadius: "2px",
      backgroundColor: tokens.popover,
      transform: "translate(-50%, -50%) rotate(45deg)",
    },
  };
  for (const side of Object.keys(ARROW_BORDER) as PopoverSide[]) {
    const [first, second] = ARROW_BORDER[side];
    rules[`${arrow}[data-side="${side}"]`] = {
      ...position[side],
      [first]: "1px",
      [second]: "1px",
    };
  }
  return rules;
}

/**
 * The Popover recipe. Content animates in on `data-state="open"` and out on
 * `data-state="closed"` (the adapters keep a closing content mounted until its animation ends),
 * both only when the user has not asked for reduced motion.
 */
export function popoverRecipe(): CssInJs {
  const positioner = popoverAnatomy.positioner.selector;
  const content = popoverAnatomy.content.selector;
  const title = popoverAnatomy.title.selector;
  const description = popoverAnatomy.description.selector;

  const motion: CssInJs = {
    [`${content}[data-state="open"]`]: {
      animation: "kimak-popover-in 150ms ease-out",
    },
    // `forwards` holds the hidden frame between the end of the animation and the unmount, so the
    // content does not flash back for a frame.
    [`${content}[data-state="closed"]`]: {
      animation: "kimak-popover-out 150ms ease-in forwards",
    },
  };
  for (const [side, offset] of Object.entries(popoverHiddenOffset)) {
    motion[`${content}[data-side="${side}"]`] = {
      "--kimak-popover-enter": offset,
    };
  }

  return {
    "@keyframes kimak-popover-in": {
      from: popoverHiddenFrame("--kimak-popover-enter"),
    },
    "@keyframes kimak-popover-out": {
      to: popoverHiddenFrame("--kimak-popover-enter"),
    },
    [positioner]: {
      zIndex: "50",
    },
    [content]: {
      boxSizing: "border-box",
      minWidth: "8rem",
      maxWidth: "var(--kimak-available-width, none)",
      maxHeight: "var(--kimak-available-height, none)",
      overflow: "auto",
      ...popoverSurfaceLook(),
    },
    // A closing popover stays mounted while it animates out. It must not take clicks or hover
    // meant for the page under it; the positioner is included because it is the box that
    // would otherwise catch them.
    [`${positioner}[data-state="closed"], ${content}[data-state="closed"]`]: {
      pointerEvents: "none",
    },
    [title]: {
      margin: "0 0 0.25rem",
      fontSize: "0.875rem",
      fontWeight: "600",
      lineHeight: "1.25",
    },
    [description]: {
      margin: "0",
      fontSize: "0.875rem",
      color: tokens.mutedForeground,
    },
    "@media (prefers-reduced-motion: no-preference)": motion,
  };
}
