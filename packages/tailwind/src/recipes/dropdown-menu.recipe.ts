// Styles Dropdown Menu: the positioner's stacking, the popover surface of the menu and of its
// submenus, the rows (items, checkbox items, radio items, sub triggers) with the highlight as
// their focus indication, the indicator column with its check, dash, and dot drawn in CSS, the
// group label, separator, shortcut, the chevron of a sub trigger, the arrow, and the enter /
// exit motion per side.

// Deep imports: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { dropdownMenuAnatomy } from "../../../spec/src/dropdown-menu/dropdown-menu.anatomy";
import {
  dropdownMenuItemVariants,
  type DropdownMenuItemVariant,
} from "../../../spec/src/dropdown-menu/dropdown-menu.look";
import type { PopoverSide } from "../../../spec/src/popover/popover.types";
import { assertNever } from "../assert-never";
import { checkGlyph, chevronGlyph, chevronGlyphRtl, dashGlyph, dotGlyph } from "../glyphs";
import { mix, tokens } from "../theme";
import type { CssInJs } from "../types";
import {
  popoverArrowLook,
  popoverHiddenFrame,
  popoverHiddenOffset,
  popoverOrigin,
  popoverSurfaceLook,
} from "./popover.recipe";

/**
 * The padding of the surface: the rows sit this far from its edge, and a separator reaches it.
 * Shared with the lists that scroll inside a surface of this padding (Combobox).
 */
export const MENU_SURFACE_PADDING = "0.25rem";
const SURFACE_PADDING = MENU_SURFACE_PADDING;

/** The width of the column an indicator takes at the start of a checkbox item or a radio item. */
const INDICATOR_COLUMN = "2rem";

/**
 * The width of the column an indicator takes next to an item's text: at the start of a checkbox
 * item or a radio item, at the end of a Select option. Shared so the two menus keep the same room.
 */
export const MENU_INDICATOR_COLUMN = INDICATOR_COLUMN;

/** The at-rule that holds the motion of the menu: only for a user who did not ask for less. */
export const DROPDOWN_MENU_MOTION_QUERY = "@media (prefers-reduced-motion: no-preference)";

/** The stacking of a positioner: the level of the dialogs, sheets, and popovers. */
export function menuPositionerLook(): CssInJs {
  return { zIndex: "50" };
}

/**
 * The panel of a menu or a list: the popover surface with a small padding, capped at the height
 * the positioner measured, scrolling vertically, at least 8rem wide. Select takes it and replaces
 * the minimum width with the width of its trigger.
 */
export function menuPanelLook(): CssInJs {
  return {
    boxSizing: "border-box",
    minWidth: "8rem",
    maxHeight: "var(--kimak-available-height, none)",
    overflowX: "hidden",
    overflowY: "auto",
    ...popoverSurfaceLook(),
    padding: SURFACE_PADDING,
    fontSize: "0.875rem",
    lineHeight: "1.25rem",
  };
}

/** A closing panel stays mounted while it animates out: it must not take the pointer. */
export function menuClosingLook(): CssInJs {
  return { pointerEvents: "none" };
}

/** One row of a menu or a list: laid out as a row, not selectable, with the highlight as its focus. */
export function menuRowLook(): CssInJs {
  return {
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    boxSizing: "border-box",
    padding: "0.375rem 0.5rem",
    borderRadius: tokens.radiusSm,
    fontSize: "0.875rem",
    lineHeight: "1.25rem",
    userSelect: "none",
    cursor: "default",
    // The highlight is the focus indication of a row: it follows focus.
    outline: "none",
  };
}

/** The highlighted row: the accent colors. */
export function menuHighlightedLook(): CssInJs {
  return {
    backgroundColor: tokens.accent,
    color: tokens.accentForeground,
  };
}

/** A disabled row: dimmed and out of the pointer's reach. */
export function menuDisabledLook(): CssInJs {
  return {
    pointerEvents: "none",
    opacity: "0.5",
  };
}

/** The icons in a row: sized and muted, and they never take the pointer from the row. */
export function menuRowIconLook(): CssInJs {
  return {
    pointerEvents: "none",
    flexShrink: "0",
    width: "1rem",
    height: "1rem",
    color: tokens.mutedForeground,
  };
}

/**
 * The box of the mark of a row (a check, a dot): absolutely placed in the room the row reserved.
 * `side` is the logical inset that places it, at the start of a menu item and at the end of a
 * Select option.
 */
export function menuIndicatorLook(side: "insetInlineStart" | "insetInlineEnd"): CssInJs {
  return {
    position: "absolute",
    [side]: "0.5rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "0.875rem",
    height: "0.875rem",
    pointerEvents: "none",
  };
}

/** The mark of a row is part of its content, not an icon beside it: it keeps the row's color. */
export function menuIndicatorIconLook(): CssInJs {
  return {
    width: "0.875rem",
    height: "0.875rem",
    color: "inherit",
  };
}

/** The visible name of a group of rows. */
export function menuLabelLook(): CssInJs {
  return {
    boxSizing: "border-box",
    padding: "0.375rem 0.5rem",
    fontSize: "0.875rem",
    lineHeight: "1.25rem",
    fontWeight: "500",
  };
}

