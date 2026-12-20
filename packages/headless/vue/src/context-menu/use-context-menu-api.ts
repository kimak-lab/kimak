import { connectContextMenu, type ContextMenuApi } from "@kimak/core";
import { selectShell } from "../dropdown-menu/use-dropdown-menu-api.js";
import type { DropdownMenuContext } from "../dropdown-menu/context.js";
import { normalizeProps, type VuePropTypes } from "../normalize-props.js";
import { tracked } from "../use-machine.js";
import { useSelector } from "../use-selector.js";
import { useContextMenuContext } from "./context.js";

/**
 * Returns the api getter of the area the menu opens from. The getter depends on everything the
 * area is built from (the open state, the ids, `dir`) but not on the highlight, and it connects
 * the plain service, so moving the highlight does not re-render the area.
 *
 * @param context - The context of the nearest menu.
 */
export function useContextMenuTriggerApi(
  context: DropdownMenuContext,
): () => ContextMenuApi<VuePropTypes> {
  const { service } = context;
  const shell = useSelector(service, selectShell);
  return () => {
    void shell.value;
    return connectContextMenu(service, normalizeProps);
  };
}

/**
 * Returns a getter for the api of the nearest menu or submenu (`open`, `anchorPoint`,
 * `highlightedId`, `setOpen`, `side`, `align`, and the part prop getters). A read in a render
 * function or `computed` stays reactive and re-runs on every change, highlight moves included.
 * Inside a `ContextMenuSub` it is the api of the submenu. `setOpen(true, { point })` opens the
 * menu at a point from code, and moves it while it is open. Parts do not use it: they subscribe
 * to what they render.
 *
 * @example
 * ```ts
 * const getMenu = useContextMenu();
 * return () => h("output", getMenu().open ? "Open" : "Closed");
 * ```
 */
export function useContextMenu(): () => ContextMenuApi<VuePropTypes> {
  const { service } = useContextMenuContext();
  return () => connectContextMenu(tracked(service), normalizeProps);
}
