import type { ComponentSpec } from "../types.js";
import { checkboxAria, checkboxKeyboard } from "./checkbox.a11y.js";
import type { CheckboxPart } from "./checkbox.anatomy.js";
import { checkboxParts } from "./checkbox.parts.js";
import type { CheckboxEvents, CheckboxProps } from "./checkbox.types.js";

/** The full contract of the checkbox. */
export const checkboxSpec = {
  name: "checkbox",
  kind: "machine",
  description:
    "A control that is checked, unchecked, or indeterminate. It submits, resets, and validates with a form like a native checkbox through a visually hidden input, and joins the Field it is rendered in.",
  parts: checkboxParts,
  props: {
    id: {
      type: "string",
      description:
        "The id of the root element. Every other part derives its id from it as `<id>:<part>`. Generated when omitted.",
    },
    ids: {
      type: "Partial<Record<CheckboxPart, string>>",
      description:
        "Overrides generated ids for individual parts. Inside a Field the root keeps an `id` or `ids.root` you set, and the field's label points at it; with neither, the root takes the field's control id.",
    },
    dir: { type: '"ltr" | "rtl"', description: "Text direction.", default: "ltr" },
    checked: {
      type: 'boolean | "indeterminate"',
      description: "Controlled checked state. Pair with onCheckedChange.",
      controlled: true,
    },
    defaultChecked: {
      type: 'boolean | "indeterminate"',
      description: "Initial checked state when uncontrolled.",
      default: "false",
    },
    name: {
      type: "string",
      description:
        "The name the value is submitted under. Without it the checkbox submits nothing.",
    },
    value: {
      type: "string",
      description:
        "The value submitted while checked. Nothing is submitted while unchecked or indeterminate.",
      default: "on",
    },
    form: {
      type: "string",
      description:
        "Associates the hidden input with a form by id, for a checkbox rendered outside the form.",
    },
    required: {
      type: "boolean",
      description:
        "Requires the checkbox to be checked before the form submits (native constraint validation). Inherited from a Field unless set.",
      default: "false",
    },
    disabled: {
      type: "boolean",
      description:
        "Removes the checkbox from the tab order, ignores the pointer and the keyboard, and leaves its value out of the form. Inherited from a Field unless set.",
      default: "false",
    },
    readOnly: {
      type: "boolean",
      description:
        "Keeps the checkbox focusable and submitted, but ignores clicks, Space, and label clicks. A controlled change, setChecked, or a form reset still changes it. Inherited from a Field unless set.",
      default: "false",
    },
    invalid: {
      type: "boolean",
      description:
        "Marks the checkbox as invalid with aria-invalid and data-invalid. Inherited from a Field unless set.",
      default: "false",
    },
  },
  events: {
    onCheckedChange: {
      payload: 'boolean | "indeterminate"',
      description:
        "Fired when the checkbox requests a new checked state: on a user toggle, on setChecked, and on a form reset that changes the state.",
    },
  },
  keyboard: checkboxKeyboard,
  aria: checkboxAria,
  presence: {
    parts: ["indicator"],
    forceMount: false,
  },
} as const satisfies ComponentSpec<CheckboxPart, keyof CheckboxProps, keyof CheckboxEvents>;
