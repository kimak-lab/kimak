import type { KeyBinding } from "../types.js";
import type { CardPart } from "./card.anatomy.js";

/** The card is not focusable and handles no keys. Controls inside it keep their own keys. */
export const cardKeyboard = [] as const satisfies readonly KeyBinding<CardPart>[];

/** The ARIA rules of the card. */
export const cardAria = [
  "The card adds no role. Its parts are divs, so a screen reader reads the content in order.",
  "The title is a div by default, because the right heading level depends on the page. Render it as h2, h3, or the level that continues the page outline, so screen reader users can jump to the card by heading.",
  "Render the root as an article for a self-contained item in a feed or a list, or as a section with aria-labelledby pointing at the title for a region of the page.",
  "Do not make the whole card a link or a button. Put the link on the title, so the accessible name stays short and the other controls in the card stay reachable.",
] as const;
