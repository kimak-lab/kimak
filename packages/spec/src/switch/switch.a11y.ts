import type { KeyBinding } from "../types.js";
import type { SwitchPart } from "./switch.anatomy.js";

/**
 * The keys of the switch. Space toggles (WAI-ARIA switch pattern). Enter toggles too, as the
 * pattern allows and as Radix and Base UI do: the root is a native button, which activates on
 * both keys.
 */
export const switchKeyboard = [
  {
    key: "Space",
    code: "Space",
    slot: "root",
    when: "root focused, not disabled or read-only",
    then: "toggles: off becomes on, on becomes off",
  },
  {
    key: "Enter",
    code: "Enter",
    slot: "root",
    when: "root focused, not disabled or read-only",
    then: "toggles, like Space",
  },
] as const satisfies readonly KeyBinding<SwitchPart>[];

/** The ARIA rules of the switch. */
export const switchAria = [
  "root is a native button with role=switch; aria-checked is true or false",
  "name it with a label: <label for> pointing at the root id, a <label> wrapping the root, or a FieldLabel inside a Field",
  "clicking the label toggles once: the root is the label's first labelable descendant, because the hidden input comes after it",
  "aria-required, aria-readonly, and aria-invalid mirror required, readOnly, and invalid; disabled is native disabled",
  "read-only stays focusable and announced as read-only, but ignores clicks, Space, Enter, and label clicks",
  "inside a Field the root is also described by the field's description and error (aria-describedby)",
  "the thumb is aria-hidden: the state is announced from aria-checked, not from the thumb or an icon inside it",
  "the hidden input is aria-hidden and out of the tab order; when native validation focuses it, focus moves to the root",
] as const;
