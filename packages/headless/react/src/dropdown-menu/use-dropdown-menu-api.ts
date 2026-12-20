"use client";

import { cloneElement, isValidElement, useCallback, useMemo } from "react";
import {
  connectDropdownMenu,
  dropdownMenuVariant,
  selectDropdownMenuItemState,
  trackDropdownMenu,
  type DropdownMenuApi,
  type DropdownMenuContext,
  type DropdownMenuProps as CoreDropdownMenuProps,
  type DropdownMenuService,
  type DropdownMenuVariant,
  type Snapshot,
} from "@kimak/core";
import { normalizeProps, type ReactPropTypes } from "../normalize-props.js";
import { useSelector } from "../use-selector.js";
import type { RenderProp } from "../use-render.js";
import { useSnapshot } from "../use-snapshot.js";
import { useDropdownMenuService, useDropdownMenuVariant } from "./context.js";

type MenuSnapshot = Snapshot<DropdownMenuContext, CoreDropdownMenuProps>;

/**
 * Everything the structural parts render from: the state of the menu except the highlight, and
 * the props except the callbacks. The highlight moves on every arrow key and pointer move and
 * only items show it, so the trigger, the positioner, and the content must not follow it; a
 * callback is never rendered and its identity changes with every render of the root.
 */
export function selectShell(snapshot: MenuSnapshot): Record<string, unknown> {
  const shell: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(snapshot.props)) {
    if (typeof value !== "function") shell[`props.${key}`] = value;
  }
  for (const [key, value] of Object.entries(snapshot.context)) {
    if (key !== "highlightedId") shell[`context.${key}`] = value;
  }
  return shell;
}

/**
 * Connects `service` for a structural part: the trigger, a positioner, a content, or the arrow.
 * The part re-renders when anything it is built from changes, but not when the highlight moves.
 */
export function useMenuApi(service: DropdownMenuService): DropdownMenuApi<ReactPropTypes> {
  const variant = useDropdownMenuVariant();
  useSelector(service, selectShell);
  return connectDropdownMenu(service, normalizeProps, variant);
}

/**
 * Connects `service` for a part whose props never change with the menu's state (a separator, a
 * radio group, a label). It does not subscribe, so the part renders only with its parent.
 */
export function useStaticMenuApi(service: DropdownMenuService): DropdownMenuApi<ReactPropTypes> {
  const variant = useDropdownMenuVariant();
  return connectDropdownMenu(service, normalizeProps, variant);
}

/**
 * Connects `service` for an item of its menu. The item subscribes to its own slice, the
 * highlight of the element with `itemId`, so moving the highlight re-renders the item that
 * loses it and the item that gains it, and no other.
 *
 * @param service - The service of the menu the item belongs to.
 * @param itemId - The element id of the item.
 */
export function useItemApi(
  service: DropdownMenuService,
  itemId: string,
): DropdownMenuApi<ReactPropTypes> {
  const variant = useDropdownMenuVariant();
  const selectItemState = useCallback(
    (snapshot: MenuSnapshot) => selectDropdownMenuItemState(snapshot, itemId),
    [itemId],
  );
  useSelector(service, selectItemState);
  return connectDropdownMenu(service, normalizeProps, variant);
}

/**
 * Returns the api of the nearest menu or submenu (`open`, `highlightedId`, `setOpen`, `side`,
 * `align`, and the part prop getters) and re-renders the caller on every change, highlight
 * moves included. Inside a `DropdownMenuSub` it is the api of the submenu. Parts do not use it:
 * they subscribe to what they render.
 *
 * @example
 * ```tsx
 * function Status() {
 *   const menu = useDropdownMenu();
 *   return <output>{menu.open ? "Open" : "Closed"}</output>;
 * }
 * ```
 */
export function useDropdownMenu(): DropdownMenuApi<ReactPropTypes> {
  const service = useDropdownMenuService();
  const variant = useDropdownMenuVariant();
  useSnapshot(service);
  return connectDropdownMenu(service, normalizeProps, variant);
}

/**
 * Returns the effect that runs while a menu is open. One function per variant: a new identity
 * would stop and restart the effect on every render.
 */
export function useTrackDropdownMenu(
  variant: DropdownMenuVariant,
): (service: DropdownMenuService) => () => void {
  return useMemo(
    () =>
      variant === dropdownMenuVariant
        ? trackDropdownMenu
        : (target: DropdownMenuService) => trackDropdownMenu(target, variant),
    [variant],
  );
}

/**
 * The host props of an item, without the consumer's `onClick` while the item is disabled. A
 * disabled item is a `div`, which the browser does not keep from firing `click`, and core's
 * handler cannot stop the consumer's handler that runs after it, so the adapter drops it: a
 * click on a disabled item does nothing.
 */
export function withoutClickWhileDisabled<T extends object>(
  props: T,
  disabled: boolean | undefined,
): T {
  return disabled ? { ...props, onClick: undefined } : props;
}

/**
 * The `render` prop of an item while it is disabled: an element loses its own `onClick`, for the
 * same reason as in {@link withoutClickWhileDisabled}. A `render` function owns the element it
 * returns, so its handlers cannot be reached and it is passed through.
 */
export function renderWithoutClickWhileDisabled(
  render: RenderProp | undefined,
  disabled: boolean | undefined,
): RenderProp | undefined {
  if (!disabled || !isValidElement(render)) return render;
  return cloneElement(render, { onClick: undefined } as object);
}
