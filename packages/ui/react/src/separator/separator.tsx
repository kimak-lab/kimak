import { mergeProps, renderElement, type RenderProp } from "@kimak/headless-react";
import type { ComponentProps } from "react";
import {
  separatorAriaAttrs,
  separatorAttrs,
  type SeparatorOrientation,
} from "./separator-attrs.js";

/**
 * Props of {@link Separator}: the native `<div>` attributes without `children` (a separator is
 * a line, it has no content), `orientation`, `decorative`, and `render`.
 */
export interface SeparatorProps extends Omit<ComponentProps<"div">, "children"> {
  /**
   * The axis of the line, written as `data-orientation`. Also sets `aria-orientation` when the
   * separator is not decorative.
   *
   * @default "horizontal"
   */
  orientation?: SeparatorOrientation;
  /**
   * Hides the line from assistive technology (`role="none"`). Pass `false` when it divides
   * content into sections, to render `role="separator"`.
   *
   * @default true
   */
  decorative?: boolean;
  /** Replaces the default `<div>`, for example `render={<hr />}` or `render={<li />}`. */
  render?: RenderProp;
}

/**
 * A horizontal or vertical line between content. Decorative by default; pass
 * `decorative={false}` when screen readers should announce it as a separator.
 *
 * @example
 * ```tsx
 * <Separator />
 * <Separator orientation="vertical" decorative={false} />
 * ```
 */
export function Separator({ orientation, decorative, render, ...props }: SeparatorProps) {
  return renderElement({
    defaultTagName: "div",
    render,
    props: mergeProps(
      separatorAttrs({ orientation }),
      separatorAriaAttrs({ orientation, decorative }),
      props,
    ),
  });
}
