import type { PartContract, PropContract } from "../types.js";
import type { PaginationPart } from "./pagination.anatomy.js";

const disabledProp = {
  type: "boolean",
  description:
    'Makes the link unavailable: it renders an <a> without href, with role="link" and aria-disabled="true", and ignores composition, so it cannot navigate. Writes data-disabled.',
  default: "false",
} as const satisfies PropContract;

/** The part contracts of the pagination. */
export const paginationParts = {
  root: {
    slot: "root",
    tag: "nav",
    description:
      'The navigation landmark. It is named "Pagination" by default; pass aria-label to name it in another language.',
    dataAttrs: [],
    ariaAttrs: ["aria-label"],
  },
  content: {
    slot: "content",
    tag: "ul",
    description: "The list of items, laid out in a row.",
    dataAttrs: [],
  },
  item: {
    slot: "item",
    tag: "li",
    description: "One entry in the list. It holds a link or an ellipsis.",
    dataAttrs: [],
  },
  link: {
    slot: "link",
    tag: "a",
    // No static `role`: a disabled link has no href, so `paginationLinkAriaAttrs()` adds
    // role="link" to keep it announced as a link.
    description:
      'A link to one page, in the look of a ghost icon button. The current page is marked with aria-current="page" and drawn with an outline.',
    dataAttrs: ["data-active", "data-disabled"],
    ariaAttrs: ["aria-current", "aria-disabled"],
    props: {
      active: {
        type: "boolean",
        description:
          'Marks the link as the current page: writes aria-current="page" and data-active, and draws an outline.',
        default: "false",
      },
      disabled: disabledProp,
    },
  },
  previous: {
    slot: "previous",
    tag: "a",
    description:
      'The link to the previous page. It shows "Previous" by default, after a chevron the recipe draws while the link holds no icon.',
    dataAttrs: ["data-disabled"],
    ariaAttrs: ["aria-disabled"],
    props: { disabled: disabledProp },
  },
  next: {
    slot: "next",
    tag: "a",
    description:
      'The link to the next page. It shows "Next" by default, before a chevron the recipe draws while the link holds no icon.',
    dataAttrs: ["data-disabled"],
    ariaAttrs: ["aria-disabled"],
    props: { disabled: disabledProp },
  },
  ellipsis: {
    slot: "ellipsis",
    tag: "span",
    description:
      "A glyph that stands for skipped pages. It is hidden from assistive technology. The recipe draws three dots while it is empty; pass content to replace it.",
    dataAttrs: [],
    ariaAttrs: ["aria-hidden"],
  },
} as const satisfies Record<PaginationPart, PartContract<PaginationPart>>;
