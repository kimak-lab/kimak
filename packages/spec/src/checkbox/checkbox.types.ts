import type { CommonProps } from "../types.js";
import type { CheckboxPart } from "./checkbox.anatomy.js";

/**
 * The state of a checkbox: checked (`true`), unchecked (`false`), or `"indeterminate"` (some but
 * not all of the options it stands for are checked).
 */
export type CheckboxCheckedState = boolean | "indeterminate";

/**
 * The props of a checkbox. The checkbox is a `<button role="checkbox">` that submits with a form
 * like a native checkbox, through a visually hidden native input that mirrors its state.
 */
export interface CheckboxProps extends CommonProps {
  /**
   * Overrides generated ids for individual parts. Inside a Field the root keeps an `id` or
   * `ids.root` you set, and the field's label points at it; with neither, the root takes the
   * field's control id.
   */
  ids?: Partial<Record<CheckboxPart, string>>;
  /** Controlled checked state. Pair with `onCheckedChange`. */
  checked?: CheckboxCheckedState;
  /**
   * Initial checked state when uncontrolled.
   * @default false
   */
  defaultChecked?: CheckboxCheckedState;
  /** The name the value is submitted under. Without it the checkbox submits nothing. */
  name?: string;
  /**
   * The value submitted while the checkbox is checked. Nothing is submitted while it is
   * unchecked or indeterminate, as with a native checkbox.
   * @default "on"
   */
  value?: string;
  /** Associates the hidden input with a form by id, for a checkbox rendered outside the form. */
  form?: string;
  /**
   * Requires the checkbox to be checked before the form submits (native constraint validation).
   * Inside a Field it is inherited from the field unless set here.
   * @default false
   */
  required?: boolean;
  /**
   * Disables the checkbox: it leaves the tab order, ignores the pointer and the keyboard, and is
   * not submitted. Inside a Field it is inherited from the field unless set here.
   * @default false
   */
  disabled?: boolean;
  /**
   * Keeps the checkbox focusable and submitted but stops the user from changing it: clicks,
   * Space, and label clicks are ignored. `checked`, `setChecked`, and a form reset still change
   * it. Inside a Field it is inherited from the field unless set here.
   * @default false
   */
  readOnly?: boolean;
  /**
   * Marks the checkbox as invalid (`aria-invalid`, `data-invalid`). Inside a Field it is
   * inherited from the field unless set here.
   * @default false
   */
  invalid?: boolean;
}

/** The event callbacks of a checkbox. */
export interface CheckboxEvents {
  /**
   * Fired when the checkbox requests a new checked state: on a user toggle, on `setChecked`, and
   * on a form reset that changes the state.
   */
  onCheckedChange?: (checked: CheckboxCheckedState) => void;
}
