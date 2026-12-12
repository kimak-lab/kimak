import type { KeyBinding } from "../types.js";
import type { BreadcrumbPart } from "./breadcrumb.anatomy.js";

/** The breadcrumb handles no keys. Tab moves between its links. */
export const breadcrumbKeyboard = [] as const satisfies readonly KeyBinding<BreadcrumbPart>[];

/** The ARIA rules of the breadcrumb, after the WAI-ARIA Authoring Practices breadcrumb pattern. */
export const breadcrumbAria = [
  'The root is a nav landmark named "Breadcrumb" with aria-label. Pass your own aria-label to translate it, and keep the name unique when the page has other nav landmarks.',
  "The list is an ordered list, so screen readers announce the number of items and the position of each one.",
  'The current page carries aria-current="page". It is text by default; render it as a link to the page itself to follow the Authoring Practices example exactly.',
  'Separators are list items with role="presentation" and aria-hidden="true", so they are not read and do not count as items.',
  'The ellipsis is aria-hidden="true". To let readers reach the collapsed items, put it inside a button with an accessible name, such as "Show more", that opens a menu of them.',
] as const;
