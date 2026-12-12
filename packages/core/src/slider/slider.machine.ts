import { createService, type Service, type Snapshot } from "../machine.js";
import { requestControllable, resolveControllable } from "../platform/controllable.js";
import { createIds } from "../platform/ids.js";
import {
  clamp,
  getDecimalCount,
  getPercent,
  getValueFromPercent,
  snapToStep,
} from "../platform/numeric.js";
import { shallowEqual } from "../shallow-equal.js";
import { sliderAnatomy, type SliderPart } from "@kimak/spec";
import {
  sliderDefaults,
  type SliderContext,
  type SliderEvent,
  type SliderProps,
  type SliderRange,
  type SliderRootState,
  type SliderThumbState,
} from "./slider.types.js";

/** A running slider machine. */
export type SliderService = Service<SliderContext, SliderProps, SliderEvent>;

/** The values to render: the controlled `value` prop, else the uncontrolled state. */
export function getSliderValue(context: SliderContext, props: SliderProps): number[] {
  return resolveControllable(props.value, context.value);
}

/**
 * The numeric settings of a slider with their defaults applied: `min`, `max`, `step`,
 * `largeStep` (ten steps unless set), and `minDistance` (`minStepsBetweenThumbs` steps).
 */
export function getSliderRange(props: SliderProps): SliderRange {
  const min = props.min ?? sliderDefaults.min;
  const max = props.max ?? sliderDefaults.max;
  const step = props.step ?? sliderDefaults.step;
  const largeStep = props.largeStep ?? step * sliderDefaults.largeStepMultiplier;
  const minSteps = props.minStepsBetweenThumbs ?? sliderDefaults.minStepsBetweenThumbs;
  return { min, max, step, largeStep, minDistance: roundToStep(minSteps * step, step) };
}

/** The id of every slider part, generated from `props.id` and merged with `props.ids`. */
export function getSliderIds(props: {
  id?: string;
  ids?: Partial<Record<SliderPart, string>>;
}): Record<SliderPart, string> {
  return { ...createIds(props.id ?? "slider", sliderAnatomy.parts), ...props.ids };
}

/** The id of thumb `index`: the thumb id is a prefix, so thumb 1 of `price` is `price:thumb:1`. */
export function getSliderThumbId(ids: Record<SliderPart, string>, index: number): string {
  return `${ids.thumb}:${index}`;
}

/** Rounds away float error such as `0.1 + 0.2` to the precision of `step`. */
function roundToStep(value: number, step: number): number {
  const digits = Math.min(getDecimalCount(step), 100);
  return Number(value.toFixed(digits)) + 0;
}

/**
 * The lowest and highest value thumb `index` can take: the slider's `min` and `max`, narrowed
 * by its neighbors and `minStepsBetweenThumbs`, so thumbs never cross.
 *
 * @example
 * ```ts
 * getSliderThumbBounds([20, 80], 0, getSliderRange({ minStepsBetweenThumbs: 5 }));
 * // { lower: 0, upper: 75 }
 * ```
 */
export function getSliderThumbBounds(
  value: readonly number[],
  index: number,
  range: SliderRange,
): { lower: number; upper: number } {
  const previous = value[index - 1];
  const next = value[index + 1];
  const lower =
    previous === undefined ? range.min : roundToStep(previous + range.minDistance, range.step);
  const upper = next === undefined ? range.max : roundToStep(next - range.minDistance, range.step);
  return { lower: Math.max(lower, range.min), upper: Math.min(upper, range.max) };
}

/**
 * The values after thumb `index` is asked to move to `target`: the target snapped to `step`,
 * then kept between the thumb's bounds. Returns `value` itself when the thumb does not move, so
 * callers can compare by reference.
 *
 * @example
 * ```ts
 * getSliderNextValue([20, 80], 0, 93.4, getSliderRange({}), true); // [20, 80]: stops at 80
 * getSliderNextValue([20, 80], 0, 33.4, getSliderRange({}), true); // [33, 80]
 * ```
 */
export function getSliderNextValue(
  value: readonly number[],
  index: number,
  target: number,
  range: SliderRange,
  snap: boolean,
): number[] {
  const current = value[index];
  if (current === undefined) return value as number[];
  const { lower, upper } = getSliderThumbBounds(value, index, range);
  // Neighbors closer than the minimum distance (possible with a controlled value) leave the thumb
  // no room at all; it stays where it is rather than jumping across one of them.
  if (lower > upper) return value as number[];
  const snapped = snap ? snapToStep(target, range.min, range.max, range.step) : target;
  const next = clamp(snapped, lower, upper);
  if (next === current) return value as number[];
  const copy = value.slice();
  copy[index] = next;
  return copy;
}

/**
 * The index of the thumb closest to `target`. When two thumbs are equally close (several thumbs
 * share a value), a target above them picks the last one and a target below picks the first, so
 * the chosen thumb can move toward the target.
 *
 * @example
 * ```ts
 * getSliderClosestThumb([20, 80], 60); // 1
 * getSliderClosestThumb([50, 50], 70); // 1
 * ```
 */
