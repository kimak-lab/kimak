import type { ToggleEvents, ToggleProps as ToggleSpecProps } from "@kimak/spec";
import type { CommonProps } from "../types.js";

export type { ToggleDataState } from "@kimak/spec";

/** The props of the toggle machine: the spec props, `onPressedChange`, and `getRootNode`. */
export interface ToggleProps extends ToggleSpecProps, ToggleEvents, CommonProps {}

/** The state of the toggle machine. */
export interface ToggleContext {
  /** Uncontrolled pressed state. Ignored while `props.pressed` is defined. */
  pressed: boolean;
}

/** An event of the toggle machine. */
export type ToggleEvent =
  /** The user pressed the root (click, Space, or Enter). Ignored while disabled. */
  | { type: "TOGGLE" }
  /** A programmatic change (`api.setPressed`). Applies while disabled too. */
  | { type: "SET_PRESSED"; pressed: boolean };

/** The defaults of the toggle props. */
export const toggleDefaults = {
  defaultPressed: false,
} as const;
