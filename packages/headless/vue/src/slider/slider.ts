import {
  bindFieldControl,
  connectSlider,
  createSliderMachine,
  machinePropKeys,
  selectSliderRootState,
  selectSliderThumbState,
  splitProps,
  trackSlider,
  type Direction,
  type FieldControlLinkAttrs,
  type SliderApi,
  type SliderProps as CoreSliderProps,
  type SliderService,
  type SliderThumbProps as CoreSliderThumbProps,
} from "@kimak/core";
import { sliderSpec } from "@kimak/spec";
import {
  computed,
  defineComponent,
  h,
  withDirectives,
  type InputHTMLAttributes,
  type ObjectDirective,
  type PropType,
  type VNode,
} from "vue";
import { createKimakId } from "../create-id.js";
import { useDirection } from "../direction.js";
import { useFieldControl } from "../field/field-context.js";
import { mergeProps } from "../merge-props.js";
import { normalizeProps, type VuePropTypes } from "../normalize-props.js";
import { asProp, createPartContext, optionalBoolean, type PartProps } from "../part.js";
import { SlotBoundary } from "../slot-boundary.js";
import { untracked, useMachine } from "../use-machine.js";
import { useSelector } from "../use-selector.js";
import { useTrackWhile } from "../use-track-while.js";

/**
 * Props of one hidden input, passed through {@link SliderRootProps.hiddenInputProps}: native
 * input attributes and listeners (`onChange`, `onInput`). Its `type`, `value`, `min`, `max`, and
 * `step` belong to the slider.
 */
export type SliderHiddenInputProps = Omit<
  InputHTMLAttributes,
  "type" | "value" | "defaultValue" | "min" | "max" | "step"
> &
  Record<string, unknown>;

/**
 * Props of {@link SliderRoot}: the slider machine props (`value`, `defaultValue`,
 * `onValueChange`, `onValueCommit`, `min`, `max`, `step`, `largeStep`, `minStepsBetweenThumbs`,
 * `orientation`, `disabled`, `readOnly`, `invalid`, `name`, `form`, `getAriaValueText`, …), the
 * host tag, and `hiddenInputProps`. Other attributes go to the `<div>`. Supports
 * `v-model:value`.
 */
export interface SliderRootProps extends CoreSliderProps, PartProps {
  /**
   * Props for the hidden native inputs the root renders, one per value, such as an `onChange`
   * listener. Pass a function to give each input its own props; it receives the value's index.
   * User changes reach their `change` listeners.
   */
  hiddenInputProps?: SliderHiddenInputProps | ((index: number) => SliderHiddenInputProps);
}

/** Props of {@link SliderTrack}: the host tag. Its default tag is `div`. */
export interface SliderTrackProps extends PartProps {}

/** Props of {@link SliderRange}: the host tag. Its default tag is `div`. */
export interface SliderRangeProps extends PartProps {}

/** Props of {@link SliderThumb}: `index` and the host tag. Its default tag is `span`. */
export interface SliderThumbProps extends CoreSliderThumbProps, PartProps {}

interface SliderPartContext {
  /** The tracked service: reading its snapshot in render subscribes to every change. */
  service: SliderService;
  getApi: () => SliderApi<VuePropTypes>;
  /** The field's `aria-labelledby` and `aria-describedby`, which every thumb carries. */
  getFieldAttrs: () => FieldControlLinkAttrs;
}

const SLIDER_MACHINE_KEYS = machinePropKeys(sliderSpec);

const [provideSliderContext, useSliderContext] = createPartContext<SliderPartContext>("Slider");

const NO_FIELD_ATTRS: FieldControlLinkAttrs = {};

/**
 * Seeds a hidden input with the initial value of its thumb, exactly once.
 *
 * Core emits the initial value as `defaultValue`, which Vue has no prop for. A `value` prop does
 * not work: Vue force-patches `value` on every render, which would overwrite what `trackSlider`
 * (it owns the live value) has written. A directive hook runs once, when the element is created,
 * and a prop bag never contains the value, so no later patch can touch it. It sets the `value`
 * attribute, the default a native form reset restores, after the props are patched so `min` and
 * `max` are in place when the browser sanitizes the number. The server writes the same attribute
 * through `getSSRProps`, so the static markup submits the initial values before hydration.
 */