export function getSliderClosestThumb(value: readonly number[], target: number): number {
  let closest = -1;
  let closestDistance = Infinity;
  value.forEach((entry, index) => {
    const distance = Math.abs(entry - target);
    if (distance < closestDistance || (distance === closestDistance && target > entry)) {
      closest = index;
      closestDistance = distance;
    }
  });
  return closest;
}

/**
 * Among the thumbs that share thumb `index`'s value, the one that can move toward `target`: the
 * first of them for a lower target, the last for a higher one. Stacked thumbs would otherwise
 * block each other, since thumbs never cross.
 */
function getUnstackedIndex(value: readonly number[], index: number, target: number): number {
  const current = value[index];
  let result = index;
  if (target < (current ?? target)) {
    while (result > 0 && value[result - 1] === current) result -= 1;
  } else if (target > (current ?? target)) {
    while (result < value.length - 1 && value[result + 1] === current) result += 1;
  }
  return result;
}

/** The initial uncontrolled values: `defaultValue`, else `[min]`, snapped and clamped. */
function getInitialValue(props: SliderProps): number[] {
  const range = getSliderRange(props);
  const value = props.defaultValue ?? [range.min];
  return value.map((entry) => snapToStep(entry, range.min, range.max, range.step));
}

/**
 * The slice of a snapshot thumb `index` renders from. Pure, and cheap enough to run for every
 * thumb on every change: adapters subscribe each thumb to it (React `useSelector`) and compare
 * slices shallowly, so dragging one thumb re-renders that thumb only.
 *
 * @example
 * ```ts
 * const state = useSelector(service, (snapshot) => selectSliderThumbState(snapshot, index));
 * ```
 */
export function selectSliderThumbState(
  snapshot: Snapshot<SliderContext, SliderProps>,
  index: number,
): SliderThumbState {
  const { context, props } = snapshot;
  const { min, max } = getSliderRange(props);
  const value = getSliderValue(context, props)[index];
  return {
    id: getSliderThumbId(getSliderIds(props), index),
    value,
    percent: value === undefined ? 0 : getPercent(value, min, max),
    min,
    max,
    valueText: value === undefined ? undefined : props.getAriaValueText?.(value, index),
    dragging: context.drag?.index === index,
    disabled: Boolean(props.disabled),
    readOnly: Boolean(props.readOnly),
    invalid: Boolean(props.invalid),
    orientation: props.orientation ?? sliderDefaults.orientation,
    dir: props.dir ?? "ltr",
  };
}

/**
 * The slice of a snapshot the root and the track render from. It leaves the values out, so an
 * adapter that subscribes the root to it does not re-render the root on every pointer move.
 *
 * @example
 * ```ts
 * const { count } = useSelector(service, selectSliderRootState);
 * ```
 */
export function selectSliderRootState(
  snapshot: Snapshot<SliderContext, SliderProps>,
): SliderRootState {
  const { context, props } = snapshot;
  return {
    count: getSliderValue(context, props).length,
    dragging: context.drag !== null,
    disabled: Boolean(props.disabled),
    readOnly: Boolean(props.readOnly),
    invalid: Boolean(props.invalid),
    orientation: props.orientation ?? sliderDefaults.orientation,
    dir: props.dir ?? "ltr",
  };
}

function requestValue(context: SliderContext, props: SliderProps, next: number[]): number[] {
  return requestControllable({
    controlled: props.value,
    uncontrolled: context.value,
    next,
    onChange: props.onValueChange,
    isEqual: shallowEqual,
  });
}

/** Applies a change the user made: requests it, and records it for the hidden inputs. */
function applyUserChange(
  context: SliderContext,
  props: SliderProps,
  next: number[],
): SliderContext {
  return { ...context, value: requestValue(context, props, next), lastChange: { value: next } };
}

/** Applies a key press: moves the thumb and, when it moved, commits the new value at once. */
function applyKey(
  context: SliderContext,
  props: SliderProps,
  current: number[],
  next: number[],
): SliderContext {
  if (next === current) return context;
  const updated = applyUserChange(context, props, next);
  props.onValueCommit?.(next);
  return updated;
}

/**
 * The values after a key moves thumb `index` by `size` (a step or a large step) in `direction`.
 *
 * Like a native range input, a value that sits between two steps (a controlled `33.4`) first
 * moves to the neighboring step in that direction, so one press never skips a step. `size` is
 * rounded to whole steps, at least one, and the thumb never moves against the key, even when
 * controlled neighbors leave it outside its bounds.
 */
