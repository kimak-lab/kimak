import type { FieldProps as FieldSpecProps } from "@kimak/spec";
import type { CommonProps } from "../types.js";

/** The props of the field machine: the spec props plus core's `getRootNode`. */
export interface FieldProps extends FieldSpecProps, CommonProps {}

/** Which optional parts are in the DOM, so the field never references an id that is absent. */
export interface FieldRendered {
  /** The label is rendered. A control that is not labelable references it with `aria-labelledby`. */
  label: boolean;
  /** The description is rendered. The control references it with `aria-describedby`. */
  description: boolean;
  /** The error is rendered. While invalid, the control references it with `aria-describedby`. */
  error: boolean;
}

/** The state of the field machine. */
export interface FieldContext {
  /** Which optional parts are in the DOM. Reported by their refs, never looked up. */
  rendered: FieldRendered;
  /**
   * The id of the mounted control element when it differs from the generated `ids.control`,
   * because the control was given its own id. The label points at it. `undefined` while the
   * control carries the generated id or is not mounted.
   */
  controlId: string | undefined;
}

/** An event of the field machine. */
export type FieldEvent =
  | {
      type: "PART_RENDERED";
      part: keyof FieldRendered;
      rendered: boolean;
    }
  | {
      /** The id the mounted control element carries, measured when it attaches or changes. */
      type: "CONTROL_ID";
      /** `undefined` when the control left the DOM or has no id. */
      id: string | undefined;
    };
