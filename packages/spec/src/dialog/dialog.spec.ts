import type { ComponentSpec } from "../types.js";
import { dialogAria, dialogKeyboard } from "./dialog.a11y.js";
import type { DialogPart } from "./dialog.anatomy.js";
import { dialogParts } from "./dialog.parts.js";
import type { DialogEvents, DialogProps } from "./dialog.types.js";

/** The full contract of the dialog. */
export const dialogSpec = {
  name: "dialog",
  kind: "machine",
  description:
    "A window laid over the page that asks for the user's attention. Headless: consumers style parts via `data-slot`. While modal it traps focus, locks the page scroll, and makes the rest of the page inert. It closes on Escape or an interaction outside.",
  parts: dialogParts,
  props: {
    id: {
      type: "string",
      description:
        "The base of the part ids: each part gets `<id>:<part>`. Generated when omitted.",
    },
    ids: {
      type: "Partial<Record<DialogPart, string>>",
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
    modal: {
      type: "boolean",
      description:
        "Whether the dialog blocks the rest of the page. A modal dialog traps focus, locks the page scroll, and makes everything outside the content inert. With `false` the dialog does none of the three, renders no overlay, and the page behind it stays usable. The three behaviors are read when the dialog opens; the overlay follows the prop.",
      default: "true",
    },
    closeOnEscape: {
      type: "boolean",
      description: "Close when Escape is pressed.",
      default: "true",
    },
    closeOnInteractOutside: {
      type: "boolean",
      description:
        "Close on a pointer down or a focus move outside the content and the trigger. A press on the overlay is a press outside.",
      default: "true",
    },
    initialFocus: {
      type: "() => HTMLElement | null",
      description:
        "Returns the element that takes focus when the dialog opens. By default focus goes to the first tabbable element inside the content, else to the content itself. Returning `null` falls back to the default.",
    },
    finalFocus: {
      type: "() => HTMLElement | null",
      description:
        "Returns the element that takes focus when the dialog closes. By default focus returns to the trigger. Returning `null` falls back to the default.",
    },
  },
  events: {
    onOpenChange: {
      payload: "boolean",
      description:
        "Fired when the dialog requests an open state change: a press on the trigger or on a close button, Escape, or an interaction outside. A controlled dialog changes only when `open` follows.",
    },
  },
  keyboard: dialogKeyboard,
  aria: dialogAria,
  presence: {
    parts: ["overlay", "content"],
    forceMount: false,
  },
} as const satisfies ComponentSpec<DialogPart, keyof DialogProps, keyof DialogEvents>;
