import type { CommonProps } from "../types.js";
import type { SwitchPart } from "./switch.anatomy.js";

/**
 * The props of a switch. The switch is a `<button role="switch">` that is on or off and submits
 * with a form like a native checkbox, through a visually hidden native input that mirrors its
 * state.
 */
export interface SwitchProps extends CommonProps {
  /**
   * Overrides generated ids for individual parts. Inside a Field the root keeps an `id` or
   * `ids.root` you set, and the field's label points at it; with neither, the root takes the
   * field's control id.
   */
  ids?: Partial<Record<SwitchPart, string>>;
  /** Controlled on state. Pair with `onCheckedChange`. */
  checked?: boolean;
  /**
   * Initial on state when uncontrolled.
   * @default false
   */
  defaultChecked?: boolean;
  /** The name the value is submitted under. Without it the switch submits nothing. */
  name?: string;
  /**
   * The value submitted while the switch is on. Nothing is submitted while it is off, as with a
   * native checkbox.
   * @default "on"
   */
  value?: string;
  /** Associates the hidden input with a form by id, for a switch rendered outside the form. */
  form?: string;
  /**
   * Requires the switch to be on before the form submits (native constraint validation). Inside
   * a Field it is inherited from the field unless set here.
   * @default false
   */
  required?: boolean;
  /**
   * Disables the switch: it leaves the tab order, ignores the pointer and the keyboard, and is
   * not submitted. Inside a Field it is inherited from the field unless set here.
   * @default false
   */
  disabled?: boolean;
  /**
   * Keeps the switch focusable and submitted but stops the user from changing it: clicks, Space,
   * Enter, and label clicks are ignored. `checked`, `setChecked`, and a form reset still change
   * it. Inside a Field it is inherited from the field unless set here.
   * @default false
   */
  readOnly?: boolean;
  /**
   * Marks the switch as invalid (`aria-invalid`, `data-invalid`). Inside a Field it is inherited
   * from the field unless set here.
   * @default false
   */
  invalid?: boolean;
}

/** The event callbacks of a switch. */
export interface SwitchEvents {
  /**
   * Fired when the switch requests a new state: on a user toggle, on `setChecked`, and on a form
   * reset that changes the state.
   */
  onCheckedChange?: (checked: boolean) => void;
}
