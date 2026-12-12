import type { KeyBinding } from "../types.js";
import type { PaginationPart } from "./pagination.anatomy.js";

/** The pagination handles no keys. Tab moves between its links. */
export const paginationKeyboard = [] as const satisfies readonly KeyBinding<PaginationPart>[];

/** The ARIA rules of the pagination. */
export const paginationAria = [
  'The root is a nav landmark named "Pagination" with aria-label. Pass your own aria-label to translate it, or to tell two paginations on one page apart.',
  'The link to the current page carries aria-current="page". The outline that marks it is not the only cue, because screen readers announce "current page".',
  'A disabled link has no href, so it leaves the tab order and cannot navigate. It keeps role="link" and gets aria-disabled="true", so screen readers still announce it as an unavailable link.',
  'Previous and Next carry visible text, which is their accessible name. When you replace it with an icon only, pass an aria-label such as "Go to previous page".',
  'The ellipsis is aria-hidden="true": the page numbers on either side already tell where the gap is.',
] as const;
