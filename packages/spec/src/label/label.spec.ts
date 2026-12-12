import type { ComponentSpec } from "../types.js";
import { labelAria, labelKeyboard } from "./label.a11y.js";
import type { LabelPart } from "./label.anatomy.js";
import { labelParts } from "./label.parts.js";

/** The full contract of the label. */
export const labelSpec = {
  name: "label",
  kind: "look",
  description:
    "A native label for a form control. Look-only: it has no machine. Inside a Field, FieldLabel is the wired label and shares this look.",
  parts: labelParts,
  props: {},
  events: {},
  keyboard: labelKeyboard,
  aria: labelAria,
} as const satisfies ComponentSpec<LabelPart, never, never>;
