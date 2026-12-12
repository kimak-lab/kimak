import type { FieldProps } from "@kimak/core";
import type { HTMLInputAttributes, HTMLLabelAttributes } from "svelte/elements";
import type { PartProps, PresencePartProps } from "../types.js";

/**
 * Props of `FieldRoot`: the field machine props (`invalid`, `disabled`, `required`, `readOnly`,
 * `ids`), the `<div>` attributes, `as`, and `ref`.
 */
export interface FieldRootProps
  extends FieldProps, Omit<PartProps<HTMLDivElement>, keyof FieldProps> {}

/** Props of `FieldLabel`: the `<label>` attributes, `as`, and `ref`. */
export interface FieldLabelProps extends PartProps<HTMLLabelElement>, HTMLLabelAttributes {}

/**
 * Props of `FieldControl`: the `<input>` attributes, `as`, and `ref`. Its own `disabled`,
 * `required`, and `readonly` win over the field's.
 */
export interface FieldControlProps extends HTMLInputAttributes, Pick<PartProps, "as" | "ref"> {}

/** Props of `FieldContent`: the `<div>` attributes, `as`, and `ref`. */
export type FieldContentProps = PartProps<HTMLDivElement>;

/** Props of `FieldDescription`: the `<p>` attributes, `as`, and `ref`. */
export type FieldDescriptionProps = PartProps<HTMLParagraphElement>;

/** Props of `FieldError`: the `<div>` attributes, `as`, `ref`, and `forceMount`. */
export type FieldErrorProps = PresencePartProps<HTMLDivElement>;
