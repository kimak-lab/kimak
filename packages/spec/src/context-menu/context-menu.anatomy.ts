import { createAnatomy } from "../anatomy.js";
import {
  dropdownMenuAnatomy,
  type DropdownMenuPart,
} from "../dropdown-menu/dropdown-menu.anatomy.js";

/** The name of a context menu part: the dropdown menu's, without the `arrow`. */
export type ContextMenuPart = Exclude<DropdownMenuPart, "arrow">;

/**
 * The anatomy of the context menu: the dropdown menu's parts under their own scope, without the
 * `arrow`, because the menu is anchored to a point and there is nothing to point at. The
 * `trigger` is the area the menu opens from. There is no `root` part: the root renders no
 * element, so every part id is `<id>:<part>`. `sub` is the root of a submenu and renders no
 * element either.
 */
export const contextMenuAnatomy = /* @__PURE__ */ createAnatomy(
  "context-menu",
  dropdownMenuAnatomy.parts.filter((part): part is ContextMenuPart => part !== "arrow"),
);
