import { mergeProps, renderElement, type RenderProp } from "@kimak/headless-react";
import { createElement, type ComponentProps, type JSX } from "react";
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

/** Adds the `render` composition prop to the native attributes of `T`. */
type PartProps<T extends keyof JSX.IntrinsicElements> = ComponentProps<T> & {
  /** Replaces the default element. */
  render?: RenderProp;
};

/** Props of {@link Pagination}: the native `<nav>` attributes and `render`. */
export type PaginationProps = PartProps<"nav">;

/**
 * The pagination landmark, a `<nav>` named "Pagination". Pass `aria-label` to name it in
 * another language. Compute the pages to show with `getPaginationRange()`.
 *
 * @example
 * ```tsx
 * <Pagination>
 *   <PaginationContent>
 *     <PaginationItem>
 *       <PaginationPrevious href="?page=1" />
 *     </PaginationItem>
 *     <PaginationItem>
 *       <PaginationLink href="?page=2" active>2</PaginationLink>
 *     </PaginationItem>
 *     <PaginationItem>
 *       <PaginationNext href="?page=3" />
 *     </PaginationItem>
 *   </PaginationContent>
 * </Pagination>
 * ```
 */
export function Pagination({ render, ...props }: PaginationProps) {
  return renderElement({
    defaultTagName: "nav",
    render,
    props: mergeProps(paginationAttrs(), { "aria-label": "Pagination" }, props),
  });
}

/** Props of {@link PaginationContent}: the native `<ul>` attributes and `render`. */
export type PaginationContentProps = PartProps<"ul">;

/** The list of items, a `<ul>` laid out in a row. */
export function PaginationContent({ render, ...props }: PaginationContentProps) {
  return renderElement({
    defaultTagName: "ul",
    render,
    props: mergeProps(paginationContentAttrs(), props),
  });
}

/** Props of {@link PaginationItem}: the native `<li>` attributes and `render`. */
export type PaginationItemProps = PartProps<"li">;

/** One entry in the list, an `<li>`. It holds a link or an ellipsis. */
export function PaginationItem({ render, ...props }: PaginationItemProps) {
  return renderElement({
    defaultTagName: "li",
    render,
    props: mergeProps(paginationItemAttrs(), props),
  });
}

/** Props shared by {@link PaginationLink}, {@link PaginationPrevious}, and {@link PaginationNext}. */
export interface PaginationDirectionProps extends PartProps<"a"> {
  /**
   * Makes the link unavailable: it renders an `<a>` without `href`, with `role="link"` and
   * `aria-disabled="true"`, and ignores `render`, so it cannot navigate. Writes
   * `data-disabled`.
   *
   * @default false
   */
  disabled?: boolean;
}

/** Props of {@link PaginationLink}: the native `<a>` attributes, `active`, `disabled`, and `render`. */
export interface PaginationLinkProps extends PaginationDirectionProps {
  /**
   * Marks the link as the current page: writes `aria-current="page"` and `data-active`.
   *
   * @default false
   */
  active?: boolean;
}

/**
 * Renders a pagination link: an `<a>`, or the `render` element, with `href`. A disabled link
 * drops both, so neither a plain link nor a router link can navigate.
 */
function renderLink(
  attrs: object,
  { active, disabled, render, href, ...props }: PaginationLinkProps,
) {
  const merged = mergeProps(
    attrs,
    paginationLinkAriaAttrs({ active, disabled }),
    disabled || href === undefined ? undefined : { href },
    props,
  );
  if (disabled) return createElement("a", merged);
  return renderElement({ defaultTagName: "a", render, props: merged });
}

/**
 * A link to one page, an `<a>` in the look of a ghost icon button. Mark the current page with
 * `active`. Render your router's link with `render={<Link href="?page=2" />}`.
 */
export function PaginationLink({ active, disabled, ...props }: PaginationLinkProps) {
  return renderLink(paginationLinkAttrs({ active, disabled }), { active, disabled, ...props });
}

/**
 * The link to the previous page. It shows "Previous" after a chevron; pass children to change
 * the text. Pass `disabled` on the first page.
 */
export function PaginationPrevious({
  disabled,
  children = "Previous",
  ...props
}: PaginationDirectionProps) {
  return renderLink(paginationPreviousAttrs({ disabled }), { disabled, children, ...props });
}

/**
 * The link to the next page. It shows "Next" before a chevron; pass children to change the
 * text. Pass `disabled` on the last page.
 */
export function PaginationNext({
  disabled,
  children = "Next",
  ...props
}: PaginationDirectionProps) {
  return renderLink(paginationNextAttrs({ disabled }), { disabled, children, ...props });
}

/** Props of {@link PaginationEllipsis}: the native `<span>` attributes and `render`. */
export type PaginationEllipsisProps = PartProps<"span">;

/**
 * A glyph for skipped pages, a `<span>` hidden from assistive technology. Left empty, it shows
 * the recipe's three dots.
 */
export function PaginationEllipsis({ render, ...props }: PaginationEllipsisProps) {
  return renderElement({
    defaultTagName: "span",
    render,
    props: mergeProps(paginationEllipsisAttrs(), { "aria-hidden": "true" }, props),
  });
}
