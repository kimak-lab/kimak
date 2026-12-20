import {
  bindSelectFieldControl,
  createSelectMachine,
  machinePropKeys,
  omitNativeButtonAttrs,
  splitProps,
  trackSelect,
  trackSelectInput,
  type Direction,
  type FieldControlLinkAttrs,
  type SelectItemData,
  type SelectProps as CoreSelectProps,
} from "@kimak/core";
import { selectAnatomy, selectSpec, type SelectValueProps as SpecValueProps } from "@kimak/spec";
import {
  computed,
  defineComponent,
  h,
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
import { NO_FIELD_ATTRS, provideSelectContext, useSelectContext } from "./context.js";
import { useShellApi, useValueApi } from "./use-select-api.js";

/**
 * Props of {@link SelectRoot}: the select machine props (`value`, `defaultValue`,
 * `onValueChange`, `open`, `onOpenChange`, `items`, `name`, `form`, `required`, `disabled`, …).
 * Supports `v-model:value` and `v-model:open`. The root renders no element, so other attributes
 * go nowhere.
 */
export interface SelectRootProps extends Omit<CoreSelectProps, "labelledBy" | "items"> {
  /**
   * The options with their labels, in the order of the list. With it the trigger shows the
   * right label before the list was ever rendered (server rendering, a default value), and
   * typeahead on the closed trigger can find an option.
   */
  items?: ReadonlyArray<SelectItemData>;
}

/**
 * Props of the hidden input, passed through {@link SelectTriggerProps.hiddenInputProps}: native
 * input attributes and listeners (`onChange`, `onInput`). Its `type` and value belong to the
 * select.
 */
export type SelectHiddenInputProps = Omit<InputHTMLAttributes, "type" | "value" | "defaultValue"> &
  Record<string, unknown>;

/**
 * Props of {@link SelectTrigger}: the host tag and `hiddenInputProps`. `disabled`, `name`,
 * `form`, and `value` are props of the root: the select disables the trigger and submits through
 * the hidden input. Other attributes go to the trigger. Its default tag is `button`.
 */
export interface SelectTriggerProps extends PartProps {
  /**
   * Props for the hidden native input the trigger renders after itself, such as an `onChange`
   * listener or the `ref` of a form library's `register()`. User choices reach its `change`
   * listeners.
   */
  hiddenInputProps?: SelectHiddenInputProps;
}

/** Props of {@link SelectValue}: `placeholder` and the host tag. Its default tag is `span`. */
export interface SelectValueProps extends PartProps, SpecValueProps {}

/** Props of {@link SelectIcon}: the host tag. Its default tag is `span`. */
export interface SelectIconProps extends PartProps {}

/** Props of {@link SelectPortal}. */
export interface SelectPortalProps {
  /**
   * The element to render into.
   * @default document.body
   */
  container?: HTMLElement | null;
}

/** Props of {@link SelectPositioner}. Its default tag is `div`. */
export interface SelectPositionerProps extends PresencePartProps {}

/** Props of {@link SelectContent}. Its default tag is `div`. */
export interface SelectContentProps extends PresencePartProps {}

const SELECT_MACHINE_KEYS = machinePropKeys(selectSpec);

/**
 * Runs the select machine and provides it to the parts. Renders no element and does not follow
 * the snapshot, so it does not re-render when the list opens or closes, the highlight moves, or a
 * value is chosen; the parts do. Supports `v-model:value` and `v-model:open` next to
 * `onValueChange` and `onOpenChange`.
 *
 * Inside a `FieldRoot` the select is the field's control: the field's label points at the trigger
 * and names it and the list, the field's description and error describe it, and it inherits
 * `disabled`, `invalid`, `required`, and `readOnly` unless it sets them itself.
 */
export const SelectRoot = defineComponent({
  name: "KimakSelectRoot",
  inheritAttrs: false,
  props: {
    id: String,
    ids: Object as PropType<CoreSelectProps["ids"]>,
    dir: String as PropType<Direction>,
    value: String,
    defaultValue: String,
    open: optionalBoolean,
    defaultOpen: optionalBoolean,
    items: Array as PropType<ReadonlyArray<SelectItemData>>,
    name: String,
    form: String,
    autoComplete: String,
    disabled: optionalBoolean,
    readOnly: optionalBoolean,
    required: optionalBoolean,
    invalid: optionalBoolean,
    modal: optionalBoolean,
    side: String as PropType<CoreSelectProps["side"]>,
    align: String as PropType<CoreSelectProps["align"]>,
    sideOffset: Number,
    alignOffset: Number,
    collisionPadding: Number,
    loopFocus: optionalBoolean,
    closeOnEscape: optionalBoolean,
    closeOnInteractOutside: optionalBoolean,
    onValueChange: Function as PropType<CoreSelectProps["onValueChange"]>,
    onOpenChange: Function as PropType<CoreSelectProps["onOpenChange"]>,
    getRootNode: Function as PropType<CoreSelectProps["getRootNode"]>,
  },
  emits: {
    "update:value": (_value: string) => true,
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
      bindSelectFieldControl(field(), splitProps(props, SELECT_MACHINE_KEYS)[0]),
    );
    const service = useMachine(createSelectMachine, () => ({
      ...bound.value.props,
      dir: dir(),
      id: bound.value.props.id ?? defaultId,
      onValueChange: (value: string) => {
        emit("update:value", value);
        props.onValueChange?.(value);
      },
      onOpenChange: (open: boolean) => {
        emit("update:open", open);
        props.onOpenChange?.(open);
      },
    }));

    // Three values, not the attrs object: a computed notifies only when its value changes, so
    // the trigger re-renders when the field's links change and not whenever a root prop does.
    const fieldRef = computed(() => bound.value.attrs.ref);
    const describedBy = computed(() => bound.value.attrs["aria-describedby"]);
    const labelledBy = computed(() => bound.value.attrs["aria-labelledby"]);
    const getFieldAttrs = (): FieldControlLinkAttrs =>
      fieldRef.value || describedBy.value || labelledBy.value
        ? {
            ref: fieldRef.value,
            "aria-describedby": describedBy.value,
            "aria-labelledby": labelledBy.value,
          }
        : NO_FIELD_ATTRS;

    provideSelectContext({ service, getFieldAttrs });

    return () => slots.default?.();
  },
});

