import {
  ComboboxClear,
  ComboboxContent,
  ComboboxControl,
  ComboboxInput,
  ComboboxPortal,
  ComboboxPositioner,
  ComboboxRoot,
  ComboboxTrigger,
} from "./combobox.js";
import {
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxItemText,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
} from "./combobox-items.js";

export {
  ComboboxClear,
  ComboboxContent,
  ComboboxControl,
  ComboboxInput,
  ComboboxPortal,
  ComboboxPositioner,
  ComboboxRoot,
  ComboboxTrigger,
  type ComboboxClearProps,
  type ComboboxContentProps,
  type ComboboxControlProps,
  type ComboboxHiddenInputProps,
  type ComboboxInputProps,
  type ComboboxPortalProps,
  type ComboboxPositionerProps,
  type ComboboxRootProps,
  type ComboboxTriggerProps,
} from "./combobox.js";
export {
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxItemText,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  type ComboboxEmptyProps,
  type ComboboxGroupProps,
  type ComboboxItemIndicatorProps,
  type ComboboxItemProps,
  type ComboboxItemRenderer,
  type ComboboxItemTextProps,
  type ComboboxLabelProps,
  type ComboboxListProps,
  type ComboboxSeparatorProps,
} from "./combobox-items.js";
export { useComboboxService } from "./context.js";
export { useCombobox } from "./use-combobox-api.js";
export { useComboboxItems, type ComboboxItemFilter } from "./use-combobox-items.js";
export { comboboxAnatomy } from "@kimak/spec";
// The filter helpers travel with the combobox, so a consumer (and the sugar package, which does
// not depend on core) reaches them from one place.
export {
  createComboboxFilter,
  filterComboboxItems,
  type ComboboxFilter,
  type ComboboxFilterOptions,
  type ComboboxItemData,
} from "@kimak/core";

/**
 * The combobox parts as one namespace: `Combobox.Root`, `Combobox.Control`, `Combobox.Input`,
 * `Combobox.Trigger`, `Combobox.Clear`, `Combobox.Portal`, `Combobox.Positioner`,
 * `Combobox.Content`, `Combobox.List`, `Combobox.Item`, `Combobox.ItemText`,
 * `Combobox.ItemIndicator`, `Combobox.Empty`, `Combobox.Group`, `Combobox.Label`,
 * `Combobox.Separator`. The input also renders the hidden inputs; pass the main one's props
 * through `hiddenInputProps`.
 *
 * Assembled here, outside the `"use client"` modules, so the members are client references
 * that Server Components can render too. The flat names (`ComboboxInput`) are the same
 * components.
 */
export const Combobox = {
  Root: ComboboxRoot,
  Control: ComboboxControl,
  Input: ComboboxInput,
  Trigger: ComboboxTrigger,
  Clear: ComboboxClear,
  Portal: ComboboxPortal,
  Positioner: ComboboxPositioner,
  Content: ComboboxContent,
  List: ComboboxList,
  Item: ComboboxItem,
  ItemText: ComboboxItemText,
  ItemIndicator: ComboboxItemIndicator,
  Empty: ComboboxEmpty,
  Group: ComboboxGroup,
  Label: ComboboxLabel,
  Separator: ComboboxSeparator,
};
