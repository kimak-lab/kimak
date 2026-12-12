import { fieldStateDataAttrs } from "../field/field.parts.js";
import type { PartContract } from "../types.js";
import type { CheckboxPart } from "./checkbox.anatomy.js";

/** Every value of a checkbox part's `data-state`. */
export const checkboxDataStates = ["checked", "unchecked", "indeterminate"] as const;

/** A checkbox part's `data-state`. */
export type CheckboxDataState = (typeof checkboxDataStates)[number];

/**
 * The data attributes of the root and the indicator: the state, plus the same four state flags a
 * Field writes on its parts, so a checkbox styles alike inside and outside a field.
 */
const stateDataAttrs = ["data-state", ...fieldStateDataAttrs] as const;

/** The part contracts of the checkbox. */
export const checkboxParts = {
  root: {
    slot: "root",
    tag: "button",
    role: "checkbox",
    description:
      "The control: a native button with role checkbox that takes focus, toggles on click and Space, and is what a label points at.",
    dataAttrs: stateDataAttrs,
    dataStates: checkboxDataStates,
    ariaAttrs: ["aria-checked", "aria-required", "aria-readonly", "aria-invalid"],
    props: {
      hiddenInputProps: {
        type: "object",
        description:
          "Attributes and listeners for the hidden input, such as the `ref` and the change listener of a form library. Its `type` and checked state belong to the checkbox.",
      },
    },
  },
  indicator: {
    slot: "indicator",
    tag: "span",
    description:
      "The mark inside the root. Rendered while the checkbox is checked or indeterminate; it holds your icon, or stays empty for the recipe to draw a check or a dash.",
    dataAttrs: stateDataAttrs,
    dataStates: checkboxDataStates,
    ariaAttrs: ["aria-hidden"],
    props: {
      forceMount: {
        type: "boolean",
        description:
          "Keeps the indicator mounted while unchecked, for exit animations or an icon that styles all three states itself.",
        default: "false",
      },
    },
  },
  hiddenInput: {
    slot: "hiddenInput",
    tag: "input",
    description:
      "A visually hidden native checkbox after the root. It mirrors the state so the form submits, resets, and validates the value, and it reports user changes with native input events. The root renders it; it is not a component of its own, and its props go through the root's `hiddenInputProps`.",
    dataAttrs: [],
    ariaAttrs: ["aria-hidden"],
  },
} as const satisfies Record<CheckboxPart, PartContract<CheckboxPart>>;
