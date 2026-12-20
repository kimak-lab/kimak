import SelectContent from "./content.svelte";
import SelectGroup from "./group.svelte";
import SelectIcon from "./icon.svelte";
import SelectItemIndicator from "./item-indicator.svelte";
import SelectItemText from "./item-text.svelte";
import SelectItem from "./item.svelte";
import SelectLabel from "./label.svelte";
import SelectPortal from "./portal.svelte";
import SelectPositioner from "./positioner.svelte";
import SelectRoot from "./root.svelte";
import SelectSeparator from "./separator.svelte";
import SelectTrigger from "./trigger.svelte";
import SelectValue from "./value.svelte";

export {
  SelectContent,
  SelectGroup,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPortal,
  SelectPositioner,
  SelectRoot,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
};

/**
 * The select parts as one namespace: `Select.Root`, `Select.Trigger`, `Select.Value`,
 * `Select.Icon`, `Select.Portal`, `Select.Positioner`, `Select.Content`, `Select.Item`,
 * `Select.ItemText`, `Select.ItemIndicator`, `Select.Group`, `Select.Label`, `Select.Separator`.
 * The trigger also renders the hidden input; pass its props through `hiddenInputProps`.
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

export { useSelect, useSelectService, type SvelteSelectApi } from "./context.js";
export type {
  SelectContentProps,
  SelectGroupProps,
  SelectHiddenInputProps,
  SelectIconProps,
  SelectItemIndicatorProps,
  SelectItemProps,
  SelectItemTextProps,
  SelectLabelProps,
  SelectPortalProps,
  SelectPositionerProps,
  SelectRootProps,
  SelectSeparatorProps,
  SelectTriggerProps,
  SelectValueProps,
} from "./types.js";
export { selectAnatomy } from "@kimak/spec";
