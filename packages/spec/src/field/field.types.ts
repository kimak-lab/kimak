import type { CommonProps } from "../types.js";
import type { FieldPart } from "./field.anatomy.js";

/**
 * The props of a field. A field wires one form control to its label, description, and error
 * message, and exposes its state for styling. It does not validate: you decide when the field
 * is invalid.
 */
export interface FieldProps extends CommonProps {
  /**
   * Overrides generated ids for individual parts. Set `ids.control` to choose the id the label
   * points at. A control that has its own `id` keeps it, and the label points at that id instead.
   */
  ids?: Partial<Record<FieldPart, string>>;
  /**
   * Disables the control. Controls that join the field inherit it unless they set their own
   * `disabled`.
   * @default false
   */
  disabled?: boolean;
  /**
   * Marks the field as invalid: the control gets `aria-invalid`, the error is rendered and
   * describes the control, and every part gets `data-invalid`.
   * @default false
   */
  invalid?: boolean;
  /**
   * Marks the control as required. Controls that join the field inherit it unless they set
   * their own `required`.
   * @default false
   */
  required?: boolean;
  /**
   * Makes the control read-only. Controls that join the field inherit it unless they set their
   * own `readOnly`.
   * @default false
   */
  readOnly?: boolean;
}
