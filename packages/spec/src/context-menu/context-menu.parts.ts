import { dropdownMenuParts } from "../dropdown-menu/dropdown-menu.parts.js";
import type { PartContract } from "../types.js";
import type { ContextMenuPart } from "./context-menu.anatomy.js";

const openStates = ["open", "closed"] as const;

const dropdownPositionerCssVars = dropdownMenuParts.positioner.cssVars;

/**
 * The CSS variables of the positioner: the dropdown menu's, without the arrow's, and with the
 * anchor size described for what it is here, a point.
 */
const positionerCssVars = {
  "--kimak-available-width": dropdownPositionerCssVars["--kimak-available-width"],
  "--kimak-available-height": dropdownPositionerCssVars["--kimak-available-height"],
  "--kimak-anchor-width":
    "The width of the anchor, in px. It is always 0: the menu is anchored to a point.",
  "--kimak-anchor-height":
    "The height of the anchor, in px. It is always 0: the menu is anchored to a point.",
} as const;

/**
 * The part contracts of the context menu. They are the dropdown menu's, each taken from
 * `dropdownMenuParts`, except for what a menu opened at the pointer does differently: the
 * `trigger` is an area and not a button, the `positioner` places the content at a point, the
 * `content` has no trigger to be labelled by, and there is no `arrow`.
 */
export const contextMenuParts = {
  trigger: {
    slot: "trigger",
    tag: "div",
    description:
      "The area the menu opens from. A right click, the context menu key, Shift+F10, or a long press on a touch screen opens the menu at the pointer and replaces the browser's own menu. It is not focusable and has no ARIA attributes: the browser and assistive technology already know that an element can have a context menu.",
    dataAttrs: ["data-state", "data-disabled"],
    dataStates: openStates,
    props: {
      disabled: {
        type: "boolean",
        description:
          "The area does not open the menu, and the browser's own context menu opens instead.",
        default: "false",
      },
    },
  },
  positioner: {
    ...dropdownMenuParts.positioner,
    description:
      "The fixed-position wrapper that places the content with its top start corner at the point where the menu was opened. It flips and shifts to stay on screen.",
    cssVars: positionerCssVars,
  },
  content: {
    ...dropdownMenuParts.content,
    description:
      "The menu. It holds the items and has no trigger to be labelled by, so give it an `aria-label`. It takes focus when the menu opens, and nothing is highlighted while it has focus.",
    ariaAttrs: ["aria-orientation"],
  },
  item: dropdownMenuParts.item,
  "checkbox-item": dropdownMenuParts["checkbox-item"],
  "radio-group": dropdownMenuParts["radio-group"],
  "radio-item": dropdownMenuParts["radio-item"],
  "item-indicator": dropdownMenuParts["item-indicator"],
  group: dropdownMenuParts.group,
  label: dropdownMenuParts.label,
  separator: dropdownMenuParts.separator,
  shortcut: dropdownMenuParts.shortcut,
  sub: dropdownMenuParts.sub,
  "sub-trigger": dropdownMenuParts["sub-trigger"],
  "sub-positioner": dropdownMenuParts["sub-positioner"],
  "sub-content": dropdownMenuParts["sub-content"],
} as const satisfies Record<ContextMenuPart, PartContract<ContextMenuPart>>;
