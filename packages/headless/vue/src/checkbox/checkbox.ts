import {
  bindFieldControl,
  connectCheckbox,
  createCheckboxMachine,
  machinePropKeys,
  omitNativeButtonAttrs,
  splitProps,
  trackCheckbox,
  type CheckboxApi,
  type CheckboxCheckedState,
  type CheckboxProps as CoreCheckboxProps,
  type Direction,
} from "@kimak/core";
import { checkboxSpec } from "@kimak/spec";
import {
  computed,
  defineComponent,
  h,
  watchPostEffect,
  type InputHTMLAttributes,
  type PropType,
  type VNode,
} from "vue";
import { mergeProps } from "../merge-props.js";
import { createKimakId } from "../create-id.js";
import { useDirection } from "../direction.js";
import { useFieldControl } from "../field/field-context.js";
import { normalizeProps, type VuePropTypes } from "../normalize-props.js";
import {
  asProp,
  createPartContext,
  optionalBoolean,
  presencePartProps,
  type PresencePartProps,
} from "../part.js";
import { untracked, useMachine } from "../use-machine.js";
import { usePresence } from "../use-presence.js";

/**
 * Props of the hidden input, passed through {@link CheckboxRootProps.hiddenInputProps}: native
 * input attributes and listeners (`onChange`, `onInput`). Its `type` and `checked` belong to the
 * checkbox.
 */
export type CheckboxHiddenInputProps = Omit<InputHTMLAttributes, "type" | "checked"> &
  Record<string, unknown>;

/**
 * Props of {@link CheckboxRoot}: the checkbox machine props (`checked`, `defaultChecked`,
 * `onCheckedChange`, `name`, `value`, `form`, `required`, `disabled`, `readOnly`, `invalid`, …),
 * the host tag, and `hiddenInputProps`. Other attributes go to the `<button>`. Supports
 * `v-model:checked`.
 */
export interface CheckboxRootProps extends CoreCheckboxProps {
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
  hiddenInputProps?: CheckboxHiddenInputProps;
}

/** Props of {@link CheckboxIndicator}: the host tag and `forceMount`. Its default tag is `span`. */
export interface CheckboxIndicatorProps extends PresencePartProps {}

interface CheckboxContext {
  getApi: () => CheckboxApi<VuePropTypes>;
}

const CHECKBOX_MACHINE_KEYS = machinePropKeys(checkboxSpec);

const [provideCheckboxContext, useCheckboxContext] = createPartContext<CheckboxContext>("Checkbox");

/**
 * Reads the api of the nearest {@link CheckboxRoot} (`checked`, `disabled`, `readOnly`,
 * `required`, `invalid`, `setChecked`, `toggle`, and the part prop getters). Returns a getter, so
 * a read in a render function or `computed` stays reactive.
 *
 * @example
 * ```ts
 * const getCheckbox = useCheckbox();
 * return () => (getCheckbox().checked === "indeterminate" ? h(MinusIcon) : h(CheckIcon));
 * ```
 */
export function useCheckbox(): () => CheckboxApi<VuePropTypes> {
  return useCheckboxContext().getApi;
}

/**
 * Renders the `<button role="checkbox">` and, right after it, the visually hidden native
 * `<input type="checkbox">` that submits, resets, and validates with the form. Runs the checkbox
 * machine and provides it to the parts inside (the indicator). Supports `v-model:checked` next to
 * `onCheckedChange`.
 *
 * Inside a `FieldRoot` it is the field's control: the field's label points at it, the field's
 * description and error describe it, and it inherits `disabled`, `invalid`, `required`, and
 * `readOnly` unless it sets them itself.
 *
 * It renders two sibling elements, so a template `ref` on it receives the component instance,
 * not the button.
 */
export const CheckboxRoot = defineComponent({
  name: "KimakCheckboxRoot",
  inheritAttrs: false,
  props: {
    id: String,
    ids: Object as PropType<CoreCheckboxProps["ids"]>,
    dir: String as PropType<Direction>,
    // `Boolean` first, so `<CheckboxRoot checked>` casts to `true`; `default: undefined` keeps
    // an absent `checked` uncontrolled instead of casting it to `false`.
    checked: {
      type: [Boolean, String] as PropType<CheckboxCheckedState | undefined>,
      default: undefined,
    },
    defaultChecked: {
      type: [Boolean, String] as PropType<CheckboxCheckedState | undefined>,
      default: undefined,
    },
    name: String,
    value: String,
    form: String,
    required: optionalBoolean,
    disabled: optionalBoolean,
    readOnly: optionalBoolean,
    invalid: optionalBoolean,
    onCheckedChange: Function as PropType<CoreCheckboxProps["onCheckedChange"]>,
    getRootNode: Function as PropType<CoreCheckboxProps["getRootNode"]>,
    as: asProp(),
    hiddenInputProps: Object as PropType<CheckboxHiddenInputProps>,
  },
  emits: {
    "update:checked": (_checked: CheckboxCheckedState) => true,
  },
  setup(props, { slots, attrs, emit }) {
    const defaultId = createKimakId();
    const dir = useDirection(() => props.dir);
    const field = useFieldControl();
    const bound = computed(() =>
      bindFieldControl(field(), splitProps(props, CHECKBOX_MACHINE_KEYS)[0], { part: "root" }),
    );
    const service = useMachine(createCheckboxMachine, () => ({
      ...bound.value.props,
      id: bound.value.props.id ?? defaultId,
      dir: dir(),
      onCheckedChange: (checked: CheckboxCheckedState) => {
        emit("update:checked", checked);
        props.onCheckedChange?.(checked);
      },
    }));

    const getApi = () => connectCheckbox(service, normalizeProps);
    provideCheckboxContext({ getApi });

    // The owning form is looked up once per run, so a new `form` id restarts the effects. A
    // `computed` keeps other prop changes from restarting them, and `untracked` keeps the
    // snapshot reads inside `trackCheckbox` from becoming dependencies. `watchPostEffect` runs
    // after the root and the hidden input are mounted, and not during SSR.
    const form = computed(() => bound.value.props.form);
    watchPostEffect((onCleanup) => {
      void form.value;
      onCleanup(trackCheckbox(untracked(service)));
    });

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
 * Renders the `<span>` mark inside {@link CheckboxRoot} while the checkbox is checked or
 * indeterminate (`data-state`). Put your icon inside, or leave it empty for the Tailwind recipe
 * to draw a check or a dash. It is hidden from assistive technology and stays mounted while
 * unchecking until its exit animation finishes.
 */
export const CheckboxIndicator = defineComponent({
  name: "KimakCheckboxIndicator",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const { getApi } = useCheckboxContext();
    const presence = usePresence({
      present: () => getApi().checked !== false,
      forceMount: () => props.forceMount,
    });
    return (): VNode | null => {
      if (!presence.mounted.value) return null;
      return h(
        props.as ?? "span",
        mergeProps(getApi().getIndicatorProps(), { ref: presence.ref }, attrs),
        slots.default?.(),
      );
    };
  },
});
