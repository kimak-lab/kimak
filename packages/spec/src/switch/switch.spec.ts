import type { ComponentSpec } from "../types.js";
import { switchAria, switchKeyboard } from "./switch.a11y.js";
import type { SwitchPart } from "./switch.anatomy.js";
import { switchLook } from "./switch.look.js";
import { switchParts } from "./switch.parts.js";
import type { SwitchEvents, SwitchProps } from "./switch.types.js";

/** The full contract of the switch. */
export const switchSpec = {
  name: "switch",
  kind: "machine",
  description:
    "A control that is on or off. It submits, resets, and validates with a form like a native checkbox through a visually hidden input, and joins the Field it is rendered in.",
  parts: switchParts,
  props: {
    id: {
      type: "string",
      description:
        "The id of the root element. Every other part derives its id from it as `<id>:<part>`. Generated when omitted.",
    },
    ids: {
      type: "Partial<Record<SwitchPart, string>>",
      description:
        "Overrides generated ids for individual parts. Inside a Field the root keeps an `id` or `ids.root` you set, and the field's label points at it; with neither, the root takes the field's control id.",
    },
    dir: {
      type: '"ltr" | "rtl"',
      description: "Text direction. In right-to-left text the thumb slides to the left when on.",
      default: "ltr",
    },
    checked: {
      type: "boolean",
      description: "Controlled on state. Pair with onCheckedChange.",
      controlled: true,
    },
    defaultChecked: {
      type: "boolean",
      description: "Initial on state when uncontrolled.",
      default: "false",
    },
    name: {
      type: "string",
      description: "The name the value is submitted under. Without it the switch submits nothing.",
    },
    value: {
      type: "string",
      description: "The value submitted while on. Nothing is submitted while off.",
      default: "on",
    },
    form: {
      type: "string",
      description:
        "Associates the hidden input with a form by id, for a switch rendered outside the form.",
    },
    required: {
      type: "boolean",
      description:
        "Requires the switch to be on before the form submits (native constraint validation). Inherited from a Field unless set.",
      default: "false",
    },
    disabled: {
      type: "boolean",
      description:
        "Removes the switch from the tab order, ignores the pointer and the keyboard, and leaves its value out of the form. Inherited from a Field unless set.",
      default: "false",
    },
    readOnly: {
      type: "boolean",
      description:
        "Keeps the switch focusable and submitted, but ignores clicks, Space, Enter, and label clicks. A controlled change, setChecked, or a form reset still changes it. Inherited from a Field unless set.",
      default: "false",
    },
    invalid: {
      type: "boolean",
      description:
        "Marks the switch as invalid with aria-invalid and data-invalid. Inherited from a Field unless set.",
      default: "false",
    },
  },
  events: {
    onCheckedChange: {
      payload: "boolean",
      description:
        "Fired when the switch requests a new state: on a user toggle, on setChecked, and on a form reset that changes the state.",
    },
  },
  keyboard: switchKeyboard,
  aria: switchAria,
  look: switchLook,
} as const satisfies ComponentSpec<SwitchPart, keyof SwitchProps, keyof SwitchEvents>;
