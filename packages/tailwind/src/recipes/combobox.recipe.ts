// Styles Combobox: the control as a text control that lines up with Input and Select (a row with
// the text input filling it and two small ghost buttons at the end, a chevron and a cross drawn
// in CSS while they are empty), the input without chrome of its own inside it, the positioner's
// stacking, the popup in the surface of the Select list (at least as wide as the control, the
// list scrolling inside it, the empty message centered), its rows with the highlight as their
// only focus indication and a check at the end of the selected one, the group label, the
// separator, and the enter / exit motion per side.

// Deep imports: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { comboboxAnatomy } from "../../../spec/src/combobox/combobox.anatomy";
import { comboboxSizes } from "../../../spec/src/combobox/combobox.look";
import { checkGlyph, chevronGlyph, crossGlyph } from "../glyphs";
import { focusRing, tokens } from "../theme";
import type { CssInJs } from "../types";
import {
  DROPDOWN_MENU_MOTION_QUERY,
  MENU_INDICATOR_COLUMN,
  MENU_SURFACE_PADDING,
  menuClosingLook,
  menuDisabledLook,
  menuHighlightedLook,
  menuIndicatorIconLook,
  menuIndicatorLook,
  menuLabelLook,
  menuMotion,
  menuPanelLook,
  menuPositionerLook,
  menuRowIconLook,
  menuRowLook,
  menuSeparatorLook,
} from "./dropdown-menu.recipe";
import {
  inputSizeLook,
  textControlDarkInvalidFocusLook,
  textControlDarkLook,
  textControlDisabledLook,
  textControlInvalidFocusLook,
  textControlInvalidLook,
  textControlLook,
  textControlPlaceholderLook,
  textControlSelectionLook,
} from "./input.recipe";

/** The side of the trigger and clear buttons: they fit the content box of the smallest control. */
const BUTTON_SIZE = "1.25rem";

/** The length of the bars of the clear cross: smaller than the 1rem cross of a close button. */
const CLEAR_CROSS_SIZE = "0.75rem";

/**
 * The Combobox recipe. The control has the chrome, the sizes, and the states of Input, as a row
 * that holds the input and the buttons; it shows the focus ring while the input inside has focus.
 * The popup takes the surface, the rows, and the motion of the Select list, is at least as wide
 * as the control, and keeps the empty message outside the scrolling list. A row has no focus
 * ring: the highlight, which follows the keys and the pointer, is its focus indication, because
 * focus never leaves the input. The popup animates in on `data-state="open"` and out on
 * `data-state="closed"` (the adapters keep a closing popup mounted until its animation ends),
 * both only when the user has not asked for reduced motion.
 */
