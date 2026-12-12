import type { DialogEvents, DialogProps as DialogSpecProps } from "@kimak/spec";
import type { CommonProps } from "../types.js";

/** Props of the dialog machine: the spec props, the event callbacks, and the core common props. */
export interface DialogProps extends DialogSpecProps, DialogEvents, CommonProps {}

/** Which optional parts are in the DOM, so aria ids never dangle. */
export interface DialogRendered {
  /** The content is mounted. The trigger's `aria-controls` points at it only then. */
  content: boolean;
  /** A title is mounted. The content is labelled by it only then. */
  title: boolean;
  /** A description is mounted. The content is described by it only then. */
  description: boolean;
}

/** The state of the dialog machine. */
export interface DialogContext {
  /** Uncontrolled open state. Ignored while `props.open` is defined. */
  open: boolean;
  /** Which optional parts are in the DOM. */
  rendered: DialogRendered;
}

/** The events of the dialog machine. */
export type DialogEvent =
  | { type: "OPEN" }
  | { type: "CLOSE" }
  | { type: "TOGGLE" }
  | { type: "PART_RENDERED"; part: keyof DialogRendered; rendered: boolean };

/** The behavior props that have a default. A {@link DialogVariant} may override them. */
export interface DialogDefaults {
  /** Whether the dialog blocks the rest of the page. */
  modal: boolean;
  /** Whether Escape closes the dialog. */
  closeOnEscape: boolean;
  /** Whether a press or a focus move outside closes the dialog. */
  closeOnInteractOutside: boolean;
}

/** The defaults of the dialog behavior props. */
export const dialogDefaults: Readonly<DialogDefaults> = {
  modal: true,
  closeOnEscape: true,
  closeOnInteractOutside: true,
};
