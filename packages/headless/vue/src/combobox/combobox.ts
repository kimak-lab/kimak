import {
  bindComboboxFieldControl,
  createComboboxMachine,
  getComboboxInputValue,
  machinePropKeys,
  omitNativeButtonAttrs,
  splitProps,
  trackCombobox,
  trackComboboxInput,
  type ComboboxItemData,
  type ComboboxProps as CoreComboboxProps,
  type Direction,
  type FieldControlLinkAttrs,
} from "@kimak/core";
import { comboboxSpec } from "@kimak/spec";
import {
  computed,
  defineComponent,
  h,
  nextTick,
  withDirectives,
  type InputHTMLAttributes,
  type PropType,
  type VNode,
} from "vue";
import { createKimakId } from "../create-id.js";
import { useDirection } from "../direction.js";
import { useFieldControl } from "../field/field-context.js";
import { vInitialValue } from "../initial-value.js";
import { mergeProps } from "../merge-props.js";
import {
  optionalBoolean,
  partProps,
  presencePartProps,
  type PartProps,
  type PresencePartProps,
} from "../part.js";
import { Portal } from "../portal.js";
import { SlotBoundary } from "../slot-boundary.js";
import { useMachine } from "../use-machine.js";
import { usePresence } from "../use-presence.js";
import { useTrackWhile } from "../use-track-while.js";
import { NO_FIELD_ATTRS, provideComboboxContext, useComboboxContext } from "./context.js";
import {
  useClearApi,
  useControlApi,
  useInputApi,
  usePlacementApi,
  useShellApi,
} from "./use-combobox-api.js";

/**
 * Props of {@link ComboboxRoot}: the combobox machine props (`value`, `defaultValue`,
 * `onValueChange`, `inputValue`, `onInputValueChange`, `open`, `onOpenChange`, `items`,
 * `multiple`, `name`, `form`, `required`, `disabled`, …). Supports `v-model:value` (always an
 * array), `v-model:inputValue`, and `v-model:open`. The root renders no element, so other
 * attributes go nowhere.
 */
export interface ComboboxRootProps extends Omit<CoreComboboxProps, "labelledBy" | "items"> {
  /**
   * The options with their labels, in the order of the list. With it the input shows the right
   * label before the list was ever rendered (server rendering, a default value), and a
   * `ComboboxList` with an `item` slot renders them narrowed by the text.
   *
   * Keep the array stable (a constant, or a `ref` that changes only when the options do): a new
   * array on every render counts as a change of the combobox's props, so the parts that read it
   * render again each time.
   */
  items?: ReadonlyArray<ComboboxItemData>;
}

/** Props of {@link ComboboxControl}: the host tag. Its default tag is `div`. */
export interface ComboboxControlProps extends PartProps {}

/**
 * Props of a hidden input, passed through {@link ComboboxInputProps.hiddenInputProps}: native
 * input attributes and listeners (`onChange`, `onInput`). Its `type` and value belong to the
 * combobox.
 */
export type ComboboxHiddenInputProps = Omit<
  InputHTMLAttributes,
  "type" | "value" | "defaultValue"
> &
  Record<string, unknown>;

/**
 * Props of {@link ComboboxInput}: the host tag and `hiddenInputProps`. `disabled`, `readOnly`,
 * `required`, `name`, `form`, and the value are props of the root, or the combobox's own state:
 * the combobox disables the input and submits through the hidden inputs. Other attributes go to
 * the input. Its default tag is `input`.
 */
export interface ComboboxInputProps extends PartProps {
  /**
   * Props for the hidden native input rendered after the visible one, such as an `onChange`
   * listener or the `ref` of a form library's `register()`. User choices reach its `change`
   * listeners. With `multiple` it is the input that validates and reports; one more input per
   * selected value carries the name.
   */
  hiddenInputProps?: ComboboxHiddenInputProps;
}

/** Props of {@link ComboboxTrigger}: the host tag. Its default tag is `button`. */
export interface ComboboxTriggerProps extends PartProps {}

/** Props of {@link ComboboxClear}: `forceMount` and the host tag. Its default tag is `button`. */
export interface ComboboxClearProps extends PresencePartProps {}

/** Props of {@link ComboboxPortal}. */
export interface ComboboxPortalProps {
  /**
   * The element to render into.
   * @default document.body
   */
  container?: HTMLElement | null;
}

