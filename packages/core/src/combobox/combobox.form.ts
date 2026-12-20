/**
 * The text the main hidden input holds for `value`: the selected value without `multiple`, and
 * the selected values joined by a comma with it. The joined text is never submitted (the main
 * input has no `name` with `multiple`): it only makes the input empty or not for `required`, and
 * changes with every selection so a user change can be reported as a native `input` event.
 *
 * @example
 * ```ts
 * getComboboxHiddenValue(["apple"], false); // "apple"
 * getComboboxHiddenValue(["apple", "pear"], true); // "apple,pear"
 * ```
 */
export function getComboboxHiddenValue(value: readonly string[], multiple: boolean): string {
  return multiple ? value.join(",") : (value[0] ?? "");
}
