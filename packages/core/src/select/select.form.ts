import type { SelectProps } from "./select.types.js";

/**
 * The value a text that a browser (autofill) or a form library wrote into the hidden input
 * stands for: an option of `items` with that value, else the option whose label equals the text
 * ignoring case. `null` when no option matches, so the text is not a value the select can hold.
 *
 * @example
 * ```ts
 * resolveSelectInputValue({ items: [{ value: "us", label: "United States" }] }, "united states"); // "us"
 * ```
 */
export function resolveSelectInputValue(
  props: Pick<SelectProps, "items">,
  text: string,
): string | null {
  const items = props.items ?? [];
  const byValue = items.find((item) => item.value === text);
  if (byValue) return byValue.value;
  const wanted = text.trim().toLowerCase();
  if (wanted === "") return null;
  return items.find((item) => item.label.trim().toLowerCase() === wanted)?.value ?? null;
}
