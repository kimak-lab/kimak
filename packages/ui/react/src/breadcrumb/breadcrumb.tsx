import { mergeProps, renderElement, type RenderProp } from "@kimak/headless-react";
import type { ComponentProps, JSX } from "react";
import {
  breadcrumbAttrs,
  breadcrumbEllipsisAttrs,
  breadcrumbItemAttrs,
  breadcrumbLinkAttrs,
  breadcrumbListAttrs,
  breadcrumbPageAttrs,
  breadcrumbSeparatorAttrs,
} from "./breadcrumb-attrs.js";

/** Adds the `render` composition prop to the native attributes of `T`. */
type PartProps<T extends keyof JSX.IntrinsicElements> = ComponentProps<T> & {
  /** Replaces the default element. */
  render?: RenderProp;
};

/** Props of {@link Breadcrumb}: the native `<nav>` attributes and `render`. */
export type BreadcrumbProps = PartProps<"nav">;

/**
 * The breadcrumb landmark, a `<nav>` named "Breadcrumb". Pass `aria-label` to name it in
 * another language.
 *
 * @example
 * ```tsx
 * <Breadcrumb>
 *   <BreadcrumbList>
 *     <BreadcrumbItem>
 *       <BreadcrumbLink href="/">Home</BreadcrumbLink>
 *     </BreadcrumbItem>
 *     <BreadcrumbSeparator />
 *     <BreadcrumbItem>
 *       <BreadcrumbPage>Settings</BreadcrumbPage>
 *     </BreadcrumbItem>
 *   </BreadcrumbList>
 * </Breadcrumb>
 * ```
 */
export function Breadcrumb({ render, ...props }: BreadcrumbProps) {
  return renderElement({
    defaultTagName: "nav",
    render,
    props: mergeProps(breadcrumbAttrs(), { "aria-label": "Breadcrumb" }, props),
  });
}

/** Props of {@link BreadcrumbList}: the native `<ol>` attributes and `render`. */
export type BreadcrumbListProps = PartProps<"ol">;

/** The ordered list of items, an `<ol>`. */
export function BreadcrumbList({ render, ...props }: BreadcrumbListProps) {
  return renderElement({
    defaultTagName: "ol",
    render,
    props: mergeProps(breadcrumbListAttrs(), props),
  });
}

/** Props of {@link BreadcrumbItem}: the native `<li>` attributes and `render`. */
export type BreadcrumbItemProps = PartProps<"li">;

/** One step in the trail, an `<li>`. It holds a link, the page, or an ellipsis. */
export function BreadcrumbItem({ render, ...props }: BreadcrumbItemProps) {
  return renderElement({
    defaultTagName: "li",
    render,
    props: mergeProps(breadcrumbItemAttrs(), props),
  });
}

/** Props of {@link BreadcrumbLink}: the native `<a>` attributes and `render`. */
export type BreadcrumbLinkProps = PartProps<"a">;

/**
 * A link to an ancestor page, an `<a>`. Render your router's link with
 * `render={<Link href="/docs" />}`.
 */
export function BreadcrumbLink({ render, ...props }: BreadcrumbLinkProps) {
  return renderElement({
    defaultTagName: "a",
    render,
    props: mergeProps(breadcrumbLinkAttrs(), props),
  });
}

/** Props of {@link BreadcrumbPage}: the native `<span>` attributes and `render`. */
export type BreadcrumbPageProps = PartProps<"span">;

/**
 * The current page, a `<span aria-current="page">`. Render it as a link to the page itself
 * with `render={<a href="…" />}` when you want it to stay a link.
 */
export function BreadcrumbPage({ render, ...props }: BreadcrumbPageProps) {
  return renderElement({
    defaultTagName: "span",
    render,
    props: mergeProps(breadcrumbPageAttrs(), { "aria-current": "page" }, props),
  });
}

/** Props of {@link BreadcrumbSeparator}: the native `<li>` attributes and `render`. */
export type BreadcrumbSeparatorProps = PartProps<"li">;

/**
 * The divider between two items, an `<li>` hidden from assistive technology. Left empty, it
 * shows the recipe's chevron; pass an icon or text to replace it.
 */
export function BreadcrumbSeparator({ render, ...props }: BreadcrumbSeparatorProps) {
  return renderElement({
    defaultTagName: "li",
    render,
    props: mergeProps(
      breadcrumbSeparatorAttrs(),
      { role: "presentation", "aria-hidden": "true" },
      props,
    ),
  });
}

/** Props of {@link BreadcrumbEllipsis}: the native `<span>` attributes and `render`. */
export type BreadcrumbEllipsisProps = PartProps<"span">;

/**
 * A glyph for collapsed items, a `<span>` hidden from assistive technology. Left empty, it
 * shows the recipe's three dots. To reveal the items, put it in a button with an
 * `aria-label` that opens a menu of them.
 */
export function BreadcrumbEllipsis({ render, ...props }: BreadcrumbEllipsisProps) {
  return renderElement({
    defaultTagName: "span",
    render,
    props: mergeProps(breadcrumbEllipsisAttrs(), { "aria-hidden": "true" }, props),
  });
}
