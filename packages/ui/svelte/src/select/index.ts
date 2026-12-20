import {
  SelectGroup,
  SelectLabel,
  SelectRoot,
  SelectSeparator,
  SelectValue,
} from "@kimak/headless-svelte/select";
import SelectContent from "./content.svelte";
import SelectItem from "./item.svelte";
import SelectComponent from "./select.svelte";
import SelectTrigger from "./trigger.svelte";

export {
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
};

/**
 * The select root. Also carries the root (`Select.Root`) and the parts as static members
 * (`Select.Trigger`, `Select.Value`, `Select.Content`, `Select.Group`, `Select.Label`,
 * `Select.Item`, `Select.Separator`). `Trigger`, `Content`, and `Item` are the sugar parts, like
 * the flat exports.
 */
export const Select = Object.assign(SelectComponent, {
  Root: SelectRoot,
  Trigger: SelectTrigger,
  Value: SelectValue,
  Content: SelectContent,
  Group: SelectGroup,
  Label: SelectLabel,
  Item: SelectItem,
  Separator: SelectSeparator,
});

export {
  SelectIcon,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectPositioner,
  SelectRoot,
  useSelect,
} from "@kimak/headless-svelte/select";
export type {
  SelectGroupProps,
  SelectIconProps,
  SelectItemIndicatorProps,
  SelectItemProps,
  SelectItemTextProps,
  SelectLabelProps,
  SelectPortalProps,
  SelectPositionerProps,
  SelectRootProps,
  SelectRootProps as SelectProps,
  SelectSeparatorProps,
  SelectValueProps,
} from "@kimak/headless-svelte/select";
export type { SelectContentProps } from "./content.svelte";
export type { SelectTriggerProps } from "./trigger.svelte";
export {
  selectContentAttrs,
  selectGroupAttrs,
  selectIconAttrs,
  selectItemAttrs,
  selectItemIndicatorAttrs,
  selectItemTextAttrs,
  selectLabelAttrs,
  selectPositionerAttrs,
  selectSeparatorAttrs,
  selectSizes,
  selectTriggerAttrs,
  selectValueAttrs,
  type SelectSize,
} from "./select-attrs.js";
