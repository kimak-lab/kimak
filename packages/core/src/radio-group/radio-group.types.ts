import type {
  Orientation,
  RadioGroupEvents,
  RadioGroupProps as RadioGroupSpecProps,
} from "@kimak/spec";
import type { CommonProps } from "../types.js";

export type { RadioGroupDataState, RadioGroupItemProps } from "@kimak/spec";

/** The props of the radio group machine: the spec props, `onValueChange`, and `getRootNode`. */
export interface RadioGroupProps extends RadioGroupSpecProps, RadioGroupEvents, CommonProps {}

/** A check the user made: a click, Space, an arrow key, a label click, or `api.check`. */
export interface RadioGroupCheck {
  /** The value of the item the user checked. */
  value: string;
}

/** The state of the radio group machine. */
export interface RadioGroupContext {
  /** Uncontrolled value of the checked item, `""` for none. Ignored while `props.value` is set. */
  value: string;
  /**
   * The value the group had when it was created (`value`, else `defaultValue`, else `""`). A
   * form reset restores it, as native radios restore their default.
   */
  initialValue: string;
  /**
   * The value of the item that has focus, or `null` while focus is outside the group. It is the
   * roving tab stop: that item has `tabIndex=0`. While it is `null` the root is the tab stop and
   * forwards focus into the group.
   */
  focusedValue: string | null;
  /**
   * The last user check, a new object for each one, or `null` before the first. It is how
   * `trackRadioGroup` tells a user change, which a native radio reports with `click`, `input`,
   * and `change`, from a change through props, `setValue`, or a form reset, which it does not
   * report. Recorded even when a controlled parent keeps its value: the user still clicked, and
   * a native radio fires its events in that case too. Not recorded for the checked item.
   */
  lastCheck: RadioGroupCheck | null;
}

/** An event of the radio group machine. */
export type RadioGroupEvent =
  /** The user checked the item with this value. Ignored while disabled or read-only. */
  | { type: "CHECK"; value: string }
  /** A programmatic change (`api.setValue`). Applies while disabled or read-only too. */
  | { type: "SET_VALUE"; value: string }
  /** The owning form was reset: restore `initialValue`. */
  | { type: "RESET" }
  /** The item with this value received focus. */
  | { type: "FOCUS"; value: string }
  /** Focus left the group. */
  | { type: "BLUR" }
  /**
   * The item with this value entered or left the DOM. An item removed while it has focus fires
   * no blur, so this is what returns the tab stop to the root.
   */
  | { type: "ITEM_RENDERED"; value: string; rendered: boolean };

/**
 * The slice of the snapshot one item renders from, as `selectRadioGroupItemState` returns it.
 * The item, its indicator, and its hidden input depend only on it and on the item's own props,
 * so an adapter re-renders an item only when its slice changes.
 */
export interface RadioGroupItemState {
  /** The item's value is the group's value. */
  checked: boolean;
  /** The item has focus, so it is the roving tab stop. */
  focused: boolean;
  /** The whole group is disabled. */
  groupDisabled: boolean;
  /** The group is read-only. */
  readOnly: boolean;
  /** The group is required. */
  required: boolean;
  /** The group is invalid. */
  invalid: boolean;
  /**
   * Whether the hidden input carries native `required`. With a `name`, the hidden inputs form
   * one native radio group, which is valid once any of them is checked, so it equals
   * `required`. Without a `name` each input is a group of its own, so it is set only while no
   * item is checked; that is the only case in which a change of value reaches every item.
   */
  inputRequired: boolean;
  /** The name the hidden input is submitted under. */
  name: string | undefined;
  /** The id of the form the hidden input belongs to. */
  form: string | undefined;
}

/** The defaults of the radio group props. */
export const radioGroupDefaults = {
  defaultValue: "",
  orientation: "vertical",
  loop: true,
} as const satisfies { defaultValue: string; orientation: Orientation; loop: boolean };
