import type { ComponentSpec } from "../types.js";
import { toggleGroupAria, toggleGroupKeyboard } from "./toggle-group.a11y.js";
import type { ToggleGroupPart } from "./toggle-group.anatomy.js";
import { toggleGroupLook } from "./toggle-group.look.js";
import { toggleGroupParts } from "./toggle-group.parts.js";
import type { ToggleGroupEvents, ToggleGroupProps } from "./toggle-group.types.js";

/** The full contract of the toggle group. */
export const toggleGroupSpec = {
  name: "toggle-group",
  kind: "machine",
  description:
    "A set of toggle buttons that holds on/off state, with one item on at a time or, with `multiple`, any number, such as text alignment or text formatting. It is one tab stop, and the arrow keys move focus between its items. For a row of action buttons, use a Button Group.",
  parts: toggleGroupParts,
  props: {
    id: {
      type: "string",
      description:
        "The id of the root element. Every other part derives its id from it as `<id>:<part>`. Generated when omitted.",
    },
    ids: {
      type: 'Partial<Record<"root", string>>',
      description:
        "Overrides the generated root id (`ids.root`), which is the `id` prop by default. Items have no generated id.",
    },
    dir: {
      type: '"ltr" | "rtl"',
      description: "Text direction. In `rtl`, ArrowLeft and ArrowRight swap.",
      default: "ltr",
    },
    multiple: {
      type: "boolean",
      description:
        "Lets any number of items be on. Without it at most one item is on: pressing an item turns the pressed one off, and pressing the pressed item turns it off.",
      default: "false",
    },
    value: {
      type: "string[]",
      description:
        "Controlled values of the pressed items, an array whether `multiple` is set or not. Pair with `onValueChange`. Without `multiple`, pass at most one value: the group does not trim a longer array, and every listed item shows as pressed.",
      controlled: true,
    },
    defaultValue: {
      type: "string[]",
      description: "Initial values of the pressed items when uncontrolled.",
      default: "[]",
    },
    disabled: {
      type: "boolean",
      description:
        "Disables every item: they are natively disabled, leave the tab order, and ignore the pointer and the keyboard.",
      default: "false",
    },
    orientation: {
      type: '"horizontal" | "vertical"',
      description:
        "The axis the arrow keys move along, also written as `data-orientation` for the layout.",
      default: "horizontal",
    },
    loop: {
      type: "boolean",
      description: "Whether the arrow keys wrap from the last item to the first and back.",
      default: "true",
    },
  },
  events: {
    onValueChange: {
      payload: "string[]",
      description:
        "Fired with the values of the pressed items when the group requests a change: on a user press and on `setValue`.",
    },
  },
  keyboard: toggleGroupKeyboard,
  aria: toggleGroupAria,
  look: toggleGroupLook,
} as const satisfies ComponentSpec<
  ToggleGroupPart,
  keyof ToggleGroupProps,
  keyof ToggleGroupEvents
>;
