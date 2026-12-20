"use client";

import { useContext } from "react";
import { contextMenuVariant, type DropdownMenuService } from "@kimak/core";
import {
  DropdownMenuServiceContext,
  DropdownMenuVariantContext,
} from "../dropdown-menu/context.js";

/**
 * Returns the service of the nearest menu or submenu of a {@link ContextMenuRoot}. Throws
 * `[kimak] ContextMenu parts must be wrapped in ContextMenuRoot` outside one, and inside a
 * `DropdownMenuRoot` that is not a context menu.
 *
 * The context menu is the dropdown menu machine and its parts under another variant, so the
 * service is the one the dropdown menu provides. Every part reads it here first, which is what
 * makes a misplaced part name the context menu in its error.
 */
export function useContextMenuService(): DropdownMenuService {
  const service = useContext(DropdownMenuServiceContext);
  const variant = useContext(DropdownMenuVariantContext);
  if (service === null || variant !== contextMenuVariant) {
    throw new Error("[kimak] ContextMenu parts must be wrapped in ContextMenuRoot");
  }
  return service;
}
