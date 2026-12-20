import { dropdownMenuSpec } from "../dropdown-menu/dropdown-menu.spec.js";
import type { ComponentSpec } from "../types.js";
import { contextMenuAria, contextMenuKeyboard } from "./context-menu.a11y.js";
import type { ContextMenuPart } from "./context-menu.anatomy.js";
import { contextMenuParts } from "./context-menu.parts.js";
import type { ContextMenuEvents, ContextMenuProps } from "./context-menu.types.js";

/** The full contract of the context menu. */
export const contextMenuSpec = {
  name: "context-menu",
  kind: "machine",
  description:
    "A menu that opens at the pointer when the user right-clicks an area, presses the context menu key or Shift+F10 on it, or long-presses it on a touch screen, and replaces the browser's own menu there. Headless: consumers style parts via `data-slot`. Its items, checkbox items, radio items, groups, labels, separators, shortcuts, and submenus are the dropdown menu's: focus moves between the items, the arrow keys and typeahead highlight them, and the menu closes when an item is activated, on Escape, or on a press outside.",
  parts: contextMenuParts,
  props: {
    id: dropdownMenuSpec.props.id,
    ids: {
      type: "Partial<Record<ContextMenuPart, string>>",
      description: "Overrides generated ids for individual parts.",
    },
    dir: dropdownMenuSpec.props.dir,
    modal: dropdownMenuSpec.props.modal,
    collisionPadding: dropdownMenuSpec.props.collisionPadding,
    loopFocus: dropdownMenuSpec.props.loopFocus,
    closeOnEscape: dropdownMenuSpec.props.closeOnEscape,
    closeOnInteractOutside: {
      type: "boolean",
      description:
        "Close on a pointer down or a focus move outside the menu. A right click on the area while the menu is open moves the menu to the pointer instead of closing it.",
      default: "true",
    },
  },
  events: {
    onOpenChange: dropdownMenuSpec.events.onOpenChange,
  },
  keyboard: contextMenuKeyboard,
  aria: contextMenuAria,
  presence: {
    parts: ["positioner", "content", "item-indicator", "sub-positioner", "sub-content"],
    forceMount: false,
  },
} as const satisfies ComponentSpec<
  ContextMenuPart,
  keyof ContextMenuProps,
  keyof ContextMenuEvents
>;
