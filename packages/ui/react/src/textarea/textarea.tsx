"use client";

import { mergeProps, renderElement, type RenderProp } from "@kimak/headless-react";
import { getFieldControlAttrs, useFieldControl } from "@kimak/headless-react/field";
import type { ComponentProps } from "react";
import { textareaAttrs } from "./textarea-attrs.js";

/** Props of {@link Textarea}: the native `<textarea>` attributes and `render`. */
export interface TextareaProps extends ComponentProps<"textarea"> {
  /** Replaces the default `<textarea>`. */
  render?: RenderProp;
}

/**
 * A native `<textarea>` with the textarea look. It grows with its content (CSS
 * `field-sizing: content`) from a 4rem minimum; browsers without `field-sizing` keep the
 * `rows` height and the resize handle.
 *
 * Inside a `Field` it is the field's control without a wrapper, exactly like `Input`: it takes
 * the id the label points at, is described by the field's messages, and inherits `disabled`,
 * `required`, `readOnly`, and the invalid state. Its own `disabled`, `required`, and `readOnly`
 * win over the field's.
 *
 * @example
 * ```tsx
 * <Field>
 *   <FieldLabel>Bio</FieldLabel>
 *   <Textarea placeholder="Tell us about yourself" />
 * </Field>
 * ```
 */
export function Textarea({ render, ...props }: TextareaProps) {
  const field = useFieldControl();
  const fieldAttrs = field
    ? getFieldControlAttrs(field, {
        disabled: props.disabled,
        required: props.required,
        readOnly: props.readOnly,
      })
    : undefined;

  return renderElement({
    defaultTagName: "textarea",
    render,
    props: mergeProps(textareaAttrs(), fieldAttrs, props),
  });
}
