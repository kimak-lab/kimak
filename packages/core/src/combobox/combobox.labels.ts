import { resolveControllable } from "../platform/controllable.js";
import type { ComboboxContext, ComboboxProps } from "./combobox.types.js";

/**
 * The label the input shows for `value`. In this order:
 *
 * 1. the label given for the value in the `items` prop;
 * 2. the text of the item as last seen in the DOM, which outlives the list;
 * 3. the value itself.
 *
 * @example
 * ```ts
 * getComboboxValueLabel(context, { items: [{ value: "us", label: "United States" }] }, "us");
 * // "United States"
 * ```
 */
export function getComboboxValueLabel(
  context: Pick<ComboboxContext, "itemTexts">,
  props: Pick<ComboboxProps, "items">,
  value: string,
): string {
  const item = props.items?.find((candidate) => candidate.value === value);
  if (item) return item.label;
  return context.itemTexts.get(value) ?? value;
}

/**
 * The text the input shows while it is not being edited: without `multiple` the label of the
 * selected value, or an empty string when nothing is selected; with `multiple` always an empty
 * string, because the input only holds the search text.
 */
export function getComboboxSettledText(context: ComboboxContext, props: ComboboxProps): string {
  if (props.multiple) return "";
  const [selected] = resolveControllable(props.value, context.value);
  return selected === undefined ? "" : getComboboxValueLabel(context, props, selected);
}
