"use client";

import { mergeProps, renderElement, type RenderProp } from "@kimak/headless-react";
import { getFieldControlAttrs, useFieldControl } from "@kimak/headless-react/field";
import type { ComponentProps } from "react";
import { inputAttrs, type InputSize } from "./input-attrs.js";

/**
 * Props of {@link Input}: the native `<input>` attributes, `size`, and `render`. The native
 * numeric `size` attribute is replaced by the look prop; set a width in CSS instead.
 */
export interface InputProps extends Omit<ComponentProps<"input">, "size"> {
  /**
   * The size, written as `data-size`. Each size has the height of the Button size of the same
   * name. A `data-size` attribute passed directly wins.
   *
   * @default "md"
   */
  size?: InputSize;
  /** Replaces the default `<input>`. */
  render?: RenderProp;
}

/**
 * A native `<input>` with the input look. Inside a `Field` it is the field's control without a
 * wrapper: it takes the id the field's label points at, is described by the field's description
 * and error, and inherits `disabled`, `required`, `readOnly`, and the invalid state. Its own
 * `disabled`, `required`, and `readOnly` win over the field's. An `id` you set wins too, and the
 * field's label points at it once the input has mounted.
 *
 * Standalone, it is a plain styled input; mark an invalid value with `aria-invalid`.
 *
 * @example
 * ```tsx
 * <Field invalid={!valid}>
 *   <FieldLabel>Email</FieldLabel>
 *   <Input type="email" />
 *   <FieldError>Enter a valid email.</FieldError>
 * </Field>
 * ```
 */
export function Input({ size, render, ...props }: InputProps) {
  const field = useFieldControl();
  const fieldAttrs = field
    ? getFieldControlAttrs(field, {
        disabled: props.disabled,
        required: props.required,
        readOnly: props.readOnly,
      })
    : undefined;

  return renderElement({
    defaultTagName: "input",
    render,
    props: mergeProps(inputAttrs({ size }), fieldAttrs, props),
  });
}
