"use client";

import {
  createContext,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  type ComponentProps,
} from "react";
import {
  bindFieldControl,
  connectSlider,
  createSliderMachine,
  machinePropKeys,
  selectSliderRootState,
  selectSliderThumbState,
  splitProps,
  trackSlider,
  type FieldControlLinkAttrs,
  type SliderApi,
  type SliderContext,
  type SliderProps as CoreSliderProps,
  type SliderService,
  type SliderThumbProps as CoreSliderThumbProps,
  type Snapshot,
} from "@kimak/core";
import { sliderSpec } from "@kimak/spec";
import { createServiceContext } from "../create-service-context.js";
import { useDirection } from "../direction.js";
import { useFieldControl } from "../field/field-context.js";
import { normalizeProps, type ReactPropTypes } from "../normalize-props.js";
import { Primitive } from "../primitive.js";
import { useMachine } from "../use-machine.js";
import { useMergedProps } from "../use-merged-props.js";
import type { WithRender } from "../use-render.js";
import { useSelector } from "../use-selector.js";
import { useSnapshot } from "../use-snapshot.js";

const SLIDER_MACHINE_KEYS = machinePropKeys(sliderSpec);

const [SliderServiceContext, useSliderService] = createServiceContext<SliderService>("Slider");

const NO_FIELD_ATTRS: FieldControlLinkAttrs = {};

// A thumb is not labelable by `<label for>`, so the field's label and messages reach every
// thumb through `aria-labelledby` and `aria-describedby` instead. Kept apart from the service so
// the service context never changes identity.
const SliderFieldAttrsContext = createContext<FieldControlLinkAttrs>(NO_FIELD_ATTRS);
SliderFieldAttrsContext.displayName = "SliderFieldAttrsContext";

function useSliderApi(service: SliderService): SliderApi<ReactPropTypes> {
  useSnapshot(service);
  return connectSlider(service, normalizeProps);
}

/**
 * Returns the api of the nearest {@link SliderRoot} (`value`, `min`, `max`, `step`,
 * `orientation`, `disabled`, `readOnly`, `invalid`, `dragging`, `setValue`, `getValuePercent`,
 * and the part prop getters) and re-renders the caller on every change, each pointer move
 * included. Thumbs do not use it: they subscribe to their own slice.
 *
 * @example
 * ```tsx
 * function Output() {
 *   const { value } = useSlider();
 *   return <output>{value.join(" – ")}</output>;
 * }
 * ```
 */
export function useSlider(): SliderApi<ReactPropTypes> {
  return useSliderApi(useSliderService());
}

/** Props of one hidden input, passed through {@link SliderRootProps.hiddenInputProps}. */
export type SliderHiddenInputProps = Omit<
  ComponentProps<"input">,
  "type" | "value" | "defaultValue" | "min" | "max" | "step"
>;

/**
 * Props of {@link SliderRoot}: the slider machine props (`value`, `defaultValue`,
 * `onValueChange`, `onValueCommit`, `min`, `max`, `step`, `largeStep`, `minStepsBetweenThumbs`,
 * `orientation`, `disabled`, `readOnly`, `invalid`, `name`, `form`, `getAriaValueText`, …), the
 * native `<div>` attributes, `render`, and `hiddenInputProps`.
 */
export interface SliderRootProps
  extends Omit<ComponentProps<"div">, "dir" | "defaultValue">, CoreSliderProps, WithRender {
  /**
   * Props for the hidden native inputs the root renders, one per value, such as the `ref` and
   * `onChange` of a form library's `register()`. Pass a function to give each input its own
   * props; it receives the value's index. User changes reach their `onChange`.
   */
  hiddenInputProps?: SliderHiddenInputProps | ((index: number) => SliderHiddenInputProps);
}

/**
 * Renders the root `<div>`, runs the slider machine, and provides it to the parts inside (the
 * track, the range, and the thumbs). After its children it renders one visually hidden
 * `<input type="range">` per value, which submits and resets with the form.
 *
 * Pressing anywhere on the root moves the closest thumb to the pointer, focuses it, and drags it
 * until the pointer is released. The root re-renders when a drag starts and ends and when the
 * number of values changes, not on every pointer move.
 *
 * Inside a `FieldRoot` it is the field's control: the field's label names every thumb, the
 * field's description and error describe them, and it inherits `disabled`, `invalid`, and
 * `readOnly` unless it sets them itself.
 */