/** Props of {@link ComboboxPositioner}. Its default tag is `div`. */
export interface ComboboxPositionerProps extends PresencePartProps {}

/** Props of {@link ComboboxContent}. Its default tag is `div`. */
export interface ComboboxContentProps extends PresencePartProps {}

const COMBOBOX_MACHINE_KEYS = machinePropKeys(comboboxSpec);

/**
 * Runs the combobox machine and provides it to the parts. Renders no element and does not follow
 * the snapshot, so it does not re-render when the list opens or closes, the highlight moves, the
 * text changes, or a value is chosen; the parts do. Supports `v-model:value`,
 * `v-model:inputValue`, and `v-model:open` next to `onValueChange`, `onInputValueChange`, and
 * `onOpenChange`.
 *
 * Inside a `FieldRoot` the combobox is the field's control: the field's label points at the input
 * and names it and the list, the field's description and error describe it, and it inherits
 * `disabled`, `invalid`, `required`, and `readOnly` unless it sets them itself.
 *
 * The component does not filter: render the items that match the text, or give `items` here and
 * an `item` slot to `ComboboxList`, and it does.
 */
export const ComboboxRoot = defineComponent({
  name: "KimakComboboxRoot",
  inheritAttrs: false,
  props: {
    id: String,
    ids: Object as PropType<CoreComboboxProps["ids"]>,
    dir: String as PropType<Direction>,
    multiple: optionalBoolean,
    value: Array as PropType<string[]>,
    defaultValue: Array as PropType<string[]>,
    inputValue: String,
    defaultInputValue: String,
    open: optionalBoolean,
    defaultOpen: optionalBoolean,
    items: Array as PropType<ReadonlyArray<ComboboxItemData>>,
    name: String,
    form: String,
    disabled: optionalBoolean,
    readOnly: optionalBoolean,
    required: optionalBoolean,
    invalid: optionalBoolean,
    autoHighlight: optionalBoolean,
    openOnFocus: optionalBoolean,
    openOnClick: optionalBoolean,
    closeOnSelect: optionalBoolean,
    loopFocus: optionalBoolean,
    side: String as PropType<CoreComboboxProps["side"]>,
    align: String as PropType<CoreComboboxProps["align"]>,
    sideOffset: Number,
    alignOffset: Number,
    collisionPadding: Number,
    closeOnEscape: optionalBoolean,
    onValueChange: Function as PropType<CoreComboboxProps["onValueChange"]>,
    onInputValueChange: Function as PropType<CoreComboboxProps["onInputValueChange"]>,
    onOpenChange: Function as PropType<CoreComboboxProps["onOpenChange"]>,
    getRootNode: Function as PropType<CoreComboboxProps["getRootNode"]>,
  },
  emits: {
    "update:value": (_value: string[]) => true,
    "update:inputValue": (_inputValue: string) => true,
    "update:open": (_open: boolean) => true,
  },
  setup(props, { slots, emit }) {
    const defaultId = createKimakId();
    const dir = useDirection(() => props.dir);
    const field = useFieldControl();
    // Bound before the generated id is applied, so the field can tell an explicit `id` from a
    // generated one. A computed, so a change of the field (its flags, its label) reaches the
    // machine through `getProps` below.
    const bound = computed(() =>
      bindComboboxFieldControl(field(), splitProps(props, COMBOBOX_MACHINE_KEYS)[0]),
    );
    const service = useMachine(createComboboxMachine, () => ({
      ...bound.value.props,
      dir: dir(),
      id: bound.value.props.id ?? defaultId,
      onValueChange: (value: string[]) => {
        emit("update:value", value);
        props.onValueChange?.(value);
      },
      onInputValueChange: (inputValue: string) => {
        emit("update:inputValue", inputValue);
        props.onInputValueChange?.(inputValue);
      },
      onOpenChange: (open: boolean) => {
        emit("update:open", open);
        props.onOpenChange?.(open);
      },
    }));

    // Two values, not the attrs object: a computed notifies only when its value changes, so the
    // input re-renders when the field's links change and not whenever a root prop does.
    const fieldRef = computed(() => bound.value.attrs.ref);
    const describedBy = computed(() => bound.value.attrs["aria-describedby"]);
    const getFieldAttrs = (): FieldControlLinkAttrs =>
      fieldRef.value || describedBy.value
        ? { ref: fieldRef.value, "aria-describedby": describedBy.value }
        : NO_FIELD_ATTRS;

    provideComboboxContext({ service, getFieldAttrs });

    return () => slots.default?.();
  },
});

