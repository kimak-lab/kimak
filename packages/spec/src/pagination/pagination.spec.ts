import type { ComponentSpec } from "../types.js";
import { paginationAria, paginationKeyboard } from "./pagination.a11y.js";
import type { PaginationPart } from "./pagination.anatomy.js";
import { paginationParts } from "./pagination.parts.js";

/** The full contract of the pagination. */
export const paginationSpec = {
  name: "pagination",
  kind: "look",
  description:
    "Links to the pages of a long list, with previous and next links and ellipses for skipped pages. Look-only: it has no machine. getPaginationRange() computes which pages to show.",
  parts: paginationParts,
  props: {},
  events: {},
  keyboard: paginationKeyboard,
  aria: paginationAria,
} as const satisfies ComponentSpec<PaginationPart, never, never>;