export function SliderRoot({ children, render, hiddenInputProps, ...props }: SliderRootProps) {
  const reactId = useId();
  const [machineProps, hostProps] = splitProps(props, SLIDER_MACHINE_KEYS);
  const dir = useDirection(machineProps.dir);
  const field = useFieldControl();
  const bound = bindFieldControl(field, machineProps, { part: "root", labelable: false });
  const service = useMachine(createSliderMachine, {
    ...bound.props,
    dir,
    id: bound.props.id ?? reactId,
  });
  const { count } = useSelector(service, selectSliderRootState);
  const api = connectSlider(service, normalizeProps);
  const rootProps = useMergedProps(api.getRootProps(), hostProps);
  const labelledBy = bound.attrs["aria-labelledby"];
  const describedBy = bound.attrs["aria-describedby"];
  const fieldAttrs = useMemo<FieldControlLinkAttrs>(
    () =>
      labelledBy || describedBy
        ? { "aria-labelledby": labelledBy, "aria-describedby": describedBy }
        : NO_FIELD_ATTRS,
    [labelledBy, describedBy],
  );

  // The owning form is looked up once per run, so a new `form` id restarts the effect.
  useLayoutEffect(() => trackSlider(service), [service, bound.props.form]);

  const inputs = [];
  for (let index = 0; index < count; index += 1) {
    inputs.push(
      <SliderHiddenInput
        key={index}
        service={service}
        index={index}
        props={typeof hiddenInputProps === "function" ? hiddenInputProps(index) : hiddenInputProps}
      />,
    );
  }

  return (
    <SliderServiceContext value={service}>
      <SliderFieldAttrsContext value={fieldAttrs}>
        <Primitive.div render={render} {...rootProps}>
          {children}
          {inputs}
        </Primitive.div>
      </SliderFieldAttrsContext>
    </SliderServiceContext>
  );
}

/** One hidden input. A component of its own, so each input keeps its merged ref stable. */
function SliderHiddenInput({
  service,
  index,
  props,
}: {
  service: SliderService;
  index: number;
  props: SliderHiddenInputProps | undefined;
}) {
  const api = connectSlider(service, normalizeProps);
  const inputProps = useMergedProps(api.getHiddenInputProps({ index }), props);
  return <input {...inputProps} />;
}

/** Props of {@link SliderTrack}: the native `<div>` attributes and `render`. */
export type SliderTrackProps = WithRender<ComponentProps<"div">>;

/**
 * Renders the track `<div>` the thumbs move along. Its box is measured to turn a pointer
 * position into a value, so it must span the root's full length. Put the range inside it.
 */
export function SliderTrack({ render, ...props }: SliderTrackProps) {
  const service = useSliderService();
  useSelector(service, selectSliderRootState);
  const api = connectSlider(service, normalizeProps);
  const trackProps = useMergedProps(api.getTrackProps(), props);
  return <Primitive.div render={render} {...trackProps} />;
}

/** Props of {@link SliderRange}: the native `<div>` attributes and `render`. */
export type SliderRangeProps = WithRender<ComponentProps<"div">>;

/**
 * Renders the filled part of the track: from the minimum to the thumb with one value, from the
 * first thumb to the last with several. An inline style places it in percent.
 */
export function SliderRange({ render, ...props }: SliderRangeProps) {
  const api = useSliderApi(useSliderService());
  const rangeProps = useMergedProps(api.getRangeProps(), props);
  return <Primitive.div render={render} {...rangeProps} />;
}

/** Props of {@link SliderThumb}: `index`, the native `<span>` attributes, and `render`. */
export interface SliderThumbProps
  extends Omit<ComponentProps<"span">, "children">, CoreSliderThumbProps, WithRender {
  /** Content of the thumb, such as a value label. */
  children?: ComponentProps<"span">["children"];
}

/**
 * Renders the `role="slider"` thumb `<span>` of the value at `index` (default `0`). It takes
 * focus and moves with the arrow keys, Page Up, Page Down, Home, and End; an inline style
 * centers it on its value. Name it with `aria-label` or `aria-labelledby`, or with a
 * `FieldLabel`. Renders nothing when the value has no entry at `index`.
 *
 * It re-renders only when its own slice changes (its value, whether it is dragged, and the
 * slider's flags), so dragging one thumb does not re-render the others.
 */
export function SliderThumb({ index = 0, render, ...props }: SliderThumbProps) {
  const service = useSliderService();
  const fieldAttrs = useContext(SliderFieldAttrsContext);
  const selectThumbState = useCallback(
    (snapshot: Snapshot<SliderContext, CoreSliderProps>) => selectSliderThumbState(snapshot, index),
    [index],
  );
  const state = useSelector(service, selectThumbState);
  const api = connectSlider(service, normalizeProps);
  const thumbProps = useMergedProps(api.getThumbProps({ index }), props, fieldAttrs);
  if (state.value === undefined) return null;
  return <Primitive.span render={render} {...thumbProps} />;
}
