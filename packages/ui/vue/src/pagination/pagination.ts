import { asComponentProp, mergeProps, optionalBoolean } from "@kimak/headless-vue";
import { defineComponent, h, type Component, type VNode } from "vue";
import {
  paginationAttrs,
  paginationContentAttrs,
  paginationEllipsisAttrs,
  paginationItemAttrs,
  paginationLinkAriaAttrs,
  paginationLinkAttrs,
  paginationNextAttrs,
  paginationPreviousAttrs,
} from "./pagination-attrs.js";

/** Props every pagination part accepts. Host attributes pass through to the rendered element. */
export interface PaginationPartProps {
  /**
   * Host tag, or for the links a component such as `RouterLink`. Each part documents its
   * default.
   */
  as?: string | Component;
}

/** Props of {@link PaginationPrevious} and {@link PaginationNext}. */
export interface PaginationDirectionProps extends PaginationPartProps {
  /**
   * Makes the link unavailable: it renders an `<a>` without `href`, with `role="link"` and
   * `aria-disabled="true"`, and ignores `as`, so it cannot navigate. Writes `data-disabled`.
   * @default false
   */
  disabled?: boolean;
}

/** Props of {@link PaginationLink}. */
export interface PaginationLinkProps extends PaginationDirectionProps {
  /**
   * Marks the link as the current page: writes `aria-current="page"` and `data-active`.
   * @default false
   */
  active?: boolean;
}

/** Defines a static pagination part that renders `tag` (or `as`) with its attrs. */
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
 * Renders a pagination link: an `<a>`, or the `as` element or component. A disabled link
 * renders a plain `<a>` without `href`, so neither a plain link nor a router link can navigate.
 */
function renderLink(
  as: string | Component,
  attrs: object,
  { active, disabled }: { active?: boolean | undefined; disabled?: boolean | undefined },
  host: Record<string, unknown>,
  children: unknown,
): VNode {
  const aria = paginationLinkAriaAttrs({ active, disabled });
  if (!disabled) return h(as, mergeProps(attrs, aria, host), children as never);
  const { href: _href, to: _to, ...rest } = host;
  return h("a", mergeProps(attrs, aria, rest), children as never);
}

/**
 * The pagination landmark, a `<nav>` named "Pagination". Pass `aria-label` to name it in
 * another language. Compute the pages to show with `getPaginationRange()`.
 *
 * @example
 * ```ts
 * h(Pagination, null, () =>
 *   h(PaginationContent, null, () => [
 *     h(PaginationItem, null, () => h(PaginationPrevious, { href: "?page=1" })),
 *     h(PaginationItem, null, () => h(PaginationLink, { href: "?page=2", active: true }, () => "2")),
 *     h(PaginationItem, null, () => h(PaginationNext, { href: "?page=3" })),
 *   ]),
 * );
 * ```
 */
export const Pagination = definePart("KimakPagination", "nav", paginationAttrs, {
  "aria-label": "Pagination",
});

/** The list of items, a `<ul>` laid out in a row. */
export const PaginationContent = definePart("KimakPaginationContent", "ul", paginationContentAttrs);

/** One entry in the list, an `<li>`. It holds a link or an ellipsis. */
export const PaginationItem = definePart("KimakPaginationItem", "li", paginationItemAttrs);

/**
 * A link to one page, an `<a>` in the look of a ghost icon button. Mark the current page with
 * `active`. Render your router's link with `:as="RouterLink"` and `to`.
 */
export const PaginationLink = defineComponent({
  name: "KimakPaginationLink",
  inheritAttrs: false,
  props: {
    active: optionalBoolean,
    disabled: optionalBoolean,
    as: asComponentProp("a"),
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      renderLink(
        props.as,
        paginationLinkAttrs({ active: props.active, disabled: props.disabled }),
        props,
        attrs,
        slots.default?.(),
      );
  },
});

/**
 * The link to the previous page. It shows "Previous" after a chevron; pass slot content to
 * change the text. Pass `disabled` on the first page.
 */
export const PaginationPrevious = defineComponent({
  name: "KimakPaginationPrevious",
  inheritAttrs: false,
  props: {
    disabled: optionalBoolean,
    as: asComponentProp("a"),
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      renderLink(
        props.as,
        paginationPreviousAttrs({ disabled: props.disabled }),
        props,
        attrs,
        slots.default?.() ?? "Previous",
      );
  },
});

/**
 * The link to the next page. It shows "Next" before a chevron; pass slot content to change the
 * text. Pass `disabled` on the last page.
 */
export const PaginationNext = defineComponent({
  name: "KimakPaginationNext",
  inheritAttrs: false,
  props: {
    disabled: optionalBoolean,
    as: asComponentProp("a"),
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      renderLink(
        props.as,
        paginationNextAttrs({ disabled: props.disabled }),
        props,
        attrs,
        slots.default?.() ?? "Next",
      );
  },
});

/**
 * A glyph for skipped pages, a `<span>` hidden from assistive technology. Left empty, it shows
 * the recipe's three dots.
 */
export const PaginationEllipsis = definePart(
  "KimakPaginationEllipsis",
  "span",
  paginationEllipsisAttrs,
  { "aria-hidden": "true" },
);
