import { contextMenuAnatomy, type ContextMenuPart } from "@kimak/spec";
import { createIds } from "../platform/ids.js";

/**
 * The id of every context menu part that has one. There is no root element, so each id is
 * `<id>:<part>`, unless `ids` overrides it. The id defaults to `"context-menu"`. Items, group
 * labels, and the other parts that repeat take their id from the adapter, one per element.
 *
 * A submenu has its own ids, derived from its own `id`: its `sub-trigger`, `sub-positioner`, and
 * `sub-content` are the ones that are rendered.
 *
 * @example
 * ```ts
 * getContextMenuIds({ id: "page" }).content; // "page:content"
 * ```
 */
export function getContextMenuIds(props: {
  id?: string | undefined;
  ids?: Partial<Record<string, string>> | undefined;
}): Record<ContextMenuPart, string> {
  return {
    ...createIds(props.id ?? contextMenuAnatomy.name, contextMenuAnatomy.parts),
    ...props.ids,
  } as Record<ContextMenuPart, string>;
}
