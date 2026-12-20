import { RadioGroupIndicator, RadioGroupRoot } from "@kimak/headless-svelte/radio-group";
import RadioGroupItem from "./radio-group-item.svelte";
import RadioGroupComponent from "./radio-group.svelte";

export { RadioGroupIndicator, RadioGroupItem, RadioGroupRoot };

/**
 * A radio group: the headless root. Also carries the root (`RadioGroup.Root`), the sugar item
 * with its indicator bundled (`RadioGroup.Item`, the same component as the flat
 * `RadioGroupItem`), and the headless indicator (`RadioGroup.Indicator`) as static members.
 */
export const RadioGroup = Object.assign(RadioGroupComponent, {
  Root: RadioGroupRoot,
  Item: RadioGroupItem,
  Indicator: RadioGroupIndicator,
});

export { useRadioGroup } from "@kimak/headless-svelte/radio-group";
export type {
  RadioGroupHiddenInputProps,
  RadioGroupIndicatorProps,
  RadioGroupRootProps,
} from "@kimak/headless-svelte/radio-group";
export type { RadioGroupProps } from "./radio-group.svelte";
export type { RadioGroupItemProps } from "./radio-group-item.svelte";
