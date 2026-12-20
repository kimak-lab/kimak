import {
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxList,
  ComboboxRoot,
  ComboboxSeparator,
} from "@kimak/headless-svelte/combobox";
import ComboboxComponent from "./combobox.svelte";
import ComboboxContent from "./content.svelte";
import ComboboxInput from "./input.svelte";
import ComboboxItem from "./item.svelte";

export {
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
};
export { ComboboxList, ComboboxSeparator };

/**
 * The combobox root. Also carries the root (`Combobox.Root`) and the parts as static members
 * (`Combobox.Input`, `Combobox.Content`, `Combobox.List`, `Combobox.Item`, `Combobox.Empty`,
 * `Combobox.Group`, `Combobox.Label`, `Combobox.Separator`). `Input`, `Content`, and `Item` are
 * the sugar parts, like the flat exports.
 */
export const Combobox = Object.assign(ComboboxComponent, {
  Root: ComboboxRoot,
  Input: ComboboxInput,
  Content: ComboboxContent,
  List: ComboboxList,
  Item: ComboboxItem,
  Empty: ComboboxEmpty,
  Group: ComboboxGroup,
  Label: ComboboxLabel,
  Separator: ComboboxSeparator,
});

export {
  ComboboxClear,
  ComboboxControl,
  ComboboxItemIndicator,
  ComboboxItemText,
  ComboboxPortal,
  ComboboxPositioner,
  ComboboxRoot,
  ComboboxTrigger,
  createComboboxFilter,
  filterComboboxItems,
  useCombobox,
  useComboboxItems,
} from "@kimak/headless-svelte/combobox";
export type {
  ComboboxClearProps,
  ComboboxControlProps,
  ComboboxEmptyProps,
  ComboboxFilter,
  ComboboxFilterOptions,
  ComboboxGroupProps,
  ComboboxItemData,
  ComboboxItemFilter,
  ComboboxItemIndicatorProps,
  ComboboxItemRenderer,
  ComboboxItemTextProps,
  ComboboxLabelProps,
  ComboboxListProps,
  ComboboxPortalProps,
  ComboboxPositionerProps,
  ComboboxRootProps,
  ComboboxSeparatorProps,
  ComboboxTriggerProps,
} from "@kimak/headless-svelte/combobox";
export type { ComboboxProps } from "./combobox.svelte";
export type { ComboboxContentProps } from "./content.svelte";
export type { ComboboxInputProps } from "./input.svelte";
export type { ComboboxItemProps } from "./item.svelte";
export {
  comboboxClearAttrs,
  comboboxContentAttrs,
  comboboxControlAttrs,
  comboboxEmptyAttrs,
  comboboxGroupAttrs,
  comboboxInputAttrs,
  comboboxItemAttrs,
  comboboxItemIndicatorAttrs,
  comboboxItemTextAttrs,
  comboboxLabelAttrs,
  comboboxListAttrs,
  comboboxPositionerAttrs,
  comboboxSeparatorAttrs,
  comboboxSizes,
  comboboxTriggerAttrs,
  type ComboboxSize,
} from "./combobox-attrs.js";
