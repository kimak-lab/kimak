import type { KeyBinding } from "../types.js";
import type { DialogPart } from "./dialog.anatomy.js";

/** Keys the dialog handles. */
export const dialogKeyboard = [
  {
    key: "Enter",
    code: "Enter",
    slot: "trigger",
    when: "The trigger has focus.",
    then: "Opens the dialog.",
  },
  {
    key: "Space",
    code: "Space",
    slot: "trigger",
    when: "The trigger has focus.",
    then: "Opens the dialog.",
  },
  {
    key: "Escape",
    code: "Escape",
    slot: "content",
    when: "The dialog is open, it is the topmost layer, and `closeOnEscape` is not `false`.",
    then: "Closes the dialog and returns focus to the trigger.",
    preventDefault: true,
  },
  {
    key: "Tab",
    code: "Tab",
    slot: "content",
    when: "The dialog is modal and focus is on the last tabbable element inside the content.",
    then: "Moves focus to the first tabbable element inside the content.",
    preventDefault: true,
  },
  {
    key: "Shift + Tab",
    code: "Tab",
    shift: true,
    slot: "content",
    when: "The dialog is modal and focus is on the first tabbable element inside the content.",
    then: "Moves focus to the last tabbable element inside the content.",
    preventDefault: true,
  },
] as const satisfies readonly KeyBinding<DialogPart>[];

/** What the dialog does for assistive technology. */
export const dialogAria = [
  "The content has `role=\"dialog\"`.",
  "The content has `aria-modal=\"true\"` only while the dialog is modal.",
  "The content is labelled by the title with `aria-labelledby` and described by the description with `aria-describedby`, each only while that part is rendered.",
  "A dialog without a `DialogTitle` needs an `aria-label` on the content from the consumer.",
  "The trigger has `aria-haspopup=\"dialog\"` and `aria-expanded`, which reflects the open state.",
  "The trigger has `aria-controls` pointing at the content only while the content is rendered.",
  "While a modal dialog is open, the rest of the page is inert and hidden from assistive technology.",
  "Focus moves into the content when the dialog opens and returns to the trigger, or to `finalFocus`, when it closes.",
] as const;
