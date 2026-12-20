// Styles Dialog: the dimmed overlay, the centered content panel with its header, title,
// description, and footer, the corner close button (a cross drawn in CSS while it is empty), and
// the enter / exit motion of the overlay and the content.
//
// The look is also exported as helpers (`dialogOverlayLook()`, `dialogPanelLook()`, …) that the
// recipes of the components built on the dialog (Alert Dialog, Sheet) spread under their own
// selectors, so a change to the dialog look reaches them without any of them selecting the
// dialog scope.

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

/** The look of a dialog overlay: the whole viewport, dimmed. */
export function dialogOverlayLook(): CssInJs {
  return {
    position: "fixed",
    inset: "0",
    zIndex: "50",
    backgroundColor: mix("black", 50),
  };
}

/** The border and the corners of a dialog panel. */
export function dialogBorderLook(): CssInJs {
  return {
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: tokens.border,
    borderRadius: tokens.radiusLg,
  };
}

/** The surface of a dialog panel: its colors, its shadow, and no outline (focus lands on it). */
export function dialogSurfaceLook(): CssInJs {
  return {
    backgroundColor: tokens.background,
    color: tokens.foreground,
    boxShadow: `0 10px 15px -3px ${mix("black", 10)}, 0 4px 6px -4px ${mix("black", 10)}`,
    outline: "none",
  };
}

/**
 * The look of the centered dialog panel: a grid of at most 32rem that never outgrows the
 * viewport and scrolls. A component that wants a narrower panel overrides `maxInlineSize`.
 */
export function dialogPanelLook(): CssInJs {
  return {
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
    ...dialogBorderLook(),
    ...dialogSurfaceLook(),
  };
}

/** The look of a header: the title and the description in a column. */
export function dialogHeaderLook(): CssInJs {
  return {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
    textAlign: "start",
  };
}

/** The look of a title. */
export function dialogTitleLook(): CssInJs {
  return {
    margin: "0",
    fontSize: "1.125rem",
    fontWeight: "600",
    lineHeight: "1",
  };
}

/** The look of a description. */
export function dialogDescriptionLook(): CssInJs {
  return {
    margin: "0",
    fontSize: "0.875rem",
    color: tokens.mutedForeground,
  };
}

/**
 * The look of a footer on narrow screens: the actions stack, the first one in the source at the
 * bottom (the primary action is written last, so it ends up on top).
 */
export function dialogFooterLook(): CssInJs {
  return {
    display: "flex",
    flexDirection: "column-reverse",
    gap: "0.5rem",
  };
}

/** The media query from which a footer puts its actions in a row. */
export const DIALOG_FOOTER_WIDE_QUERY = "@media (min-width: 40rem)";

/** The look of a footer from {@link DIALOG_FOOTER_WIDE_QUERY} on: a row at the end. */
export function dialogFooterWideLook(): CssInJs {
  return {
    flexDirection: "row",
    justifyContent: "flex-end",
  };
}

/**
 * The rules of the corner close button of a dialog-like panel, keyed by selectors derived from
 * `close`: its resting look, the cross drawn with two bars, hover, and the focus ring (last, so
 * the ring wins the border). `close` must select the empty button, since a button that holds
 * text or an icon keeps the look the consumer gives it.
 *
 * @param close - A selector for the empty close button of the component's own scope.
 */
export function dialogCloseLook(close: string): CssInJs {
  const cross = crossGlyph();
  return {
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
  };
}

/**
 * The keyframes of the dialog overlay: `kimak-dialog-overlay-in` and `kimak-dialog-overlay-out`.
 * Every recipe that animates a dialog-like overlay spreads them in; the plugin keeps one copy.
 */
export function dialogOverlayKeyframes(): CssInJs {
  return {
    "@keyframes kimak-dialog-overlay-in": { from: HIDDEN_OVERLAY_FRAME },
    "@keyframes kimak-dialog-overlay-out": { to: HIDDEN_OVERLAY_FRAME },
  };
}

/** The keyframes of the centered dialog panel: `kimak-dialog-in` and `kimak-dialog-out`. */
export function dialogPanelKeyframes(): CssInJs {
  return {
    "@keyframes kimak-dialog-in": { from: HIDDEN_FRAME },
    "@keyframes kimak-dialog-out": { to: HIDDEN_FRAME },
  };
}

/**
 * The overlay's animations, for the `prefers-reduced-motion: no-preference` block: in on
 * `data-state="open"`, out on `data-state="closed"`. `forwards` holds the hidden frame between
 * the end of the animation and the unmount, so the part does not flash back for a frame.
 *
 * @param overlay - The selector of the component's overlay.
 */
export function dialogOverlayMotion(overlay: string): CssInJs {
  return {
    [`${overlay}[data-state="open"]`]: {
      animation: "kimak-dialog-overlay-in 150ms ease-out",
    },
    [`${overlay}[data-state="closed"]`]: {
      animation: "kimak-dialog-overlay-out 150ms ease-in forwards",
    },
  };
}

/**
 * The animations of the centered panel, for the `prefers-reduced-motion: no-preference` block.
 *
 * @param content - The selector of the component's content.
 */
export function dialogPanelMotion(content: string): CssInJs {
  return {
    [`${content}[data-state="open"]`]: {
      animation: "kimak-dialog-in 200ms ease-out",
    },
    [`${content}[data-state="closed"]`]: {
      animation: "kimak-dialog-out 150ms ease-in forwards",
    },
  };
}

/**
 * A closing overlay and content stay mounted while they animate out. They must not take clicks
 * meant for the page that is already usable under them.
 *
 * @returns The selector and the rule, ready to spread into a recipe.
 */
export function dialogClosingRule(overlay: string, content: string): CssInJs {
  return {
    [`${overlay}[data-state="closed"], ${content}[data-state="closed"]`]: {
      pointerEvents: "none",
    },
  };
}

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

  return {
    ...dialogOverlayKeyframes(),
    ...dialogPanelKeyframes(),
    [overlay]: dialogOverlayLook(),
    [content]: dialogPanelLook(),
    [header]: dialogHeaderLook(),
    [title]: dialogTitleLook(),
    [description]: dialogDescriptionLook(),
    [footer]: dialogFooterLook(),
    [DIALOG_FOOTER_WIDE_QUERY]: {
      [footer]: dialogFooterWideLook(),
    },
    ...dialogCloseLook(close),
    ...dialogClosingRule(overlay, content),
    "@media (prefers-reduced-motion: no-preference)": {
      ...dialogOverlayMotion(overlay),
      ...dialogPanelMotion(content),
    },
  };
}
