import { createAnatomy } from "../anatomy.js";

/**
 * The anatomy of the card: a `root` surface with a `header` (holding `title`, `description`, and
 * `action`), a `content` area, and a `footer`.
 */
export const cardAnatomy = /* @__PURE__ */ createAnatomy("card", [
  "root",
  "header",
  "title",
  "description",
  "action",
  "content",
  "footer",
] as const);

/** The name of a card part. */
export type CardPart = (typeof cardAnatomy.parts)[number];
