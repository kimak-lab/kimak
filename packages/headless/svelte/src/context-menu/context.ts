import {
  connectContextMenu,
  contextMenuVariant,
  getDropdownMenuParent,
  type ContextMenuApi,
  type DropdownMenuService,
} from "@kimak/core";
import {
  useDropdownMenuItemContext,
  useDropdownMenuRadioGroupContext,
  useDropdownMenuService,
  useDropdownMenuVariant,
} from "../dropdown-menu/context.js";
import { normalizeProps, type SveltePropTypes } from "../normalize-props.js";
import { tracked } from "../use-machine.svelte.js";

/** The context menu api with Svelte prop bags. */
export type SvelteContextMenuApi = ContextMenuApi<SveltePropTypes>;

/**
 * Returns the service of the nearest menu or submenu of a `ContextMenuRoot`. Throws
 * `[kimak] ContextMenu parts must be wrapped in ContextMenuRoot` outside one, and inside a
 * `DropdownMenuRoot` that is not a context menu.
 *
 * The context menu is the dropdown menu machine and its parts under another variant, so the
 * service is the one the dropdown menu provides. Every part reads it here first, which is what
 * makes a misplaced part name the context menu in its error. Call it during component
 * initialisation.
 */
export function useContextMenuService(): DropdownMenuService {
  const message = "[kimak] ContextMenu parts must be wrapped in ContextMenuRoot";
  let service: DropdownMenuService;
  try {
    service = useDropdownMenuService();
  } catch {
    throw new Error(message);
  }
  if (useDropdownMenuVariant()() !== contextMenuVariant) throw new Error(message);
  return service;
}

/**
 * Checks that the calling part is inside a `ContextMenuSub`, and returns the service of its
 * submenu. The service of a root menu has no parent, so a sub part placed straight in the root
 * fails here with a message that names the part.
 */
export function useContextMenuSubService(part: string): DropdownMenuService {
  const service = useContextMenuService();
  if (!getDropdownMenuParent(service)) {
    throw new Error(`[kimak] ${part} must be wrapped in ContextMenuSub`);
  }
  return service;
}

/** Throws `[kimak] ContextMenuRadioItem must be wrapped in ContextMenuRadioGroup` outside a group. */
export function requireContextMenuRadioGroup(): void {
  try {
    useDropdownMenuRadioGroupContext();
  } catch {
    throw new Error("[kimak] ContextMenuRadioItem must be wrapped in ContextMenuRadioGroup");
  }
}

/** Throws a message that names the context menu when the calling indicator is outside a checkbox or radio item. */
export function requireContextMenuItem(): void {
  try {
    useDropdownMenuItemContext();
  } catch {
    throw new Error(
      "[kimak] ContextMenuItemIndicator must be wrapped in ContextMenuCheckboxItem or ContextMenuRadioItem",
    );
  }
}

/**
 * Reads the api of the nearest menu from inside `ContextMenuRoot` (`open`, `anchorPoint`,
 * `highlightedId`, `setOpen`, `side`, `align`, and the part prop getters). Inside a
 * `ContextMenuSub` it is the api of the submenu. Returns a getter, so reads stay reactive
 * inside `$derived` and markup; they re-run on every change, highlight moves included.
 * `setOpen(true, { point })` opens the menu at a point from code, and moves it while it is
 * open. Parts do not use it: they subscribe to what they render. Throws outside a root.
 *
 * Call it during component initialisation.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   const getContextMenu = useContextMenu();
 * </script>
 *
 * <output>{getContextMenu().open ? "Open" : "Closed"}</output>
 * ```
 */
export function useContextMenu(): () => SvelteContextMenuApi {
  const service = useContextMenuService();
  // Read fresh on every call, and tracked, so the caller's `$derived` follows the menu.
  return () => connectContextMenu(tracked(service), normalizeProps);
}
