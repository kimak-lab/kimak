import ComboboxClear from "./clear.svelte";
import ComboboxContent from "./content.svelte";
import ComboboxControl from "./control.svelte";
import ComboboxEmpty from "./empty.svelte";
import ComboboxGroup from "./group.svelte";
import ComboboxInput from "./input.svelte";
import ComboboxItemIndicator from "./item-indicator.svelte";
import ComboboxItemText from "./item-text.svelte";
import ComboboxItem from "./item.svelte";
import ComboboxLabel from "./label.svelte";
import ComboboxList from "./list.svelte";
import ComboboxPortal from "./portal.svelte";
import ComboboxPositioner from "./positioner.svelte";
import ComboboxRoot from "./root.svelte";
import ComboboxSeparator from "./separator.svelte";
import ComboboxTrigger from "./trigger.svelte";

export {
  ComboboxClear,
  ComboboxContent,
  ComboboxControl,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxItemText,
  ComboboxLabel,
  ComboboxList,
  ComboboxPortal,
  ComboboxPositioner,
  ComboboxRoot,
  ComboboxSeparator,
  ComboboxTrigger,
};

/**
 * The combobox parts as one namespace: `Combobox.Root`, `Combobox.Control`, `Combobox.Input`,
 * `Combobox.Trigger`, `Combobox.Clear`, `Combobox.Portal`, `Combobox.Positioner`,
 * `Combobox.Content`, `Combobox.List`, `Combobox.Item`, `Combobox.ItemText`,
 * `Combobox.ItemIndicator`, `Combobox.Empty`, `Combobox.Group`, `Combobox.Label`,
 * `Combobox.Separator`. The input also renders the hidden inputs; pass the main one's props
 * through `hiddenInputProps`. The flat names (`ComboboxInput`) are the same components.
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

export { useCombobox, useComboboxService, type SvelteComboboxApi } from "./context.js";
export type {
  ComboboxClearProps,
  ComboboxContentProps,
  ComboboxControlProps,
  ComboboxEmptyProps,
  ComboboxGroupProps,
  ComboboxHiddenInputProps,
  ComboboxInputProps,
  ComboboxItemIndicatorProps,
  ComboboxItemProps,
  ComboboxItemRenderer,
  ComboboxItemTextProps,
  ComboboxLabelProps,
  ComboboxListProps,
  ComboboxPortalProps,
  ComboboxPositionerProps,
  ComboboxRootProps,
  ComboboxSeparatorProps,
  ComboboxTriggerProps,
} from "./types.js";
export { useComboboxItems, type ComboboxItemFilter } from "./use-combobox-items.svelte.js";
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
