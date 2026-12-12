import { mergeProps, renderElement, type RenderProp } from "@kimak/headless-react";
import type { ComponentProps } from "react";
import { skeletonAttrs } from "./skeleton-attrs.js";

/** Props of {@link Skeleton}: the native `<div>` attributes and `render`. */
export interface SkeletonProps extends ComponentProps<"div"> {
  /** Replaces the default `<div>`, for example `render={<span />}` inside a line of text. */
  render?: RenderProp;
}

/**
 * A placeholder in the shape of content that is still loading. Give it a size with `width` and
 * `height`. It is hidden from assistive technology: mark the loading region with `aria-busy`
 * and tell screen reader users it is loading with text.
 *
 * @example
 * ```tsx
 * <div aria-busy="true">
 *   <span className="sr-only">Loading profile…</span>
 *   <Skeleton className="h-4 w-48" />
 * </div>
 * ```
 */
export function Skeleton({ render, ...props }: SkeletonProps) {
  return renderElement({
    defaultTagName: "div",
    render,
    props: mergeProps(skeletonAttrs(), { "aria-hidden": true }, props),
  });
}
