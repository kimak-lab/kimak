import type { PartContract } from "../types.js";
import type { CardPart } from "./card.anatomy.js";

/** The part contracts of the card. */
export const cardParts = {
  root: {
    slot: "root",
    tag: "div",
    description:
      "The surface that groups the other parts. It has no role; render it as an article or a section when the card is a self-contained item or a region of the page.",
    dataAttrs: [],
    cssVars: {
      "--kimak-card-spacing":
        "The inner spacing of the card: 1.5rem, or 1rem when size is sm. The gap between parts, the block padding of the root, and the inline padding of header, content, and footer use it.",
    },
  },
  header: {
    slot: "header",
    tag: "div",
    description:
      "The top row. It stacks the title and the description and puts an action in a column at the end.",
    dataAttrs: [],
  },
  title: {
    slot: "title",
    tag: "div",
    description:
      "The name of the card. It renders a div, so it adds no heading by default; render it as the heading level that fits the page outline.",
    dataAttrs: [],
  },
  description: {
    slot: "description",
    tag: "div",
    description: "Supporting text under the title, in the muted color.",
    dataAttrs: [],
  },
  action: {
    slot: "action",
    tag: "div",
    description:
      "A control in the top end corner of the header, such as a button or a link. It spans the title and the description rows.",
    dataAttrs: [],
  },
  content: {
    slot: "content",
    tag: "div",
    description: "The main body of the card.",
    dataAttrs: [],
  },
  footer: {
    slot: "footer",
    tag: "div",
    description: "The bottom row, laid out as a flex row, usually for actions.",
    dataAttrs: [],
  },
} as const satisfies Record<CardPart, PartContract<CardPart>>;
