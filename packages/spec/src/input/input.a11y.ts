import type { KeyBinding } from "../types.js";
import type { InputPart } from "./input.anatomy.js";

/** The input adds no keys: it keeps the native input behavior. */
export const inputKeyboard = [] as const satisfies readonly KeyBinding<InputPart>[];

/** The ARIA rules of the input. */
export const inputAria = [
  "root is a native input; name it with a label (a Label whose `for` points at its `id`, or FieldLabel inside a Field)",
  "inside a Field the field's label points at it: at its own `id` when it has one, otherwise at the control id the field gives it",
  "inside a Field it takes aria-describedby, aria-invalid, and native `disabled`, `required`, and `readonly` from the field",
  "its own disabled, required, and readOnly props win over the field's",
  "standalone, mark an invalid value with aria-invalid yourself",
] as const;
