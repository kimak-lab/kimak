import { RadioGroupIndicator, RadioGroupItem, RadioGroupRoot } from "./radio-group.js";

export {
  RadioGroupIndicator,
  RadioGroupItem,
  RadioGroupRoot,
  useRadioGroup,
  type RadioGroupHiddenInputProps,
  type RadioGroupIndicatorProps,
  type RadioGroupItemProps,
  type RadioGroupRootProps,
} from "./radio-group.js";
export { radioGroupAnatomy } from "@kimak/spec";

/**
 * The radio group parts as one namespace: `RadioGroup.Root`, `RadioGroup.Item`,
 * `RadioGroup.Indicator`. Each item also renders its hidden input; pass its props through the
 * item's `hiddenInputProps`. The flat names (`RadioGroupItem`) are the same components.
 */
export const RadioGroup = {
  Root: RadioGroupRoot,
  Item: RadioGroupItem,
  Indicator: RadioGroupIndicator,
};
