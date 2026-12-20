// Styles Hover Card: the positioner's stacking, the popover surface of the content with its
// arrow, and the enter / exit motion of the content per side.

// Deep import: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { hoverCardAnatomy } from "../../../spec/src/hover-card/hover-card.anatomy";
import type { HoverCardSide } from "../../../spec/src/hover-card/hover-card.types";
import type { CssInJs } from "../types";
import {
  popoverArrowLook,
  popoverHiddenFrame,
  popoverHiddenOffset,
  popoverOrigin,
  popoverSurfaceLook,
} from "./popover.recipe";

/**
 * The Hover Card recipe. The content is a popover-like card: it takes the surface of the Popover
 * recipe and is about 16rem wide, capped at the space the positioner measured. It animates in on
 * `data-state="open"` and out on `data-state="closed"` (the adapters keep a closing content
 * mounted until its animation ends), both only when the user has not asked for reduced motion.
 */
export function hoverCardRecipe(): CssInJs {
  const positioner = hoverCardAnatomy.positioner.selector;
  const content = hoverCardAnatomy.content.selector;
  const arrow = hoverCardAnatomy.arrow.selector;

  const motion: CssInJs = {
    [`${content}[data-state="open"]`]: {
      animation: "kimak-hover-card-in 150ms ease-out",
    },
    // `forwards` holds the hidden frame between the end of the animation and the unmount, so the
    // content does not flash back for a frame.
    [`${content}[data-state="closed"]`]: {
      animation: "kimak-hover-card-out 100ms ease-in forwards",
    },
  };
  for (const side of Object.keys(popoverHiddenOffset) as HoverCardSide[]) {
    motion[`${content}[data-side="${side}"]`] = {
      "--kimak-hover-card-enter": popoverHiddenOffset[side],
      transformOrigin: popoverOrigin[side],
    };
  }

  return {
    "@keyframes kimak-hover-card-in": {
      from: popoverHiddenFrame("--kimak-hover-card-enter"),
    },
    "@keyframes kimak-hover-card-out": {
      to: popoverHiddenFrame("--kimak-hover-card-enter"),
    },
    // Above the dialogs, sheets, and popovers (`50`), like a tooltip: a hover card can preview a
    // link that sits inside one.
    [positioner]: {
      zIndex: "60",
    },
    [content]: {
      // The arrow is placed against the content's padding edge.
      position: "relative",
      boxSizing: "border-box",
      width: "16rem",
      maxWidth: "var(--kimak-available-width, 100%)",
      ...popoverSurfaceLook(),
      fontSize: "0.875rem",
      lineHeight: "1.25rem",
    },
    ...popoverArrowLook(arrow),
    // A closing hover card stays mounted while it animates out. It must not take clicks or hover
    // meant for the page under it; the positioner is included because it is the box that
    // would otherwise catch them.
    [`${positioner}[data-state="closed"], ${content}[data-state="closed"]`]: {
      pointerEvents: "none",
    },
    "@media (prefers-reduced-motion: no-preference)": motion,
  };
}
