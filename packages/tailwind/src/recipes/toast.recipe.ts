// Styles Toast: the fixed region at the edge of the screen, one toast as a popover-like card with a
// mark at the start (drawn in CSS from the toast's type), the action in the small outline Button
// look, the close button, and the enter / exit motion.
//
// One toast is a grid with a fixed plan, so it does not matter which children exist: an optional
// mark column, one content column that every child but the action and the close button goes to
// (stacked in rows, in document order), and the action and the close button in the columns after it.

// Deep imports: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { toastAnatomy } from "../../../spec/src/toast/toast.anatomy";
import {
  toastPlacements,
  toastTypes,
  type ToastPlacement,
  type ToastType,
} from "../../../spec/src/toast/toast.types";
import { assertNever } from "../assert-never";
import { checkGlyph, crossGlyph, dotGlyph } from "../glyphs";
import { SPIN_KEYFRAMES, spinKeyframes, spinnerGlyph } from "../motion";
import { focusRing, tokens } from "../theme";
import type { CssInJs } from "../types";
import { buttonChrome, buttonIconBox, buttonSizeLook, buttonVariantLook } from "./button.recipe";
import { popoverSurfaceLook } from "./popover.recipe";

/** Above every other layer: dialogs, sheets, and popovers use `50`, tooltips and hover cards `60`. */
const VIEWPORT_Z_INDEX = "100";

/** The distance between the region and the edges of the screen, and between two toasts. */
const VIEWPORT_INSET = "1rem";
const VIEWPORT_GAP = "0.5rem";

/** The width of the region. It never outgrows the screen minus the inset on both sides. */
const VIEWPORT_WIDTH = "22rem";

/** The height of the first line of text, which the mark is centered on. */
const LINE_HEIGHT = "1.25rem";

/** The width of the mark column, and the space between the mark and the content. */
const MARK_SIZE = "1rem";
const MARK_GAP = "0.75rem";

/** The space before the action and before the close button. */
const BUTTON_GAP = "0.75rem";

/**
 * The column of the content, as a custom property of the root: the first one without a mark, the
 * third (after the mark and the space) with one. The content, the action, and the close button
 * read it, so a typed toast changes one declaration instead of overriding three rules.
 */
const CONTENT_COLUMN = "--kimak-toast-content-column";

/** How far a toast starts from its resting place when it slides in. */
const ENTER_DISTANCE = "3rem";

/** The types that draw a mark: every one but the plain `default`. */
const markedTypes = toastTypes.filter(
  (type): type is Exclude<ToastType, "default"> => type !== "default",
);

/**
 * Where the region sits: the edge of the screen on the block axis, and the one on the inline axis
 * (or the center). Logical, so `start` and `end` mirror in right-to-left text through the `dir` the
 * region carries. Typed as a record over the spec's placements, so a new placement fails typecheck
 * until it is placed.
 */
const toastPlacementLook = {
  "top-start": { insetBlockStart: VIEWPORT_INSET, insetInlineStart: VIEWPORT_INSET },
  top: { insetBlockStart: VIEWPORT_INSET, insetInline: "0", marginInline: "auto" },
  "top-end": { insetBlockStart: VIEWPORT_INSET, insetInlineEnd: VIEWPORT_INSET },
  "bottom-start": { insetBlockEnd: VIEWPORT_INSET, insetInlineStart: VIEWPORT_INSET },
  bottom: { insetBlockEnd: VIEWPORT_INSET, insetInline: "0", marginInline: "auto" },
  "bottom-end": { insetBlockEnd: VIEWPORT_INSET, insetInlineEnd: VIEWPORT_INSET },
} as const satisfies Record<ToastPlacement, CssInJs>;

/**
 * The offset a toast slides in from: toward the edge it is stacked against. A length, not a
 * percentage: the toast also grows from no height while it enters, and `100%` of a height that
 * starts at zero would be no slide at all.
 */
function enterOffset(placement: ToastPlacement): string {
  return placement.startsWith("top") ? `-${ENTER_DISTANCE}` : ENTER_DISTANCE;
}

/** The vertical offset that centers a mark of `height` on the first line of text. */
function markOffset(height: string): string {
  return `calc((${LINE_HEIGHT} - ${height}) / 2)`;
}

/**
 * The mark of one toast type, drawn on the root's `::before` in a color from the theme. Each type
 * has its own shape, so the type does not rest on color alone: a check, a dot, a triangle, a
 * ring, and an arc that turns while the user has no reduced-motion preference.
 *
 * Returns `null` for the plain type, which has no mark.
 */
