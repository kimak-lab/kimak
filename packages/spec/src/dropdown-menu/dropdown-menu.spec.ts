import type { ComponentSpec } from "../types.js";
import { dropdownMenuAria, dropdownMenuKeyboard } from "./dropdown-menu.a11y.js";
import type { DropdownMenuPart } from "./dropdown-menu.anatomy.js";
import { dropdownMenuParts } from "./dropdown-menu.parts.js";
import type { DropdownMenuEvents, DropdownMenuProps } from "./dropdown-menu.types.js";

/** The full contract of the dropdown menu. */
export const dropdownMenuSpec = {
  name: "dropdown-menu",
  kind: "machine",
  description:
    "A menu of actions that opens from a button, with checkbox items, radio items, groups with labels, separators, and submenus. Headless: consumers style parts via `data-slot`. It follows the WAI-ARIA menu button pattern: focus moves between the items, the arrow keys and typeahead highlight them, and the menu closes when an item is activated, on Escape, or on a press outside.",
  parts: dropdownMenuParts,
  props: {
    id: {
      type: "string",
      description:
        "The base of the part ids: each part gets `<id>:<part>`. Generated when omitted. Items take their own `id`.",
    },
    ids: {
      type: "Partial<Record<DropdownMenuPart, string>>",
      description: "Overrides generated ids for individual parts.",
    },
    dir: {
      type: '"ltr" | "rtl"',
      description:
        "Text direction. In `rtl`, a submenu opens on the left and the keys that open and close it swap.",
      default: "ltr",
    },
    open: {
      type: "boolean",
      description: "Controlled open state. Pair with `onOpenChange`.",
      controlled: true,
    },
    defaultOpen: {
      type: "boolean",
      description: "Initial open state when uncontrolled.",
      default: "false",
    },
    modal: {
      type: "boolean",
      description:
        "While the menu is open the page does not scroll and everything outside the menu is inert. Without it the page stays interactive.",
      default: "true",
    },
    side: {
      type: '"top" | "right" | "bottom" | "left"',
      description:
        "Preferred side of the trigger. Flips to the opposite side when it does not fit.",
      default: "bottom",
    },
    align: {
      type: '"start" | "center" | "end"',
      description: "Alignment against the trigger on the cross axis. `start` / `end` follow `dir`.",
      default: "start",
    },
    sideOffset: {
      type: "number",
      description: "Gap between the trigger and the positioner, in px.",
      default: "4",
    },
    alignOffset: {
      type: "number",
      description:
        "Shift along the cross axis, in px. Positive values move the menu away from the aligned edge.",
      default: "0",
    },
    collisionPadding: {
      type: "number",
      description: "Minimum distance from the viewport edge, in px.",
      default: "8",
    },
    loopFocus: {
      type: "boolean",
      description:
        "Whether the arrow keys wrap from the last item to the first and back. By default they stop at the ends.",
      default: "false",
    },
    closeOnEscape: {
      type: "boolean",
      description: "Close when Escape is pressed.",
      default: "true",
    },
    closeOnInteractOutside: {
      type: "boolean",
      description: "Close on a pointer down or a focus move outside the menu and its trigger.",
      default: "true",
    },
  },
  events: {
    onOpenChange: {
      payload: "boolean",
      description: "Fired when the menu requests an open state change.",
    },
  },
  keyboard: dropdownMenuKeyboard,
  aria: dropdownMenuAria,
  presence: {
    parts: ["positioner", "content", "item-indicator", "sub-positioner", "sub-content"],
    forceMount: false,
  },
} as const satisfies ComponentSpec<
  DropdownMenuPart,
  keyof DropdownMenuProps,
  keyof DropdownMenuEvents
>;
