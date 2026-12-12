import type {
  Direction,
  Orientation,
  SliderEvents,
  SliderProps as SliderSpecProps,
} from "@kimak/spec";
import type { CommonProps } from "../types.js";

export type { SliderHiddenInputProps, SliderThumbProps } from "@kimak/spec";

/** The props of the slider machine: the spec props, the two callbacks, and `getRootNode`. */
export interface SliderProps extends SliderSpecProps, SliderEvents, CommonProps {}

/** The pointer drag in progress. */
export interface SliderDrag {
  /** The index of the thumb the drag moves. */
  index: number;
  /** Every thumb's value when the drag started. `onValueCommit` fires only if it changed. */
  startValue: number[];
  /** The last value the drag requested, which `onValueCommit` receives when it ends. */
  value: number[];
}

/** A change the user made with the pointer or the keyboard. */
export interface SliderChange {
  /** Every thumb's value the user asked for. */
  value: number[];
}

/** The state of the slider machine. */
export interface SliderContext {
  /** Uncontrolled values, one per thumb. Ignored while `props.value` is defined. */
  value: number[];
  /**
   * The values the slider had when it was created (`value`, else `defaultValue`, else `[min]`).
   * A form reset restores them, as a native input restores its default.
   */
  initialValue: number[];
  /** The pointer drag in progress, or `null`. */
  drag: SliderDrag | null;
  /**
   * The last user change, a new object for each one, or `null` before the first. It is how
   * `trackSlider` tells a user change, which a native range input reports with `input` and
   * `change`, from a change through props, `setValue`, or a form reset, which it does not
   * report. Recorded even when a controlled parent keeps its value.
   */
  lastChange: SliderChange | null;
}

/** An event of the slider machine. */
export type SliderEvent =
  /**
   * The pointer went down on the slider at `percent` of the track (0 at the minimum, 100 at the
   * maximum, already mirrored for `dir` and `orientation`). Moves the pressed thumb, or the
   * closest one, there and starts a drag. Ignored while disabled or read-only.
   */
  | { type: "DRAG_START"; percent: number; index?: number }
  /** The dragging pointer moved to `percent` of the track. Ignored without a drag. */
  | { type: "DRAG_MOVE"; percent: number }
  /** The dragging pointer was released or cancelled. Commits the value if it changed. */
  | { type: "DRAG_END" }
  /** Moves a thumb up by `step`, or by `largeStep` when `large`. Commits the value. */
  | { type: "INCREMENT"; index: number; large: boolean }
  /** Moves a thumb down by `step`, or by `largeStep` when `large`. Commits the value. */
  | { type: "DECREMENT"; index: number; large: boolean }
  /** Moves a thumb to the lowest value it can take. Commits the value. */
  | { type: "MOVE_TO_MIN"; index: number }
  /** Moves a thumb to the highest value it can take. Commits the value. */
  | { type: "MOVE_TO_MAX"; index: number }
  /** A programmatic change (`api.setValue`). Applies while disabled or read-only too. */
  | { type: "SET_VALUE"; value: number[] }
  /** The owning form was reset: restore `initialValue`. */
  | { type: "RESET" };

/** The resolved numeric settings of a slider. */
export interface SliderRange {
  /** The smallest value. */
  min: number;
  /** The largest value. */
  max: number;
  /** The distance between two selectable values. */
  step: number;
  /** How far Page Up, Page Down, and Shift with an arrow key move a thumb. */
  largeStep: number;
  /** The smallest distance between two neighboring thumbs, in value units. */
  minDistance: number;
}

/**
 * The slice of the snapshot one thumb renders from, as `selectSliderThumbState` returns it.
 * Thumb props depend only on it and on the thumb's index, so an adapter re-renders a thumb only
 * when its slice changes: dragging one thumb does not re-render the others.
 */
export interface SliderThumbState {
  /** The id of the thumb. */
  id: string;
  /** The thumb's value, or `undefined` when the value has no entry at its index. */
  value: number | undefined;
  /** Where the value sits between `min` and `max`, from 0 to 100. */
  percent: number;
  /** The slider's `min`, written as `aria-valuemin`. */
  min: number;
  /** The slider's `max`, written as `aria-valuemax`. */
  max: number;
  /** The text from `getAriaValueText`, written as `aria-valuetext`. */
  valueText: string | undefined;
  /** The pointer is dragging this thumb. */
  dragging: boolean;
  /** The slider is disabled. */
  disabled: boolean;
  /** The slider is read-only. */
  readOnly: boolean;
  /** The slider is invalid. */
  invalid: boolean;
  /** The slider's orientation. */
  orientation: Orientation;
  /** The slider's text direction. */
  dir: Direction;
}

/**
 * The slice of the snapshot the root and the track render from, as `selectSliderRootState`
 * returns it. It does not hold the values, so a drag re-renders neither of them, except when it
 * starts and ends.
 */
export interface SliderRootState {
  /** The number of thumbs, which is the number of values. */
  count: number;
  /** A pointer drag is in progress. */
  dragging: boolean;
  /** The slider is disabled. */
  disabled: boolean;
  /** The slider is read-only. */
  readOnly: boolean;
  /** The slider is invalid. */
  invalid: boolean;
  /** The slider's orientation. */
  orientation: Orientation;
  /** The slider's text direction. */
  dir: Direction;
}

/** The defaults of the slider props. */
export const sliderDefaults = {
  min: 0,
  max: 100,
  step: 1,
  /** `largeStep` defaults to this many steps. */
  largeStepMultiplier: 10,
  minStepsBetweenThumbs: 0,
  orientation: "horizontal",
} as const;
