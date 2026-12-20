import {
  DropdownMenuArrow,
  DropdownMenuContent,
  DropdownMenuPortal,
  DropdownMenuPositioner,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from "./dropdown-menu.js";
import {
  DropdownMenuCheckboxItem,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuItemIndicator,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
} from "./dropdown-menu-items.js";
import {
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubPositioner,
  DropdownMenuSubTrigger,
} from "./dropdown-menu-sub.js";

export {
  DropdownMenuArrow,
  DropdownMenuContent,
  DropdownMenuPortal,
  DropdownMenuPositioner,
  DropdownMenuRoot,
  DropdownMenuTrigger,
  type DropdownMenuArrowProps,
  type DropdownMenuContentProps,
  type DropdownMenuPortalProps,
  type DropdownMenuPositionerProps,
  type DropdownMenuRootProps,
  type DropdownMenuTriggerProps,
} from "./dropdown-menu.js";
export {
  DropdownMenuCheckboxItem,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuItemIndicator,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  type DropdownMenuCheckboxItemProps,
  type DropdownMenuGroupProps,
  type DropdownMenuItemIndicatorProps,
  type DropdownMenuItemProps,
  type DropdownMenuLabelProps,
  type DropdownMenuRadioGroupProps,
  type DropdownMenuRadioItemProps,
  type DropdownMenuSeparatorProps,
  type DropdownMenuShortcutProps,
} from "./dropdown-menu-items.js";
export {
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubPositioner,
  DropdownMenuSubTrigger,
  type DropdownMenuSubContentProps,
  type DropdownMenuSubPositionerProps,
  type DropdownMenuSubProps,
  type DropdownMenuSubTriggerProps,
} from "./dropdown-menu-sub.js";
export { useDropdownMenuService, useDropdownMenuVariant } from "./context.js";
export { useDropdownMenu } from "./use-dropdown-menu-api.js";
export { dropdownMenuAnatomy } from "@kimak/spec";

/**
 * The dropdown menu parts as one namespace: `DropdownMenu.Root`, `DropdownMenu.Trigger`,
 * `DropdownMenu.Portal`, `DropdownMenu.Positioner`, `DropdownMenu.Content`, `DropdownMenu.Arrow`,
 * `DropdownMenu.Item`, `DropdownMenu.CheckboxItem`, `DropdownMenu.RadioGroup`,
 * `DropdownMenu.RadioItem`, `DropdownMenu.ItemIndicator`, `DropdownMenu.Group`,
 * `DropdownMenu.Label`, `DropdownMenu.Separator`, `DropdownMenu.Shortcut`, `DropdownMenu.Sub`,
 * `DropdownMenu.SubTrigger`, `DropdownMenu.SubPositioner`, `DropdownMenu.SubContent`.
 *
 * Assembled here, outside the `"use client"` modules, so the members are client references
 * that Server Components can render too. The flat names (`DropdownMenuTrigger`) are the same
 * components.
 */
export const DropdownMenu = {
  Root: DropdownMenuRoot,
  Trigger: DropdownMenuTrigger,
  Portal: DropdownMenuPortal,
  Positioner: DropdownMenuPositioner,
  Content: DropdownMenuContent,
  Arrow: DropdownMenuArrow,
  Item: DropdownMenuItem,
  CheckboxItem: DropdownMenuCheckboxItem,
  RadioGroup: DropdownMenuRadioGroup,
  RadioItem: DropdownMenuRadioItem,
  ItemIndicator: DropdownMenuItemIndicator,
  Group: DropdownMenuGroup,
  Label: DropdownMenuLabel,
  Separator: DropdownMenuSeparator,
  Shortcut: DropdownMenuShortcut,
  Sub: DropdownMenuSub,
  SubTrigger: DropdownMenuSubTrigger,
  SubPositioner: DropdownMenuSubPositioner,
  SubContent: DropdownMenuSubContent,
};
