import {
  ContextMenuContent,
  ContextMenuPortal,
  ContextMenuPositioner,
  ContextMenuRoot,
  ContextMenuTrigger,
} from "./context-menu.js";
import {
  ContextMenuCheckboxItem,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuItemIndicator,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
} from "./context-menu-items.js";
import {
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubPositioner,
  ContextMenuSubTrigger,
} from "./context-menu-sub.js";

export {
  ContextMenuContent,
  ContextMenuPortal,
  ContextMenuPositioner,
  ContextMenuRoot,
  ContextMenuTrigger,
  type ContextMenuContentProps,
  type ContextMenuPortalProps,
  type ContextMenuPositionerProps,
  type ContextMenuRootProps,
  type ContextMenuTriggerProps,
} from "./context-menu.js";
export {
  ContextMenuCheckboxItem,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuItemIndicator,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  type ContextMenuCheckboxItemProps,
  type ContextMenuGroupProps,
  type ContextMenuItemIndicatorProps,
  type ContextMenuItemProps,
  type ContextMenuLabelProps,
  type ContextMenuRadioGroupProps,
  type ContextMenuRadioItemProps,
  type ContextMenuSeparatorProps,
  type ContextMenuShortcutProps,
} from "./context-menu-items.js";
export {
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubPositioner,
  ContextMenuSubTrigger,
  type ContextMenuSubContentProps,
  type ContextMenuSubPositionerProps,
  type ContextMenuSubProps,
  type ContextMenuSubTriggerProps,
} from "./context-menu-sub.js";
export { useContextMenuService } from "./context.js";
export { useContextMenu } from "./use-context-menu-api.js";
export { contextMenuAnatomy } from "@kimak/spec";

/**
 * The context menu parts as one namespace: `ContextMenu.Root`, `ContextMenu.Trigger`,
 * `ContextMenu.Portal`, `ContextMenu.Positioner`, `ContextMenu.Content`, `ContextMenu.Item`,
 * `ContextMenu.CheckboxItem`, `ContextMenu.RadioGroup`, `ContextMenu.RadioItem`,
 * `ContextMenu.ItemIndicator`, `ContextMenu.Group`, `ContextMenu.Label`,
 * `ContextMenu.Separator`, `ContextMenu.Shortcut`, `ContextMenu.Sub`, `ContextMenu.SubTrigger`,
 * `ContextMenu.SubPositioner`, `ContextMenu.SubContent`.
 *
 * Assembled here, outside the `"use client"` modules, so the members are client references
 * that Server Components can render too. The flat names (`ContextMenuTrigger`) are the same
 * components.
 */
export const ContextMenu = {
  Root: ContextMenuRoot,
  Trigger: ContextMenuTrigger,
  Portal: ContextMenuPortal,
  Positioner: ContextMenuPositioner,
  Content: ContextMenuContent,
  Item: ContextMenuItem,
  CheckboxItem: ContextMenuCheckboxItem,
  RadioGroup: ContextMenuRadioGroup,
  RadioItem: ContextMenuRadioItem,
  ItemIndicator: ContextMenuItemIndicator,
  Group: ContextMenuGroup,
  Label: ContextMenuLabel,
  Separator: ContextMenuSeparator,
  Shortcut: ContextMenuShortcut,
  Sub: ContextMenuSub,
  SubTrigger: ContextMenuSubTrigger,
  SubPositioner: ContextMenuSubPositioner,
  SubContent: ContextMenuSubContent,
};
