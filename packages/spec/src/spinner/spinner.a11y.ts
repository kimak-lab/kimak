import type { KeyBinding } from "../types.js";
import type { SpinnerPart } from "./spinner.anatomy.js";

/** The spinner is not focusable and handles no keys. */
export const spinnerKeyboard = [] as const satisfies readonly KeyBinding<SpinnerPart>[];

/** The ARIA rules of the spinner. */
export const spinnerAria = [
  'root has aria-hidden="true": the spinner is decorative',
  "announce the busy state on the control or region instead, e.g. aria-busy on a loading button",
] as const;
