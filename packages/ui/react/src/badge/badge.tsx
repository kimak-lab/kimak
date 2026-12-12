import { mergeProps, renderElement, type RenderProp } from "@kimak/headless-react";
import type { ComponentProps } from "react";
import { badgeAttrs, type BadgeVariant } from "./badge-attrs.js";

/** Props of {@link Badge}: the native `<span>` attributes, `variant`, and `render`. */
export interface BadgeProps extends ComponentProps<"span"> {
  /**
   * The colors, written as `data-variant`. A `data-variant` attribute passed directly wins.
   *
   * @default "default"
   */
  variant?: BadgeVariant;
  /** Replaces the default `<span>`, for example `render={<a href="/inbox" />}` for a link. */
  render?: RenderProp;
}

/**
 * A small label for a status, a category, or a count. Renders a `<span>`; use `render` to make
 * it a link or a button, which also gets a hover style and a focus ring.
 *
 * @example
 * ```tsx
 * <Badge variant="secondary">Beta</Badge>
 * <Badge render={<a href="/inbox" />}>3 unread</Badge>
 * ```
 */
export function Badge({ variant, render, ...props }: BadgeProps) {
  return renderElement({
    defaultTagName: "span",
    render,
    props: mergeProps(badgeAttrs({ variant }), props),
  });
}
