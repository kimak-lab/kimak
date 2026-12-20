import { getSelectValue } from "./select.machine.js";
import type { SelectContext, SelectProps } from "./select.types.js";

/**
 * The label the trigger shows for the selected value, or `null` while nothing is selected. In
 * this order:
 *
 * 1. the label given for the value in the `items` prop;
 * 2. the text of the item as last seen in the DOM, which outlives the list;
 * 3. the value itself.
 *
 * @example
 * ```ts
 * getSelectValueLabel(context, { items: [{ value: "us", label: "United States" }], value: "us" });
 * // "United States"
 * ```
 */
export function getSelectValueLabel(context: SelectContext, props: SelectProps): string | null {
  const value = getSelectValue(context, props);
  if (value === "") return null;
  const item = props.items?.find((candidate) => candidate.value === value);
  if (item) return item.label;
  return context.itemTexts.get(value) ?? value;
}
