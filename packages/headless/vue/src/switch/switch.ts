import {
  bindFieldControl,
  connectSwitch,
  createSwitchMachine,
  machinePropKeys,
  omitNativeButtonAttrs,
  splitProps,
  trackSwitch,
  type Direction,
  type SwitchApi,
  type SwitchProps as CoreSwitchProps,
} from "@kimak/core";
import { switchSpec } from "@kimak/spec";
import {
  computed,
  defineComponent,
  h,
  type InputHTMLAttributes,
  type PropType,
  type VNode,
} from "vue";
import { mergeProps } from "../merge-props.js";
import { createKimakId } from "../create-id.js";
import { useDirection } from "../direction.js";
import { useFieldControl } from "../field/field-context.js";
import { normalizeProps, type VuePropTypes } from "../normalize-props.js";
import { asProp, createPartContext, optionalBoolean, partProps, type PartProps } from "../part.js";
import { tracked, useMachine } from "../use-machine.js";
import { useTrackWhile } from "../use-track-while.js";

/**
 * Props of the hidden input, passed through {@link SwitchRootProps.hiddenInputProps}: native
 * input attributes and listeners (`onChange`, `onInput`). Its `type`, `checked`, and
 * `defaultChecked` belong to the switch.
 */
export type SwitchHiddenInputProps = Omit<
  InputHTMLAttributes,
  "type" | "checked" | "defaultChecked"
> &
  Record<string, unknown>;

/**
 * Props of {@link SwitchRoot}: the switch machine props (`checked`, `defaultChecked`,
 * `onCheckedChange`, `name`, `value`, `form`, `required`, `disabled`, `readOnly`, `invalid`, …),
 * the host tag, and `hiddenInputProps`. Other attributes go to the `<button>`. Supports
 * `v-model:checked`.
 */
export interface SwitchRootProps extends CoreSwitchProps {
  /**
   * Host tag of the root. Adapter-local composition, not a portable contract. Any tag other than
   * `button` drops the native button attributes (`type`, `disabled`, …); it then has to provide
   * focus and keyboard activation itself, and a `<label>` no longer activates it.
   *
   * @default "button"
   */
  as?: string;
  /**
   * Props for the hidden native input the root renders after itself, such as an `onChange`
   * listener. User toggles reach its `change` listeners; prop changes and form resets do not.
   */
  hiddenInputProps?: SwitchHiddenInputProps;
}

/** Props of {@link SwitchThumb}: the host tag. Its default tag is `span`. */
export interface SwitchThumbProps extends PartProps {}

interface SwitchContext {
  getApi: () => SwitchApi<VuePropTypes>;
}

const SWITCH_MACHINE_KEYS = machinePropKeys(switchSpec);

const [provideSwitchContext, useSwitchContext] = createPartContext<SwitchContext>("Switch");

/**
 * Reads the api of the nearest {@link SwitchRoot} (`checked`, `disabled`, `readOnly`,
 * `required`, `invalid`, `setChecked`, `toggle`, and the part prop getters). Returns a getter, so
 * a read in a render function or `computed` stays reactive.
 *
 * @example
 * ```ts
 * const getSwitch = useSwitch();
 * return () => (getSwitch().checked ? h(SunIcon) : h(MoonIcon));
 * ```
 */
export function useSwitch(): () => SwitchApi<VuePropTypes> {
  return useSwitchContext().getApi;
}

/**
 * Renders the `<button role="switch">` and, right after it, the visually hidden native
 * `<input type="checkbox">` that submits, resets, and validates with the form. Runs the switch
 * machine and provides it to the parts inside (the thumb). Supports `v-model:checked` next to
 * `onCheckedChange`.
 *
 * Inside a `FieldRoot` it is the field's control: the field's label points at it, the field's
 * description and error describe it, and it inherits `disabled`, `invalid`, `required`, and
 * `readOnly` unless it sets them itself.
 *
 * It renders two sibling elements, so a template `ref` on it receives the component instance,
 * not the button.
 */
export const SwitchRoot = defineComponent({
  name: "KimakSwitchRoot",
  inheritAttrs: false,
  props: {
    id: String,
    ids: Object as PropType<CoreSwitchProps["ids"]>,
    dir: String as PropType<Direction>,
    checked: optionalBoolean,
    defaultChecked: optionalBoolean,
    name: String,
    value: String,
    form: String,
    required: optionalBoolean,
    disabled: optionalBoolean,
    readOnly: optionalBoolean,
    invalid: optionalBoolean,
    onCheckedChange: Function as PropType<CoreSwitchProps["onCheckedChange"]>,
    getRootNode: Function as PropType<CoreSwitchProps["getRootNode"]>,
    as: asProp(),
    hiddenInputProps: Object as PropType<SwitchHiddenInputProps>,
  },
  emits: {
    "update:checked": (_checked: boolean) => true,
  },
  setup(props, { slots, attrs, emit }) {
    const defaultId = createKimakId();
    const dir = useDirection(() => props.dir);
    const field = useFieldControl();
    // Bound before the generated id is applied, so the field can tell an explicit `id` from a
    // generated one.
    const bound = computed(() =>
      bindFieldControl(field(), splitProps(props, SWITCH_MACHINE_KEYS)[0], { part: "root" }),
    );
    const service = useMachine(createSwitchMachine, () => ({
      ...bound.value.props,
      id: bound.value.props.id ?? defaultId,
      dir: dir(),
      onCheckedChange: (checked: boolean) => {
        emit("update:checked", checked);
        props.onCheckedChange?.(checked);
      },
    }));

    const getApi = () => connectSwitch(tracked(service), normalizeProps);
    provideSwitchContext({ getApi });

    // The root is mounted for as long as the switch exists, so the effect is always active.
    // `trackSwitch` looks the owning form up once, so a new `form` id restarts it.
    useTrackWhile(
      () => true,
      service,
      trackSwitch,
      () => bound.value.props.form,
    );

    return (): VNode[] => {
      const api = getApi();
      const tag = props.as ?? "button";
      const rootProps = mergeProps(api.getRootProps(), bound.value.attrs, attrs);
      return [
        h(tag, tag === "button" ? rootProps : omitNativeButtonAttrs(rootProps), slots.default?.()),
        // After the root, so a wrapping <label> activates the root, its first labelable
        // descendant. Outside the button, because a button cannot contain an input.
        h("input", mergeProps(api.getHiddenInputProps(), props.hiddenInputProps)),
      ];
    };
  },
});

/**
 * Renders the `<span>` thumb inside {@link SwitchRoot}, in both states (`data-state`). The
 * Tailwind recipe slides it to the end of the root while the switch is on. It may hold an icon,
 * and it is hidden from assistive technology.
 */
export const SwitchThumb = defineComponent({
  name: "KimakSwitchThumb",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { getApi } = useSwitchContext();
    return (): VNode =>
      h(props.as ?? "span", mergeProps(getApi().getThumbProps(), attrs), slots.default?.());
  },
});
