import type {
  CheckboxCheckedState,
  CheckboxEvents,
  CheckboxProps as CheckboxSpecProps,
} from "@kimak/spec";
import type { CommonProps } from "../types.js";

export type { CheckboxCheckedState, CheckboxDataState } from "@kimak/spec";

/** The props of the checkbox machine: the spec props, `onCheckedChange`, and `getRootNode`. */
export interface CheckboxProps extends CheckboxSpecProps, CheckboxEvents, CommonProps {}

/** A change the user made by activating the root (click, Space, or a label click). */
export interface CheckboxToggle {
  /** The state the user asked for. Never `"indeterminate"`: a toggle always lands on a boolean. */
  checked: boolean;
}

/** The state of the checkbox machine. */
export interface CheckboxContext {
  /** Uncontrolled checked state. Ignored while `props.checked` is defined. */
  checked: CheckboxCheckedState;
  /**
   * The state the checkbox had when it was created (`checked`, else `defaultChecked`, else
   * `false`). A form reset restores it, as a native checkbox restores its default.
   */
  initialChecked: CheckboxCheckedState;
  /**
   * The last user toggle, a new object for each one, or `null` before the first. It is the only
   * way `trackCheckbox` can tell a user change, which a native checkbox reports with `click`,
   * `input`, and `change`, from a change through props, `setChecked`, or a form reset, which it
   * does not report. Recorded even when the parent keeps a controlled `checked` unchanged: the
   * user still clicked, and a native checkbox fires its events in that case too.
   */
  lastToggle: CheckboxToggle | null;
}

/** An event of the checkbox machine. */
export type CheckboxEvent =
  /** The user activated the root. Ignored while disabled or read-only. */
  | { type: "TOGGLE" }
  /** A programmatic change (`api.setChecked`). Not reported as a user change. */
  | { type: "SET_CHECKED"; checked: CheckboxCheckedState }
  /** The owning form was reset: restore `initialChecked`. */
  | { type: "RESET" };

/** The defaults of the checkbox props. */
export const checkboxDefaults = {
  defaultChecked: false,
  value: "on",
} as const;