function typeMarkLook(type: ToastType): CssInJs | null {
  switch (type) {
    case "default":
      return null;
    case "success":
      return {
        ...checkGlyph(),
        color: tokens.success,
        marginBlockStart: markOffset("0.625rem"),
      };
    case "error":
      return {
        ...dotGlyph("0.625rem"),
        color: tokens.destructive,
        marginBlockStart: markOffset("0.625rem"),
      };
    case "warning":
      return {
        content: '""',
        display: "block",
        width: "0.75rem",
        height: "0.75rem",
        backgroundColor: "currentColor",
        clipPath: "polygon(50% 0, 100% 100%, 0 100%)",
        color: tokens.warning,
        marginBlockStart: markOffset("0.75rem"),
      };
    case "info":
      return {
        content: '""',
        display: "block",
        boxSizing: "border-box",
        width: "0.75rem",
        height: "0.75rem",
        borderWidth: "2px",
        borderStyle: "solid",
        borderColor: "currentColor",
        borderRadius: "9999px",
        color: tokens.info,
        marginBlockStart: markOffset("0.75rem"),
      };
    case "loading": {
      // The shared ring, without its rotation: the turning is added only for users who have not
      // asked for reduced motion, so the mark is a still arc for the others.
      const { animation: _rotation, ...ring } = spinnerGlyph({ width: "1rem", height: "1rem" });
      return {
        content: '""',
        ...ring,
        color: tokens.mutedForeground,
        marginBlockStart: markOffset("1rem"),
      };
    }
    default:
      return assertNever(type, "toast type");
  }
}

/** Selects `suffix` of the root for each of the marked types, as one selector list. */
function markedRoots(root: string, suffix = ""): string {
  return markedTypes.map((type) => `${root}[data-type="${type}"]${suffix}`).join(", ");
}

/**
 * The Toast recipe. Selectors come from the anatomy, the placements and types from the spec, and
 * the look of the action and the close button from the Button recipe's helpers.
 *
 * Motion lives in `prefers-reduced-motion: no-preference` only. A toast slides in from the edge of
 * its placement and fades in, growing from no height to its own, so the toasts that stay glide
 * out of its way instead of jumping by its full height. On `data-state="closed"` it fades out and
 * collapses its height, so they glide back when the closed one is removed. Both use
 * `interpolate-size`; a browser without it fades the toast and changes its height at the
 * midpoint, which is no worse than not animating the height. The gap between two toasts is the
 * container's and is not animated: it appears and disappears at once.
 */
