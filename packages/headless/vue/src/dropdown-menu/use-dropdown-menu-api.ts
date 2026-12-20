import {
  connectDropdownMenu,
  selectDropdownMenuItemState,
  trackDropdownMenu,
  type DropdownMenuApi,
  type DropdownMenuContext as DropdownMenuMachineContext,
  type DropdownMenuProps as CoreDropdownMenuProps,
  type DropdownMenuService,
  type DropdownMenuVariant,
  type Snapshot,
} from "@kimak/core";
import type { ComputedRef } from "vue";
import { normalizeProps, type VuePropTypes } from "../normalize-props.js";
import { tracked } from "../use-machine.js";
import { useSelector } from "../use-selector.js";
import { useTrackWhile } from "../use-track-while.js";
import { useDropdownMenuContext, type DropdownMenuContext } from "./context.js";

type MenuSnapshot = Snapshot<DropdownMenuMachineContext, CoreDropdownMenuProps>;

/**
 * Everything the structural parts render from: the state of the menu except the highlight, and
 * the props except the callbacks. The highlight moves on every arrow key and pointer move and
 * only items show it, so the trigger, the positioner, and the content must not follow it; a
 * callback is never rendered and its identity changes with every sync of the root's props.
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
 * Returns the api getter of a structural part: the trigger, a positioner, a content, or the
 * arrow. The getter depends on everything the part is built from but not on the highlight, and
 * it connects the plain service, so the part (and an effect or a presence that reads it) does
 * not follow the highlight.
 *
 * @param context - The context of the nearest menu.
 */
export function useShellApi(context: DropdownMenuContext): () => DropdownMenuApi<VuePropTypes> {
  const { service, getVariant } = context;
  const shell = useSelector(service, selectShell);
  return () => {
    void shell.value;
    return connectDropdownMenu(service, normalizeProps, getVariant());
  };
}

/**
 * Returns the api getter of a part whose props never change with the state of the menu (a
 * separator, a radio group, a label). It subscribes to nothing, so the part renders only with
 * its parent.
 */
export function useStaticApi(context: DropdownMenuContext): () => DropdownMenuApi<VuePropTypes> {
  const { service, getVariant } = context;
  return () => connectDropdownMenu(service, normalizeProps, getVariant());
}

/**
 * Follows the highlight of one item: the slice an item part renders from. Read `.value` in
 * render; moving the highlight changes the slice of the item that loses it and of the one that
 * gains it, and of no other.
 *
 * @param service - The service of the menu the item belongs to. For a sub trigger, the service
 *   of the menu around the submenu.
 * @param getItemId - Reads the element id of the item.
 */
export function useItemState(
  service: DropdownMenuService,
  getItemId: () => string,
): ComputedRef<{ highlighted: boolean }> {
  return useSelector(service, (snapshot) => selectDropdownMenuItemState(snapshot, getItemId()));
}

/**
 * Returns the api getter of an item of its menu. The getter depends on the item's own slice, the
 * highlight of the element with `getItemId()`, and connects the plain service, so moving the
 * highlight re-renders the item that loses it and the item that gains it, and no other.
 *
 * @param context - The context of the menu the item belongs to.
 * @param getItemId - Reads the element id of the item.
 */
export function useItemApi(
  context: DropdownMenuContext,
  getItemId: () => string,
): () => DropdownMenuApi<VuePropTypes> {
  const { service, getVariant } = context;
  const state = useItemState(service, getItemId);
  return () => {
    void state.value;
    return connectDropdownMenu(service, normalizeProps, getVariant());
  };
}

/**
 * Returns the api getter of a part that follows every change of the menu, the highlight
 * included: `useDropdownMenu()`.
 */
export function useTrackedApi(context: DropdownMenuContext): () => DropdownMenuApi<VuePropTypes> {
  const { service, getVariant } = context;
  return () => connectDropdownMenu(tracked(service), normalizeProps, getVariant());
}

/**
 * Returns the api getter of the nearest menu or submenu (`open`, `highlightedId`, `setOpen`,
 * `side`, `align`, and the part prop getters). Returns a getter, so a read in a render function
 * or `computed` stays reactive and re-runs on every change, highlight moves included. Inside a
 * `DropdownMenuSub` it is the api of the submenu. Parts do not use it: they subscribe to what
 * they render.
 *
 * @example
 * ```ts
 * const getMenu = useDropdownMenu();
 * return () => h("output", getMenu().open ? "Open" : "Closed");
 * ```
 */
export function useDropdownMenu(): () => DropdownMenuApi<VuePropTypes> {
  return useTrackedApi(useDropdownMenuContext());
}

/**
 * Runs the dropdown menu effects of the menu in `service` while it is open (positioning,
 * dismissal, focus, and for a modal menu the scroll lock and the inert page). Shared by the
 * positioner of a menu and of a submenu.
 *
 * It runs while open only: during the exit animation the menu is already closed, so the page is
 * usable again and focus has returned. A new variant restarts it.
 */
export function useTrackDropdownMenu(
  service: DropdownMenuService,
  isOpen: () => boolean,
  getVariant: () => DropdownMenuVariant,
): void {
  // One function for the lifetime of the part, so a re-render does not restart the effect.
  const track = (target: DropdownMenuService) => trackDropdownMenu(target, getVariant());
  useTrackWhile(isOpen, service, track, getVariant);
}

/**
 * The host attributes of an item without the consumer's `onClick` while the item is disabled. A
 * disabled item is a `div`, which the browser does not keep from firing `click`, and core's
 * handler cannot stop the consumer's listener that runs after it, so the adapter drops it: a
 * click on a disabled item does nothing.
 */
export function withoutClickWhileDisabled(
  attrs: Record<string, unknown>,
  disabled: boolean | undefined,
): Record<string, unknown> {
  if (!disabled) return attrs;
  const rest = { ...attrs };
  delete rest.onClick;
  return rest;
}
