import RadioGroupIndicator from "./indicator.svelte";
import RadioGroupItem from "./item.svelte";
import RadioGroupRoot from "./root.svelte";

export { RadioGroupIndicator, RadioGroupItem, RadioGroupRoot };

/**
 * The radio group parts as one namespace: `RadioGroup.Root`, `RadioGroup.Item`,
 * `RadioGroup.Indicator`. Each item also renders its hidden input; pass its props through the
 * item's `hiddenInputProps`.
 */
export const RadioGroup = {
  Root: RadioGroupRoot,
  Item: RadioGroupItem,
  Indicator: RadioGroupIndicator,
};

export { useRadioGroup } from "./context.js";
export type {
  RadioGroupHiddenInputProps,
  RadioGroupIndicatorProps,
  RadioGroupItemProps,
  RadioGroupRootProps,
} from "./types.js";
export { radioGroupAnatomy } from "@kimak/spec";
