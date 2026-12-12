import FieldContent from "./content.svelte";
import FieldControl from "./control.svelte";
import FieldDescription from "./description.svelte";
import FieldError from "./error.svelte";
import FieldLabel from "./label.svelte";
import FieldRoot from "./root.svelte";

export { FieldContent, FieldControl, FieldDescription, FieldError, FieldLabel, FieldRoot };

/**
 * The field parts as one namespace: `Field.Root`, `Field.Label`, `Field.Control`,
 * `Field.Description`, `Field.Error`, `Field.Content`.
 */
export const Field = {
  Root: FieldRoot,
  Label: FieldLabel,
  Control: FieldControl,
  Description: FieldDescription,
  Error: FieldError,
  Content: FieldContent,
};

export { useField, useFieldControl } from "./context.js";
export type {
  FieldContentProps,
  FieldControlProps,
  FieldDescriptionProps,
  FieldErrorProps,
  FieldLabelProps,
  FieldRootProps,
} from "./types.js";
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
