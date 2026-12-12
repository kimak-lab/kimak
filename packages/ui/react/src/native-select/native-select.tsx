"use client";

import { mergeProps } from "@kimak/headless-react";
import { getFieldControlAttrs, useFieldControl } from "@kimak/headless-react/field";
import type { ComponentProps } from "react";
import {
  nativeSelectAttrs,
  nativeSelectIconAttrs,
  nativeSelectSelectAttrs,
  type NativeSelectSize,
} from "./native-select-attrs.js";

/**
 * Props of {@link NativeSelect}: the native `<select>` attributes, `size`, and `rootProps`. The
 * native numeric `size` attribute, which turns a select into a list box, is replaced by the look
 * prop; use `multiple` for a list box.
 */
export interface NativeSelectProps extends Omit<ComponentProps<"select">, "size"> {
  /**
   * The size, written as `data-size` on the wrapper. Each size has the height of the Input size
   * of the same name.
   *
   * @default "md"
   */
  size?: NativeSelectSize;
  /** Attributes of the wrapper `<div>`, such as a `className` that sets its width. */
  rootProps?: Omit<ComponentProps<"div">, "children">;
}

/**
 * A native `<select>` with the input look and a chevron, inside a wrapper `<div>`. Options are
 * plain `<option>` and `<optgroup>` elements. Other attributes, `ref`, and `className` go to the
 * `<select>`; `rootProps` reach the wrapper.
 *
 * Inside a `Field` it is the field's control without a wrapper component: it takes the id the
 * field's label points at, is described by the field's description and error, and inherits
 * `disabled`, `required`, and the invalid state. Its own `disabled` and `required` win over the
 * field's. A native select has no read-only state, so a read-only field only adds
 * `data-readonly`.
 *
 * @example
 * ```tsx
 * <Field>
 *   <FieldLabel>Country</FieldLabel>
 *   <NativeSelect defaultValue="id">
 *     <option value="id">Indonesia</option>
 *     <option value="jp">Japan</option>
 *   </NativeSelect>
 * </Field>
 * ```
 */
export function NativeSelect({ size, rootProps, ...props }: NativeSelectProps) {
  const field = useFieldControl();
  let fieldAttrs: object | undefined;
  if (field) {
    // `readonly` is not an attribute of <select>; the field state still reaches data-readonly.
    const { readOnly: _readOnly, ...attrs } = getFieldControlAttrs(field, {
      disabled: props.disabled,
      required: props.required,
    });
    fieldAttrs = attrs;
  }

  return (
    <div {...mergeProps(nativeSelectAttrs({ size }), rootProps)}>
      <select {...mergeProps(nativeSelectSelectAttrs(), fieldAttrs, props)} />
      <span {...nativeSelectIconAttrs()} aria-hidden="true" />
    </div>
  );
}
