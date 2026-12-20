import type { KeyBinding } from "../types.js";
import type { AlertDialogPart } from "./alert-dialog.anatomy.js";

/** Keys the alert dialog handles. */
export const alertDialogKeyboard = [
  {
    key: "Enter",
    code: "Enter",
    slot: "trigger",
    when: "The trigger has focus.",
    then: "Opens the alert dialog and moves focus to the cancel button.",
  },
  {
    key: "Space",
    code: "Space",
    slot: "trigger",
    when: "The trigger has focus.",
    then: "Opens the alert dialog and moves focus to the cancel button.",
  },
  {
    key: "Escape",
    code: "Escape",
    slot: "content",
    when: "The alert dialog is open, it is the topmost layer, and `closeOnEscape` is not `false`.",
    then: "Closes the alert dialog, as the cancel button does, and returns focus to the trigger.",
    preventDefault: true,
  },
  {
    key: "Tab",
    code: "Tab",
    slot: "content",
    when: "Focus is on the last tabbable element inside the content.",
    then: "Moves focus to the first tabbable element inside the content.",
    preventDefault: true,
  },
  {
    key: "Shift + Tab",
    code: "Tab",
    shift: true,
    slot: "content",
    when: "Focus is on the first tabbable element inside the content.",
    then: "Moves focus to the last tabbable element inside the content.",
    preventDefault: true,
  },
] as const satisfies readonly KeyBinding<AlertDialogPart>[];

/** What the alert dialog does for assistive technology. */
export const alertDialogAria = [
  'The content has `role="alertdialog"`.',
  'The content always has `aria-modal="true"`: an alert dialog is modal, so it has no `modal` prop.',
  "The content is labelled by the title with `aria-labelledby` and described by the description with `aria-describedby`, each only while that part is rendered.",
  "An alert dialog must have an `AlertDialogTitle`, and should have an `AlertDialogDescription` that says what the decision costs. Without a title it needs an `aria-label` on the content from the consumer.",
  "Focus starts on the cancel button, the least destructive action, so pressing Enter right after the dialog opens does not confirm it. Set `initialFocus` to start somewhere else.",
  "A press or a focus move outside the content does not close the alert dialog, because it asks for a decision. Escape closes it as a cancel.",
  "There is no close button in the corner: the alert dialog is left through the action or the cancel button.",
  'The trigger has `aria-haspopup="dialog"` and `aria-expanded`, which reflects the open state.',
  "The trigger has `aria-controls` pointing at the content only while the content is rendered.",
  "While the alert dialog is open, the rest of the page is inert and hidden from assistive technology.",
  "Focus returns to the trigger, or to `finalFocus`, when the alert dialog closes.",
  "Use an alert dialog only for a decision that interrupts the user, such as confirming a destructive action. Use a dialog for anything else.",
] as const;
