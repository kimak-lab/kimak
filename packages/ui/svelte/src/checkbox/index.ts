import { CheckboxIndicator, CheckboxRoot } from "@kimak/headless-svelte/checkbox";
import CheckboxComponent from "./checkbox.svelte";

export { CheckboxIndicator, CheckboxRoot };

/**
 * A checkbox in one tag: root, indicator, and hidden input. Also carries the headless parts as
 * static members (`Checkbox.Root`, `Checkbox.Indicator`), the same components as the flat names,
 * for a custom layout.
 */
export const Checkbox = Object.assign(CheckboxComponent, {
  Root: CheckboxRoot,
  Indicator: CheckboxIndicator,
});

export { useCheckbox } from "@kimak/headless-svelte/checkbox";
export type {
  CheckboxCheckedState,
  CheckboxHiddenInputProps,
  CheckboxIndicatorProps,
  CheckboxRootProps,
} from "@kimak/headless-svelte/checkbox";
export type { CheckboxProps } from "./checkbox.svelte";
