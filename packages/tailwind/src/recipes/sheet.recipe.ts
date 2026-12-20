// Styles Sheet: a panel fixed to one edge of the screen (`data-side`), the dimmed overlay, the
// header, title, description, and footer, the corner close button (a cross drawn in CSS while it
// is empty), and the slide in from the edge and out to it. The surface, the overlay, the text
// parts, and the close button come from the Dialog recipe's helpers.
//
// The sides are physical on purpose: a sheet is tied to an edge of the screen, so `right` stays
// on the right in right-to-left text, and its anchoring, size, and inner border use physical
// properties. Everything else stays logical.

// Deep import: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { sheetAnatomy } from "../../../spec/src/sheet/sheet.anatomy";
import { sheetSides, type SheetSide } from "../../../spec/src/sheet/sheet.look";
import { assertNever } from "../assert-never";
import type { CssInJs } from "../types";
import {
  dialogBorderLook,
  dialogClosingRule,
  dialogCloseLook,
  dialogDescriptionLook,
  dialogFooterLook,
  dialogHeaderLook,
  dialogOverlayKeyframes,
  dialogOverlayLook,
  dialogOverlayMotion,
  dialogSurfaceLook,
  dialogTitleLook,
} from "./dialog.recipe";

/** The space around the text parts of the sheet. */
const PADDING = "1rem";

/** How far a left or right sheet reaches into the screen, and its limit. */
const SIDE_WIDTH = "75%";
const SIDE_MAX_WIDTH = "24rem";

/** The transform of a sheet that sits outside the screen, on `side`. */
function hiddenTransform(side: SheetSide): string {
  switch (side) {
    case "top":
      return "translateY(-100%)";
    case "right":
      return "translateX(100%)";
    case "bottom":
      return "translateY(100%)";
    case "left":
      return "translateX(-100%)";
    default:
      return assertNever(side, "sheet side");
  }
}

/** The rule that fixes a sheet to `side`: its anchor, its size, and the border on its inner edge. */
function sideLook(side: SheetSide): CssInJs {
  switch (side) {
    case "top":
      return {
        top: "0",
        right: "0",
        left: "0",
        height: "auto",
        maxHeight: "100%",
        borderBottomWidth: "1px",
      };
    case "right":
      return {
        top: "0",
        right: "0",
        bottom: "0",
        height: "100%",
        width: SIDE_WIDTH,
        maxWidth: SIDE_MAX_WIDTH,
        borderLeftWidth: "1px",
      };
    case "bottom":
      return {
        right: "0",
        bottom: "0",
        left: "0",
        height: "auto",
        maxHeight: "100%",
        borderTopWidth: "1px",
      };
    case "left":
      return {
        top: "0",
        bottom: "0",
        left: "0",
        height: "100%",
        width: SIDE_WIDTH,
        maxWidth: SIDE_MAX_WIDTH,
        borderRightWidth: "1px",
      };
    default:
      return assertNever(side, "sheet side");
  }
}

/**
 * The Sheet recipe. The overlay fades, and the content slides in from its edge on
 * `data-state="open"` and out to it on `data-state="closed"` (the adapters keep a closing part
 * mounted until its animation ends), both only when the user has not asked for reduced motion.
 * The content is positioned by `data-side`, which the sugar always writes (`right` by default).
 *
 * The close button is styled only while it is empty, as the corner button that `SheetContent`
 * of the sugar renders. A `SheetClose` that holds text, such as a footer action, keeps the look
 * the consumer gives it.
 */
export function sheetRecipe(): CssInJs {
  const overlay = sheetAnatomy.overlay.selector;
  const content = sheetAnatomy.content.selector;
  const header = sheetAnatomy.header.selector;
  const title = sheetAnatomy.title.selector;
  const description = sheetAnatomy.description.selector;
  const footer = sheetAnatomy.footer.selector;
  const close = `${sheetAnatomy.close.selector}:empty`;

  const keyframes: CssInJs = {};
  const placement: CssInJs = {};
  const motion: CssInJs = { ...dialogOverlayMotion(overlay) };
  for (const side of sheetSides) {
    const hidden = { transform: hiddenTransform(side) };
    keyframes[`@keyframes kimak-sheet-in-${side}`] = { from: hidden };
    keyframes[`@keyframes kimak-sheet-out-${side}`] = { to: hidden };
    placement[`${content}[data-side="${side}"]`] = sideLook(side);
    motion[`${content}[data-side="${side}"][data-state="open"]`] = {
      animation: `kimak-sheet-in-${side} 300ms ease-out`,
    };
    // `forwards` holds the hidden frame between the end of the animation and the unmount.
    motion[`${content}[data-side="${side}"][data-state="closed"]`] = {
      animation: `kimak-sheet-out-${side} 200ms ease-in forwards`,
    };
  }

  return {
    ...dialogOverlayKeyframes(),
    ...keyframes,
    [overlay]: dialogOverlayLook(),
    [content]: {
      boxSizing: "border-box",
      position: "fixed",
      zIndex: "50",
      display: "flex",
      flexDirection: "column",
      gap: "1rem",
      overflowY: "auto",
      // Only the inner edge has a border and no corner is round: the panel meets the screen.
      ...dialogBorderLook(),
      borderWidth: "0",
      borderRadius: "0",
      ...dialogSurfaceLook(),
    },
    ...placement,
    [header]: { ...dialogHeaderLook(), padding: PADDING },
    [title]: dialogTitleLook(),
    [description]: dialogDescriptionLook(),
    // The footer sits at the end of the panel and stacks its actions in the order they are written.
    [footer]: {
      ...dialogFooterLook(),
      flexDirection: "column",
      marginBlockStart: "auto",
      padding: PADDING,
    },
    ...dialogCloseLook(close),
    ...dialogClosingRule(overlay, content),
    "@media (prefers-reduced-motion: no-preference)": motion,
  };
}
