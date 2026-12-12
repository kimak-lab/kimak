import type { KeyBinding } from "../types.js";
import type { BadgePart } from "./badge.anatomy.js";

/** The badge handles no keys. Rendered as a link or button, it keeps that element's keys. */
export const badgeKeyboard = [] as const satisfies readonly KeyBinding<BadgePart>[];

/** The ARIA rules of the badge. */
export const badgeAria = [
  "root is a span with no role: screen readers read its text inline with the content around it",
  "do not rely on color alone; the text must carry the meaning (for example 'Failed', not a red dot)",
  "give a bare count its context, for example '3 unread' or visually hidden text, so it is not read as a lone number",
  "rendered as a link or button, the badge takes that element's role and focus, and the recipe shows a focus ring",
] as const;
