"use client";

import { connectContextMenu, type ContextMenuApi, type ContextMenuService } from "@kimak/core";
import { normalizeProps, type ReactPropTypes } from "../normalize-props.js";
import { selectShell } from "../dropdown-menu/use-dropdown-menu-api.js";
import { useSelector } from "../use-selector.js";
import { useSnapshot } from "../use-snapshot.js";
import { useContextMenuService } from "./context.js";

/**
 * Connects `service` for the area the menu opens from. It re-renders when anything the area is
 * built from changes (the open state, the ids, `dir`), but not when the highlight moves.
 */
export function useContextMenuTriggerApi(
  service: ContextMenuService,
): ContextMenuApi<ReactPropTypes> {
  useSelector(service, selectShell);
  return connectContextMenu(service, normalizeProps);
}

/**
 * Returns the api of the nearest menu or submenu (`open`, `anchorPoint`, `highlightedId`,
 * `setOpen`, `side`, `align`, and the part prop getters) and re-renders the caller on every
 * change, highlight moves included. Inside a `ContextMenuSub` it is the api of the submenu.
 * `setOpen(true, { point })` opens the menu at a point from code, and moves it while it is open.
 * Parts do not use it: they subscribe to what they render.
 *
 * @example
 * ```tsx
 * function Status() {
 *   const menu = useContextMenu();
 *   return <output>{menu.open ? "Open" : "Closed"}</output>;
 * }
 * ```
 */
export function useContextMenu(): ContextMenuApi<ReactPropTypes> {
  const service = useContextMenuService();
  useSnapshot(service);
  return connectContextMenu(service, normalizeProps);
}
