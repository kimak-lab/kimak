import type { KeyBinding } from "../types.js";
import type { ButtonPart } from "./button.anatomy.js";

/** Keys the button handles. Activation is native, so both keys come from the browser. */
export const buttonKeyboard = [
  {
    key: "Enter",
    code: "Enter",
    slot: "root",
    when: "The button has focus and is not disabled or loading.",
    then: "Activates the button.",
  },
  {
    key: "Space",
    code: "Space",
    slot: "root",
    when: "The button has focus and is not disabled or loading.",
    then: "Activates the button.",
  },
] as const satisfies readonly KeyBinding<ButtonPart>[];

/** What the button does for assistive technology. */
export const buttonAria = [
  "The root is a native button element, so its role is implicit.",
  "aria-disabled is set while the button is disabled or loading.",
  "aria-busy is set while the button is loading.",
  "A loading button omits the native disabled attribute, so it stays in the tab order and screen readers can still reach it.",
  "focusableWhenDisabled keeps a disabled button in the tab order the same way.",
  "The indicator is aria-hidden. The busy state is announced through aria-busy on the root.",
] as const;
