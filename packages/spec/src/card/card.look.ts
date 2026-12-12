import { createPartAttrs } from "../look.js";
import type { LookContract } from "../types.js";
import { cardAnatomy, type CardPart } from "./card.anatomy.js";

/** Every value of the card `size` look prop. */
export const cardSizes = ["sm", "md"] as const;

/** A card size, written to `data-size`. */
export type CardSize = (typeof cardSizes)[number];

/** The look vocabulary of the card: `size` on the root. */
export const cardLook = {
  size: {
    attr: "data-size",
    slot: "root",
    values: cardSizes,
    default: "md",
    description:
      "The inner spacing: 1.5rem at md, 1rem at sm for a compact card. Omit it for the default.",
  },
} as const satisfies Record<string, LookContract<CardPart>>;

/**
 * Anatomy and look attrs for a card root. An omitted `size` writes no attribute; the recipe's
 * base rule is the `md` look.
 *
 * @example
 * ```tsx
 * <section {...cardAttrs({ size: "sm" })}>…</section>
 * ```
 */
export const cardAttrs = /* @__PURE__ */ createPartAttrs(cardAnatomy.root, cardLook);

/** Anatomy attrs for a card header. */
export const cardHeaderAttrs = /* @__PURE__ */ createPartAttrs(cardAnatomy.header);

/** Anatomy attrs for a card title. Spread them on the heading element that fits the page. */
export const cardTitleAttrs = /* @__PURE__ */ createPartAttrs(cardAnatomy.title);

/** Anatomy attrs for a card description. */
export const cardDescriptionAttrs = /* @__PURE__ */ createPartAttrs(cardAnatomy.description);

/** Anatomy attrs for a card action, the control in the top end corner of the header. */
export const cardActionAttrs = /* @__PURE__ */ createPartAttrs(cardAnatomy.action);

/** Anatomy attrs for a card content area. */
export const cardContentAttrs = /* @__PURE__ */ createPartAttrs(cardAnatomy.content);

/** Anatomy attrs for a card footer. */
export const cardFooterAttrs = /* @__PURE__ */ createPartAttrs(cardAnatomy.footer);
