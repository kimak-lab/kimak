import type { KeyBinding } from "../types.js";
import type { SheetPart } from "./sheet.anatomy.js";

/** Keys the sheet handles. */
export const sheetKeyboard = [
  {
    key: "Enter",
    code: "Enter",
    slot: "trigger",
    when: "The trigger has focus.",
    then: "Opens the sheet.",
  },
  {
    key: "Space",
    code: "Space",
    slot: "trigger",
    when: "The trigger has focus.",
    then: "Opens the sheet.",
  },
  {
    key: "Escape",
    code: "Escape",
    slot: "content",
    when: "The sheet is open, it is the topmost layer, and `closeOnEscape` is not `false`.",
    then: "Closes the sheet and returns focus to the trigger.",
    preventDefault: true,
  },
  {
    key: "Tab",
    code: "Tab",
    slot: "content",
    when: "The sheet is modal and focus is on the last tabbable element inside the content.",
    then: "Moves focus to the first tabbable element inside the content.",
    preventDefault: true,
  },
  {
    key: "Shift + Tab",
    code: "Tab",
    shift: true,
    slot: "content",
    when: "The sheet is modal and focus is on the first tabbable element inside the content.",
    then: "Moves focus to the last tabbable element inside the content.",
    preventDefault: true,
  },
] as const satisfies readonly KeyBinding<SheetPart>[];

/** What the sheet does for assistive technology. */
export const sheetAria = [
  'The content has `role="dialog"`: a sheet is a dialog attached to a screen edge.',
  'The content has `aria-modal="true"` only while the sheet is modal.',
  "The content is labelled by the title with `aria-labelledby` and described by the description with `aria-describedby`, each only while that part is rendered.",
  "A sheet without a `SheetTitle` needs an `aria-label` on the content from the consumer.",
  'The trigger has `aria-haspopup="dialog"` and `aria-expanded`, which reflects the open state.',
  "The trigger has `aria-controls` pointing at the content only while the content is rendered.",
  "While a modal sheet is open, the rest of the page is inert and hidden from assistive technology.",
  "Focus moves into the content when the sheet opens and returns to the trigger, or to `finalFocus`, when it closes.",
] as const;
