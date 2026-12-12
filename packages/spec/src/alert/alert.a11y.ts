import type { KeyBinding } from "../types.js";
import type { AlertPart } from "./alert.anatomy.js";

/** The alert is not focusable and handles no keys. Links inside it keep their own keys. */
export const alertKeyboard = [] as const satisfies readonly KeyBinding<AlertPart>[];

/** The ARIA rules of the alert. */
export const alertAria = [
  "The root has no role by default. A callout that is on the page from the start is read in place, like a paragraph, and is not announced on load.",
  'Pass role="status" for a message that appears after a user action and can wait, such as "Changes saved". Screen readers announce it politely, after what they are reading.',
  'Pass role="alert" only for an urgent message that must interrupt, such as a failed payment. Screen readers announce it at once, so use it sparingly.',
  'Screen readers announce what changes inside a live region that is already in the page. Render the alert with its role from the start and change its text; only role="alert" is also announced reliably when it is inserted together with its text.',
  'The icon has aria-hidden="true". Put the meaning in the title, for example "Error" or "Payment failed", and do not rely on the icon or the color alone.',
  "The alert does not take focus. When the user must act on the message, move focus to it yourself, or use an alert dialog.",
] as const;
