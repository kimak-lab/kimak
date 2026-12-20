import { trackDropdownMenu } from "../dropdown-menu/dropdown-menu.effects.js";
import type { ContextMenuService } from "./context-menu.machine.js";
import { contextMenuVariant } from "./context-menu.variant.js";

/**
 * Behavior for an open context menu or submenu: the dropdown menu's (a dismissable layer,
 * positioning against the point the menu opened at, focus, and for a modal menu the scroll lock
 * and the inert page), plus the effects of the context menu variant. The content takes focus
 * with nothing highlighted, and focus returns to the element that had it before the menu
 * opened, because the area is not focusable. A secondary press on the area moves the open menu
 * instead of closing it, and the browser's own menu does not open over the menu.
 *
 * Call it once the positioner and content are mounted (a layout effect while open), on the
 * service of the menu that opened: the root's, or the submenu's own. Call the returned cleanup
 * when the menu closes or unmounts.
 *
 * @returns A cleanup function that stops every effect.
 *
 * @example
 * ```ts
 * const stop = trackContextMenu(service);
 * // when the menu closes
 * stop();
 * ```
 */
export function trackContextMenu(service: ContextMenuService): () => void {
  return trackDropdownMenu(service, contextMenuVariant);
}
