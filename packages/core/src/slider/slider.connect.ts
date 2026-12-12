import { sliderAnatomy, type Direction, type Orientation } from "@kimak/spec";
import type { DictPropTypes, NormalizeProps, PropTypes } from "../normalize.js";
import { visuallyHiddenStyle } from "../platform/hidden.js";
import { getPercent } from "../platform/numeric.js";
import { dataIf } from "../types.js";
import {
  getSliderIds,
  getSliderRange,
  getSliderValue,
  selectSliderRootState,
  selectSliderThumbState,
  type SliderService,
} from "./slider.machine.js";
import { startSliderDrag, type SliderPointerEvent } from "./slider.pointer.js";
import {
  sliderDefaults,
  type SliderEvent,
  type SliderHiddenInputProps,
  type SliderThumbProps,
} from "./slider.types.js";

/** The api of a slider: its state, the setter, and the props of each part. */
export interface SliderApi<T extends PropTypes = DictPropTypes> {
  /** Every thumb's value, in ascending order. */
  value: number[];
  /** The smallest value. */
  min: number;
  /** The largest value. */
  max: number;
  /** The distance between two selectable values. */
  step: number;
  /** The axis of the slider. */
  orientation: Orientation;
  /** The slider is disabled. */
  disabled: boolean;
  /** The slider is read-only. */
  readOnly: boolean;
  /** The slider is invalid. */
  invalid: boolean;
  /** A pointer drag is in progress. */
  dragging: boolean;
  /**
   * Requests values, as a controlled parent would. Works while disabled or read-only, does not
   * fire `onValueCommit`, and is not reported to the form as a user change. The values are used
   * as given: pass one per thumb, in ascending order, between `min` and `max`.
   */
  setValue: (value: number[]) => void;
  /** Where `value` sits between `min` and `max`, from 0 to 100. */
  getValuePercent: (value: number) => number;
  /** Props of the root `<div>`. Its `pointerdown` starts a drag. */
  getRootProps: () => T["element"];
  /** Props of the track `<div>`, the box a pointer position is measured against. */
  getTrackProps: () => T["element"];
  /** Props of the range `<div>`, placed by an inline style. */
  getRangeProps: () => T["element"];
  /**
   * Props of the `role="slider"` thumb `<span>` at `props.index` (default `0`). They depend only
   * on `selectSliderThumbState(snapshot, index)`, so a thumb can subscribe to that slice alone.
   */
  getThumbProps: (props?: SliderThumbProps) => T["element"];
  /**
   * Props of the visually hidden `<input type="range">` that carries the value at `props.index`.
   * Render one per value, inside the root.
   */
  getHiddenInputProps: (props: SliderHiddenInputProps) => T["input"];
}

/** The structural slice of a DOM keyboard event the thumb handler reads. */
interface KeyLikeEvent {
  key: string;
  shiftKey: boolean;
  preventDefault: () => void;
}

/**
 * The event a key sends for thumb `index`, or `null` for a key the slider does not handle. The
 * four arrow keys work in both orientations (WAI-ARIA slider pattern); only Arrow Right and
 * Arrow Left mirror, and only for a horizontal slider in right-to-left text.
 */
function getKeyEvent(
  event: KeyLikeEvent,
  index: number,
  orientation: Orientation,
  dir: Direction,
): SliderEvent | null {
  const mirrored = orientation === "horizontal" && dir === "rtl";
  const large = event.shiftKey;
  switch (event.key) {
    case "ArrowUp":
      return { type: "INCREMENT", index, large };
    case "ArrowDown":
      return { type: "DECREMENT", index, large };
    case "ArrowRight":
      return { type: mirrored ? "DECREMENT" : "INCREMENT", index, large };
    case "ArrowLeft":
      return { type: mirrored ? "INCREMENT" : "DECREMENT", index, large };
    case "PageUp":
      return { type: "INCREMENT", index, large: true };
    case "PageDown":
      return { type: "DECREMENT", index, large: true };
    case "Home":
      return { type: "MOVE_TO_MIN", index };
    case "End":
      return { type: "MOVE_TO_MAX", index };
    default:
      return null;
  }
}

/**
 * The inline style that centers a thumb on its value. A logical inset carries the position, so
 * right-to-left text needs no override; `translate` is physical, so it is mirrored here.
 */
function getThumbStyle(percent: number, orientation: Orientation, dir: Direction) {
  if (orientation === "vertical") {
    return { position: "absolute", insetBlockEnd: `${percent}%`, translate: "0 50%" };
  }
  return {
    position: "absolute",
    insetInlineStart: `${percent}%`,
    translate: dir === "rtl" ? "50% 0" : "-50% 0",
  };
}

/** The inline style that stretches the range from `start` to `end`, in percent of the track. */
function getRangeStyle(start: number, end: number, orientation: Orientation) {
  if (orientation === "vertical") {
    return { position: "absolute", insetBlockEnd: `${start}%`, insetBlockStart: `${100 - end}%` };
  }
  return { position: "absolute", insetInlineStart: `${start}%`, insetInlineEnd: `${100 - end}%` };
}

