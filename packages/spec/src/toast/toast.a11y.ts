import type { KeyBinding } from "../types.js";
import type { ToastPart } from "./toast.anatomy.js";

/** Keys the toast handles. The shortcut rows list `F8`, the default of `hotkey`. */
export const toastKeyboard = [
  {
    key: "F8",
    code: "F8",
    slot: "viewport",
    when: "A toast is shown, focus is outside the region, and `F8` is one of the `hotkey` entries.",
    then: "Moves focus to the region and remembers where it was.",
    preventDefault: true,
  },
  {
    key: "F8",
    code: "F8",
    slot: "viewport",
    when: "Focus is inside the region.",
    then: "Returns focus to the element that had it before the region took focus.",
    preventDefault: true,
  },
  {
    key: "Tab",
    code: "Tab",
    slot: "root",
    when: "Focus is on the region itself or on a button inside a toast. The toast elements are not tab stops.",
    then: "From the region itself, moves focus to the first button of the first toast. From a button, moves to the next button of the toast, then through the next toasts, and then out of the region.",
  },
  {
    key: "Shift + Tab",
    code: "Tab",
    shift: true,
    slot: "root",
    when: "Focus is on the region itself or on a button inside a toast. The toast elements are not tab stops.",
    then: "From the region itself, moves focus to the element before the region in the page. From a button, moves to the previous button, through the previous toasts, and then out of the region.",
  },
  {
    key: "Escape",
    code: "Escape",
    slot: "root",
    when: "Focus is inside a toast and the toast is `dismissible`.",
    then: "Dismisses the toast and moves focus to the neighboring toast, or back to where it was before the region took focus.",
    preventDefault: true,
  },
  {
    key: "Escape",
    code: "Escape",
    slot: "viewport",
    when: "Focus is on the region itself, not inside a toast.",
    then: "Returns focus to the element that had it before the region took focus.",
    preventDefault: true,
  },
  {
    key: "Enter",
    code: "Enter",
    slot: "action",
    when: "The action button has focus.",
    then: "Runs the action and dismisses the toast.",
  },
  {
    key: "Space",
    code: "Space",
    slot: "action",
    when: "The action button has focus.",
    then: "Runs the action and dismisses the toast.",
  },
  {
    key: "Enter",
    code: "Enter",
    slot: "close",
    when: "The close button has focus.",
    then: "Dismisses the toast.",
  },
  {
    key: "Space",
    code: "Space",
    slot: "close",
    when: "The close button has focus.",
    then: "Dismisses the toast.",
  },
] as const satisfies readonly KeyBinding<ToastPart>[];

/** What the toast does for assistive technology. */
export const toastAria = [
  'The viewport is a `role="region"` landmark named by `aria-label` (`label`, "Notifications" by default), so a screen reader user can find it and jump to it. It lists its shortcut in `aria-keyshortcuts`.',
  'The viewport carries `aria-live="off"`. It announces nothing itself: each toast is its own live region. The attribute is also what keeps the region usable while a modal dialog is open, because a modal layer leaves live regions out when it makes the rest of the page inert.',
  'A toast has `role="status"`, `aria-live="polite"`, and `aria-atomic="true"`: a screen reader reads its whole text, title and description together, when it appears, after the speech in progress. Nothing is announced when a toast leaves.',
  'A toast of type `error` has `role="alert"` and `aria-live="assertive"` and interrupts the speech in progress. Only errors do, because interrupting makes the user lose what they were reading; a confirmation (`success`, `info`) or a warning can wait its turn.',
  "A toast is not labelled by its title or described by its description. A live region is announced by its content, and a name or description on top of it is read again by several screen readers, so the text would be spoken twice.",
  "A toast is a `div`, not a list item, so its live region role is not overridden. The viewport is a labelled region rather than a list, and the toasts follow the visual order, top to bottom.",
  "The close button has an accessible name, `aria-label` `Close` by default, because it shows only an icon.",
  "A toast disappears after a while, so it must not hold the only copy of important information or of an action that is available nowhere else (WCAG 2.2.1, Timing Adjustable). Put the same result on the page, such as an inline message or a status in the list that changed.",
  "Use a generous `duration`. Lifetimes pause while the pointer is over the region or focus is inside it, and while the page is hidden, so a user who needs more time can have it. A `loading` toast never times out: update or dismiss it when the work ends.",
  "Motion belongs to the recipe, which must respect `prefers-reduced-motion`.",
] as const;
