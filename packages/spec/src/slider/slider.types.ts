import type { CommonProps, Orientation } from "../types.js";
import type { SliderPart } from "./slider.anatomy.js";

/**
 * The props of a slider: one or more thumbs that each pick a number in a range, by pointer or
 * keyboard. The value is always an array with one entry per thumb, in ascending order, so a
 * single slider holds `[50]` and a range slider `[20, 80]`.
 *
 * Thumbs never cross: a thumb stops when it reaches its neighbor, or `minStepsBetweenThumbs`
 * steps before it.
 */
export interface SliderProps extends CommonProps {
  /**
   * Overrides generated ids for individual parts. `ids.thumb` is a prefix: thumb `i` gets
   * `<ids.thumb>:<i>`. Inside a Field the root takes the field's control id.
   */
  ids?: Partial<Record<SliderPart, string>>;
  /** Controlled values, one per thumb, in ascending order. Pair with `onValueChange`. */
  value?: number[];
  /**
   * Initial values when uncontrolled, one per thumb. Each is snapped to `step` and kept between
   * `min` and `max`.
   * @default [min]
   */
  defaultValue?: number[];
  /**
   * The smallest value.
   * @default 0
   */
  min?: number;
  /**
   * The largest value.
   * @default 100
   */
  max?: number;
  /**
   * The distance between two selectable values, counted from `min`. The arrow keys move by one
   * step, and every value the pointer picks is snapped to it.
   * @default 1
   */
  step?: number;
  /**
   * How far Page Up, Page Down, and Shift with an arrow key move a thumb. The result is snapped
   * to `step`.
   * @default step * 10
   */
  largeStep?: number;
  /**
   * The minimum number of steps between two neighboring thumbs. `0` lets thumbs share a value;
   * `1` keeps them at least one step apart.
   * @default 0
   */
  minStepsBetweenThumbs?: number;
  /**
   * The axis of the slider. A vertical slider has its minimum at the bottom.
   * @default "horizontal"
   */
  orientation?: Orientation;
  /**
   * Disables the slider: the thumbs leave the tab order, the pointer and the keyboard are
   * ignored, and the values are left out of the form. Inherited from a Field unless set.
   * @default false
   */
  disabled?: boolean;
  /**
   * Keeps the thumbs focusable and the values submitted, but ignores the pointer and the keys.
   * A controlled change, `setValue`, or a form reset still changes the values. Inherited from a
   * Field unless set.
   * @default false
   */
  readOnly?: boolean;
  /**
   * Marks the slider as invalid (`aria-invalid` on every thumb, `data-invalid`). Inherited from a
   * Field unless set.
   * @default false
   */
  invalid?: boolean;
  /**
   * The name the values are submitted under. With one thumb the value is submitted as `name`;
   * with several, every value is submitted as `name[]`, in thumb order. Without it the slider
   * submits nothing.
   */
  name?: string;
  /** Associates the hidden inputs with a form by id, for a slider rendered outside the form. */
  form?: string;
  /**
   * Returns the text a screen reader announces for a thumb instead of the bare number, such as
   * `"50 percent"` or `"Monday"`. Written as the thumb's `aria-valuetext`.
   */
  getAriaValueText?: (value: number, index: number) => string;
}

/** The event callbacks of a slider. */
export interface SliderEvents {
  /**
   * Fired with every thumb's value when the slider requests a change: while the user drags, on
   * each key press that moves a thumb, on `setValue`, and on a form reset that changes the values.
   */
  onValueChange?: (value: number[]) => void;
  /**
   * Fired with every thumb's value when the user finishes a change: when the pointer is released
   * after moving a thumb, and on each key press that moves a thumb. Not fired for `setValue`, a
   * controlled change, or a form reset.
   */
  onValueCommit?: (value: number[]) => void;
}

/** The props of one slider thumb. */
export interface SliderThumbProps {
  /**
   * The index of the value this thumb shows and moves. Give every thumb of a range slider its
   * own index, starting from `0`, in the order of the values.
   * @default 0
   */
  index?: number;
}

/** The props of one hidden input of a slider. */
export interface SliderHiddenInputProps {
  /** The index of the value this input carries. */
  index: number;
}
