import { comboboxAnatomy, type ComboboxPart } from "@kimak/spec";
import { createIds, createItemId } from "../platform/ids.js";

/** The id a combobox without an `id` uses as the base of its part ids. */
const DEFAULT_ID = "combobox";

/** The props the id helpers read. */
interface ComboboxIdProps {
  id?: string | undefined;
  ids?: Partial<Record<string, string>> | undefined;
}

/**
 * The id of every combobox part that has one. The input carries the component `id` itself, so a
 * `<label for>` reaches the control; every other part is `<id>:<part>`, unless `ids` overrides
 * it. Items, item texts, and group labels take their id from their value or from the adapter.
 *
 * @example
 * ```ts
 * getComboboxIds({ id: "fruit" }).input; // "fruit"
 * getComboboxIds({ id: "fruit" }).list; // "fruit:list"
 * ```
 */
export function getComboboxIds(props: ComboboxIdProps): Record<ComboboxPart, string> {
  const id = props.id ?? DEFAULT_ID;
  return { ...createIds(id, comboboxAnatomy.parts), input: id, ...props.ids } as Record<
    ComboboxPart,
    string
  >;
}

/**
 * The id of the item with `value`: `<id>:item:<value>`. It is built from the component `id`, not
 * from `ids.input`, which a field may replace.
 */
export function getComboboxItemId(props: ComboboxIdProps, value: string): string {
  return createItemId(props.id ?? DEFAULT_ID, "item", value);
}

/** The id of the text of the item with `value`: `<id>:item-text:<value>`. */
export function getComboboxItemTextId(props: ComboboxIdProps, value: string): string {
  return createItemId(props.id ?? DEFAULT_ID, "item-text", value);
}
