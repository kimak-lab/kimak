import type { ComponentSpec } from "../types.js";
import { alertDialogAria, alertDialogKeyboard } from "./alert-dialog.a11y.js";
import type { AlertDialogPart } from "./alert-dialog.anatomy.js";
import { alertDialogParts } from "./alert-dialog.parts.js";
import type { AlertDialogEvents, AlertDialogProps } from "./alert-dialog.types.js";

/** The full contract of the alert dialog. */
export const alertDialogSpec = {
  name: "alert-dialog",
  kind: "machine",
  description:
    'A modal dialog that interrupts the user with a decision and waits for the answer. Headless: consumers style parts via `data-slot`. It is a dialog with `role="alertdialog"`: it traps focus, locks the page scroll, and makes the rest of the page inert. Focus starts on the cancel button, and a press outside does not close it. It closes on Escape, or through the action or the cancel button.',
  parts: alertDialogParts,
  props: {
    id: {
      type: "string",
      description:
        "The base of the part ids: each part gets `<id>:<part>`. Generated when omitted.",
    },
    ids: {
      type: "Partial<Record<AlertDialogPart, string>>",
      description: "Overrides generated ids for individual parts.",
    },
    dir: { type: '"ltr" | "rtl"', description: "Text direction.", default: "ltr" },
    open: {
      type: "boolean",
      description: "Controlled open state. Pair with `onOpenChange`.",
      controlled: true,
    },
    defaultOpen: {
      type: "boolean",
      description: "Initial open state when uncontrolled.",
      default: "false",
    },
    closeOnEscape: {
      type: "boolean",
      description: "Close when Escape is pressed. Escape counts as a cancel.",
      default: "true",
    },
    closeOnInteractOutside: {
      type: "boolean",
      description:
        "Close on a pointer down or a focus move outside the content and the trigger. An alert dialog interrupts the user for a decision, so a stray press does not answer it.",
      default: "false",
    },
    initialFocus: {
      type: "() => HTMLElement | null",
      description:
        "Returns the element that takes focus when the alert dialog opens. By default focus goes to the cancel button. Returning `null` falls back to the default.",
    },
    finalFocus: {
      type: "() => HTMLElement | null",
      description:
        "Returns the element that takes focus when the alert dialog closes. By default focus returns to the trigger. Returning `null` falls back to the default.",
    },
  },
  events: {
    onOpenChange: {
      payload: "boolean",
      description: "Fired when the alert dialog requests an open state change.",
    },
  },
  keyboard: alertDialogKeyboard,
  aria: alertDialogAria,
  presence: {
    parts: ["overlay", "content"],
    forceMount: false,
  },
} as const satisfies ComponentSpec<
  AlertDialogPart,
  keyof AlertDialogProps,
  keyof AlertDialogEvents
>;
