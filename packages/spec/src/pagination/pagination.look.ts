import type { AnatomyPartAttrs } from "../anatomy.js";
import { createPartAttrs } from "../look.js";
import { paginationAnatomy } from "./pagination.anatomy.js";

/**
 * Anatomy attrs for the pagination root. Spread them on a `<nav>` and give it an `aria-label`.
 */
export const paginationAttrs = /* @__PURE__ */ createPartAttrs(paginationAnatomy.root);

/** Anatomy attrs for the list of pagination items, a `<ul>`. */
export const paginationContentAttrs = /* @__PURE__ */ createPartAttrs(paginationAnatomy.content);

/** Anatomy attrs for one pagination item, an `<li>`. */
export const paginationItemAttrs = /* @__PURE__ */ createPartAttrs(paginationAnatomy.item);

/**
 * Anatomy attrs for the ellipsis. Add `aria-hidden="true"` next to them. Left empty, it shows
 * the recipe's three dots.
 */
export const paginationEllipsisAttrs = /* @__PURE__ */ createPartAttrs(paginationAnatomy.ellipsis);

/** The input of {@link paginationPreviousAttrs} and {@link paginationNextAttrs}. */
export interface PaginationDirectionAttrsInput {
  /**
   * Draws the link as unavailable. Writes `data-disabled`.
   * @default false
   */
  disabled?: boolean | undefined;
}

/** The input of {@link paginationLinkAttrs}. */
export interface PaginationLinkAttrsInput extends PaginationDirectionAttrsInput {
  /**
   * Draws the link as the current page. Writes `data-active`.
   * @default false
   */
  active?: boolean | undefined;
}

/** The output of {@link paginationPreviousAttrs} and {@link paginationNextAttrs}. */
export interface PaginationDirectionAttrs extends AnatomyPartAttrs {
  /** Present while the link is disabled. */
  "data-disabled"?: "";
}

/** The output of {@link paginationLinkAttrs}. */
export interface PaginationLinkAttrs extends PaginationDirectionAttrs {
  /** Present while the link is the current page. */
  "data-active"?: "";
}

/**
 * Anatomy and state attrs for a page link: `data-active` for the current page and
 * `data-disabled` for an unavailable one. Spread {@link paginationLinkAriaAttrs} next to them.
 *
 * @example
 * ```tsx
 * <a href="?page=2" {...paginationLinkAttrs({ active: true })} aria-current="page">2</a>
 * ```
 */
export function paginationLinkAttrs({
  active = false,
  disabled = false,
}: PaginationLinkAttrsInput = {}): PaginationLinkAttrs {
  const attrs: PaginationLinkAttrs = paginationAnatomy.link.attrs();
  if (active) attrs["data-active"] = "";
  if (disabled) attrs["data-disabled"] = "";
  return attrs;
}

/**
 * Anatomy and state attrs for the previous link, with `data-disabled` while it is disabled.
 * Spread {@link paginationLinkAriaAttrs} next to them.
 */
export function paginationPreviousAttrs({
  disabled = false,
}: PaginationDirectionAttrsInput = {}): PaginationDirectionAttrs {
  const attrs: PaginationDirectionAttrs = paginationAnatomy.previous.attrs();
  if (disabled) attrs["data-disabled"] = "";
  return attrs;
}

/**
 * Anatomy and state attrs for the next link, with `data-disabled` while it is disabled. Spread
 * {@link paginationLinkAriaAttrs} next to them.
 */
export function paginationNextAttrs({
  disabled = false,
}: PaginationDirectionAttrsInput = {}): PaginationDirectionAttrs {
  const attrs: PaginationDirectionAttrs = paginationAnatomy.next.attrs();
  if (disabled) attrs["data-disabled"] = "";
  return attrs;
}

/**
 * The ARIA attributes of a page, previous, or next link: `aria-current="page"` for the current
 * page, and `role="link"` with `aria-disabled="true"` for a disabled link.
 */
export interface PaginationLinkAriaAttrs {
  /** `"page"` on the link to the current page. */
  "aria-current"?: "page";
  /** `"link"` on a disabled link, which has no `href` and so no implicit link role. */
  role?: "link";
  /** `"true"` on a disabled link. */
  "aria-disabled"?: "true";
}

/**
 * Computes the ARIA attributes of a page, previous, or next link, so every framework renders
 * the same semantics. Spread the result after the part's attrs.
 *
 * - `active`: `aria-current="page"`.
 * - `disabled`: `role="link"` and `aria-disabled="true"`. Render the link without `href`: an
 *   `<a>` without `href` cannot be focused or followed, and the explicit role keeps it announced
 *   as an unavailable link instead of plain text.
 *
 * @example
 * ```ts
 * paginationLinkAriaAttrs({ active: true }); // { "aria-current": "page" }
 * paginationLinkAriaAttrs({ disabled: true }); // { role: "link", "aria-disabled": "true" }
 * ```
 */
export function paginationLinkAriaAttrs({
  active = false,
  disabled = false,
}: PaginationLinkAttrsInput = {}): PaginationLinkAriaAttrs {
  const attrs: PaginationLinkAriaAttrs = {};
  if (active) attrs["aria-current"] = "page";
  if (disabled) {
    attrs.role = "link";
    attrs["aria-disabled"] = "true";
  }
  return attrs;
}
