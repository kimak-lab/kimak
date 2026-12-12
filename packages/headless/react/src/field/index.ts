import {
  FieldContent,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldRoot,
} from "./field.js";

export {
  FieldContent,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldRoot,
  useField,
  type FieldContentProps,
  type FieldControlProps,
  type FieldDescriptionProps,
  type FieldErrorProps,
  type FieldLabelProps,
  type FieldRootProps,
} from "./field.js";
export { useFieldControl } from "./field-context.js";
// The pure core helpers that consume `useFieldControl()`, re-exported so product sugar, which
// depends on this package and not on `@kimak/core`, can wire native controls (Input, Textarea).
export {
  bindFieldControl,
  getFieldControlAttrs,
  type FieldControlAttrs,
  type FieldControlBinding,
  type FieldControlOverrides,
} from "@kimak/core";
export { fieldAnatomy } from "@kimak/spec";

/**
 * The field parts as one namespace: `Field.Root`, `Field.Label`, `Field.Control`,
 * `Field.Description`, `Field.Error`, `Field.Content`.
 *
 * Assembled here, outside the `"use client"` module, so the members are client references
 * that Server Components can render too. The flat names (`FieldLabel`) are the same components.
 */
export const Field = {
  Root: FieldRoot,
  Label: FieldLabel,
  Control: FieldControl,
  Description: FieldDescription,
  Error: FieldError,
  Content: FieldContent,
};
