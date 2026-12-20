import type { AnatomyPartAttrs } from "../anatomy.js";
import { createPartAttrs, type LookAttrs, type LookInput } from "../look.js";
import type { LookContract } from "../types.js";
import { dropdownMenuAnatomy, type DropdownMenuPart } from "./dropdown-menu.anatomy.js";

/** Every value of the dropdown menu item `variant` look prop. */
export const dropdownMenuItemVariants = ["default", "destructive"] as const;

/** A dropdown menu item look variant, written to `data-variant`. */
export type DropdownMenuItemVariant = (typeof dropdownMenuItemVariants)[number];

/**
 * The look vocabulary of an item: `variant`. Private: the docs list it as a prop of the `item`
 * part, because the dropdown menu has no root element to carry look props. Nothing is written
 * when the prop is omitted, so the recipe's base rule (the `default` variant) applies.
 */
const itemLook = {
  variant: {
    attr: "data-variant",
    slot: "item",
    values: dropdownMenuItemVariants,
    default: "default",
    description:
      "Look-only. Writes data-variant for the Tailwind recipe: destructive uses the destructive color, also while the item is highlighted. Not a machine prop.",
  },
} as const satisfies Record<string, LookContract<DropdownMenuPart>>;

/** The attribute that `inset` writes. Its presence is the value. */
const INSET_ATTR = "data-inset";

/**
 * The `inset` look prop of the parts that line up with items that have an indicator: the
 * `item`, the `label`, and the `sub-trigger`. A boolean look state of a secondary part is a prop
 * of that part and not a `LookContract` (which only describes string values), so it is written
 * by the helpers below.
 */
export interface DropdownMenuInsetInput {
  /**
   * Indents the part by the width of the indicator column of a checkbox item or a radio item,
   * so its text lines up with theirs. Writes `data-inset`.
   *
   * @default false
   */
  inset?: boolean | undefined;
}

/** The attrs of a part that can be inset: the anatomy attrs, plus `data-inset` while it is. */
export interface DropdownMenuInsetAttrs extends AnatomyPartAttrs {
  /** Present while the part is inset. */
  "data-inset"?: "";
}

/** The input of {@link dropdownMenuItemAttrs}: the item's `variant` and `inset`. */
export type DropdownMenuItemAttrsInput = LookInput<typeof itemLook, "item"> &
  DropdownMenuInsetInput;

/** The output of {@link dropdownMenuItemAttrs}. */
export type DropdownMenuItemAttrs = LookAttrs<typeof itemLook, "item"> & DropdownMenuInsetAttrs;

const itemVariantAttrs = /* @__PURE__ */ createPartAttrs(dropdownMenuAnatomy.item, itemLook);

/** Adds `data-inset` to `attrs` while `inset` is set. */
function withInset<T extends AnatomyPartAttrs>(attrs: T, inset: boolean | undefined): T {
  return inset ? { ...attrs, [INSET_ATTR]: "" } : attrs;
}

/**
 * Anatomy and look attrs for an item. `variant` writes `data-variant` and `inset` writes
 * `data-inset`; omitted props write nothing. Spread them on a host element that should look
 * like an item without the machine, such as a static preview. The machine writes the role,
 * `data-highlighted`, and `data-disabled`; add them yourself on a static element.
 *
 * @example
 * ```tsx
 * <div {...dropdownMenuItemAttrs({ variant: "destructive" })}>Delete</div>
 * ```
 */
export function dropdownMenuItemAttrs({
  inset,
  ...look
}: DropdownMenuItemAttrsInput = {}): DropdownMenuItemAttrs {
  return withInset(itemVariantAttrs(look), inset);
}

/**
 * Anatomy attrs for a group label, with `data-inset` while `inset` is set. An inset label lines
 * up with the items that have an indicator.
 */
export function dropdownMenuLabelAttrs({
  inset,
}: DropdownMenuInsetInput = {}): DropdownMenuInsetAttrs {
  return withInset(dropdownMenuAnatomy.label.attrs(), inset);
}

/**
 * Anatomy attrs for a sub trigger, with `data-inset` while `inset` is set. An inset sub trigger
 * lines up with the items that have an indicator.
 */
export function dropdownMenuSubTriggerAttrs({
  inset,
}: DropdownMenuInsetInput = {}): DropdownMenuInsetAttrs {
  return withInset(dropdownMenuAnatomy["sub-trigger"].attrs(), inset);
}

/** Anatomy attrs for the menu content. Spread them on any element that should look like the menu panel. */
export const dropdownMenuContentAttrs = /* @__PURE__ */ createPartAttrs(
  dropdownMenuAnatomy.content,
);

/** Anatomy attrs for the content of a submenu. */
export const dropdownMenuSubContentAttrs = /* @__PURE__ */ createPartAttrs(
  dropdownMenuAnatomy["sub-content"],
);

/** Anatomy attrs for a group of items. */
export const dropdownMenuGroupAttrs = /* @__PURE__ */ createPartAttrs(dropdownMenuAnatomy.group);

/** Anatomy attrs for a checkbox item. */
export const dropdownMenuCheckboxItemAttrs = /* @__PURE__ */ createPartAttrs(
  dropdownMenuAnatomy["checkbox-item"],
);

/** Anatomy attrs for a radio item. */
export const dropdownMenuRadioItemAttrs = /* @__PURE__ */ createPartAttrs(
  dropdownMenuAnatomy["radio-item"],
);

/** Anatomy attrs for the indicator of a checkbox item or a radio item. */
export const dropdownMenuItemIndicatorAttrs = /* @__PURE__ */ createPartAttrs(
  dropdownMenuAnatomy["item-indicator"],
);

/** Anatomy attrs for a separator. */
export const dropdownMenuSeparatorAttrs = /* @__PURE__ */ createPartAttrs(
  dropdownMenuAnatomy.separator,
);

/** Anatomy attrs for the shortcut text of an item. */
export const dropdownMenuShortcutAttrs = /* @__PURE__ */ createPartAttrs(
  dropdownMenuAnatomy.shortcut,
);
