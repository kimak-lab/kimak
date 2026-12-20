// Styles Select: the trigger as a form control that lines up with Input and Native Select (a row
// with the value at the start and a chevron drawn in CSS at the end), the positioner's stacking,
// the list in the surface of the Dropdown Menu at least as wide as the trigger, its rows with the
// highlight as their focus indication and a check at the end of the selected one, the group
// label, the separator, and the enter / exit motion per side.

// Deep imports: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { selectAnatomy } from "../../../spec/src/select/select.anatomy";
import { selectSizes } from "../../../spec/src/select/select.look";
import { checkGlyph, chevronGlyph } from "../glyphs";
import { tokens } from "../theme";
import type { CssInJs } from "../types";
import {
  DROPDOWN_MENU_MOTION_QUERY,
  MENU_INDICATOR_COLUMN,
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
import { inputSizeLook, textControlLook, textControlStates } from "./input.recipe";

/**
 * The Select recipe, close to shadcn/ui's select. The trigger has the chrome, the sizes, and the
 * states of Input; the list takes the surface, the rows, and the motion of the Dropdown Menu, is
 * at least as wide as the trigger, and scrolls when it is taller than the space the positioner
 * measured. A row has no focus ring: the highlight, which follows focus, is its focus indication.
 * The list animates in on `data-state="open"` and out on `data-state="closed"` (the adapters keep
 * a closing list mounted until its animation ends), both only when the user has not asked for
 * reduced motion.
 */
export function selectRecipe(): CssInJs {
  const trigger = selectAnatomy.trigger.selector;
  const value = selectAnatomy.value.selector;
  const icon = selectAnatomy.icon.selector;
  const positioner = selectAnatomy.positioner.selector;
  const content = selectAnatomy.content.selector;
  const item = selectAnatomy.item.selector;
  const indicator = selectAnatomy["item-indicator"].selector;
  const label = selectAnatomy.label.selector;
  const separator = selectAnatomy.separator.selector;

  const { keyframes, motion } = menuMotion({ panels: [content], motionName: "select" });

  // The placeholder and the focus-visible, invalid, disabled, and dark rules come from Input. The
  // pseudo-elements of a text box do not exist on a button.
  const states = textControlStates(trigger);
  delete states[`${trigger}::placeholder`];
  delete states[`${trigger}::selection`];

  const recipe: CssInJs = {
    ...keyframes,
    [trigger]: {
      ...textControlLook(),
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "0.5rem",
      textAlign: "start",
      whiteSpace: "nowrap",
      cursor: "default",
      ...inputSizeLook("md"),
    },
  };

  for (const size of selectSizes) {
    recipe[`${trigger}[data-size="${size}"]`] = inputSizeLook(size);
  }

  Object.assign(recipe, states, {
    // Nothing is selected: the value shows its placeholder in the muted color.
    [`${trigger}[data-placeholder], ${value}[data-placeholder]`]: {
      color: tokens.mutedForeground,
    },
    // The value takes the room the chevron leaves and gives way to it: one line, cut with an
    // ellipsis.
    [value]: {
      flex: "1 1 auto",
      minWidth: "0",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    [icon]: {
      display: "flex",
      flexShrink: "0",
      alignItems: "center",
      justifyContent: "center",
      width: "1rem",
      height: "1rem",
      color: tokens.mutedForeground,
      opacity: "0.5",
      pointerEvents: "none",
      userSelect: "none",
    },
    [`${icon} > svg`]: {
      width: "1rem",
      height: "1rem",
    },
    // A chevron while the slot is empty, so an icon put there replaces it.
    [`${icon}:empty::before`]: chevronGlyph("block-end", "0.375rem"),
    [positioner]: menuPositionerLook(),
    [content]: {
      ...menuPanelLook(),
      // At least as wide as the trigger, which the positioner measured.
      minWidth: "var(--kimak-anchor-width)",
    },
    // A closing list stays mounted while it animates out. It must not take clicks or hover meant
    // for the page under it; the positioner is included because it is the box that would
    // otherwise catch them.
    [`${positioner}[data-state="closed"], ${content}[data-state="closed"]`]: menuClosingLook(),
    [item]: {
      ...menuRowLook(),
      // The room of the check, which sits at the end of the row.
      paddingInlineEnd: MENU_INDICATOR_COLUMN,
    },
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
