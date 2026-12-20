import {
  connectDropdownMenu,
  type DropdownMenuContext,
  type DropdownMenuProps as CoreDropdownMenuProps,
  type DropdownMenuService,
  type DropdownMenuVariant,
  type Snapshot,
} from "@kimak/core";
import { normalizeProps } from "../normalize-props.js";
import { useSelector } from "../use-selector.svelte.js";
import { useDropdownMenuContext, type SvelteDropdownMenuApi } from "./context.js";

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

/** What {@link useShellApi} returns. */
export interface ShellApi {
  /** The service of the nearest menu, as the root or the submenu provided it. */
  service: DropdownMenuService;
  /** Returns the variant of the nearest root. */
  getVariant: () => DropdownMenuVariant;
  /**
   * Returns the api of the nearest menu. Reactive on everything but the highlight, so a part that
   * reads it re-derives when the menu opens, closes, or is measured, and not when the highlight
   * moves.
   */
  getApi: () => SvelteDropdownMenuApi;
}

/**
 * Connects the nearest menu for a structural part: the trigger, a positioner, a content, or the
 * arrow. The part re-derives when anything it is built from changes, but not when the highlight
 * moves. `connect()` gets the plain service: `getSnapshot()` of it subscribes nothing, so the
 * part follows the shell slice and nothing else.
 *
 * Call it during component initialisation.
 */
export function useShellApi(): ShellApi {
  const { service, getVariant } = useDropdownMenuContext();
  const getShell = useSelector(service, selectShell);
  const api = $derived.by(() => {
    getShell();
    return connectDropdownMenu(service, normalizeProps, getVariant());
  });
  return { service, getVariant, getApi: () => api };
}