/**
 * Renders the `<div>` that wraps the input and its buttons. The list is anchored to it, so the
 * list is as wide as the whole control. A press on it that is not on the input keeps focus in
 * the input. It carries `data-focus` while the input has focus, which the recipe draws as the
 * focus ring of the whole control.
 */
export const ComboboxControl = defineComponent({
  name: "KimakComboboxControl",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const getApi = useControlApi(useComboboxContext().service);
    return (): VNode => {
      const content = slots.default;
      return h(
        props.as ?? "div",
        mergeProps(getApi().getControlProps(), attrs),
        // The control re-renders when the input gains or loses focus; the boundary keeps that
        // from recreating the input and the buttons inside it.
        content ? h(SlotBoundary, { content }) : undefined,
      );
    };
  },
});

/**
 * Renders the `<input role="combobox">` the user types in and, right after it, the visually
 * hidden inputs that submit, reset, and validate with the form: the main one, and with `multiple`
 * one per selected value. The input carries the combobox's `id`, so a `<label for>` reaches it.
 * Focus stays in it the whole time: the arrow keys move a highlight conveyed with
 * `aria-activedescendant`, and typing opens the list and reports the text.
 *
 * It re-renders with the text, the highlighted option, and the selected values, which it shows,
 * and not with the position of the list. A text that a controlled parent does not accept is put
 * back into the element.
 *
 * It renders several sibling elements, so a template `ref` on it receives the component instance,
 * not the input: read the element from its `input` property.
 */
export const ComboboxInput = defineComponent({
  name: "KimakComboboxInput",
  inheritAttrs: false,
  props: {
    ...partProps,
    hiddenInputProps: Object as PropType<ComboboxHiddenInputProps>,
  },
  setup(props, { attrs, expose }) {
    const context = useComboboxContext();
    const { service } = context;
    const getApi = useInputApi(service);

    /** The main hidden input's props, and the initial value that goes through the directive. */
    const getMainInput = () => {
      const { defaultValue, ...inputProps } = getApi().getHiddenInputProps();
      return {
        initial: typeof defaultValue === "string" ? defaultValue : "",
        props: mergeProps(inputProps, props.hiddenInputProps),
      };
    };

    // A controlled parent that does not accept an edit changes nothing, so nothing re-renders and
    // Vue would leave the typed text in the element. Once the update has been applied, whatever
    // the machine holds is what the input shows.
    const restoreText = (event: Event) => {
      const element = event.target as HTMLInputElement | null;
      void nextTick(() => {
        const { context: state, props: machineProps } = service.getSnapshot();
        const text = getComboboxInputValue(state, machineProps);
        if (element && element.value !== text) element.value = text;
      });
    };

    // The input and the hidden input are mounted for as long as the combobox exists, so the
    // effect is always active. `trackComboboxInput` looks the owning form up once, so a new
    // `form` id restarts it.
    useTrackWhile(
      () => true,
      service,
      trackComboboxInput,
      () => getMainInput().props.form,
    );

    expose({
      /** The visible `<input>`, or `null` while it is not rendered. */
      get input(): HTMLInputElement | null {
        return (service.refs.input as HTMLInputElement | null | undefined) ?? null;
      },
    });

    return (): VNode[] => {
      const api = getApi();
      const tag = props.as ?? "input";
      // The field's attributes come before the consumer's, so a consumer `aria-describedby` wins.
      const inputProps = mergeProps(
        api.getInputProps(),
        { onInput: restoreText },
        context.getFieldAttrs(),
        attrs,
      );
      const main = getMainInput();
      return [
        h(tag, inputProps),
        // After the input and outside any button, without an id, so a <label for> reaches the
        // visible input and not these.
        withDirectives(h("input", main.props), [[vInitialValue, main.initial]]),
        ...api.hiddenInputValues.map((value) =>
          h("input", { key: value, ...api.getHiddenInputProps({ value }) }),
        ),
      ];
    };
  },
});