function getSteppedValue(
  value: number[],
  index: number,
  direction: 1 | -1,
  size: number,
  range: SliderRange,
): number[] {
  const current = value[index];
  if (current === undefined) return value;
  if (!(range.step > 0) || !Number.isFinite(range.step)) {
    return keepDirection(
      value,
      getSliderNextValue(value, index, current + direction * size, range, false),
      index,
      direction,
    );
  }
  const position = (current - range.min) / range.step;
  const nearest = Math.round(position);
  // Float error must not make an on-step value look like it sits between two steps.
  const onStep = Math.abs(position - nearest) < 1e-9;
  const from = onStep ? nearest : direction > 0 ? Math.floor(position) : Math.ceil(position);
  const steps = Math.max(1, Math.round(size / range.step));
  const target = range.min + (from + direction * steps) * range.step;
  return keepDirection(
    value,
    getSliderNextValue(value, index, target, range, true),
    index,
    direction,
  );
}

/**
 * `next` when it moves thumb `index` in `direction`, else `value`. Controlled neighbors closer
 * than the minimum distance can put a thumb outside its bounds, and clamping it back must not
 * move it against the key that was pressed.
 */
function keepDirection(
  value: number[],
  next: number[],
  index: number,
  direction: 1 | -1,
): number[] {
  const moved = (next[index] ?? 0) - (value[index] ?? 0);
  return Math.sign(moved) === direction ? next : value;
}

/**
 * Creates the slider machine. It holds the uncontrolled values, the values a form reset
 * restores, the drag in progress, and the last user change. It never touches the DOM: pointer
 * positions arrive as percentages in `DRAG_START` / `DRAG_MOVE`, and `trackSlider` mirrors the
 * values onto the hidden inputs.
 *
 * Thumbs never cross. A thumb stops at its neighbor, or `minStepsBetweenThumbs` steps before it.
 * When several thumbs share a value, a drag that starts on them moves the one that can go toward
 * the pointer.
 *
 * @example
 * ```ts
 * const service = createSliderMachine({ id: "price", defaultValue: [20, 80] });
 * service.send({ type: "INCREMENT", index: 0, large: false });
 * ```
 */
export function createSliderMachine(props: SliderProps): SliderService {
  return createService<SliderContext, SliderProps, SliderEvent>({
    props,
    context: (initial) => {
      const value = getInitialValue(initial);
      return { value, initialValue: initial.value ?? value, drag: null, lastChange: null };
    },
    on: (context, event, { props: currentProps }) => {
      const interactive = !currentProps.disabled && !currentProps.readOnly;
      const value = getSliderValue(context, currentProps);
      const range = getSliderRange(currentProps);
      switch (event.type) {
        case "DRAG_START": {
          if (!interactive || value.length === 0) return context;
          const target = getValueFromPercent(event.percent, range.min, range.max);
          const pressed = event.index ?? getSliderClosestThumb(value, target);
          const index = getUnstackedIndex(value, pressed, target);
          const next = getSliderNextValue(value, index, target, range, true);
          const drag = { index, startValue: value, value: next };
          if (next === value) return { ...context, drag };
          return { ...applyUserChange(context, currentProps, next), drag };
        }
        case "DRAG_MOVE": {
          const { drag } = context;
          if (!drag || !interactive) return context;
          const target = getValueFromPercent(event.percent, range.min, range.max);
          // A stacked thumb may hand the drag to its twin only until it has moved; after that
          // the dragged thumb simply stops at its neighbor.
          const index =
            value[drag.index] === drag.startValue[drag.index]
              ? getUnstackedIndex(value, drag.index, target)
              : drag.index;
          const next = getSliderNextValue(value, index, target, range, true);
          if (next === value && index === drag.index) return context;
          const nextDrag = { ...drag, index, value: next };
          if (next === value) return { ...context, drag: nextDrag };
          return { ...applyUserChange(context, currentProps, next), drag: nextDrag };
        }
        case "DRAG_END": {
          const { drag } = context;
          if (!drag) return context;
          if (!shallowEqual(drag.value, drag.startValue)) currentProps.onValueCommit?.(drag.value);
          return { ...context, drag: null };
        }
        case "INCREMENT":
        case "DECREMENT": {
          if (!interactive) return context;
          const size = event.large ? range.largeStep : range.step;
          const direction = event.type === "INCREMENT" ? 1 : -1;
          return applyKey(
            context,
            currentProps,
            value,
            getSteppedValue(value, event.index, direction, size, range),
          );
        }
        case "MOVE_TO_MIN":
        case "MOVE_TO_MAX": {
          if (!interactive) return context;
          const bounds = getSliderThumbBounds(value, event.index, range);
          const toMin = event.type === "MOVE_TO_MIN";
          const next = getSliderNextValue(
            value,
            event.index,
            toMin ? bounds.lower : bounds.upper,
            range,
            false,
          );
          return applyKey(
            context,
            currentProps,
            value,
            keepDirection(value, next, event.index, toMin ? -1 : 1),
          );
        }
        case "SET_VALUE": {
          const next = requestValue(context, currentProps, event.value);
          return next === context.value ? context : { ...context, value: next };
        }
        case "RESET": {
          const next = requestValue(context, currentProps, context.initialValue);
          return next === context.value ? context : { ...context, value: next };
        }
        default: {
          const exhaustive: never = event;
          return exhaustive;
        }
      }
    },
  });
}
