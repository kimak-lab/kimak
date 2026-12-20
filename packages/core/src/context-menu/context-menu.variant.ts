import { contextMenuAnatomy } from "@kimak/spec";
import type { DropdownMenuVariant } from "../dropdown-menu/dropdown-menu.variant.js";
import { getContextMenuLayerElements, trackContextMenuArea } from "./context-menu.area.js";

/**
 * What the context menu changes about the dropdown menu: its own `data-scope`, no arrow, a
 * placement with the top start corner of the menu on the point it opens at (no gap, flipping and
 * shifting to stay on screen), and the effects of its area: a secondary press on it moves the
 * open menu and does not close it, and the browser's own menu stays out of the menu.
 *
 * Pass it to `connectDropdownMenu()` and `trackDropdownMenu()`, or use `connectContextMenu()`
 * and `trackContextMenu()`. It carries no state: the area keeps its own per service.
 */
export const contextMenuVariant: DropdownMenuVariant = {
  anatomy: contextMenuAnatomy,
  defaults: { side: "bottom", align: "start", sideOffset: 0, alignOffset: 0 },
  getLayerElements: getContextMenuLayerElements,
  track: trackContextMenuArea,
};