/**
 * Renders the `<button>` that toggles the list, usually a chevron. It is out of the tab order and
 * never takes focus: pressing it keeps focus in the input, which already offers the same through
 * the keyboard. It needs an accessible name, so pass an `aria-label`. Leave it empty for the
 * Tailwind recipe to draw a chevron. With `as` it composes onto another element and drops the
 * native button attributes (`type`, `disabled`, …) when that element is not a button.
 */
export const ComboboxTrigger = defineComponent({
  name: "KimakComboboxTrigger",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const getApi = useShellApi(useComboboxContext().service);
    return (): VNode => {
      const tag = props.as ?? "button";
      const triggerProps = mergeProps(getApi().getTriggerProps(), attrs);
      return h(
        tag,
        tag === "button" ? triggerProps : omitNativeButtonAttrs(triggerProps),
        slots.default?.(),
      );
    };
  },
});

/**
 * Renders the `<button>` that clears the selection and the text and keeps focus in the input. It
 * is rendered only while there is something to clear (text or a selection), and stays mounted
 * while it leaves until its exit animation finishes. It is out of the tab order, so it needs an
 * accessible name: pass an `aria-label`. Leave it empty for the Tailwind recipe to draw a cross.
 */
export const ComboboxClear = defineComponent({
  name: "KimakComboboxClear",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const getApi = useClearApi(useComboboxContext().service);
    const presence = usePresence({
      present: () => getApi().clearable,
      forceMount: () => props.forceMount,
    });
    return (): VNode | null => {
      if (!presence.mounted.value) return null;
      const tag = props.as ?? "button";
      const clearProps = mergeProps(
        getApi().getClearProps({ forceMount: props.forceMount }),
        { ref: presence.ref },
        attrs,
      );
      return h(
        tag,
        tag === "button" ? clearProps : omitNativeButtonAttrs(clearProps),
        slots.default?.(),
      );
    };
  },
});

/**
 * Renders its children into `container` (`document.body` by default), so the list escapes
 * clipping and stacking ancestors. Renders nothing on the server and in the first client render.
 */
export const ComboboxPortal = defineComponent({
  name: "KimakComboboxPortal",
  props: {
    container: {
      type: Object as PropType<HTMLElement | null>,
      default: null,
    },
  },
  setup(props, { slots }) {
    return (): VNode => h(Portal, { container: props.container }, slots);
  },
});

/**
 * The fixed-position wrapper that places the list next to the control and sets
 * `--kimak-anchor-width`, `--kimak-available-height`, and the other positioner variables. While
 * open it runs the combobox effects (positioning against the control, dismissal, reading the
 * items for the empty message and the highlight, and scrolling the highlight into view); it stays
 * mounted while closing until the exit animations of its subtree finish.
 *
 * Its slot sits behind a slot boundary: the positioner re-renders when the list is measured, and
 * that must not recreate the content and every item inside it.
 */
export const ComboboxPositioner = defineComponent({
  name: "KimakComboboxPositioner",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const { service } = useComboboxContext();
    const getApi = usePlacementApi(service);
    const presence = usePresence({
      present: () => getApi().open,
      forceMount: () => props.forceMount,
    });

    // Effects run while open only. During the exit animation the list is already closed.
    useTrackWhile(() => getApi().open, service, trackCombobox);

    return (): VNode | null => {
      if (!presence.mounted.value) return null;
      const content = slots.default;
      return h(
        props.as ?? "div",
        mergeProps(getApi().getPositionerProps(), { ref: presence.ref }, attrs),
        content ? h(SlotBoundary, { content }) : undefined,
      );
    };
  },
});

/**
 * The popup surface that holds the list and the empty message. A press anywhere on it keeps focus
 * in the input. It stays mounted while closing until its exit animation finishes.
 *
 * Its items sit behind a slot boundary: the content re-renders when the list is measured, and
 * that must not re-render every item.
 */
export const ComboboxContent = defineComponent({
  name: "KimakComboboxContent",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const getApi = usePlacementApi(useComboboxContext().service);
    const presence = usePresence({
      present: () => getApi().open,
      forceMount: () => props.forceMount,
    });

    return (): VNode | null => {
      if (!presence.mounted.value) return null;
      const content = slots.default;
      return h(
        props.as ?? "div",
        mergeProps(getApi().getContentProps(), { ref: presence.ref }, attrs),
        content ? h(SlotBoundary, { content }) : undefined,
      );
    };
  },
});
