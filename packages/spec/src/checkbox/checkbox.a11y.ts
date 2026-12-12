import type { KeyBinding } from "../types.js";
import type { CheckboxPart } from "./checkbox.anatomy.js";

/**
 * The keys of the checkbox. Space toggles, as on a native checkbox. Enter does not: a native
 * button activates on Enter, a checkbox must not (WAI-ARIA checkbox pattern).
 */
export const checkboxKeyboard = [
  {
    key: "Space",
    code: "Space",
    slot: "root",
    when: "root focused, not disabled or read-only",
    then: "toggles: unchecked and indeterminate become checked, checked becomes unchecked",
  },
  {
    key: "Enter",
    code: "Enter",
    slot: "root",
    when: "root focused",
    then: "does nothing: a checkbox does not activate on Enter",
    preventDefault: true,
  },
] as const satisfies readonly KeyBinding<CheckboxPart>[];

/** The ARIA rules of the checkbox. */
export const checkboxAria = [
  "root is a native button with role=checkbox; aria-checked is true, false, or mixed (indeterminate)",
  "name it with a label: a `<label for>` pointing at the checkbox's `id`, a `<label>` wrapping the root, or a FieldLabel inside a Field",
  "clicking the label toggles once: the root is the label's first labelable descendant, because the hidden input comes after it",
  "aria-required, aria-readonly, and aria-invalid mirror required, readOnly, and invalid; disabled is native disabled",
  "read-only stays focusable and announced as read-only, but ignores clicks, Space, and label clicks",
  "inside a Field the root is also described by the field's description and error (aria-describedby)",
  "the indicator is aria-hidden: the state is announced from aria-checked, not from the mark",
  "the hidden input is aria-hidden and out of the tab order; when native validation focuses it, focus moves to the root",
] as const;
