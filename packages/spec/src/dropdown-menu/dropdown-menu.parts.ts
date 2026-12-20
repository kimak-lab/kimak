import type { PartContract, PropContract } from "../types.js";
import type { DropdownMenuPart } from "./dropdown-menu.anatomy.js";
import { dropdownMenuItemVariants } from "./dropdown-menu.look.js";

const openStates = ["open", "closed"] as const;

/** The `data-state` values of a checkbox item and of the indicator inside it. */
export const dropdownMenuCheckboxStates = ["checked", "unchecked", "indeterminate"] as const;

/** The `data-state` values of a radio item. */
export const dropdownMenuRadioStates = ["checked", "unchecked"] as const;

const forceMount = {
  type: "boolean",
  description:
    "Keeps the part mounted while closed, for exit animations driven by your own code or for content that must stay in the DOM.",
  default: "false",
} as const satisfies PropContract;

const disabled = {
  type: "boolean",
  description:
    "The item cannot be highlighted or activated. The arrow keys and typeahead skip it, and a click on it does nothing.",
  default: "false",
} as const satisfies PropContract;

const textValue = {
  type: "string",
  description:
    "The text typeahead matches against. Defaults to the text content of the item. Set it only when the item's text does not start with its label.",
} as const satisfies PropContract;

const union = (values: readonly string[]) => values.map((value) => `"${value}"`).join(" | ");

const inset = {
  type: "boolean",
  description:
    "Look-only. Indents the part by the width of the indicator column of a checkbox item or a radio item, so its text lines up with theirs. Writes `data-inset`. Not a machine prop.",
  default: "false",
} as const satisfies PropContract;

const positionerCssVars = {
  "--kimak-available-width": "The width the content can take without leaving the viewport, in px.",
  "--kimak-available-height":
    "The height the content can take without leaving the viewport, in px.",
  "--kimak-anchor-width":
    "The width of the trigger, in px. It is 0 while the menu is anchored to a point.",
  "--kimak-anchor-height":
    "The height of the trigger, in px. It is 0 while the menu is anchored to a point.",
} as const;

const arrowCssVars = {
  "--kimak-arrow-x":
    "The distance from the left edge of the positioner to the center of an arrow that points at the trigger, in px. Set when the menu is on the `top` or `bottom` side.",
  "--kimak-arrow-y":
    "The distance from the top edge of the positioner to the center of an arrow that points at the trigger, in px. Set when the menu is on the `left` or `right` side.",
} as const;

