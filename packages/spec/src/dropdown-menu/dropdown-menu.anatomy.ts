import { createAnatomy } from "../anatomy.js";

/**
 * The anatomy of the dropdown menu: the part names, their `data-slot` values, and their
 * selectors. There is no `root` part: the root renders no element, so every part id is
 * `<id>:<part>`. `sub` is the root of a submenu and renders no element either.
 */
export const dropdownMenuAnatomy = /* @__PURE__ */ createAnatomy("dropdown-menu", [
  "trigger",
  "positioner",
  "content",
  "arrow",
  "item",
  "checkbox-item",
  "radio-group",
  "radio-item",
  "item-indicator",
  "group",
  "label",
  "separator",
  "shortcut",
  "sub",
  "sub-trigger",
  "sub-positioner",
  "sub-content",
] as const);

/** The name of a dropdown menu part. */
export type DropdownMenuPart = (typeof dropdownMenuAnatomy.parts)[number];
