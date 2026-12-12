"use client";

import { mergeProps } from "@kimak/headless-react";
import {
  FieldContent,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldRoot,
  type FieldRootProps,
} from "@kimak/headless-react/field";
import { fieldAttrs, type FieldOrientation } from "./field-attrs.js";

/** Props of {@link Field}: the headless root props plus the `orientation` look prop. */
export interface FieldProps extends FieldRootProps {
  /**
   * Puts the label above the control (`vertical`) or beside it (`horizontal`, for a checkbox or
   * a switch). Written as `data-orientation`.
   *
   * @default "vertical"
   */
  orientation?: FieldOrientation;
}

/**
 * A form field: wires the `FieldLabel`, the control (`Input`, `Textarea`, or any Kimak form
 * control rendered inside it), `FieldDescription`, and `FieldError` to each other, and writes
 * the field state (`data-invalid`, `data-disabled`, `data-required`, `data-readonly`) on every
 * part. It does not validate: set `invalid` yourself.
 *
 * The parts are also available as static members (`Field.Label`, `Field.Error`, …) for client
 * components. From a Server Component use the flat names.
 *
 * @example
 * ```tsx
 * <Field invalid={!email.includes("@")} required>
 *   <FieldLabel>Email</FieldLabel>
 *   <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
 *   <FieldDescription>We never share it.</FieldDescription>
 *   <FieldError>Enter a valid email.</FieldError>
 * </Field>
 * ```
 */
export function Field({ orientation, ...props }: FieldProps) {
  return <FieldRoot {...mergeProps(fieldAttrs({ orientation }), props)} />;
}

/** The headless root, without the orientation look. Same as `FieldRoot`. */
Field.Root = FieldRoot;
/** The label wired to the control. Same as `FieldLabel`. */
Field.Label = FieldLabel;
/** Makes any element the field's control through `render`. Same as `FieldControl`. */
Field.Control = FieldControl;
/** The help text that describes the control. Same as `FieldDescription`. */
Field.Description = FieldDescription;
/** The error message, rendered while invalid. Same as `FieldError`. */
Field.Error = FieldError;
/** The column that groups the label and the messages beside a control. Same as `FieldContent`. */
Field.Content = FieldContent;
