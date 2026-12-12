import { fieldStateDataAttrs } from "../field/field.parts.js";
import type { PartContract } from "../types.js";
import type { RadioGroupPart } from "./radio-group.anatomy.js";

/** Every value of a radio group item's or indicator's `data-state`. */
export const radioGroupDataStates = ["checked", "unchecked"] as const;

/** A radio group item's or indicator's `data-state`. */
export type RadioGroupDataState = (typeof radioGroupDataStates)[number];

/**
 * The data attributes of an item and its indicator: the state, plus the same four state flags a
 * Field writes on its parts, so a radio group styles alike inside and outside a field.
 */
const itemStateDataAttrs = ["data-state", ...fieldStateDataAttrs] as const;

/** The part contracts of the radio group. */
export const radioGroupParts = {
  root: {
    slot: "root",
    tag: "div",
    role: "radiogroup",
    description:
      "The container of the items. While focus is outside the group it is the group's only tab stop and forwards focus to the checked item, or to the first enabled item. It is not labelable by `<label for>`: name it with `aria-label`, `aria-labelledby`, or a FieldLabel inside a Field.",
    dataAttrs: ["data-orientation", ...fieldStateDataAttrs],
    ariaAttrs: ["aria-orientation", "aria-required", "aria-readonly", "aria-invalid"],
  },
  item: {
    slot: "item",
    tag: "button",
    role: "radio",
    description:
      "One option of the group: a native button with role radio that takes focus, is checked by a click, Space, or an arrow key, and is what a label points at.",
    dataAttrs: [...itemStateDataAttrs, "data-value"],
    dataStates: radioGroupDataStates,
    ariaAttrs: ["aria-checked", "aria-invalid"],
    props: {
      value: {
        type: "string",
        description:
          "The value the group takes when this item is checked, and the value its hidden input submits. Unique within the group, and not empty: an empty value means that no item is checked.",
        required: true,
      },
      disabled: {
        type: "boolean",
        description:
          "Makes this item natively disabled. The arrow keys skip it, and its hidden input is left out of the form. A disabled group disables every item.",
        default: "false",
      },
      id: {
        type: "string",
        description:
          "The id of the item's button, for a `<label for>` that names it. Items have no generated id.",
      },
    },
  },
  indicator: {
    slot: "indicator",
    tag: "span",
    description:
      "The mark inside an item. Rendered while the item is checked; it holds your icon, or stays empty for the recipe to draw a dot.",
    dataAttrs: itemStateDataAttrs,
    dataStates: radioGroupDataStates,
    ariaAttrs: ["aria-hidden"],
    props: {
      forceMount: {
        type: "boolean",
        description:
          "Keeps the indicator mounted while the item is unchecked, for exit animations or an icon that styles both states itself.",
        default: "false",
      },
    },
  },
  hiddenInput: {
    slot: "hiddenInput",
    tag: "input",
    description:
      "A visually hidden native radio after each item, with the group's `name` and the item's `value`. It mirrors the state so the form submits, resets, and validates the group's value, and it reports user changes with native input events. The item renders it; it is not a component of its own, and its props go through the item's `hiddenInputProps`.",
    dataAttrs: [],
    ariaAttrs: ["aria-hidden"],
  },
} as const satisfies Record<RadioGroupPart, PartContract<RadioGroupPart>>;