/** The line between two sets of rows: it reaches the edge of the panel, past its padding. */
export function menuSeparatorLook(): CssInJs {
  return {
    height: "1px",
    marginBlock: SURFACE_PADDING,
    marginInline: `calc(${SURFACE_PADDING} * -1)`,
    backgroundColor: tokens.border,
  };
}

/** Options of {@link menuMotion}. */
export interface MenuMotionOptions {
  /** The selectors of the panels that animate, such as `[content, subContent]`. */
  panels: string[];
  /**
   * The name the motion is keyed by: the keyframes are `kimak-<motionName>-in` and
   * `kimak-<motionName>-out`, and the offset is the custom property `--kimak-<motionName>-enter`.
   */
  motionName: string;
  /** Rules added after the ones per side, so they win over them at equal specificity. */
  extraMotion?: CssInJs;
}

/**
 * The enter and exit motion of a menu or a list: the two keyframes, to spread at the top of a
 * recipe, and the rules of the at-rule that holds them, which play them on `data-state` and set
 * where the panel comes from per `data-side`.
 */
export function menuMotion({ panels, motionName, extraMotion }: MenuMotionOptions): {
  keyframes: CssInJs;
  motion: CssInJs;
} {
  const enter = `--kimak-${motionName}-enter`;
  const each = (suffix: string) => panels.map((selector) => `${selector}${suffix}`).join(", ");

  const motion: CssInJs = {
    [each('[data-state="open"]')]: {
      animation: `kimak-${motionName}-in 150ms ease-out`,
    },
    // `forwards` holds the hidden frame between the end of the animation and the unmount, so the
    // menu does not flash back for a frame.
    [each('[data-state="closed"]')]: {
      animation: `kimak-${motionName}-out 100ms ease-in forwards`,
    },
  };
  for (const side of Object.keys(popoverHiddenOffset) as PopoverSide[]) {
    motion[each(`[data-side="${side}"]`)] = {
      [enter]: popoverHiddenOffset[side],
      transformOrigin: popoverOrigin[side],
    };
  }

  return {
    keyframes: {
      [`@keyframes kimak-${motionName}-in`]: {
        from: popoverHiddenFrame(enter),
      },
      [`@keyframes kimak-${motionName}-out`]: {
        to: popoverHiddenFrame(enter),
      },
    },
    motion: { ...motion, ...extraMotion },
  };
}

/**
 * The rules of an item variant, for the item selector `item`. The `default` variant has none: the
 * base rules are its look. A destructive item uses the destructive color, also while it is
 * highlighted, and its highlight is a tint of that color instead of the accent. The highlight
 * rules have one more attribute than the base highlight, so they win whatever the order.
 */
function itemVariantRules(variant: DropdownMenuItemVariant, item: string): CssInJs {
  switch (variant) {
    case "default":
      return {};
    case "destructive": {
      const row = `${item}[data-variant="destructive"]`;
      return {
        [row]: { color: tokens.destructive },
        [`${row} svg`]: { color: tokens.destructive },
        [`${row}[data-highlighted]`]: {
          backgroundColor: mix(tokens.destructive, 10),
          color: tokens.destructive,
        },
        [`.dark ${row}[data-highlighted]`]: {
          backgroundColor: mix(tokens.destructive, 20),
        },
      };
    }
    default:
      return assertNever(variant, "dropdown menu item variant");
  }
}

/** The part selectors of an anatomy that {@link dropdownMenuLook} styles. */
export interface DropdownMenuLookAnatomy {
  positioner: { selector: string };
  "sub-positioner": { selector: string };
  content: { selector: string };
  "sub-content": { selector: string };
  /** A menu without an arrow (Context Menu) leaves it out. */
  arrow?: { selector: string };
  item: { selector: string };
  "checkbox-item": { selector: string };
  "radio-item": { selector: string };
  "sub-trigger": { selector: string };
  "item-indicator": { selector: string };
  label: { selector: string };
  separator: { selector: string };
  shortcut: { selector: string };
}

/** Options of {@link dropdownMenuLook}. */
export interface DropdownMenuLookOptions {
  /** The anatomy the rules select on: the menu's own scope. */
  anatomy: DropdownMenuLookAnatomy;
  /**
   * The name the motion is keyed by: the keyframes are `kimak-<motionName>-in` and
   * `kimak-<motionName>-out`, and the offset is the custom property `--kimak-<motionName>-enter`.
   */
  motionName: string;
  /**
   * Rules added to the motion block (inside `prefers-reduced-motion: no-preference`) after the
   * ones per side, so they win over them at equal specificity. Context Menu uses them to scale
   * the menu in from the corner that sits on the pointer.
   */
  extraMotion?: CssInJs;
}

/**
 * The rules of a menu built on the dropdown menu parts, for any anatomy that has them: the
 * surface of the menu and of its submenus, the rows, the indicator column, the label, the
 * separator, the shortcut, the sub trigger chevron, the arrow when the anatomy has one, and the
 * enter / exit motion per side. The Dropdown Menu and Context Menu recipes call it with their
 * own anatomy, so the two cannot drift apart.
 */