/**
 * Renders the `<button role="combobox">` that opens the list and, right after it, the visually
 * hidden `<input>` that submits, resets, and validates with the form. The trigger carries the
 * select's `id`, so a `<label for>` reaches it. Enter, Space, and the arrow keys open the list
 * from the keyboard; a typed character selects the next option by label while the list is closed
 * and `items` is set. With `as` it composes onto another element and drops the native button
 * attributes (`type`, `disabled`, …) when that element is not a button.
 *
 * It renders two sibling elements, so a template `ref` on it receives the component instance,
 * not the button.
 */
export const SelectTrigger = defineComponent({
  name: "KimakSelectTrigger",
  inheritAttrs: false,
  props: {
    ...partProps,
    hiddenInputProps: Object as PropType<SelectHiddenInputProps>,
  },
  setup(props, { slots, attrs }) {
    const context = useSelectContext();
    const getApi = useShellApi(context.service);

    /** The hidden input's props, and the initial value that goes through the directive. */
    const getInput = () => {
      const { defaultValue, ...inputProps } = getApi().getHiddenInputProps();
      return {
        initial: typeof defaultValue === "string" ? defaultValue : "",
        props: mergeProps(inputProps, props.hiddenInputProps),
      };
    };

    // The trigger and the input are mounted for as long as the select exists, so the effect is
    // always active. `trackSelectInput` looks the owning form up once, so a new `form` id
    // restarts it.
    useTrackWhile(
      () => true,
      context.service,
      trackSelectInput,
      () => getInput().props.form,
    );

    return (): VNode[] => {
      const api = getApi();
      const tag = props.as ?? "button";
      // The field's attributes come before the consumer's, so a consumer `aria-label` wins.
      const triggerProps = mergeProps(api.getTriggerProps(), context.getFieldAttrs(), attrs);
      const input = getInput();
      return [
        h(
          tag,
          tag === "button" ? triggerProps : omitNativeButtonAttrs(triggerProps),
          slots.default?.(),
        ),
        // After the trigger and outside it: a button cannot contain an input. No id, so a
        // <label for> reaches the trigger and not the input.
        withDirectives(h("input", input.props), [[vInitialValue, input.initial]]),
      ];
    };
  },
});