/**
 * Connects a slider service to framework props. Every thumb is a `role="slider"` `<span>` with
 * its own tab stop; the root's `pointerdown` moves the closest thumb to the pointer and drags it;
 * one hidden `<input type="range">` per value carries the values in a form.
 *
 * Positions are pure functions of the values: the range and the thumbs are placed by inline
 * styles in percent, so a slider renders on the server without measuring anything.
 *
 * @example
 * ```ts
 * const api = connectSlider(service, normalizeProps);
 * api.getThumbProps({ index: 0 }); // { role: "slider", "aria-valuenow": 50, style: {…}, … }
 * ```
 */
export function connectSlider<T extends PropTypes>(
  service: SliderService,
  normalize: NormalizeProps<T>,
): SliderApi<T> {
  const snapshot = service.getSnapshot();
  const { context, props } = snapshot;
  const value = getSliderValue(context, props);
  const { min, max, step } = getSliderRange(props);
  const root = selectSliderRootState(snapshot);
  const ids = getSliderIds(props);
  const stateAttrs = {
    "data-orientation": root.orientation,
    "data-disabled": dataIf(root.disabled),
    "data-readonly": dataIf(root.readOnly),
    "data-invalid": dataIf(root.invalid),
  };

  return {
    value,
    min,
    max,
    step,
    orientation: root.orientation,
    disabled: root.disabled,
    readOnly: root.readOnly,
    invalid: root.invalid,
    dragging: root.dragging,
    setValue: (next) => {
      service.send({ type: "SET_VALUE", value: next });
    },
    getValuePercent: (entry) => getPercent(entry, min, max),
    getRootProps: () =>
      normalize.element({
        ...sliderAnatomy.root.attrs(),
        ...stateAttrs,
        "data-dragging": dataIf(root.dragging),
        id: ids.root,
        dir: root.dir,
        // Without it a touch drag scrolls the page and the browser cancels the pointer.
        style: { touchAction: root.disabled || root.readOnly ? undefined : "none" },
        ref: service.ref("root"),
        onPointerDown: (event: SliderPointerEvent) => {
          startSliderDrag(service, event);
        },
      }),
    getTrackProps: () =>
      normalize.element({
        ...sliderAnatomy.track.attrs(),
        id: ids.track,
        "data-orientation": root.orientation,
        "data-disabled": dataIf(root.disabled),
        ref: service.ref("track"),
      }),
    getRangeProps: () => {
      const first = value[0];
      const last = value[value.length - 1];
      // One thumb fills from the minimum; several fill between the first and the last thumb.
      const start = value.length > 1 && first !== undefined ? getPercent(first, min, max) : 0;
      const end = last === undefined ? 0 : getPercent(last, min, max);
      return normalize.element({
        ...sliderAnatomy.range.attrs(),
        id: ids.range,
        "data-orientation": root.orientation,
        "data-disabled": dataIf(root.disabled),
        style: getRangeStyle(start, end, root.orientation),
      });
    },
    getThumbProps: ({ index = 0 } = {}) => {
      const state = selectSliderThumbState(snapshot, index);
      return normalize.element({
        ...sliderAnatomy.thumb.attrs(),
        id: state.id,
        role: "slider",
        // A disabled thumb leaves the tab order; a read-only one stays reachable.
        tabIndex: state.disabled ? undefined : 0,
        "aria-valuenow": state.value,
        "aria-valuemin": state.min,
        "aria-valuemax": state.max,
        "aria-valuetext": state.valueText,
        "aria-orientation": state.orientation,
        "aria-disabled": state.disabled || undefined,
        "aria-readonly": state.readOnly || undefined,
        "aria-invalid": state.invalid || undefined,
        "data-orientation": state.orientation,
        "data-disabled": dataIf(state.disabled),
        "data-readonly": dataIf(state.readOnly),
        "data-invalid": dataIf(state.invalid),
        "data-dragging": dataIf(state.dragging),
        "data-index": index,
        style: getThumbStyle(state.percent, state.orientation, state.dir),
        ref: service.ref(`thumb:${index}`),
        onKeyDown: (event: KeyLikeEvent) => {
          // Live props: a thumb that did not re-render still acts on the current orientation.
          const live = service.getSnapshot().props;
          const keyEvent = getKeyEvent(
            event,
            index,
            live.orientation ?? sliderDefaults.orientation,
            live.dir ?? "ltr",
          );
          if (!keyEvent) return;
          // Also while read-only, so the arrow keys never scroll the page from a thumb.
          event.preventDefault();
          service.send(keyEvent);
        },
      });
    },
    getHiddenInputProps: ({ index }) =>
      normalize.input({
        ...sliderAnatomy.hiddenInput.attrs(),
        type: "range",
        // Several values share one name with the `[]` suffix, as in Radix and Zag, so a server
        // reads them as a list in thumb order.
        name:
          props.name === undefined ? undefined : root.count > 1 ? `${props.name}[]` : props.name,
        form: props.form,
        min,
        max,
        // `any`, so the browser never rounds a value the machine has already snapped.
        step: "any",
        disabled: root.disabled || undefined,
        // The initial value is set once, so a native reset restores it; the live value belongs to
        // `trackSlider`.
        defaultValue: String(context.initialValue[index] ?? value[index] ?? min),
        tabIndex: -1,
        "aria-hidden": true,
        style: visuallyHiddenStyle,
        ref: service.ref(`hiddenInput:${index}`),
      }),
  };
}
