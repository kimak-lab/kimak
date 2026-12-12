import { asComponentProp, mergeProps } from "@kimak/headless-vue";
import { defineComponent, h, type Component, type VNode } from "vue";
import {
  breadcrumbAttrs,
  breadcrumbEllipsisAttrs,
  breadcrumbItemAttrs,
  breadcrumbLinkAttrs,
  breadcrumbListAttrs,
  breadcrumbPageAttrs,
  breadcrumbSeparatorAttrs,
} from "./breadcrumb-attrs.js";

/** Props every breadcrumb part accepts. Host attributes pass through to the rendered element. */
export interface BreadcrumbPartProps {
  /**
   * Host tag, or for `BreadcrumbLink` and `BreadcrumbPage` a component such as `RouterLink`.
   * Each part documents its default.
   */
  as?: string | Component;
}

/**
 * Defines a breadcrumb part that renders `tag` (or `as`) with its anatomy attrs, then the
 * static attributes `extra`, then the consumer's attributes.
 */
function definePart(
  name: string,
  tag: string,
  attrs: () => Record<string, string>,
  extra?: Record<string, string>,
) {
  return defineComponent({
    name,
    inheritAttrs: false,
    props: { as: asComponentProp(tag) },
    setup(props, { slots, attrs: host }) {
      return (): VNode => h(props.as, mergeProps(attrs(), extra, host), slots.default?.());
    },
  });
}

/**
 * The breadcrumb landmark, a `<nav>` named "Breadcrumb". Pass `aria-label` to name it in
 * another language.
 *
 * @example
 * ```ts
 * h(Breadcrumb, null, () =>
 *   h(BreadcrumbList, null, () => [
 *     h(BreadcrumbItem, null, () => h(BreadcrumbLink, { href: "/" }, () => "Home")),
 *     h(BreadcrumbSeparator),
 *     h(BreadcrumbItem, null, () => h(BreadcrumbPage, null, () => "Settings")),
 *   ]),
 * );
 * ```
 */
export const Breadcrumb = definePart("KimakBreadcrumb", "nav", breadcrumbAttrs, {
  "aria-label": "Breadcrumb",
});

/** The ordered list of items, an `<ol>`. */
export const BreadcrumbList = definePart("KimakBreadcrumbList", "ol", breadcrumbListAttrs);

/** One step in the trail, an `<li>`. It holds a link, the page, or an ellipsis. */
export const BreadcrumbItem = definePart("KimakBreadcrumbItem", "li", breadcrumbItemAttrs);

/**
 * A link to an ancestor page, an `<a>`. Render your router's link with `:as="RouterLink"` and
 * `to`.
 */
export const BreadcrumbLink = definePart("KimakBreadcrumbLink", "a", breadcrumbLinkAttrs);

/**
 * The current page, a `<span aria-current="page">`. Render it as a link to the page itself
 * with `as="a"` and `href` when you want it to stay a link.
 */
export const BreadcrumbPage = definePart("KimakBreadcrumbPage", "span", breadcrumbPageAttrs, {
  "aria-current": "page",
});

/**
 * The divider between two items, an `<li>` hidden from assistive technology. Left empty, it
 * shows the recipe's chevron; pass an icon or text in the slot to replace it.
 */
export const BreadcrumbSeparator = definePart(
  "KimakBreadcrumbSeparator",
  "li",
  breadcrumbSeparatorAttrs,
  { role: "presentation", "aria-hidden": "true" },
);

/**
 * A glyph for collapsed items, a `<span>` hidden from assistive technology. Left empty, it
 * shows the recipe's three dots. To reveal the items, put it in a button with an
 * `aria-label` that opens a menu of them.
 */
export const BreadcrumbEllipsis = definePart(
  "KimakBreadcrumbEllipsis",
  "span",
  breadcrumbEllipsisAttrs,
  { "aria-hidden": "true" },
);
