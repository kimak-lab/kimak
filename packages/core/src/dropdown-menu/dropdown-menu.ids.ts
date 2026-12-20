import { dropdownMenuAnatomy, type DropdownMenuPart } from "@kimak/spec";
import { createIds } from "../platform/ids.js";
import { dropdownMenuVariant, type DropdownMenuVariant } from "./dropdown-menu.variant.js";

/**
 * The id of every dropdown menu part that has one. There is no root element, so each id is
 * `<id>:<part>`, unless `ids` overrides it. The id defaults to the variant's `data-scope`
 * (`"dropdown-menu"`). Items, group labels, and the other parts that repeat take their id from
 * the adapter, one per element.
 *
 * A submenu has its own ids, derived from its own `id`: its `sub-trigger`, `sub-positioner`, and
 * `sub-content` are the ones that are rendered.
 *
 * @example
 * ```ts
 * getDropdownMenuIds({ id: "file" }).content; // "file:content"
 * ```
 */
export function getDropdownMenuIds(
  props: { id?: string | undefined; ids?: Partial<Record<string, string>> | undefined },
  variant: DropdownMenuVariant = dropdownMenuVariant,
): Record<DropdownMenuPart, string> {
  const scope = variant.anatomy.content.attrs()["data-scope"];
  return {
    ...createIds(props.id ?? scope, dropdownMenuAnatomy.parts),
    ...props.ids,
  } as Record<DropdownMenuPart, string>;
}
