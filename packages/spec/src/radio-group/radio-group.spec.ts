import type { ComponentSpec } from "../types.js";
import { radioGroupAria, radioGroupKeyboard } from "./radio-group.a11y.js";
import type { RadioGroupPart } from "./radio-group.anatomy.js";
import { radioGroupParts } from "./radio-group.parts.js";
import type { RadioGroupEvents, RadioGroupProps } from "./radio-group.types.js";

/** The full contract of the radio group. */
export const radioGroupSpec = {
  name: "radio-group",
  kind: "machine",
  description:
    "A set of options of which at most one is checked, such as a plan or a delivery speed. It is one tab stop, and the arrow keys move focus and check the item they land on. It submits, resets, and validates with a form like native radios through a visually hidden radio per item, and joins the Field it is rendered in.",
  parts: radioGroupParts,
  props: {
    id: {
      type: "string",
      description:
        "The id of the root element. Every other part derives its id from it as `<id>:<part>`. Generated when omitted.",
    },
    ids: {
      type: 'Partial<Record<"root", string>>',
      description:
        "Overrides the generated root id (`ids.root`), which is the `id` prop by default. Inside a Field the root keeps an `id` or `ids.root` you set; with neither, it takes the field's control id. Items have no generated id.",
    },
    dir: {
      type: '"ltr" | "rtl"',
      description: "Text direction. In `rtl`, Arrow Left and Arrow Right swap.",
      default: "ltr",
    },
    value: {
      type: "string",
      description:
        'Controlled value of the checked item. Pair with `onValueChange`. Pass `""` to check no item.',
      controlled: true,
    },
    defaultValue: {
      type: "string",
      description: 'Initial value of the checked item when uncontrolled. `""` checks no item.',
      default: "",
    },
    name: {
      type: "string",
      description:
        "The name every hidden input is submitted under. Without it the group submits nothing.",
    },
    form: {
      type: "string",
      description:
        "Associates the hidden inputs with a form by id, for a group rendered outside the form.",
    },
    required: {
      type: "boolean",
      description:
        "Requires an item to be checked before the form submits (native constraint validation). Inherited from a Field unless set.",
      default: "false",
    },
    disabled: {
      type: "boolean",
      description:
        "Disables every item: they leave the tab order, ignore the pointer and the keyboard, and their values are left out of the form. Inherited from a Field unless set.",
      default: "false",
    },
    readOnly: {
      type: "boolean",
      description:
        "Keeps the items focusable and the value submitted, but no click, key, or label click checks an item; the arrow keys still move focus. A controlled change, `setValue`, or a form reset still changes the value. Inherited from a Field unless set.",
      default: "false",
    },
    invalid: {
      type: "boolean",
      description:
        "Marks the group and its items as invalid with aria-invalid and data-invalid. Inherited from a Field unless set.",
      default: "false",
    },
    orientation: {
      type: '"horizontal" | "vertical"',
      description:
        "The direction the items are laid out in, written as `aria-orientation` and `data-orientation`. Every arrow key moves through the items in both orientations, as on native radios.",
      default: "vertical",
    },
    loop: {
      type: "boolean",
      description: "Whether the arrow keys wrap from the last item to the first and back.",
      default: "true",
    },
  },
  events: {
    onValueChange: {
      payload: "string",
      description:
        'Fired with the value of the item to check when the group requests a change: on a user check, on `setValue`, and on a form reset that changes the value. `""` means no item.',
    },
  },
  keyboard: radioGroupKeyboard,
  aria: radioGroupAria,
  presence: {
    parts: ["indicator"],
    forceMount: false,
  },
} as const satisfies ComponentSpec<RadioGroupPart, keyof RadioGroupProps, keyof RadioGroupEvents>;
