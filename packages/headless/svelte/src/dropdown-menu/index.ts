import DropdownMenuArrow from "./arrow.svelte";
import DropdownMenuCheckboxItem from "./checkbox-item.svelte";
import DropdownMenuContent from "./content.svelte";
import DropdownMenuGroup from "./group.svelte";
import DropdownMenuItemIndicator from "./item-indicator.svelte";
import DropdownMenuItem from "./item.svelte";
import DropdownMenuLabel from "./label.svelte";
import DropdownMenuPortal from "./portal.svelte";
import DropdownMenuPositioner from "./positioner.svelte";
import DropdownMenuRadioGroup from "./radio-group.svelte";
import DropdownMenuRadioItem from "./radio-item.svelte";
import DropdownMenuRoot from "./root.svelte";
import DropdownMenuSeparator from "./separator.svelte";
import DropdownMenuShortcut from "./shortcut.svelte";
import DropdownMenuSubContent from "./sub-content.svelte";
import DropdownMenuSubPositioner from "./sub-positioner.svelte";
import DropdownMenuSubTrigger from "./sub-trigger.svelte";
import DropdownMenuSub from "./sub.svelte";
import DropdownMenuTrigger from "./trigger.svelte";

export {
  DropdownMenuArrow,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuItemIndicator,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuPositioner,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubPositioner,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
};

/**
 * The dropdown menu parts as one namespace: `DropdownMenu.Root`, `DropdownMenu.Trigger`,
 * `DropdownMenu.Portal`, `DropdownMenu.Positioner`, `DropdownMenu.Content`, `DropdownMenu.Arrow`,
 * `DropdownMenu.Item`, `DropdownMenu.CheckboxItem`, `DropdownMenu.RadioGroup`,
 * `DropdownMenu.RadioItem`, `DropdownMenu.ItemIndicator`, `DropdownMenu.Group`,
 * `DropdownMenu.Label`, `DropdownMenu.Separator`, `DropdownMenu.Shortcut`, `DropdownMenu.Sub`,
 * `DropdownMenu.SubTrigger`, `DropdownMenu.SubPositioner`, `DropdownMenu.SubContent`.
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

export {
  useDropdownMenu,
  useDropdownMenuService,
  useDropdownMenuVariant,
  type SvelteDropdownMenuApi,
} from "./context.js";
export type {
  DropdownMenuArrowProps,
  DropdownMenuCheckboxItemProps,
  DropdownMenuContentProps,
  DropdownMenuGroupProps,
  DropdownMenuItemIndicatorProps,
  DropdownMenuItemProps,
  DropdownMenuLabelProps,
  DropdownMenuPortalProps,
  DropdownMenuPositionerProps,
  DropdownMenuRadioGroupProps,
  DropdownMenuRadioItemProps,
  DropdownMenuRootProps,
  DropdownMenuSeparatorProps,
  DropdownMenuShortcutProps,
  DropdownMenuSubContentProps,
  DropdownMenuSubPositionerProps,
  DropdownMenuSubProps,
  DropdownMenuSubTriggerProps,
  DropdownMenuTriggerProps,
} from "./types.js";
export { dropdownMenuAnatomy } from "@kimak/spec";
