import { fieldStateDataAttrs } from "../field/field.parts.js";
import type { PartContract } from "../types.js";
import type { InputPart } from "./input.anatomy.js";

/** The part contracts of the input. */
export const inputParts = {
  root: {
    slot: "root",
    tag: "input",
    description:
      "A native input. Inside a Field it is the field's control: it keeps its own `id` or takes the field's, the field's label points at it, it is described by the field's messages, and it carries the field state. `data-invalid`, `data-disabled`, `data-required`, and `data-readonly` appear only inside a Field.",
    // Emitted only inside a Field, from the field's control binding.
    dataAttrs: fieldStateDataAttrs,
    ariaAttrs: ["aria-invalid", "aria-describedby"],
  },
} as const satisfies Record<InputPart, PartContract<InputPart>>;
