import type { ComponentSpec } from "../types.js";
import { sheetAria, sheetKeyboard } from "./sheet.a11y.js";
import type { SheetPart } from "./sheet.anatomy.js";
import { sheetLook } from "./sheet.look.js";
import { sheetParts } from "./sheet.parts.js";
import type { SheetEvents, SheetProps } from "./sheet.types.js";

/** The full contract of the sheet. */
export const sheetSpec = {
  name: "sheet",
  kind: "machine",
  description:
    "A panel that slides in from an edge of the screen and holds a form or a list of options next to the page. Headless: consumers style parts via `data-slot`. It is a dialog with a different look: while modal it traps focus, locks the page scroll, and makes the rest of the page inert. It closes on Escape or an interaction outside. The header and the footer carry padding; content between them needs its own.",
  parts: sheetParts,
  props: {
    id: {
      type: "string",
      description:
        "The base of the part ids: each part gets `<id>:<part>`. Generated when omitted.",
    },
    ids: {
      type: "Partial<Record<SheetPart, string>>",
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
        "Whether the sheet blocks the rest of the page. A modal sheet traps focus, locks the page scroll, and makes everything outside the content inert. With `false` the sheet does none of the three, renders no overlay, and the page behind it stays usable. The three behaviors are read when the sheet opens; the overlay follows the prop.",
      default: "true",
    },
    closeOnEscape: {
      type: "boolean",
      description: "Close when Escape is pressed.",
      default: "true",
    },
    closeOnInteractOutside: {
      type: "boolean",
      description: "Close on a pointer down or a focus move outside the content and the trigger.",
      default: "true",
    },
    initialFocus: {
      type: "() => HTMLElement | null",
      description:
        "Returns the element that takes focus when the sheet opens. By default focus goes to the first tabbable element inside the content, else to the content itself. Returning `null` falls back to the default.",
    },
    finalFocus: {
      type: "() => HTMLElement | null",
      description:
        "Returns the element that takes focus when the sheet closes. By default focus returns to the trigger. Returning `null` falls back to the default.",
    },
  },
  events: {
    onOpenChange: {
      payload: "boolean",
      description: "Fired when the sheet requests an open state change.",
    },
  },
  keyboard: sheetKeyboard,
  aria: sheetAria,
  look: sheetLook,
  presence: {
    parts: ["overlay", "content"],
    forceMount: false,
  },
} as const satisfies ComponentSpec<SheetPart, keyof SheetProps, keyof SheetEvents>;
