import type { KeyBinding } from "../types.js";
import type { LabelPart } from "./label.anatomy.js";

/** The label handles no keys. */
export const labelKeyboard = [] as const satisfies readonly KeyBinding<LabelPart>[];

/** The ARIA rules of the label. */
export const labelAria = [
  "root is a native label: it names the control its for attribute points at, or the control it wraps",
  "clicking the label focuses or activates its control",
  "inside a Field use FieldLabel, which sets for to the field's control id",
] as const;
