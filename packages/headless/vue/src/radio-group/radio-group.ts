import {
  bindFieldControl,
  connectRadioGroup,
  createRadioGroupMachine,
  machinePropKeys,
  omitNativeButtonAttrs,
  selectRadioGroupItemState,
  splitProps,
  trackRadioGroup,
  type Direction,
  type RadioGroupApi,
  type RadioGroupItemProps as CoreRadioGroupItemProps,
  type RadioGroupProps as CoreRadioGroupProps,
  type RadioGroupService,
} from "@kimak/core";
import { radioGroupSpec, type Orientation } from "@kimak/spec";
import {
  computed,
  defineComponent,
  h,
  inject,
  provide,
  type InjectionKey,
  type InputHTMLAttributes,
  type PropType,
  type VNode,
} from "vue";
import { createKimakId } from "../create-id.js";
import { useDirection } from "../direction.js";
import { useFieldControl } from "../field/field-context.js";
import { mergeProps } from "../merge-props.js";
import { normalizeProps, type VuePropTypes } from "../normalize-props.js";
import {
  asProp,
  createPartContext,
  optionalBoolean,
  presencePartProps,
  type PartProps,
  type PresencePartProps,
} from "../part.js";
import { SlotBoundary } from "../slot-boundary.js";
import { tracked, useMachine } from "../use-machine.js";
import { usePresence } from "../use-presence.js";
import { useSelector } from "../use-selector.js";
import { useTrackWhile } from "../use-track-while.js";

/**
 * Props of the hidden input of one item, passed through {@link RadioGroupItemProps.hiddenInputProps}:
 * native input attributes and listeners (`onChange`, `onInput`). Its `type` and `checked` belong
 * to the radio group.
 */
export type RadioGroupHiddenInputProps = Omit<
  InputHTMLAttributes,
  "type" | "checked" | "defaultChecked"
> &
  Record<string, unknown>;

/**
 * Props of {@link RadioGroupRoot}: the radio group machine props (`value`, `defaultValue`,
 * `onValueChange`, `name`, `form`, `required`, `disabled`, `readOnly`, `invalid`, `orientation`,
 * `loop`, …) and the host tag. Other attributes go to the `<div>`. Supports `v-model:value`.
 */
export interface RadioGroupRootProps extends CoreRadioGroupProps, PartProps {}

/**
 * Props of {@link RadioGroupItem}: `value`, `disabled`, the host tag, and `hiddenInputProps`.
 * Other attributes go to the `<button>`.
 */
export interface RadioGroupItemProps extends CoreRadioGroupItemProps {
  /**
   * Host tag. Adapter-local composition, not a portable contract. Any tag other than `button`
   * drops the native button attributes (`type`, `disabled`, …); it then has to provide keyboard
   * activation itself, and a `<label>` no longer activates it.
   *
   * @default "button"
   */
  as?: string;
  /**
   * Props for the hidden native radio the item renders after itself, such as an `onChange`
   * listener. User checks reach its `change` listeners; prop changes and form resets do not.
   */
  hiddenInputProps?: RadioGroupHiddenInputProps;
}

/** Props of {@link RadioGroupIndicator}: the host tag and `forceMount`. Its default tag is `span`. */
export interface RadioGroupIndicatorProps extends PresencePartProps {}

interface RadioGroupContext {
  /** The tracked service: reading its snapshot in render subscribes to every change. */
  service: RadioGroupService;
  getApi: () => RadioGroupApi<VuePropTypes>;
}

const RADIO_GROUP_MACHINE_KEYS = machinePropKeys(radioGroupSpec);

const [provideRadioGroupContext, useRadioGroupContext] =
  createPartContext<RadioGroupContext>("RadioGroup");

// A getter, not a value: the indicator reads the item's props in its render, so it re-renders
// when they change and only then.
const RadioGroupItemKey: InjectionKey<() => CoreRadioGroupItemProps> =
  Symbol("kimak-radio-group-item");

function useRadioGroupItemProps(): () => CoreRadioGroupItemProps {
  const getItem = inject(RadioGroupItemKey, null);
  if (getItem === null) {
    throw new Error("[kimak] RadioGroupIndicator must be wrapped in RadioGroupItem");
  }
  return getItem;
}

/**
 * Reads the api of the nearest {@link RadioGroupRoot} (`value`, `disabled`, `readOnly`,
 * `required`, `invalid`, `orientation`, `setValue`, `check`, and the part prop getters). Returns
 * a getter, so a read in a render function or `computed` stays reactive; it re-runs on every
 * change, focus moves included. Items do not use it: they subscribe to their own slice.
 *
 * @example
 * ```ts
 * const getGroup = useRadioGroup();
 * return () => h("output", getGroup().value || "None");
 * ```
 */
export function useRadioGroup(): () => RadioGroupApi<VuePropTypes> {
  return useRadioGroupContext().getApi;
}

/**
 * Renders the `role="radiogroup"` `<div>` and runs the radio group machine. While focus is
 * outside the group it is the group's only tab stop and forwards focus to the checked item, or
 * to the first enabled item. Name it with `aria-label`, `aria-labelledby`, or a `FieldLabel`.
 * Supports `v-model:value` next to `onValueChange`.
 *
 * Inside a `FieldRoot` it is the field's control: the field's label names it
 * (`aria-labelledby`, because a `div` is not labelable by `<label for>`), the field's description
 * and error describe it, and it inherits `disabled`, `invalid`, `required`, and `readOnly`
 * unless it sets them itself.
 */
