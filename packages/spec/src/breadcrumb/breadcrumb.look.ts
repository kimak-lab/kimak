import { createPartAttrs } from "../look.js";
import { breadcrumbAnatomy } from "./breadcrumb.anatomy.js";

/**
 * Anatomy attrs for the breadcrumb root. Spread them on a `<nav>` and give it an `aria-label`.
 */
export const breadcrumbAttrs = /* @__PURE__ */ createPartAttrs(breadcrumbAnatomy.root);

/** Anatomy attrs for the breadcrumb's ordered list. */
export const breadcrumbListAttrs = /* @__PURE__ */ createPartAttrs(breadcrumbAnatomy.list);

/** Anatomy attrs for one breadcrumb item, an `<li>`. */
export const breadcrumbItemAttrs = /* @__PURE__ */ createPartAttrs(breadcrumbAnatomy.item);

/** Anatomy attrs for a breadcrumb link. Spread them on an `<a>` or on your router's link. */
export const breadcrumbLinkAttrs = /* @__PURE__ */ createPartAttrs(breadcrumbAnatomy.link);

/** Anatomy attrs for the current page. Add `aria-current="page"` next to them. */
export const breadcrumbPageAttrs = /* @__PURE__ */ createPartAttrs(breadcrumbAnatomy.page);

/**
 * Anatomy attrs for a separator. Add `role="presentation"` and `aria-hidden="true"` next to
 * them. Left empty, it shows the recipe's chevron.
 */
export const breadcrumbSeparatorAttrs = /* @__PURE__ */ createPartAttrs(
  breadcrumbAnatomy.separator,
);

/**
 * Anatomy attrs for the ellipsis. Add `aria-hidden="true"` next to them. Left empty, it shows
 * the recipe's three dots.
 */
export const breadcrumbEllipsisAttrs = /* @__PURE__ */ createPartAttrs(breadcrumbAnatomy.ellipsis);
