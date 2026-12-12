import type { ComponentSpec } from "../types.js";
import { fieldAria, fieldKeyboard } from "./field.a11y.js";
import type { FieldPart } from "./field.anatomy.js";
import { fieldLook } from "./field.look.js";
import { fieldParts } from "./field.parts.js";
import type { FieldProps } from "./field.types.js";

/** The full contract of the field. */
export const fieldSpec = {
  name: "field",
  kind: "machine",
  description:
    "Connects one form control to its label, description, and error message, and exposes the field state (invalid, disabled, required, read-only) as data attributes on every part. It does not validate: you set invalid. Kimak controls (Input, Textarea, Checkbox, Select, …) join the field they are rendered in.",
  parts: fieldParts,
  props: {
    id: {
      type: "string",
      description:
        "The id of the root element. Every other part derives its id from it as `<id>:<part>`. Generated when omitted.",
    },
    ids: {
      type: "Partial<Record<FieldPart, string>>",
      description:
        "Overrides generated ids for individual parts. Set `ids.control` to choose the id the label points at. A control that has its own `id` keeps it, and the label points at that id instead.",
    },
    dir: { type: '"ltr" | "rtl"', description: "Text direction.", default: "ltr" },
    disabled: {
      type: "boolean",
      description:
        "Disables the control. Controls that join the field inherit it unless they set their own disabled.",
      default: "false",
    },
    invalid: {
      type: "boolean",
      description:
        "Marks the field as invalid: the control gets aria-invalid, the error is rendered and describes the control, and every part gets data-invalid.",
      default: "false",
    },
    required: {
      type: "boolean",
      description:
        "Marks the control as required. Controls that join the field inherit it unless they set their own required.",
      default: "false",
    },
    readOnly: {
      type: "boolean",
      description:
        "Makes the control read-only. Controls that join the field inherit it unless they set their own readOnly.",
      default: "false",
    },
  },
  events: {},
  keyboard: fieldKeyboard,
  aria: fieldAria,
  look: fieldLook,
  presence: {
    parts: ["error"],
    forceMount: false,
  },
} as const satisfies ComponentSpec<FieldPart, keyof FieldProps, never>;