/** The part contracts of the dropdown menu. */
export const dropdownMenuParts = {
  trigger: {
    slot: "trigger",
    tag: "button",
    description:
      "The button that opens the menu and anchors it. Enter, Space, and the arrow keys open it from the keyboard.",
    dataAttrs: ["data-state", "data-disabled"],
    dataStates: openStates,
    ariaAttrs: ["aria-haspopup", "aria-expanded", "aria-controls"],
    props: {
      disabled: {
        type: "boolean",
        description:
          "The trigger is natively disabled: it leaves the tab order and does not open the menu.",
        default: "false",
      },
    },
  },
  positioner: {
    slot: "positioner",
    tag: "div",
    description: "The fixed-position wrapper that places the content next to the trigger.",
    dataAttrs: ["data-state", "data-side", "data-align"],
    dataStates: openStates,
    props: { forceMount },
    cssVars: { ...positionerCssVars, ...arrowCssVars },
  },
  content: {
    slot: "content",
    tag: "div",
    role: "menu",
    description:
      "The menu. It holds the items and is labelled by the trigger. It takes focus when the menu is opened with the pointer, and nothing is highlighted while it has focus.",
    dataAttrs: ["data-state", "data-side", "data-align"],
    dataStates: openStates,
    ariaAttrs: ["aria-labelledby", "aria-orientation"],
    props: { forceMount },
  },
  arrow: {
    slot: "arrow",
    tag: "div",
    description:
      "A decorative pointer toward the trigger. Place it inside the positioner, next to the content and not inside it: the content scrolls, and an arrow inside it would be clipped. Position it with `--kimak-arrow-x` and `--kimak-arrow-y`.",
    dataAttrs: ["data-side", "data-align"],
    ariaAttrs: ["aria-hidden"],
  },
  item: {
    slot: "item",
    tag: "div",
    role: "menuitem",
    description:
      "An action of the menu. Your handler is the element's ordinary click handler, there is no `onSelect`, and it runs for the pointer and the keyboard alike: a click, Enter, or Space on the item. With `closeOnSelect` the menu requests its close (`onOpenChange(false)`) before that handler runs. Render it as a link to navigate.",
    dataAttrs: ["data-highlighted", "data-disabled"],
    ariaAttrs: ["aria-disabled"],
    props: {
      disabled,
      closeOnSelect: {
        type: "boolean",
        description: "Closes the whole menu, submenus included, when the item is activated.",
        default: "true",
      },
      textValue,
      variant: {
        type: union(dropdownMenuItemVariants),
        description:
          "Look-only. Writes `data-variant` for the Tailwind recipe: `destructive` uses the destructive color, also while the item is highlighted. Omit it for the `default` look. Not a machine prop.",
        default: "default",
      },
      inset,
    },
  },
  "checkbox-item": {
    slot: "checkbox-item",
    tag: "div",
    role: "menuitemcheckbox",
    description:
      "An item that toggles an on/off setting. The parent owns the state: the item reports the next state through `onCheckedChange`.",
    dataAttrs: ["data-state", "data-highlighted", "data-disabled"],
    dataStates: dropdownMenuCheckboxStates,
    ariaAttrs: ["aria-checked", "aria-disabled"],
    props: {
      checked: {
        type: 'boolean | "indeterminate"',
        description:
          "Whether the item is checked. The parent owns the state, so there is no `defaultChecked`.",
        default: "false",
        controlled: true,
      },
      onCheckedChange: {
        type: "(checked: boolean) => void",
        description:
          "Fired with the next state when the user activates the item. An indeterminate item becomes checked.",
      },
      disabled,
      closeOnSelect: {
        type: "boolean",
        description: "Closes the whole menu, submenus included, when the item is activated.",
        default: "false",
      },
      textValue,
    },
  },
  "radio-group": {
    slot: "radio-group",
    tag: "div",
    role: "group",
    description: "Groups the radio items of which one is checked.",
    dataAttrs: [],
    props: {
      value: {
        type: "string",
        description:
          "The value of the checked radio item. The parent owns the state: pair with `onValueChange`.",
        controlled: true,
      },
      onValueChange: {
        type: "(value: string) => void",
        description:
          "Fired with the value of a radio item when the user activates one that is not checked.",
      },
    },
  },
  "radio-item": {
    slot: "radio-item",
    tag: "div",
    role: "menuitemradio",
    description:
      "An item that selects one value of its radio group. It is checked while the group's value equals its own.",
    dataAttrs: ["data-state", "data-highlighted", "data-disabled"],
    dataStates: dropdownMenuRadioStates,
    ariaAttrs: ["aria-checked", "aria-disabled"],
    props: {
      value: {
        type: "string",
        description: "The value the item gives the group when it is checked.",
        required: true,
      },
      disabled,
      closeOnSelect: {
        type: "boolean",
        description: "Closes the whole menu, submenus included, when the item is activated.",
        default: "false",
      },
      textValue,
    },
  },
  "item-indicator": {
    slot: "item-indicator",
    tag: "span",
    description:
      "A decorative mark inside a checkbox item or a radio item. It is rendered only while the item is checked or indeterminate, unless `forceMount` is set.",
    dataAttrs: ["data-state"],
    dataStates: dropdownMenuCheckboxStates,
    ariaAttrs: ["aria-hidden"],
    props: { forceMount },
  },
  group: {
    slot: "group",
    tag: "div",
    role: "group",
    description: "Groups related items. It is labelled by its label when one is rendered.",
    dataAttrs: [],
    ariaAttrs: ["aria-labelledby"],
  },
  label: {
    slot: "label",
    tag: "div",
    description:
      "The visible name of a group. It is not an item: it cannot be highlighted or focused.",
    dataAttrs: [],
    props: { inset },
  },
  separator: {
    slot: "separator",
    tag: "div",
    role: "separator",
    description: "A line between two sets of items.",
    dataAttrs: [],
    ariaAttrs: ["aria-orientation"],
  },
  shortcut: {
    slot: "shortcut",
    tag: "span",
    owner: "adapter",
    description:
      "Decorative text inside an item that shows its keyboard shortcut, such as `⌘K`. It has no behavior: the menu does not bind the shortcut.",
    dataAttrs: [],
  },
  sub: {
    slot: "sub",
    tag: "div",
    owner: "adapter",
    description:
      "The root of a submenu. It renders no element: it creates the submenu's own state and links it to the menu around it. Put the sub trigger and the sub content inside it.",
    dataAttrs: [],
    props: {
      open: {
        type: "boolean",
        description: "Controlled open state of the submenu. Pair with `onOpenChange`.",
        controlled: true,
      },
      defaultOpen: {
        type: "boolean",
        description: "Initial open state of the submenu when uncontrolled.",
        default: "false",
      },
      onOpenChange: {
        type: "(open: boolean) => void",
        description: "Fired when the submenu requests an open state change.",
      },
      sideOffset: {
        type: "number",
        description: "Gap between the sub trigger and the submenu, in px.",
        default: "0",
      },
      alignOffset: {
        type: "number",
        description: "Shift of the submenu along the cross axis, in px.",
        default: "0",
      },
      collisionPadding: {
        type: "number",
        description: "Minimum distance of the submenu from the viewport edge, in px.",
        default: "8",
      },
      loopFocus: {
        type: "boolean",
        description:
          "Whether the arrow keys wrap from the last item of the submenu to the first and back.",
        default: "false",
      },
    },
  },
  "sub-trigger": {
    slot: "sub-trigger",
    tag: "div",
    role: "menuitem",
    description:
      "An item of the menu that opens a submenu. The pointer opens it after a short delay and a click opens it at once. The submenu stays open while the pointer crosses the other items on its way to it.",
    dataAttrs: ["data-state", "data-highlighted", "data-disabled"],
    dataStates: openStates,
    ariaAttrs: ["aria-haspopup", "aria-expanded", "aria-controls", "aria-disabled"],
    props: {
      disabled: {
        type: "boolean",
        description:
          "The sub trigger cannot be highlighted and does not open its submenu. The arrow keys and typeahead skip it.",
        default: "false",
      },
      textValue,
      inset,
    },
  },
  "sub-positioner": {
    slot: "sub-positioner",
    tag: "div",
    description:
      "The fixed-position wrapper that places the submenu on the inline-end side of its sub trigger, aligned to its start. It flips to the other side when there is no room.",
    dataAttrs: ["data-state", "data-side", "data-align"],
    dataStates: openStates,
    props: { forceMount },
    cssVars: positionerCssVars,
  },
  "sub-content": {
    slot: "sub-content",
    tag: "div",
    role: "menu",
    description:
      "The submenu. It holds its own items and is labelled by its sub trigger. Focus moves into it when it is opened with the keyboard.",
    dataAttrs: ["data-state", "data-side", "data-align"],
    dataStates: openStates,
    ariaAttrs: ["aria-labelledby", "aria-orientation"],
    props: { forceMount },
  },
} as const satisfies Record<DropdownMenuPart, PartContract<DropdownMenuPart>>;
