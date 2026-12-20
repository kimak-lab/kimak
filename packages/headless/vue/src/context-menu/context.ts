import { contextMenuVariant, type DropdownMenuService } from "@kimak/core";
import { useDropdownMenuContext, type DropdownMenuContext } from "../dropdown-menu/context.js";

/**
 * Returns the context of the nearest menu or submenu of a {@link ContextMenuRoot}. Throws
 * `[kimak] ContextMenu parts must be wrapped in ContextMenuRoot` outside one, and inside a
 * `DropdownMenuRoot` that is not a context menu.
 *
 * The context menu is the dropdown menu machine and its parts under another variant, so the
 * context is the one the dropdown menu provides. Every part reads it here first, which is what
 * makes a misplaced part name the context menu in its error.
 */
export function useContextMenuContext(): DropdownMenuContext {
  let context: DropdownMenuContext;
  try {
    context = useDropdownMenuContext();
  } catch {
    // The dropdown menu's own error would name a component the consumer did not use.
    throw new Error("[kimak] ContextMenu parts must be wrapped in ContextMenuRoot");
  }
  if (context.getVariant() !== contextMenuVariant) {
    throw new Error("[kimak] ContextMenu parts must be wrapped in ContextMenuRoot");
  }
  return context;
}

/**
 * Returns the service of the nearest menu or submenu of a {@link ContextMenuRoot}. Throws
 * outside one, like every part.
 *
 * @example
 * ```ts
 * const service = useContextMenuService();
 * const getApi = () => connectContextMenu(tracked(service), normalizeProps);
 * ```
 */
export function useContextMenuService(): DropdownMenuService {
  return useContextMenuContext().service;
}
