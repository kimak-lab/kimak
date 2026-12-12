import type { ComponentSpec } from "../types.js";
import { cardAria, cardKeyboard } from "./card.a11y.js";
import type { CardPart } from "./card.anatomy.js";
import { cardLook } from "./card.look.js";
import { cardParts } from "./card.parts.js";

/** The full contract of the card. */
export const cardSpec = {
  name: "card",
  kind: "look",
  description:
    "A surface that groups related content and actions: a header with a title, a description, and an action, then content and a footer. Look-only: it has no machine and renders divs.",
  parts: cardParts,
  props: {},
  events: {},
  keyboard: cardKeyboard,
  aria: cardAria,
  look: cardLook,
} as const satisfies ComponentSpec<CardPart, never, never>;
