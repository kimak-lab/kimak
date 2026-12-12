import type { PartContract } from "../types.js";
import type { FieldPart } from "./field.anatomy.js";

/** The boolean state attributes every field part carries, so the whole field styles from them. */
export const fieldStateDataAttrs = [
  "data-invalid",
  "data-disabled",
  "data-required",
  "data-readonly",
] as const;

/** The part contracts of the field. */
export const fieldParts = {
  root: {
    slot: "root",
    tag: "div",
    description: "The wrapper that groups the label, the control, and the messages.",
    // `data-orientation` is look vocabulary (`fieldLook`), written by product sugar.
    dataAttrs: fieldStateDataAttrs,
  },
  label: {
    slot: "label",
    tag: "label",
    description: "The label of the control. It points at the control with `for`.",
    dataAttrs: fieldStateDataAttrs,
  },
  control: {
    slot: "control",
    tag: "input",
    description:
      "The form control. A native input by default; compose it onto any element, or let a Kimak control (Input, Textarea, Checkbox, …) join the field instead.",
    dataAttrs: fieldStateDataAttrs,
    ariaAttrs: ["aria-invalid", "aria-describedby"],
  },
  description: {
    slot: "description",
    tag: "p",
    description: "Help text that describes the control.",
    dataAttrs: fieldStateDataAttrs,
  },
  error: {
    slot: "error",
    tag: "div",
    role: "alert",
    description:
      "The error message. Rendered while the field is invalid; it describes the control and is announced when it appears.",
    dataAttrs: fieldStateDataAttrs,
    props: {
      forceMount: {
        type: "boolean",
        description:
          "Keeps the error mounted while the field is valid, for exit animations or a message area that reserves its space. The control references it only while invalid. A mounted error shows its children whether or not the field is invalid, so render the message only while invalid.",
        default: "false",
      },
    },
  },
  content: {
    slot: "content",
    tag: "div",
    description:
      "An optional column that stacks the label, the description, and the error beside the control in a horizontal field. It takes the free space and wraps long text. It carries no ARIA: the label, the description, and the error keep their own wiring.",
    dataAttrs: fieldStateDataAttrs,
  },
} as const satisfies Record<FieldPart, PartContract<FieldPart>>;
