import type { AnatomyPart, AnatomyPartAttrs } from "../anatomy.js";
import {
  dropdownMenuItemAttrs,
  dropdownMenuItemVariants,
  dropdownMenuLabelAttrs,
  dropdownMenuSubTriggerAttrs,
  type DropdownMenuInsetAttrs,
  type DropdownMenuInsetInput,
  type DropdownMenuItemAttrs,
  type DropdownMenuItemAttrsInput,
  type DropdownMenuItemVariant,
} from "../dropdown-menu/dropdown-menu.look.js";
import { createPartAttrs } from "../look.js";
import { contextMenuAnatomy } from "./context-menu.anatomy.js";

/** Every value of the context menu item `variant` look prop: the dropdown menu's. */
export const contextMenuItemVariants = dropdownMenuItemVariants;

/** A context menu item look variant, written to `data-variant`. */
export type ContextMenuItemVariant = DropdownMenuItemVariant;

/** The input of {@link contextMenuItemAttrs}: the item's `variant` and `inset`. */
export type ContextMenuItemAttrsInput = DropdownMenuItemAttrsInput;

/** The output of {@link contextMenuItemAttrs}. */
export type ContextMenuItemAttrs = DropdownMenuItemAttrs;

/** The `inset` look prop of the parts that line up with items that have an indicator. */
export type ContextMenuInsetInput = DropdownMenuInsetInput;

/** The attrs of a part that can be inset: the anatomy attrs, plus `data-inset` while it is. */
export type ContextMenuInsetAttrs = DropdownMenuInsetAttrs;

/**
 * Gives attrs built for a dropdown menu part the scope and slot of the context menu part. The
 * dropdown menu's helpers own the look vocabulary (`variant`, `inset`), so the context menu
 * reuses them and only replaces the two anatomy attributes.
 */
function rescope<T extends AnatomyPartAttrs>(attrs: T, part: AnatomyPart<string>): T {
  return { ...attrs, ...part.attrs() };
}

/**
 * Anatomy and look attrs for an item. `variant` writes `data-variant` and `inset` writes
 * `data-inset`; omitted props write nothing. Spread them on a host element that should look
 * like an item without the machine, such as a static preview.
 *
 * @example
 * ```tsx
 * <div {...contextMenuItemAttrs({ variant: "destructive" })}>Delete</div>
 * ```
 */
export function contextMenuItemAttrs(input: ContextMenuItemAttrsInput = {}): ContextMenuItemAttrs {
  return rescope(dropdownMenuItemAttrs(input), contextMenuAnatomy.item);
}

/**
 * Anatomy attrs for a group label, with `data-inset` while `inset` is set. An inset label lines
 * up with the items that have an indicator.
 */
export function contextMenuLabelAttrs(input: ContextMenuInsetInput = {}): ContextMenuInsetAttrs {
  return rescope(dropdownMenuLabelAttrs(input), contextMenuAnatomy.label);
}

/**
 * Anatomy attrs for a sub trigger, with `data-inset` while `inset` is set. An inset sub trigger
 * lines up with the items that have an indicator.
 */
export function contextMenuSubTriggerAttrs(
  input: ContextMenuInsetInput = {},
): ContextMenuInsetAttrs {
  return rescope(dropdownMenuSubTriggerAttrs(input), contextMenuAnatomy["sub-trigger"]);
}

/** Anatomy attrs for the area the menu opens from. */
export const contextMenuTriggerAttrs = /* @__PURE__ */ createPartAttrs(contextMenuAnatomy.trigger);

/** Anatomy attrs for the menu content. Spread them on any element that should look like the menu panel. */
export const contextMenuContentAttrs = /* @__PURE__ */ createPartAttrs(contextMenuAnatomy.content);

/** Anatomy attrs for the content of a submenu. */
export const contextMenuSubContentAttrs = /* @__PURE__ */ createPartAttrs(
  contextMenuAnatomy["sub-content"],
);

/** Anatomy attrs for a group of items. */
export const contextMenuGroupAttrs = /* @__PURE__ */ createPartAttrs(contextMenuAnatomy.group);

/** Anatomy attrs for a checkbox item. */
export const contextMenuCheckboxItemAttrs = /* @__PURE__ */ createPartAttrs(
  contextMenuAnatomy["checkbox-item"],
);

/** Anatomy attrs for a radio item. */
export const contextMenuRadioItemAttrs = /* @__PURE__ */ createPartAttrs(
  contextMenuAnatomy["radio-item"],
);

/** Anatomy attrs for the indicator of a checkbox item or a radio item. */
export const contextMenuItemIndicatorAttrs = /* @__PURE__ */ createPartAttrs(
  contextMenuAnatomy["item-indicator"],
);

/** Anatomy attrs for a separator. */
export const contextMenuSeparatorAttrs = /* @__PURE__ */ createPartAttrs(
  contextMenuAnatomy.separator,
);

/** Anatomy attrs for the shortcut text of an item. */
export const contextMenuShortcutAttrs = /* @__PURE__ */ createPartAttrs(
  contextMenuAnatomy.shortcut,
);
