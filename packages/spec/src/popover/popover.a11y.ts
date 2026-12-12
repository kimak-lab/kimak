import type { KeyBinding } from "../types.js";
import type { PopoverPart } from "./popover.anatomy.js";

/** Keys the popover handles. */
export const popoverKeyboard = [
  {
    key: "Enter",
    code: "Enter",
    slot: "trigger",
    when: "The trigger has focus.",
    then: "Opens the popover, or closes it when it is open.",
  },
  {
    key: "Space",
    code: "Space",
    slot: "trigger",
    when: "The trigger has focus.",
    then: "Opens the popover, or closes it when it is open.",
  },
  {
    key: "Escape",
    code: "Escape",
    slot: "content",
    when: "The popover is open and closeOnEscape is not false.",
    then: "Closes the popover and returns focus to the trigger.",
    preventDefault: true,
  },
  {
    key: "Tab",
    code: "Tab",
    slot: "content",
    when: "Focus leaves the trigger and the content.",
    then: "Closes the popover.",
  },
] as const satisfies readonly KeyBinding<PopoverPart>[];

/** What the popover does for assistive technology. */
export const popoverAria = [
  "The trigger is a native button with aria-haspopup=dialog.",
  "aria-expanded on the trigger reflects the open state.",
  "aria-controls on the trigger points at the content while the popover is open.",
  "The content has role=dialog. It is labelled by the title and described by the description when those parts are rendered.",
  "The popover is not modal: focus moves into the content when it opens and is not trapped.",
  "Closing with Escape or the close button returns focus to the trigger.",
] as const;
