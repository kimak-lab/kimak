import { mergeProps, renderElement, type RenderProp } from "@kimak/headless-react";
import type { ComponentProps } from "react";
import { progressAttrs, progressIndicatorAttrs, type ProgressSize } from "./progress-attrs.js";

/**
 * Props of {@link Progress}: the native `<div>` attributes without `children` (the bar renders
 * its own indicator), `value`, `max`, `size`, and `render`.
 *
 * The bar needs an accessible name: pass `aria-label`, or `aria-labelledby` that points at a
 * visible label. Pass `aria-valuetext` when a percentage is not the right wording.
 */
export interface ProgressProps extends Omit<ComponentProps<"div">, "children"> {
  /**
   * How far the task has come, from 0 to `max`; a value outside that range is clamped to it.
   * `null`, omitted, or not a finite number means the task has no known end (indeterminate).
   */
  value?: number | null;
  /**
   * The value that means the task is complete. It must be a finite number greater than 0; any
   * other value makes the bar indeterminate.
   *
   * @default 100
   */
  max?: number;
  /**
   * The thickness of the bar, written as `data-size`. A `data-size` attribute passed directly
   * wins.
   *
   * @default "md"
   */
  size?: ProgressSize;
  /** Replaces the default `<div>` track. The indicator is still rendered inside it. */
  render?: RenderProp;
}

/**
 * A bar that shows how far a task has come, or that it is running without a known end. Renders
 * the `progressbar` root with its indicator inside. It is not interactive and has no hooks, so
 * it works from a React Server Component.
 *
 * @example
 * ```tsx
 * <Progress value={42} aria-label="Uploading photos" />
 * <Progress aria-label="Loading" />
 * ```
 */
export function Progress({ value, max, size, render, ...props }: ProgressProps) {
  return renderElement({
    defaultTagName: "div",
    render,
    props: mergeProps(
      progressAttrs({ value, max, size }),
      { children: <div {...progressIndicatorAttrs()} /> },
      props,
    ),
  });
}