export function toastRecipe(): CssInJs {
  const viewport = toastAnatomy.viewport.selector;
  const root = toastAnatomy.root.selector;
  const title = toastAnatomy.title.selector;
  const description = toastAnatomy.description.selector;
  const action = toastAnatomy.action.selector;
  const close = toastAnatomy.close.selector;
  const outline = buttonVariantLook("outline");
  const ghost = buttonVariantLook("ghost");
  const cross = crossGlyph();

  const recipe: CssInJs = {
    ...spinKeyframes(),
    "@keyframes kimak-toast-in": {
      from: {
        opacity: "0",
        transform: `translateY(var(--kimak-toast-enter, ${ENTER_DISTANCE}))`,
        height: "0",
        paddingBlock: "0",
        borderBlockWidth: "0",
        overflow: "hidden",
      },
      // Clips the content while the box is smaller than it. The enter animation does not fill
      // forwards, so the clip ends with it: the content and the focus ring of the buttons are not
      // cut off at rest.
      to: { overflow: "hidden" },
    },
    "@keyframes kimak-toast-out": {
      to: {
        opacity: "0",
        height: "0",
        paddingBlock: "0",
        borderBlockWidth: "0",
      },
    },

    // The region ignores the pointer, so the empty parts of the column never block the page; each
    // toast takes it back.
    [viewport]: {
      position: "fixed",
      zIndex: VIEWPORT_Z_INDEX,
      boxSizing: "border-box",
      display: "flex",
      flexDirection: "column",
      gap: VIEWPORT_GAP,
      inlineSize: VIEWPORT_WIDTH,
      maxInlineSize: `calc(100% - 2 * ${VIEWPORT_INSET})`,
      pointerEvents: "none",
      // Focused by the shortcut: the ring appears only for keyboard focus, below.
      outline: "none",
    },
    [`${viewport}:focus-visible`]: {
      ...focusRing(),
      borderRadius: tokens.radiusMd,
    },

    [root]: {
      ...popoverSurfaceLook(),
      position: "relative",
      boxSizing: "border-box",
      display: "grid",
      gridTemplateColumns: "minmax(0, 1fr)",
      gridAutoColumns: "auto",
      alignItems: "start",
      [CONTENT_COLUMN]: "1",
      inlineSize: "100%",
      paddingBlock: "0.75rem",
      paddingInlineStart: "1rem",
      paddingInlineEnd: "0.75rem",
      fontSize: "0.875rem",
      lineHeight: LINE_HEIGHT,
      overflowWrap: "anywhere",
      pointerEvents: "auto",
      interpolateSize: "allow-keywords",
    },
    // With a mark, a first column holds it and a second one is the space after it; the content
    // moves to the third. The columns after the content are implicit and exist only when the
    // action or the close button is there, and they have no gap of their own (the buttons carry
    // it as a margin), so a toast without an action has no empty column and no extra space.
    [markedRoots(root)]: {
      gridTemplateColumns: `${MARK_SIZE} ${MARK_GAP} minmax(0, 1fr)`,
      [CONTENT_COLUMN]: "3",
    },
    // Every child goes to the content column and stacks in rows, in document order, whatever it
    // is: the title, the description, or the wrapper of a custom renderer. The action and the
    // close button override this below, with the same specificity and a later position.
    [`${root} > *`]: {
      gridColumn: `var(${CONTENT_COLUMN})`,
    },
    [title]: {
      minWidth: "0",
      margin: "0",
      fontWeight: "500",
    },
    [description]: {
      minWidth: "0",
      margin: "0",
      marginBlockStart: "0.125rem",
      fontSize: "0.8125rem",
      lineHeight: "1.125rem",
      color: tokens.mutedForeground,
    },
    // A description with no title sits on the first row.
    [`${description}:first-child`]: {
      marginBlockStart: "0",
    },
    [`${root}:focus-visible`]: focusRing(),

    [action]: {
      ...buttonChrome(),
      ...outline.rest,
      ...buttonSizeLook("sm"),
      gridColumn: `calc(var(${CONTENT_COLUMN}) + 1)`,
      gridRow: "1 / span 2",
      alignSelf: "center",
      marginInlineStart: BUTTON_GAP,
    },
    [`${action}:hover`]: outline.hover,
    [`.dark ${action}`]: outline.dark ?? {},
    [`.dark ${action}:hover`]: outline.darkHover ?? {},
    [`${action} svg`]: { pointerEvents: "none", flexShrink: "0", ...buttonIconBox("sm") },

    [close]: {
      ...buttonChrome(),
      ...ghost.rest,
      ...buttonSizeLook("icon-xs"),
      display: "grid",
      placeItems: "center",
      gridColumn: `calc(var(${CONTENT_COLUMN}) + 2)`,
      gridRow: "1 / span 2",
      alignSelf: "start",
      marginInlineStart: BUTTON_GAP,
      // Centers the button on the first line of text, which is shorter than the button.
      marginBlockStart: "-0.25rem",
      opacity: "0.7",
    },
    [`${close}:empty::before`]: cross.before,
    [`${close}:empty::after`]: cross.after,
    [`${close} svg`]: { pointerEvents: "none", flexShrink: "0", ...buttonIconBox("md") },
    [`${close}:hover`]: { ...ghost.hover, opacity: "1" },
    [`.dark ${close}:hover`]: ghost.darkHover ?? {},
  };

  // One rule per placement, after the base rule.
  for (const placement of toastPlacements) {
    recipe[`${viewport}[data-placement="${placement}"]`] = toastPlacementLook[placement];
  }

  // The marks. A toast of a marked type reserves the first column for it.
  for (const type of toastTypes) {
    const mark = typeMarkLook(type);
    if (!mark) continue;
    recipe[`${root}[data-type="${type}"]::before`] = {
      gridColumn: "1",
      gridRow: "1 / span 2",
      alignSelf: "start",
      justifySelf: "center",
      ...mark,
    };
  }

  // After the variant look: the same specificity, and the ring sets `border-color` and
  // `box-shadow`, so a focus rule that came first would lose them.
  recipe[`${action}:focus-visible`] = focusRing();
  recipe[`${close}:focus-visible`] = { ...focusRing(), opacity: "1" };

  // A closing toast stays mounted while it animates out; it must not take the pointer meant for
  // the page or for the toasts that remain.
  recipe[`${root}[data-state="closed"]`] = {
    pointerEvents: "none",
    overflow: "hidden",
  };

  const motion: CssInJs = {
    [`${root}[data-state="open"]`]: {
      animation: "kimak-toast-in 200ms ease-out",
    },
    // `forwards` holds the collapsed frame between the end of the animation and the unmount.
    [`${root}[data-state="closed"]`]: {
      animation: "kimak-toast-out 200ms ease-in forwards",
    },
    [`${root}[data-type="loading"]::before`]: {
      animation: `${SPIN_KEYFRAMES} 0.65s linear infinite`,
    },
  };
  for (const placement of toastPlacements) {
    motion[`${root}[data-placement="${placement}"]`] = {
      "--kimak-toast-enter": enterOffset(placement),
    };
  }
  recipe["@media (prefers-reduced-motion: no-preference)"] = motion;

  return recipe;
}
