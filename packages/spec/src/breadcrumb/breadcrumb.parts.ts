import type { PartContract } from "../types.js";
import type { BreadcrumbPart } from "./breadcrumb.anatomy.js";

/** The part contracts of the breadcrumb. */
export const breadcrumbParts = {
  root: {
    slot: "root",
    tag: "nav",
    description:
      'The navigation landmark. It is named "Breadcrumb" by default; pass aria-label to name it in another language.',
    dataAttrs: [],
    ariaAttrs: ["aria-label"],
  },
  list: {
    slot: "list",
    tag: "ol",
    description: "The ordered list of items, from the top of the hierarchy to the current page.",
    dataAttrs: [],
  },
  item: {
    slot: "item",
    tag: "li",
    description: "One step in the trail. It holds a link, the current page, or an ellipsis.",
    dataAttrs: [],
  },
  link: {
    slot: "link",
    tag: "a",
    description: "A link to an ancestor page. It can render as the link component of your router.",
    dataAttrs: [],
  },
  page: {
    slot: "page",
    tag: "span",
    description:
      'The current page, marked with aria-current="page". It is text by default and can render as a link to the page itself.',
    dataAttrs: [],
    ariaAttrs: ["aria-current"],
  },
  separator: {
    slot: "separator",
    tag: "li",
    role: "presentation",
    description:
      "The divider between two items. It is hidden from assistive technology. The recipe draws a chevron while it is empty; pass content to replace it.",
    dataAttrs: [],
    ariaAttrs: ["aria-hidden"],
  },
  ellipsis: {
    slot: "ellipsis",
    tag: "span",
    description:
      "A glyph that stands for collapsed items. It is hidden from assistive technology. The recipe draws three dots while it is empty; pass content to replace it.",
    dataAttrs: [],
    ariaAttrs: ["aria-hidden"],
  },
} as const satisfies Record<BreadcrumbPart, PartContract<BreadcrumbPart>>;
