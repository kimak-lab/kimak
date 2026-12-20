import {
  ContextMenuGroup,
  ContextMenuRadioGroup,
  ContextMenuRoot,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuTrigger,
} from "@kimak/headless-svelte/context-menu";
import ContextMenuCheckboxItem from "./checkbox-item.svelte";
import ContextMenuContent from "./content.svelte";
import ContextMenuComponent from "./context-menu.svelte";
import ContextMenuItem from "./item.svelte";
import ContextMenuLabel from "./label.svelte";
import ContextMenuRadioItem from "./radio-item.svelte";
import ContextMenuSubContent from "./sub-content.svelte";
import ContextMenuSubTrigger from "./sub-trigger.svelte";

export {
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
};

/**
 * The context menu root. Also carries the root (`ContextMenu.Root`) and the parts as static
 * members (`ContextMenu.Trigger`, `ContextMenu.Content`, `ContextMenu.Group`,
 * `ContextMenu.Label`, `ContextMenu.Item`, `ContextMenu.CheckboxItem`,
 * `ContextMenu.RadioGroup`, `ContextMenu.RadioItem`, `ContextMenu.Separator`,
 * `ContextMenu.Shortcut`, `ContextMenu.Sub`, `ContextMenu.SubTrigger`,
 * `ContextMenu.SubContent`). `Content`, `Label`, `Item`, `CheckboxItem`, `RadioItem`,
 * `SubTrigger`, and `SubContent` are the sugar parts, like the flat exports.
 */
export const ContextMenu = Object.assign(ContextMenuComponent, {
  Root: ContextMenuRoot,
  Trigger: ContextMenuTrigger,
  Content: ContextMenuContent,
  Group: ContextMenuGroup,
  Label: ContextMenuLabel,
  Item: ContextMenuItem,
  CheckboxItem: ContextMenuCheckboxItem,
  RadioGroup: ContextMenuRadioGroup,
  RadioItem: ContextMenuRadioItem,
  Separator: ContextMenuSeparator,
  Shortcut: ContextMenuShortcut,
  Sub: ContextMenuSub,
  SubTrigger: ContextMenuSubTrigger,
  SubContent: ContextMenuSubContent,
});

export { useContextMenu } from "@kimak/headless-svelte/context-menu";
export type {
  ContextMenuGroupProps,
  ContextMenuRadioGroupProps,
  ContextMenuRootProps as ContextMenuProps,
  ContextMenuSeparatorProps,
  ContextMenuShortcutProps,
  ContextMenuSubProps,
  ContextMenuTriggerProps,
} from "@kimak/headless-svelte/context-menu";
export type { ContextMenuCheckboxItemProps } from "./checkbox-item.svelte";
export type { ContextMenuContentProps } from "./content.svelte";
export type { ContextMenuItemProps } from "./item.svelte";
export type { ContextMenuLabelProps } from "./label.svelte";
export type { ContextMenuRadioItemProps } from "./radio-item.svelte";
export type { ContextMenuSubContentProps } from "./sub-content.svelte";
export type { ContextMenuSubTriggerProps } from "./sub-trigger.svelte";
export {
  contextMenuCheckboxItemAttrs,
  contextMenuContentAttrs,
  contextMenuGroupAttrs,
  contextMenuItemAttrs,
  contextMenuItemIndicatorAttrs,
  contextMenuItemVariants,
  contextMenuLabelAttrs,
  contextMenuRadioItemAttrs,
  contextMenuSeparatorAttrs,
  contextMenuShortcutAttrs,
  contextMenuSubContentAttrs,
  contextMenuSubTriggerAttrs,
  contextMenuTriggerAttrs,
  type ContextMenuInsetAttrs,
  type ContextMenuInsetInput,
  type ContextMenuItemAttrs,
  type ContextMenuItemAttrsInput,
  type ContextMenuItemVariant,
} from "./context-menu-attrs.js";
