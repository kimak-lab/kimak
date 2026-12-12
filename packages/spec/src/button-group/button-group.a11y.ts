import type { KeyBinding } from "../types.js";
import type { ButtonGroupPart } from "./button-group.anatomy.js";

/** The button group adds no keys: Tab moves between the buttons. */
export const buttonGroupKeyboard = [] as const satisfies readonly KeyBinding<ButtonGroupPart>[];

/** The ARIA rules of the button group. */
export const buttonGroupAria = [
  'root has role="group"; name it with aria-label or aria-labelledby',
  "Tab moves between the buttons; there is no arrow-key navigation",
  'pass role="toolbar" only when you add roving focus yourself',
  'separator has role="separator" with aria-orientation matching its orientation',
] as const;
