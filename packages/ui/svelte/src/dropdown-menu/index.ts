import {
  DropdownMenuGroup,
  DropdownMenuRadioGroup,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuTrigger,
} from "@kimak/headless-svelte/dropdown-menu";
import DropdownMenuCheckboxItem from "./checkbox-item.svelte";
import DropdownMenuContent from "./content.svelte";
import DropdownMenuComponent from "./dropdown-menu.svelte";
import DropdownMenuItem from "./item.svelte";
import DropdownMenuLabel from "./label.svelte";
import DropdownMenuRadioItem from "./radio-item.svelte";
import DropdownMenuSubContent from "./sub-content.svelte";
import DropdownMenuSubTrigger from "./sub-trigger.svelte";

export {
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
};

/**
 * The dropdown menu root. Also carries the root (`DropdownMenu.Root`) and the parts as static
 * members (`DropdownMenu.Trigger`, `DropdownMenu.Content`, `DropdownMenu.Group`,
 * `DropdownMenu.Label`, `DropdownMenu.Item`, `DropdownMenu.CheckboxItem`,
 * `DropdownMenu.RadioGroup`, `DropdownMenu.RadioItem`, `DropdownMenu.Separator`,
 * `DropdownMenu.Shortcut`, `DropdownMenu.Sub`, `DropdownMenu.SubTrigger`,
 * `DropdownMenu.SubContent`). `Content`, `Label`, `Item`, `CheckboxItem`, `RadioItem`,
 * `SubTrigger`, and `SubContent` are the sugar parts, like the flat exports.
 */
export const DropdownMenu = Object.assign(DropdownMenuComponent, {
  Root: DropdownMenuRoot,
  Trigger: DropdownMenuTrigger,
  Content: DropdownMenuContent,
  Group: DropdownMenuGroup,
  Label: DropdownMenuLabel,
  Item: DropdownMenuItem,
  CheckboxItem: DropdownMenuCheckboxItem,
  RadioGroup: DropdownMenuRadioGroup,
  RadioItem: DropdownMenuRadioItem,
  Separator: DropdownMenuSeparator,
  Shortcut: DropdownMenuShortcut,
  Sub: DropdownMenuSub,
  SubTrigger: DropdownMenuSubTrigger,
  SubContent: DropdownMenuSubContent,
});

export { useDropdownMenu } from "@kimak/headless-svelte/dropdown-menu";
export type {
  DropdownMenuGroupProps,
  DropdownMenuRadioGroupProps,
  DropdownMenuRootProps as DropdownMenuProps,
  DropdownMenuSeparatorProps,
  DropdownMenuShortcutProps,
  DropdownMenuSubProps,
  DropdownMenuTriggerProps,
} from "@kimak/headless-svelte/dropdown-menu";
export type { DropdownMenuCheckboxItemProps } from "./checkbox-item.svelte";
export type { DropdownMenuContentProps } from "./content.svelte";
export type { DropdownMenuItemProps } from "./item.svelte";
export type { DropdownMenuLabelProps } from "./label.svelte";
export type { DropdownMenuRadioItemProps } from "./radio-item.svelte";
export type { DropdownMenuSubContentProps } from "./sub-content.svelte";
export type { DropdownMenuSubTriggerProps } from "./sub-trigger.svelte";
export {
  dropdownMenuCheckboxItemAttrs,
  dropdownMenuContentAttrs,
  dropdownMenuGroupAttrs,
  dropdownMenuItemAttrs,
  dropdownMenuItemIndicatorAttrs,
  dropdownMenuItemVariants,
  dropdownMenuLabelAttrs,
  dropdownMenuRadioItemAttrs,
  dropdownMenuSeparatorAttrs,
  dropdownMenuShortcutAttrs,
  dropdownMenuSubContentAttrs,
  dropdownMenuSubTriggerAttrs,
  type DropdownMenuInsetAttrs,
  type DropdownMenuInsetInput,
  type DropdownMenuItemAttrs,
  type DropdownMenuItemAttrsInput,
  type DropdownMenuItemVariant,
} from "./dropdown-menu-attrs.js";
