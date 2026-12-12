import { CheckboxIndicator, CheckboxRoot } from "./checkbox.js";

export {
  CheckboxIndicator,
  CheckboxRoot,
  useCheckbox,
  type CheckboxHiddenInputProps,
  type CheckboxIndicatorProps,
  type CheckboxRootProps,
} from "./checkbox.js";
export { checkboxAnatomy, type CheckboxCheckedState } from "@kimak/spec";

/**
 * The checkbox parts as one namespace: `Checkbox.Root`, `Checkbox.Indicator`. The root also
 * renders the hidden input; pass its props through `hiddenInputProps`. The flat names
 * (`CheckboxRoot`) are the same components.
 */
export const Checkbox = {
  Root: CheckboxRoot,
  Indicator: CheckboxIndicator,
};
