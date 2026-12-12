// Styles Dialog: the dimmed overlay, the centered content panel with its header, title,
// description, and footer, the corner close button (a cross drawn in CSS while it is empty), and
// the enter / exit motion of the overlay and the content.

// Deep import: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { dialogAnatomy } from "../../../spec/src/dialog/dialog.anatomy";
import { crossGlyph } from "../glyphs";
import { focusRing, mix, tokens } from "../theme";
import type { CssInJs } from "../types";

/** The size of the corner close button, a comfortable target around a 1rem cross. */
const CLOSE_SIZE = "1.5rem";

/** The hidden end of the content's animations: faded out and slightly smaller. */
const HIDDEN_FRAME: CssInJs = { opacity: "0", transform: "scale(0.95)" };

/** The hidden end of the overlay's animations: transparent. */
const HIDDEN_OVERLAY_FRAME: CssInJs = { opacity: "0" };

/**
 * The Dialog recipe. The overlay and the content animate in on `data-state="open"` and out on
 * `data-state="closed"` (the adapters keep a closing part mounted until its animation ends),
 * both only when the user has not asked for reduced motion.
 *
 * The close button is styled only while it is empty, as the corner button that
 * `DialogContent` of the sugar renders. A `DialogClose` that holds text or an icon, such as a
 * footer action, keeps the look the consumer gives it.
 */
export function dialogRecipe(): CssInJs {
  const overlay = dialogAnatomy.overlay.selector;
  const content = dialogAnatomy.content.selector;
  const header = dialogAnatomy.header.selector;
  const title = dialogAnatomy.title.selector;
  const description = dialogAnatomy.description.selector;
  const footer = dialogAnatomy.footer.selector;
  const close = `${dialogAnatomy.close.selector}:empty`;
  const cross = crossGlyph();

  return {
    "@keyframes kimak-dialog-overlay-in": { from: HIDDEN_OVERLAY_FRAME },
    "@keyframes kimak-dialog-overlay-out": { to: HIDDEN_OVERLAY_FRAME },
    "@keyframes kimak-dialog-in": { from: HIDDEN_FRAME },
    "@keyframes kimak-dialog-out": { to: HIDDEN_FRAME },
    [overlay]: {
      position: "fixed",
      inset: "0",
      zIndex: "50",
      backgroundColor: mix("black", 50),
    },
    [content]: {
      boxSizing: "border-box",
      // Centered without `transform`, so the animations own it, and with no physical offsets, so
      // right-to-left text needs no override: a fixed box with every inset at 0, auto margins,
      // and a height that fits its content sits in the middle of the viewport.
      position: "fixed",
      inset: "0",
      margin: "auto",
      zIndex: "50",
      display: "grid",
      gap: "1rem",
      inlineSize: "calc(100% - 2rem)",
      maxInlineSize: "32rem",
      blockSize: "fit-content",
      maxBlockSize: "calc(100% - 2rem)",
      overflowY: "auto",
      padding: "1.5rem",
      borderWidth: "1px",
      borderStyle: "solid",
      borderColor: tokens.border,
      borderRadius: tokens.radiusLg,
      backgroundColor: tokens.background,
      color: tokens.foreground,
      boxShadow: `0 10px 15px -3px ${mix("black", 10)}, 0 4px 6px -4px ${mix("black", 10)}`,
      outline: "none",
    },
    [header]: {
      display: "flex",
      flexDirection: "column",
      gap: "0.5rem",
      textAlign: "start",
    },
    [title]: {
      margin: "0",
      fontSize: "1.125rem",
      fontWeight: "600",
      lineHeight: "1",
    },
    [description]: {
      margin: "0",
      fontSize: "0.875rem",
      color: tokens.mutedForeground,
    },
    // Narrow screens stack the actions, the first one in the source at the bottom (the primary
    // action is written last, so it ends up on top); wider ones put them in a row at the end.
    [footer]: {
      display: "flex",
      flexDirection: "column-reverse",
      gap: "0.5rem",
    },
    "@media (min-width: 40rem)": {
      [footer]: {
        flexDirection: "row",
        justifyContent: "flex-end",
      },
    },
    [close]: {
      boxSizing: "border-box",
      position: "absolute",
      insetBlockStart: "1rem",
      insetInlineEnd: "1rem",
      display: "grid",
      placeItems: "center",
      inlineSize: CLOSE_SIZE,
      blockSize: CLOSE_SIZE,
      padding: "0",
      borderWidth: "1px",
      borderStyle: "solid",
      borderColor: "transparent",
      borderRadius: tokens.radiusSm,
      backgroundColor: "transparent",
      color: "inherit",
      opacity: "0.7",
      cursor: "default",
      transition: "opacity 150ms, box-shadow 150ms, border-color 150ms",
    },
    [`${close}::before`]: cross.before,
    [`${close}::after`]: cross.after,
    [`${close}:hover`]: { opacity: "1" },
    // After the rest rule: same specificity, so the ring must come later to win its border.
    [`${close}:focus-visible`]: { opacity: "1", ...focusRing() },
    // A closing dialog stays mounted while it animates out. It must not take clicks meant for
    // the page that is already usable under it.
    [`${overlay}[data-state="closed"], ${content}[data-state="closed"]`]: {
      pointerEvents: "none",
    },
    "@media (prefers-reduced-motion: no-preference)": {
      [`${overlay}[data-state="open"]`]: {
        animation: "kimak-dialog-overlay-in 150ms ease-out",
      },
      // `forwards` holds the hidden frame between the end of the animation and the unmount, so
      // the part does not flash back for a frame.
      [`${overlay}[data-state="closed"]`]: {
        animation: "kimak-dialog-overlay-out 150ms ease-in forwards",
      },
      [`${content}[data-state="open"]`]: {
        animation: "kimak-dialog-in 200ms ease-out",
      },
      [`${content}[data-state="closed"]`]: {
        animation: "kimak-dialog-out 150ms ease-in forwards",
      },
    },
  };
}