const vInitialValue: ObjectDirective<HTMLInputElement, string> = {
  beforeMount(el, { value }) {
    el.setAttribute("value", value);
  },
  getSSRProps({ value }) {
    return { value };
  },
};

/**
 * Reads the api of the nearest {@link SliderRoot} (`value`, `min`, `max`, `step`, `orientation`,
 * `disabled`, `readOnly`, `invalid`, `dragging`, `setValue`, `getValuePercent`, and the part prop
 * getters). Returns a getter, so a read in a render function or `computed` stays reactive; it
 * re-runs on every change, each pointer move included. Thumbs do not use it: they subscribe to
 * their own slice.
 *
 * @example
 * ```ts
 * const getSlider = useSlider();
 * return () => h("output", getSlider().value.join(" – "));
 * ```
 */
export function useSlider(): () => SliderApi<VuePropTypes> {
  return useSliderContext().getApi;
}

/**
 * Renders the root `<div>`, runs the slider machine, and provides it to the parts inside (the
 * track, the range, and the thumbs). After its content it renders one visually hidden
 * `<input type="range">` per value, which submits and resets with the form. Supports
 * `v-model:value` next to `onValueChange`.
 *
 * Pressing anywhere on the root moves the closest thumb to the pointer, focuses it, and drags it
 * until the pointer is released. The root re-renders when a drag starts and ends and when the
 * number of values changes, not on every pointer move.
 *
 * Inside a `FieldRoot` it is the field's control: the field's label names every thumb, the
 * field's description and error describe them, and it inherits `disabled`, `invalid`, and
 * `readOnly` unless it sets them itself.
 */
export const SliderRoot = defineComponent({
  name: "KimakSliderRoot",
  inheritAttrs: false,
  props: {
    id: String,
    ids: Object as PropType<CoreSliderProps["ids"]>,
    dir: String as PropType<Direction>,
    value: Array as PropType<number[]>,
    defaultValue: Array as PropType<number[]>,
    min: Number,
    max: Number,
    step: Number,
    largeStep: Number,
    minStepsBetweenThumbs: Number,
    orientation: String as PropType<CoreSliderProps["orientation"]>,
    disabled: optionalBoolean,
    readOnly: optionalBoolean,
    invalid: optionalBoolean,
    name: String,
    form: String,
    getAriaValueText: Function as PropType<CoreSliderProps["getAriaValueText"]>,
    onValueChange: Function as PropType<CoreSliderProps["onValueChange"]>,
    onValueCommit: Function as PropType<CoreSliderProps["onValueCommit"]>,
    getRootNode: Function as PropType<CoreSliderProps["getRootNode"]>,
    as: asProp(),
    hiddenInputProps: [Object, Function] as PropType<SliderRootProps["hiddenInputProps"]>,
  },
  emits: {
    "update:value": (_value: number[]) => true,
  },
  setup(props, { slots, attrs, emit }) {
    const defaultId = createKimakId();
    const dir = useDirection(() => props.dir);
    const field = useFieldControl();
    // Bound before the generated id is applied, so the field can tell an explicit `id` from a
    // generated one. A thumb cannot be the target of `<label for>`, so the label does not
    // point at the root (`labelable: false`); the thumbs carry the field's attributes instead.
    const bound = computed(() =>
      bindFieldControl(field(), splitProps(props, SLIDER_MACHINE_KEYS)[0], {
        part: "root",
        labelable: false,
      }),
    );
    const service = useMachine(createSliderMachine, () => ({
      ...bound.value.props,
      id: bound.value.props.id ?? defaultId,
      dir: dir(),
      onValueChange: (value: number[]) => {
        emit("update:value", value);
        props.onValueChange?.(value);
      },
    }));

    // Two strings, not the attrs object: a computed notifies only when its value changes, so a
    // thumb re-renders when the field's ids change and not whenever a root prop does.
    const labelledBy = computed(() => bound.value.attrs["aria-labelledby"]);
    const describedBy = computed(() => bound.value.attrs["aria-describedby"]);
    const getFieldAttrs = (): FieldControlLinkAttrs =>
      labelledBy.value || describedBy.value
        ? { "aria-labelledby": labelledBy.value, "aria-describedby": describedBy.value }
        : NO_FIELD_ATTRS;

    const getApi = () => connectSlider(service, normalizeProps);
    provideSliderContext({ service, getApi, getFieldAttrs });

    // The root is mounted for as long as the slider exists, so the effect is always active.
    // `trackSlider` looks the owning form up once, so a new `form` id restarts it.
    useTrackWhile(
      () => true,
      service,
      trackSlider,
      () => bound.value.props.form,
    );

    // The root renders from the root slice, not the whole snapshot, so a pointer move that only
    // changes a value does not re-render it.
    const rootState = useSelector(service, selectSliderRootState);

    return (): VNode => {
      const { count } = rootState.value;
      // The machine props (ids, `name`, `min`, `max`, …) are the other thing the root renders
      // from. They change through the component's own props, which `bound` tracks.
      void bound.value;
      const api = connectSlider(untracked(service), normalizeProps);
      const content = slots.default;
      const children: VNode[] = [];
      // The root re-renders when a drag starts or ends. The boundary keeps that from recreating
      // the parts, which subscribe on their own.
      if (content) children.push(h(SlotBoundary, { content }));
      for (let index = 0; index < count; index += 1) {
        const extra =
          typeof props.hiddenInputProps === "function"
            ? props.hiddenInputProps(index)
            : props.hiddenInputProps;
        const { defaultValue, ...inputProps } = api.getHiddenInputProps({ index });
        children.push(
          withDirectives(h("input", { ...mergeProps(inputProps, extra), key: index }), [
            [vInitialValue, String(defaultValue)],
          ]),
        );
      }
      return h(props.as ?? "div", mergeProps(api.getRootProps(), attrs), children);
    };
  },
});

