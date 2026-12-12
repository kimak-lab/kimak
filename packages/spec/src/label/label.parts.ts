import type { PartContract } from "../types.js";
import type { LabelPart } from "./label.anatomy.js";

/** The part contracts of the label. */
export const labelParts = {
  root: {
    slot: "root",
    tag: "label",
    description:
      "A native label. Point it at a control's `id` with `for` (`htmlFor` in React), or wrap the control in it. Inside a Field, use FieldLabel, which is wired to the control and looks the same.",
    dataAttrs: [],
  },
} as const satisfies Record<LabelPart, PartContract<LabelPart>>;
