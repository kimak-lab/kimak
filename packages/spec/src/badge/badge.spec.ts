import type { ComponentSpec } from "../types.js";
import { badgeAria, badgeKeyboard } from "./badge.a11y.js";
import type { BadgePart } from "./badge.anatomy.js";
import { badgeLook } from "./badge.look.js";
import { badgeParts } from "./badge.parts.js";

/** The full contract of the badge. */
export const badgeSpec = {
  name: "badge",
  kind: "look",
  description:
    "A small label for a status, a category, or a count. Look-only: it has no machine and renders a span, or a link or button through composition.",
  parts: badgeParts,
  props: {},
  events: {},
  keyboard: badgeKeyboard,
  aria: badgeAria,
  look: badgeLook,
} as const satisfies ComponentSpec<BadgePart, never, never>;