/**
 * Renders the track `<div>` the thumbs move along. Its box is measured to turn a pointer
 * position into a value, so it must span the root's full length. Put the range inside it.
 */
export const SliderTrack = defineComponent({
  name: "KimakSliderTrack",
  inheritAttrs: false,
  props: {
    as: asProp(),
  },
  setup(props, { slots, attrs }) {
    const { service } = useSliderContext();
    const state = useSelector(service, selectSliderRootState);
    return (): VNode => {
      void state.value;
      const api = connectSlider(untracked(service), normalizeProps);
      return h(props.as ?? "div", mergeProps(api.getTrackProps(), attrs), slots.default?.());
    };
  },
});

/**
 * Renders the filled part of the track: from the minimum to the thumb with one value, from the
 * first thumb to the last with several. An inline style places it in percent.
 */
export const SliderRange = defineComponent({
  name: "KimakSliderRange",
  inheritAttrs: false,
  props: {
    as: asProp(),
  },
  setup(props, { slots, attrs }) {
    const { getApi } = useSliderContext();
    return (): VNode =>
      h(props.as ?? "div", mergeProps(getApi().getRangeProps(), attrs), slots.default?.());
  },
});

/**
 * Renders the `role="slider"` thumb `<span>` of the value at `index` (default `0`). It takes
 * focus and moves with the arrow keys, Page Up, Page Down, Home, and End; an inline style
 * centers it on its value. Name it with `aria-label` or `aria-labelledby`, or with a
 * `FieldLabel`. Renders nothing when the value has no entry at `index`.
 *
 * It re-renders only when its own slice changes (its value, whether it is dragged, and the
 * slider's flags), so dragging one thumb does not re-render the others.
 */
export const SliderThumb = defineComponent({
  name: "KimakSliderThumb",
  inheritAttrs: false,
  props: {
    index: { type: Number, default: 0 },
    as: asProp(),
  },
  setup(props, { slots, attrs }) {
    const { service, getFieldAttrs } = useSliderContext();
    const state = useSelector(service, (snapshot) => selectSliderThumbState(snapshot, props.index));
    return (): VNode | null => {
      // The slice is the thumb's only reactive read of the machine. `connect()` runs on the
      // untracked service, so a change outside the slice does not re-render this thumb.
      if (state.value.value === undefined) return null;
      const api = connectSlider(untracked(service), normalizeProps);
      return h(
        props.as ?? "span",
        // The field's attributes come before the consumer's, so a consumer `aria-label` wins.
        mergeProps(api.getThumbProps({ index: props.index }), getFieldAttrs(), attrs),
        slots.default?.(),
      );
    };
  },
});
