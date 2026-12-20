// Styles Tooltip: the positioner's stacking, the inverted label with its arrow, and the
// enter / exit motion of the content per side.

// Deep import: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { tooltipAnatomy } from "../../../spec/src/tooltip/tooltip.anatomy";
import type { TooltipSide } from "../../../spec/src/tooltip/tooltip.types";
import { tokens } from "../theme";
import type { CssInJs } from "../types";

/**
 * Where the content sits, relative to its resting place, when it is hidden: nudged back toward
 * the trigger. It enters from this offset and exits to it. Typed as a record over the spec's
 * `TooltipSide`, so a new side fails typecheck until it has an offset.
 */
const HIDDEN_OFFSET = {
  top: "0, 0.25rem",
  right: "-0.25rem, 0",
  bottom: "0, -0.25rem",
  left: "0.25rem, 0",
} as const satisfies Record<TooltipSide, string>;

/** The edge of the trigger the content grows from, so it scales away from the trigger. */
const ORIGIN = {
  top: "bottom",
  right: "left",
  bottom: "top",
  left: "right",
} as const satisfies Record<TooltipSide, string>;

/** The hidden end of both animations: faded out, slightly smaller, at the side's offset. */
const HIDDEN_FRAME: CssInJs = {
  opacity: "0",
  transform: "translate(var(--kimak-tooltip-enter, 0, 0)) scale(0.95)",
};

/**
 * How far the arrow's center sits inside the content's edge. The arrow is a square turned 45°, so
 * about 4.7px of its 5.7px half-diagonal stand out of the edge, which leaves a hairline of the
 * default 6px `sideOffset` between its tip and the trigger.
 */
const ARROW_INSET = "1px";

/**
 * The Tooltip recipe. The content is a small inverted label (`foreground` background, `background`
 * text). It animates in on `data-state="open"` (unless `data-instant`) and out on `data-state="closed"` (the adapters keep
 * a closing content mounted until its animation ends), both only when the user has not asked for
 * reduced motion. An opening that skipped the open delay (`data-instant`) shows at once.
 */
export function tooltipRecipe(): CssInJs {
  const positioner = tooltipAnatomy.positioner.selector;
  const content = tooltipAnatomy.content.selector;
  const arrow = tooltipAnatomy.arrow.selector;

  const motion: CssInJs = {
    [`${content}[data-state="open"]:not([data-instant])`]: {
      animation: "kimak-tooltip-in 150ms ease-out",
    },
    // `forwards` holds the hidden frame between the end of the animation and the unmount, so the
    // content does not flash back for a frame.
    [`${content}[data-state="closed"]`]: {
      animation: "kimak-tooltip-out 100ms ease-in forwards",
    },
  };
  for (const side of Object.keys(HIDDEN_OFFSET) as TooltipSide[]) {
    motion[`${content}[data-side="${side}"]`] = {
      "--kimak-tooltip-enter": HIDDEN_OFFSET[side],
      transformOrigin: ORIGIN[side],
    };
  }

  // The placement sides are physical (`top` stays on top in right-to-left text), and so are the
  // arrow variables: `--kimak-arrow-x` is measured from the left edge of the positioner.
  const arrowPlacement: CssInJs = {
    [`${arrow}[data-side="top"]`]: {
      top: `calc(100% - ${ARROW_INSET})`,
      left: "var(--kimak-arrow-x)",
    },
    [`${arrow}[data-side="bottom"]`]: {
      top: ARROW_INSET,
      left: "var(--kimak-arrow-x)",
    },
    [`${arrow}[data-side="left"]`]: {
      top: "var(--kimak-arrow-y)",
      left: `calc(100% - ${ARROW_INSET})`,
    },
    [`${arrow}[data-side="right"]`]: {
      top: "var(--kimak-arrow-y)",
      left: ARROW_INSET,
    },
  };

  return {
    "@keyframes kimak-tooltip-in": {
      from: HIDDEN_FRAME,
    },
    "@keyframes kimak-tooltip-out": {
      to: HIDDEN_FRAME,
    },
    // Above the dialogs, sheets, and popovers (`50`): a tooltip can describe a control inside one.
    [positioner]: {
      zIndex: "60",
    },
    [content]: {
      // Its own stacking context, so the arrow (below) can sit behind the text.
      position: "relative",
      isolation: "isolate",
      boxSizing: "border-box",
      width: "max-content",
      maxWidth: "min(20rem, var(--kimak-available-width, 20rem))",
      paddingBlock: "0.375rem",
      paddingInline: "0.75rem",
      borderRadius: tokens.radiusMd,
      backgroundColor: tokens.foreground,
      color: tokens.background,
      fontSize: "0.75rem",
      lineHeight: "1rem",
      textWrap: "balance",
    },
    [arrow]: {
      position: "absolute",
      zIndex: "-1",
      boxSizing: "border-box",
      width: "0.5rem",
      height: "0.5rem",
      borderRadius: "2px",
      backgroundColor: tokens.foreground,
      transform: "translate(-50%, -50%) rotate(45deg)",
    },
    ...arrowPlacement,
    // A closing tooltip stays mounted while it animates out. It must not take clicks or hover
    // meant for the page under it; the positioner is included because it is the box that
    // would otherwise catch them.
    [`${positioner}[data-state="closed"], ${content}[data-state="closed"]`]: {
      pointerEvents: "none",
    },
    "@media (prefers-reduced-motion: no-preference)": motion,
  };
}
