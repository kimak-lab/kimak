import {
  createDropdownMenuMachine,
  type DropdownMenuService,
} from "../dropdown-menu/dropdown-menu.machine.js";
import type { ContextMenuProps } from "./context-menu.types.js";

/** A running context menu machine. It is the dropdown menu's: only `connect()` and `track()` differ. */
export type ContextMenuService = DropdownMenuService;

/**
 * Creates the context menu machine. It is the dropdown menu machine, typed with the context
 * menu's props: it holds the open state, the point the menu is anchored to, the highlighted
 * item, and the measured position. `open`, `side`, and `align` are not among its props.
 *
 * A submenu is created with `createDropdownMenuMachine`, with this service as its `parent`.
 *
 * @example
 * ```ts
 * const service = createContextMenuMachine({ id: "page", onOpenChange: console.log });
 * service.send({ type: "OPEN", point: { x: 40, y: 80 } });
 * ```
 */
export const createContextMenuMachine: (props: ContextMenuProps) => ContextMenuService =
  createDropdownMenuMachine;