export const RadioGroupRoot = defineComponent({
  name: "KimakRadioGroupRoot",
  inheritAttrs: false,
  props: {
    id: String,
    ids: Object as PropType<CoreRadioGroupProps["ids"]>,
    dir: String as PropType<Direction>,
    value: String,
    defaultValue: String,
    name: String,
    form: String,
    required: optionalBoolean,
    disabled: optionalBoolean,
    readOnly: optionalBoolean,
    invalid: optionalBoolean,
    orientation: String as PropType<Orientation>,
    loop: optionalBoolean,
    onValueChange: Function as PropType<CoreRadioGroupProps["onValueChange"]>,
    getRootNode: Function as PropType<CoreRadioGroupProps["getRootNode"]>,
    as: asProp(),
  },
  emits: {
    "update:value": (_value: string) => true,
  },
  setup(props, { slots, attrs, emit }) {
    const defaultId = createKimakId();
    const dir = useDirection(() => props.dir);
    const field = useFieldControl();
    // Bound before the generated id is applied, so the field can tell an explicit `id` from a
    // generated one. A `div` cannot be the target of `<label for>`, so the label names the group
    // through `aria-labelledby` instead (`labelable: false`).
    const bound = computed(() =>
      bindFieldControl(field(), splitProps(props, RADIO_GROUP_MACHINE_KEYS)[0], {
        part: "root",
        labelable: false,
      }),
    );
    const service = useMachine(createRadioGroupMachine, () => ({
      ...bound.value.props,
      id: bound.value.props.id ?? defaultId,
      dir: dir(),
      onValueChange: (value: string) => {
        emit("update:value", value);
        props.onValueChange?.(value);
      },
    }));

    const getApi = () => connectRadioGroup(tracked(service), normalizeProps);
    provideRadioGroupContext({ service, getApi });

    // One effect for the whole group: it reads the hidden inputs from the service's refs on each
    // change, so items that mount later are covered. The root is mounted for as long as the group
    // exists, so the effect is always active. `trackRadioGroup` looks the owning form up once, so
    // a new `form` id restarts it.
    useTrackWhile(
      () => true,
      service,
      trackRadioGroup,
      () => bound.value.props.form,
    );

    return (): VNode => {
      const content = slots.default;
      return h(
        props.as ?? "div",
        mergeProps(getApi().getRootProps(), bound.value.attrs, attrs),
        // The root re-renders on every focus move (its tab stop follows focus). The boundary keeps
        // that from recreating the items, so each item re-renders from its own slice only.
        content ? h(SlotBoundary, { content }) : undefined,
      );
    };
  },
});

/**
 * Renders one `<button role="radio">` of the group and, right after it, the visually hidden
 * native `<input type="radio">` that submits, resets, and validates with the form. Click, Space,
 * and the arrow keys check it. Pass an `id` for a `<label for>` that names it, or wrap it in a
 * `<label>`; items have no generated id.
 *
 * It re-renders only when its own slice of the group changes (checked, focused, and the group's
 * `disabled`, `readOnly`, `required`, `invalid`, `name`, and `form`) or its own props change, so
 * checking an item or moving focus does not re-render the other items.
 *
 * It renders two sibling elements, so a template `ref` on it receives the component instance,
 * not the button.
 */
export const RadioGroupItem = defineComponent({
  name: "KimakRadioGroupItem",
  inheritAttrs: false,
  props: {
    value: { type: String, required: true },
    disabled: optionalBoolean,
    as: asProp(),
    hiddenInputProps: Object as PropType<RadioGroupHiddenInputProps>,
  },
  setup(props, { slots, attrs }) {
    const { service } = useRadioGroupContext();
    const state = useSelector(service, (snapshot) =>
      selectRadioGroupItemState(snapshot, props.value),
    );
    provide(RadioGroupItemKey, () => ({ value: props.value, disabled: props.disabled }));

    return (): VNode[] => {
      // The slice is the item's only reactive read of the machine. `connect()` runs on the
      // plain service (not `tracked`), so a change outside the slice does not re-render this item; the item
      // props, the indicator's, and the hidden input's depend on the slice alone.
      void state.value;
      const api = connectRadioGroup(service, normalizeProps);
      const item = { value: props.value, disabled: props.disabled };
      const tag = props.as ?? "button";
      const itemProps = mergeProps(api.getItemProps(item), attrs);
      return [
        h(tag, tag === "button" ? itemProps : omitNativeButtonAttrs(itemProps), slots.default?.()),
        // After the item, so a wrapping <label> activates the item, its first labelable
        // descendant. Outside the button, because a button cannot contain an input.
        h("input", mergeProps(api.getHiddenInputProps(item), props.hiddenInputProps)),
      ];
    };
  },
});

/**
 * Renders the `<span>` mark inside a {@link RadioGroupItem} while the item is checked
 * (`data-state`). Put your icon inside, or leave it empty for the Tailwind recipe to draw a dot.
 * It is hidden from assistive technology and stays mounted while unchecking until its exit
 * animation finishes.
 */
export const RadioGroupIndicator = defineComponent({
  name: "KimakRadioGroupIndicator",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const { service } = useRadioGroupContext();
    const getItem = useRadioGroupItemProps();
    const state = useSelector(service, (snapshot) =>
      selectRadioGroupItemState(snapshot, getItem().value),
    );
    const presence = usePresence({
      present: () => state.value.checked,
      forceMount: () => props.forceMount,
    });

    return (): VNode | null => {
      // The slice and the item's own props are the indicator's only reactive reads, so a change
      // elsewhere in the group does not re-render it.
      void state.value;
      if (!presence.mounted.value) return null;
      const api = connectRadioGroup(service, normalizeProps);
      return h(
        props.as ?? "span",
        mergeProps(api.getIndicatorProps(getItem()), { ref: presence.ref }, attrs),
        slots.default?.(),
      );
    };
  },
});
