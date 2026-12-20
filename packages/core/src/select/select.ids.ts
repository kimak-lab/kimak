import { selectAnatomy, type SelectPart } from "@kimak/spec";
import { createIds, createItemId } from "../platform/ids.js";

/** The id a select without an `id` uses as the base of its part ids. */
const DEFAULT_ID = "select";

/** The props the id helpers read. */
interface SelectIdProps {
  id?: string | undefined;
  ids?: Partial<Record<string, string>> | undefined;
}

/**
 * The id of every select part that has one. The trigger carries the component `id` itself, so a
 * `<label for>` reaches the control; every other part is `<id>:<part>`, unless `ids` overrides
 * it. Items, item texts, and group labels take their id from their value or from the adapter.
 *
 * @example
 * ```ts
 * getSelectIds({ id: "fruit" }).trigger; // "fruit"
 * getSelectIds({ id: "fruit" }).content; // "fruit:content"
 * ```
 */
export function getSelectIds(props: SelectIdProps): Record<SelectPart, string> {
  const id = props.id ?? DEFAULT_ID;
  return { ...createIds(id, selectAnatomy.parts), trigger: id, ...props.ids } as Record<
    SelectPart,
    string
  >;
}

/**
 * The id of the item with `value`: `<id>:item:<value>`. It is built from the component `id`, not
 * from `ids.trigger`, which a field may replace.
 */
export function getSelectItemId(props: SelectIdProps, value: string): string {
  return createItemId(props.id ?? DEFAULT_ID, "item", value);
}

/** The id of the text of the item with `value`: `<id>:item-text:<value>`. */
export function getSelectItemTextId(props: SelectIdProps, value: string): string {
  return createItemId(props.id ?? DEFAULT_ID, "item-text", value);
}
