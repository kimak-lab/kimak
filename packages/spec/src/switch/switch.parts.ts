import { fieldStateDataAttrs } from "../field/field.parts.js";
import type { PartContract } from "../types.js";
import type { SwitchPart } from "./switch.anatomy.js";

/** Every value of a switch part's `data-state`. */
export const switchDataStates = ["checked", "unchecked"] as const;

/** A switch part's `data-state`. */
export type SwitchDataState = (typeof switchDataStates)[number];

/**
 * The data attributes of the root and the thumb: the state, plus the same four state flags a
 * Field writes on its parts, so a switch styles alike inside and outside a field.
 */
const stateDataAttrs = ["data-state", ...fieldStateDataAttrs] as const;

/** The part contracts of the switch. */
export const switchParts = {
  root: {
    slot: "root",
    tag: "button",
    role: "switch",
    description:
      'The control: a native button with `role="switch"` that takes focus, toggles on click, Space, and Enter, and is what a label points at. It is also the track the thumb slides along.',
    dataAttrs: stateDataAttrs,
    dataStates: switchDataStates,
    ariaAttrs: ["aria-checked", "aria-required", "aria-readonly", "aria-invalid"],
    props: {
      hiddenInputProps: {
        type: "object",
        description:
          "Attributes and listeners for the hidden input, such as a `ref` and a change listener from a form library. Its `type` and its checked state belong to the switch.",
      },
      thumbProps: {
        type: "object",
        description:
          "On `Switch`, which renders the thumb itself: attributes for the thumb. The content of `Switch` becomes the content of the thumb.",
      },
    },
  },
  thumb: {
    slot: "thumb",
    tag: "span",
    description:
      "The knob inside the root. Always rendered; it slides to the end of the root while the switch is on. It can hold an icon.",
    dataAttrs: stateDataAttrs,
    dataStates: switchDataStates,
    ariaAttrs: ["aria-hidden"],
  },
  hiddenInput: {
    slot: "hiddenInput",
    tag: "input",
    description:
      "A visually hidden native checkbox after the root. It mirrors the state so the form submits, resets, and validates the value, and it reports user changes with native input events. The root renders it; pass its attributes through `hiddenInputProps`.",
    dataAttrs: [],
    ariaAttrs: ["aria-hidden"],
  },
} as const satisfies Record<SwitchPart, PartContract<SwitchPart>>;