export function dropdownMenuLook({
  anatomy,
  motionName,
  extraMotion,
}: DropdownMenuLookOptions): CssInJs {
  const positioner = anatomy.positioner.selector;
  const subPositioner = anatomy["sub-positioner"].selector;
  const content = anatomy.content.selector;
  const subContent = anatomy["sub-content"].selector;
  const arrow = anatomy.arrow?.selector;
  const item = anatomy.item.selector;
  const checkboxItem = anatomy["checkbox-item"].selector;
  const radioItem = anatomy["radio-item"].selector;
  const subTrigger = anatomy["sub-trigger"].selector;
  const indicator = anatomy["item-indicator"].selector;
  const label = anatomy.label.selector;
  const separator = anatomy.separator.selector;
  const shortcut = anatomy.shortcut.selector;
  const positioners = [positioner, subPositioner];
  const menus = [content, subContent];
  const rows = [item, checkboxItem, radioItem, subTrigger];
  const indicatorRows = [checkboxItem, radioItem];
  /** A selector list that applies `suffix` to every selector of `list`. */
  const each = (list: string[], suffix = "") =>
    list.map((selector) => `${selector}${suffix}`).join(", ");

  const { keyframes, motion } = menuMotion({ panels: menus, motionName, extraMotion });

  const recipe: CssInJs = {
    ...keyframes,
    // The level of the dialogs, sheets, and popovers. A menu opened from a trigger inside one is
    // portalled after it and stacks on top, and a dialog that a menu item opens stacks on top of
    // the closing menu.
    [each(positioners)]: menuPositionerLook(),
    [each(menus)]: menuPanelLook(),
    // The arrow sits in the positioner, beside the content: the content scrolls and would clip it.
    ...(arrow ? popoverArrowLook(arrow) : {}),
    // A closing menu stays mounted while it animates out. It must not take clicks or hover meant
    // for the page under it; the positioner is included because it is the box that would
    // otherwise catch them.
    [each([...positioners, ...menus], '[data-state="closed"]')]: menuClosingLook(),
    [each(rows)]: menuRowLook(),
    // Checkbox items and radio items reserve the indicator column.
    [each(indicatorRows)]: {
      paddingInlineStart: INDICATOR_COLUMN,
    },
    // An inset part lines up with them.
    [each([item, subTrigger, label], "[data-inset]")]: {
      paddingInlineStart: INDICATOR_COLUMN,
    },
    [each(rows, "[data-highlighted]")]: menuHighlightedLook(),
    // A sub trigger stays in the accent color while its submenu is open.
    [`${subTrigger}[data-state="open"]`]: menuHighlightedLook(),
    [each(rows, "[data-disabled]")]: menuDisabledLook(),
    // Icons: sized and muted, and they never take the pointer from the row.
    [each(rows, " svg")]: menuRowIconLook(),
    [indicator]: menuIndicatorLook("insetInlineStart"),
    // The mark is part of the row's content, not an icon beside it: it keeps the row's color.
    [each(indicatorRows, ` ${indicator} svg`)]: menuIndicatorIconLook(),
    // The check, the dash, and the dot keep their shape in right-to-left text.
    [`${checkboxItem} ${indicator}[data-state="checked"]:empty::after`]: checkGlyph(),
    [`${checkboxItem} ${indicator}[data-state="indeterminate"]:empty::after`]: dashGlyph(),
    [`${radioItem} ${indicator}[data-state="checked"]:empty::after`]: dotGlyph(),
    [label]: menuLabelLook(),
    [separator]: menuSeparatorLook(),
    [shortcut]: {
      marginInlineStart: "auto",
      fontSize: "0.75rem",
      lineHeight: "1rem",
      letterSpacing: "0.1em",
      color: tokens.mutedForeground,
    },
    // The chevron at the end of a sub trigger points toward the submenu, which opens on the
    // inline-end side.
    [`${subTrigger}::after`]: {
      ...chevronGlyph("inline-end", "0.4375rem"),
      marginInlineStart: "auto",
      color: tokens.mutedForeground,
    },
    [`${subTrigger}:dir(rtl)::after`]: chevronGlyphRtl("inline-end"),
  };

  for (const variant of dropdownMenuItemVariants) {
    Object.assign(recipe, itemVariantRules(variant, item));
  }

  recipe[DROPDOWN_MENU_MOTION_QUERY] = motion;
  return recipe;
}

/**
 * The Dropdown Menu recipe, close to shadcn/ui's dropdown menu. The menu and its submenus take
 * the surface of the Popover recipe with a small padding, and scroll when they are taller than
 * the space the positioner measured. A row has no focus ring: the highlight, which follows
 * focus, is its focus indication. The menu animates in on `data-state="open"` and out on
 * `data-state="closed"` (the adapters keep a closing menu mounted until its animation ends),
 * both only when the user has not asked for reduced motion.
 */
export function dropdownMenuRecipe(): CssInJs {
  return dropdownMenuLook({ anatomy: dropdownMenuAnatomy, motionName: "dropdown-menu" });
}
