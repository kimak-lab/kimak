import type { SwitchEvents, SwitchProps as SwitchSpecProps } from "@kimak/spec";
import type { CommonProps } from "../types.js";

export type { SwitchDataState } from "@kimak/spec";

/** The props of the switch machine: the spec props, `onCheckedChange`, and `getRootNode`. */
export interface SwitchProps extends SwitchSpecProps, SwitchEvents, CommonProps {}

/** A change the user made by activating the root (click, Space, Enter, or a label click). */
export interface SwitchToggle {
  /** The state the user asked for. */
  checked: boolean;
}

/** The state of the switch machine. */
export interface SwitchContext {
  /** Uncontrolled on state. Ignored while `props.checked` is defined. */
  checked: boolean;
  /**
   * The state the switch had when it was created (`checked`, else `defaultChecked`, else
   * `false`). A form reset restores it, as a native checkbox restores its default.
   */
  initialChecked: boolean;
  /**
   * The last user toggle, a new object for each one, or `null` before the first. It is the only
   * way `trackSwitch` can tell a user change, which a native checkbox reports with `click`,
   * `input`, and `change`, from a change through props, `setChecked`, or a form reset, which it
   * does not report. Recorded even when the parent keeps a controlled `checked` unchanged: the
   * user still clicked, and a native checkbox fires its events in that case too.
   */
  lastToggle: SwitchToggle | null;
}

/** An event of the switch machine. */
export type SwitchEvent =
  /** The user activated the root. Ignored while disabled or read-only. */
  | { type: "TOGGLE" }
  /** A programmatic change (`api.setChecked`). Not reported as a user change. */
  | { type: "SET_CHECKED"; checked: boolean }
  /** The owning form was reset: restore `initialChecked`. */
  | { type: "RESET" };

/** The defaults of the switch props. */
export const switchDefaults = {
  defaultChecked: false,
  value: "on",
} as const;