export function comboboxRecipe(): CssInJs {
  const control = comboboxAnatomy.control.selector;
  const input = comboboxAnatomy.input.selector;
  const trigger = comboboxAnatomy.trigger.selector;
  const clear = comboboxAnatomy.clear.selector;
  const positioner = comboboxAnatomy.positioner.selector;
  const content = comboboxAnatomy.content.selector;
  const list = comboboxAnatomy.list.selector;
  const item = comboboxAnatomy.item.selector;
  const indicator = comboboxAnatomy["item-indicator"].selector;
  const empty = comboboxAnatomy.empty.selector;
  const label = comboboxAnatomy.label.selector;
  const separator = comboboxAnatomy.separator.selector;

  /** A selector of both buttons: `suffix` is appended to each. */
  const buttons = (suffix = "") => `${trigger}${suffix}, ${clear}${suffix}`;
  const cross = crossGlyph();
  const { keyframes, motion } = menuMotion({ panels: [content], motionName: "combobox" });

  // The input inside has focus: `data-focus` is what the machine writes, `:focus-within` covers
  // the first paint and a control rendered without the machine's attributes.
  const focused = `${control}[data-focus], ${control}:focus-within`;
  const invalid = `${control}[data-invalid]`;
  const invalidFocusedBranches = [`${invalid}[data-focus]`, `${invalid}:focus-within`];
  const invalidFocused = invalidFocusedBranches.join(", ");
  const darkInvalidFocused = invalidFocusedBranches.map((branch) => `.dark ${branch}`).join(", ");

  const recipe: CssInJs = {
    ...keyframes,
    [control]: {
      ...textControlLook(),
      position: "relative",
      display: "flex",
      alignItems: "center",
      gap: "0.25rem",
      // Anywhere on the control puts the caret in the input.
      cursor: "text",
      ...inputSizeLook("md"),
    },
  };

  for (const size of comboboxSizes) {
    recipe[`${control}[data-size="${size}"]`] = inputSizeLook(size);
  }

  Object.assign(recipe, {
    // The control is the box the user sees; the input is only the text in it.
    [input]: {
      flex: "1 1 auto",
      boxSizing: "border-box",
      minWidth: "0",
      height: "100%",
      margin: "0",
      padding: "0",
      border: "0",
      borderRadius: "0",
      backgroundColor: "transparent",
      boxShadow: "none",
      outline: "none",
      color: "inherit",
      font: "inherit",
      lineHeight: "inherit",
    },
    [`${input}::placeholder`]: textControlPlaceholderLook(),
    [`${input}::selection`]: textControlSelectionLook(),
    [`${input}:disabled`]: { cursor: "not-allowed" },
    // The trigger and the clear button: small square ghost buttons at the end of the row.
    [buttons()]: {
      boxSizing: "border-box",
      display: "grid",
      placeItems: "center",
      flexShrink: "0",
      inlineSize: BUTTON_SIZE,
      blockSize: BUTTON_SIZE,
      margin: "0",
      padding: "0",
      border: "0",
      borderRadius: tokens.radiusSm,
      backgroundColor: "transparent",
      color: tokens.mutedForeground,
      font: "inherit",
      cursor: "pointer",
      outline: "none",
      transition: "color 150ms, background-color 150ms",
    },
    [buttons(":enabled:hover")]: {
      backgroundColor: tokens.accent,
      color: tokens.accentForeground,
    },
    [`${buttons(":disabled")}, ${buttons("[data-disabled]")}`]: textControlDisabledLook(),
    // A disabled control is dimmed as a whole already: its buttons must not dim twice.
    [`${control}[data-disabled] ${trigger}, ${control}[data-disabled] ${clear}`]: { opacity: "1" },
    // A chevron while the trigger is empty, so an icon put there replaces it.
    [`${trigger}:empty::before`]: chevronGlyph("block-end", "0.375rem"),
    [`${trigger} > svg, ${clear} > svg`]: { width: "1rem", height: "1rem" },
    // A cross while the clear button is empty: two bars that share the cell of the grid.
    [`${clear}:empty::before`]: { ...cross.before, inlineSize: CLEAR_CROSS_SIZE },
    [`${clear}:empty::after`]: { ...cross.after, inlineSize: CLEAR_CROSS_SIZE },
    // The states come after the sizes and the buttons: the rules set the same properties at the
    // same specificity, so the ring must be emitted last to win.
    [focused]: focusRing(),
    [buttons(":focus-visible")]: focusRing(),
    [invalid]: textControlInvalidLook(),
    [invalidFocused]: textControlInvalidFocusLook(),
    [`${control}[data-disabled]`]: textControlDisabledLook(),
    [`.dark ${control}`]: textControlDarkLook(),
    [darkInvalidFocused]: textControlDarkInvalidFocusLook(),
    [positioner]: menuPositionerLook(),
    [content]: {
      ...menuPanelLook(),
      // At least as wide as the control, which the positioner measured.
      minWidth: "var(--kimak-anchor-width)",
      // The list scrolls and the empty message stays: the content holds both and clips neither.
      display: "flex",
      flexDirection: "column",
      overflowX: "visible",
      overflowY: "visible",
    },
    // A closing popup stays mounted while it animates out. It must not take clicks or hover
    // meant for the page under it; the positioner is included because it is the box that would
    // otherwise catch them.
    [`${positioner}[data-state="closed"], ${content}[data-state="closed"]`]: menuClosingLook(),
    // The list takes the height the content leaves and scrolls. It spans the padding of the
    // content, so the separators reach the edge of the surface and the scrollbar sits on it.
    [list]: {
      flex: "1 1 auto",
      boxSizing: "border-box",
      minHeight: "0",
      marginInline: `calc(${MENU_SURFACE_PADDING} * -1)`,
      paddingInline: MENU_SURFACE_PADDING,
      overflowX: "hidden",
      overflowY: "auto",
    },
    [empty]: {
      flex: "none",
      boxSizing: "border-box",
      padding: "1.5rem 0.5rem",
      textAlign: "center",
      fontSize: "0.875rem",
      lineHeight: "1.25rem",
      color: tokens.mutedForeground,
    },
    [item]: {
      ...menuRowLook(),
      // The room of the check, which sits at the end of the row.
      paddingInlineEnd: MENU_INDICATOR_COLUMN,
    },
    // The highlight is the only focus indication of an option, so it must stay obvious.
    [`${item}[data-highlighted]`]: menuHighlightedLook(),
    [`${item}[data-disabled]`]: menuDisabledLook(),
    [`${item} svg`]: menuRowIconLook(),
    [indicator]: menuIndicatorLook("insetInlineEnd"),
    [`${indicator} svg`]: menuIndicatorIconLook(),
    // A check mark keeps its shape in right-to-left text. The indicator is rendered only inside
    // the selected option, and `forceMount` keeps the unselected ones empty of marks.
    [`${indicator}[data-state="checked"]:empty::after`]: checkGlyph(),
    [label]: menuLabelLook(),
    [separator]: menuSeparatorLook(),
    [DROPDOWN_MENU_MOTION_QUERY]: motion,
  });

  return recipe;
}
