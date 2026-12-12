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
const HIDDEN_OFFSET = {
  top: "0, 0.25rem",
  right: "-0.25rem, 0",
  bottom: "0, -0.25rem",
  left: "0.25rem, 0",
} as const satisfies Record<PopoverSide, string>;

/** The hidden end of both animations: faded out, slightly smaller, at the side's offset. */
const HIDDEN_FRAME: CssInJs = {
  opacity: "0",
  transform: "translate(var(--kimak-popover-enter, 0, 0)) scale(0.96)",
};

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
  for (const [side, offset] of Object.entries(HIDDEN_OFFSET)) {
    motion[`${content}[data-side="${side}"]`] = {
      "--kimak-popover-enter": offset,
    };
  }

  return {
    "@keyframes kimak-popover-in": {
      from: HIDDEN_FRAME,
    },
    "@keyframes kimak-popover-out": {
      to: HIDDEN_FRAME,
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
      padding: "1rem",
      borderWidth: "1px",
      borderStyle: "solid",
      borderColor: tokens.border,
      borderRadius: tokens.radiusMd,
      backgroundColor: tokens.popover,
      color: tokens.popoverForeground,
      boxShadow: `0 4px 6px -1px ${mix("black", 10)}, 0 2px 4px -2px ${mix("black", 10)}`,
      outline: "none",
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
