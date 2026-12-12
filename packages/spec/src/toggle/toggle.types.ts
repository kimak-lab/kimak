import type { CommonProps } from "../types.js";
import type { TogglePart } from "./toggle.anatomy.js";

/**
 * The props of a toggle: a `<button aria-pressed>` that is on or off. It holds on/off state;
 * for an action that runs once per press, use a Button.
 */
export interface ToggleProps extends CommonProps {
  /** Overrides generated ids for individual parts. */
  ids?: Partial<Record<TogglePart, string>>;
  /** Controlled pressed state. Pair with `onPressedChange`. */
  pressed?: boolean;
  /**
   * Initial pressed state when uncontrolled.
   * @default false
   */
  defaultPressed?: boolean;
  /**
   * Disables the toggle: it is natively disabled, leaves the tab order, and ignores the pointer
   * and the keyboard.
   * @default false
   */
  disabled?: boolean;
}

/** The event callbacks of a toggle. */
export interface ToggleEvents {
  /** Fired when the toggle requests a new pressed state: on a user press and on `setPressed`. */
  onPressedChange?: (pressed: boolean) => void;
}
