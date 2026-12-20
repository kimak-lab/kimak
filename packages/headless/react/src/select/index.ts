import {
  SelectContent,
  SelectIcon,
  SelectPortal,
  SelectPositioner,
  SelectRoot,
  SelectTrigger,
  SelectValue,
} from "./select.js";
import {
  SelectGroup,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectSeparator,
} from "./select-items.js";

export {
  SelectContent,
  SelectIcon,
  SelectPortal,
  SelectPositioner,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  type SelectContentProps,
  type SelectHiddenInputProps,
  type SelectIconProps,
  type SelectPortalProps,
  type SelectPositionerProps,
  type SelectRootProps,
  type SelectTriggerProps,
  type SelectValueProps,
} from "./select.js";
export {
  SelectGroup,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectSeparator,
  type SelectGroupProps,
  type SelectItemIndicatorProps,
  type SelectItemProps,
  type SelectItemTextProps,
  type SelectLabelProps,
  type SelectSeparatorProps,
} from "./select-items.js";
export { useSelectService } from "./context.js";
export { useSelect } from "./use-select-api.js";
export { selectAnatomy } from "@kimak/spec";

/**
 * The select parts as one namespace: `Select.Root`, `Select.Trigger`, `Select.Value`,
 * `Select.Icon`, `Select.Portal`, `Select.Positioner`, `Select.Content`, `Select.Item`,
 * `Select.ItemText`, `Select.ItemIndicator`, `Select.Group`, `Select.Label`, `Select.Separator`.
 * The trigger also renders the hidden input; pass its props through `hiddenInputProps`.
 *
 * Assembled here, outside the `"use client"` modules, so the members are client references
 * that Server Components can render too. The flat names (`SelectTrigger`) are the same
 * components.
 */
export const Select = {
  Root: SelectRoot,
  Trigger: SelectTrigger,
  Value: SelectValue,
  Icon: SelectIcon,
  Portal: SelectPortal,
  Positioner: SelectPositioner,
  Content: SelectContent,
  Item: SelectItem,
  ItemText: SelectItemText,
  ItemIndicator: SelectItemIndicator,
  Group: SelectGroup,
  Label: SelectLabel,
  Separator: SelectSeparator,
};
