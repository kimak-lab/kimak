import {
  FieldContent,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldRoot,
} from "@kimak/headless-svelte/field";
import FieldComponent from "./field.svelte";

export { FieldContent, FieldControl, FieldDescription, FieldError, FieldLabel };

/**
 * The field root with the `orientation` look. Also carries the parts as static members
 * (`Field.Root`, the headless root without the look, `Field.Label`, `Field.Control`,
 * `Field.Description`, `Field.Error`, `Field.Content`), the same components as the flat names.
 */
export const Field = Object.assign(FieldComponent, {
  Root: FieldRoot,
  Label: FieldLabel,
  Control: FieldControl,
  Description: FieldDescription,
  Error: FieldError,
  Content: FieldContent,
});

export { useField, useFieldControl } from "@kimak/headless-svelte/field";
export type {
  FieldContentProps,
  FieldControlProps,
  FieldDescriptionProps,
  FieldErrorProps,
  FieldLabelProps,
} from "@kimak/headless-svelte/field";
export type { FieldProps } from "./field.svelte";
export { fieldAttrs, fieldOrientations, type FieldOrientation } from "./field-attrs.js";
