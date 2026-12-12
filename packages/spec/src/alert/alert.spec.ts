import type { ComponentSpec } from "../types.js";
import { alertAria, alertKeyboard } from "./alert.a11y.js";
import type { AlertPart } from "./alert.anatomy.js";
import { alertLook } from "./alert.look.js";
import { alertParts } from "./alert.parts.js";
import type { AlertProps } from "./alert.types.js";

/** The full contract of the alert. */
export const alertSpec = {
  name: "alert",
  kind: "look",
  description:
    "A callout for a message that needs the reader's attention, with an optional icon, a title, and a description. Look-only: it has no machine. It is static by default and becomes a live region only when you give it a role.",
  parts: alertParts,
  props: {
    role: {
      type: '"alert" | "status"',
      description:
        'Makes the alert a live region that screen readers announce. Omit it for a callout that is on the page from the start. Use "status" for a polite update after a user action, and "alert" only for an urgent message that must interrupt.',
    },
  },
  events: {},
  keyboard: alertKeyboard,
  aria: alertAria,
  look: alertLook,
} as const satisfies ComponentSpec<AlertPart, keyof AlertProps, never>;
