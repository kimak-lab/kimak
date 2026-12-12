import type { KeyBinding } from "../types.js";
import type { FieldPart } from "./field.anatomy.js";

/** The field adds no keys: the control keeps its own keyboard behavior. */
export const fieldKeyboard = [] as const satisfies readonly KeyBinding<FieldPart>[];

/** The ARIA rules of the field. */
export const fieldAria = [
  "label is a native label whose `for` points at the control's id, the one the control was given or else the field's; clicking it focuses or activates the control",
  "control is described by the description and, while invalid, by the error (aria-describedby); only ids of rendered parts are referenced",
  "aria-describedby is used rather than aria-errormessage, which screen readers support unevenly",
  "control has aria-invalid=true while the field is invalid",
  "disabled, required, and readOnly reach the control as native attributes",
  'error has role="alert": it mounts when the field turns invalid, and an inserted alert is announced reliably where a freshly inserted aria-live region often is not',
  "a control whose element is not labelable (a div with role=radiogroup or role=slider) is named with aria-labelledby pointing at the label",
] as const;