/**
 * Renders the `<span>` inside the trigger that shows the label of the selected option, or
 * `placeholder` while nothing is selected. Its default slot replaces both. The label comes from
 * `items`, else from the item text last seen in the list, else it is the value itself. It
 * re-renders when the label changes, and the trigger around it does not.
 */
export const SelectValue = defineComponent({
  name: "KimakSelectValue",
  inheritAttrs: false,
  props: {
    ...partProps,
    placeholder: String,
  },
  setup(props, { slots, attrs }) {
    const getApi = useValueApi(useSelectContext().service);
    return (): VNode => {
      const api = getApi();
      return h(
        props.as ?? "span",
        mergeProps(api.getValueProps(), attrs),
        slots.default ? slots.default() : (api.valueLabel ?? props.placeholder),
      );
    };
  },
});

/**
 * Renders the decorative `<span aria-hidden>` slot inside the trigger for the chevron. Leave it
 * empty for the Tailwind recipe to draw a chevron, or put your own icon inside. It has no
 * behavior and needs no `SelectRoot`.
 */
export const SelectIcon = defineComponent({
  name: "KimakSelectIcon",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(
        props.as ?? "span",
        mergeProps({ ...selectAnatomy.icon.attrs(), "aria-hidden": true }, attrs),
        slots.default?.(),
      );
  },
});

/**
 * Renders its children into `container` (`document.body` by default), so the list escapes
 * clipping and stacking ancestors. Renders nothing on the server and in the first client render.
 */
export const SelectPortal = defineComponent({
  name: "KimakSelectPortal",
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
 * The fixed-position wrapper that places the list next to the trigger and sets
 * `--kimak-anchor-width`, `--kimak-available-height`, and the other positioner variables. While
 * open it runs the select effects (positioning, dismissal, focus on the selected item, and for a
 * modal select the scroll lock and the inert page); it stays mounted while closing until the exit
 * animations of its subtree finish.
 *
 * Its slot sits behind a slot boundary: the positioner re-renders when the list is measured, and
 * that must not recreate the content and every item inside it.
 */
export const SelectPositioner = defineComponent({
  name: "KimakSelectPositioner",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const { service } = useSelectContext();
    const getApi = useShellApi(service);
    const presence = usePresence({
      present: () => getApi().open,
      forceMount: () => props.forceMount,
    });

    // Effects run while open only. During the exit animation the list is already closed, so the
    // page is usable again and focus has returned.
    useTrackWhile(() => getApi().open, service, trackSelect);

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
 * The `role="listbox"` panel, labelled by the field's label inside a field and by the trigger
 * otherwise. Its handlers move focus between the items with the arrow keys, Home, End, and
 * typeahead, select the focused item with Enter or Space, and close the list on Tab. It stays
 * mounted while closing until its exit animation finishes.
 *
 * Its items sit behind a slot boundary: the content re-renders when the list is measured, and
 * that must not re-render every item.
 */
export const SelectContent = defineComponent({
  name: "KimakSelectContent",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const getApi = useShellApi(useSelectContext().service);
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
