import { mergeProps, renderElement, type RenderProp } from "@kimak/headless-react";
import type { ComponentProps } from "react";
import { labelAttrs } from "./label-attrs.js";

/** Props of {@link Label}: the native `<label>` attributes and `render`. */
export interface LabelProps extends ComponentProps<"label"> {
  /** Replaces the default `<label>`. */
  render?: RenderProp;
}

/**
 * A native `<label>` with the label look. Point it at a control with `htmlFor`, or wrap the
 * control in it. It is not wired to a field: inside a `Field`, use `FieldLabel`, which points at
 * the field's control and looks the same.
 *
 * It has no hooks and no `"use client"` directive, so it renders as a Server Component.
 *
 * @example
 * ```tsx
 * <Label htmlFor="newsletter">Subscribe to the newsletter</Label>
 * ```
 */
export function Label({ render, ...props }: LabelProps) {
  return renderElement({
    defaultTagName: "label",
    render,
    props: mergeProps(labelAttrs(), props),
  });
}
