import CheckboxIndicator from "./indicator.svelte";
import CheckboxRoot from "./root.svelte";

export { CheckboxIndicator, CheckboxRoot };

/**
 * The checkbox parts as one namespace: `Checkbox.Root`, `Checkbox.Indicator`. The root also
 * renders the hidden input; pass its props through `hiddenInputProps`.
 */
export const Checkbox = {
  Root: CheckboxRoot,
  Indicator: CheckboxIndicator,
};

export { useCheckbox } from "./context.js";
export type {
  CheckboxHiddenInputProps,
  CheckboxIndicatorProps,
  CheckboxRootProps,
} from "./types.js";
export { checkboxAnatomy, type CheckboxCheckedState } from "@kimak/spec";
