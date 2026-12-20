import ContextMenuCheckboxItem from "./checkbox-item.svelte";
import ContextMenuContent from "./content.svelte";
import ContextMenuGroup from "./group.svelte";
import ContextMenuItemIndicator from "./item-indicator.svelte";
import ContextMenuItem from "./item.svelte";
import ContextMenuLabel from "./label.svelte";
import ContextMenuPortal from "./portal.svelte";
import ContextMenuPositioner from "./positioner.svelte";
import ContextMenuRadioGroup from "./radio-group.svelte";
import ContextMenuRadioItem from "./radio-item.svelte";
import ContextMenuRoot from "./root.svelte";
import ContextMenuSeparator from "./separator.svelte";
import ContextMenuShortcut from "./shortcut.svelte";
import ContextMenuSubContent from "./sub-content.svelte";
import ContextMenuSubPositioner from "./sub-positioner.svelte";
import ContextMenuSubTrigger from "./sub-trigger.svelte";
import ContextMenuSub from "./sub.svelte";
import ContextMenuTrigger from "./trigger.svelte";

export {
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuItemIndicator,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuPositioner,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuRoot,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubPositioner,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
};

/**
 * The context menu parts as one namespace: `ContextMenu.Root`, `ContextMenu.Trigger`,
 * `ContextMenu.Portal`, `ContextMenu.Positioner`, `ContextMenu.Content`, `ContextMenu.Item`,
 * `ContextMenu.CheckboxItem`, `ContextMenu.RadioGroup`, `ContextMenu.RadioItem`,
 * `ContextMenu.ItemIndicator`, `ContextMenu.Group`, `ContextMenu.Label`,
 * `ContextMenu.Separator`, `ContextMenu.Shortcut`, `ContextMenu.Sub`, `ContextMenu.SubTrigger`,
 * `ContextMenu.SubPositioner`, `ContextMenu.SubContent`.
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

export { useContextMenu, useContextMenuService, type SvelteContextMenuApi } from "./context.js";
export type {
  ContextMenuCheckboxItemProps,
  ContextMenuContentProps,
  ContextMenuGroupProps,
  ContextMenuItemIndicatorProps,
  ContextMenuItemProps,
  ContextMenuLabelProps,
  ContextMenuPortalProps,
  ContextMenuPositionerProps,
  ContextMenuRadioGroupProps,
  ContextMenuRadioItemProps,
  ContextMenuRootProps,
  ContextMenuSeparatorProps,
  ContextMenuShortcutProps,
  ContextMenuSubContentProps,
  ContextMenuSubPositionerProps,
  ContextMenuSubProps,
  ContextMenuSubTriggerProps,
  ContextMenuTriggerProps,
} from "./types.js";
export { contextMenuAnatomy } from "@kimak/spec";
