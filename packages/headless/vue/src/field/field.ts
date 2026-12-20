import {
  connectField,
  createFieldMachine,
  machinePropKeys,
  splitProps,
  type Direction,
  type FieldApi,
  type FieldProps as CoreFieldProps,
} from "@kimak/core";
import { fieldSpec } from "@kimak/spec";
import { defineComponent, h, type PropType, type VNode } from "vue";
import { mergeProps } from "../merge-props.js";
import { createKimakId } from "../create-id.js";
import { useDirection } from "../direction.js";
import { normalizeProps, type VuePropTypes } from "../normalize-props.js";
import {
  asProp,
  optionalBoolean,
  partProps,
  presencePartProps,
  type PartProps,
  type PresencePartProps,
} from "../part.js";
import { tracked, useMachine } from "../use-machine.js";
import { usePresence } from "../use-presence.js";
import { provideFieldContext, provideFieldControl, useFieldContext } from "./field-context.js";

/**
 * Props of {@link FieldRoot}: the field machine props (`invalid`, `disabled`, `required`,
 * `readOnly`, `ids`) and the host tag. Other attributes go to the `<div>`.
 */
export interface FieldRootProps extends CoreFieldProps, PartProps {
  /**
   * The native spelling of `readOnly`, so `<FieldRoot readonly>` works as on a native element.
   * `readOnly` wins when both are set.
   */
  readonly?: boolean;
}

/** Props of {@link FieldLabel}. Its default tag is `label`. */
export interface FieldLabelProps extends PartProps {}

/**
 * Props of {@link FieldControl}. Its default tag is `input`. Other attributes (`type`, `name`,
 * `value`, listeners) go to the element.
 */
export interface FieldControlProps extends PartProps {
  /** Disables the control. Wins over the field's `disabled`; omit it to inherit. */
  disabled?: boolean;
  /** Makes the control required. Wins over the field's `required`; omit it to inherit. */
  required?: boolean;
  /**
   * Makes the control read-only. Wins over the field's `readOnly`; omit it to inherit. Write it
   * as on a native element (`readonly`, `:readonly="false"`) or as `read-only`.
   */
  readOnly?: boolean;
  /**
   * The native spelling of {@link FieldControlProps.readOnly}, so `<FieldControl readonly>` and
   * `:readonly="false"` work as on a native element. `readOnly` wins when both are set.
   */
  readonly?: boolean;
}

/** Props of {@link FieldContent}. Its default tag is `div`. */
export interface FieldContentProps extends PartProps {}

/** Props of {@link FieldDescription}. Its default tag is `p`. */
export interface FieldDescriptionProps extends PartProps {}

/** Props of {@link FieldError}. Its default tag is `div`. */
export interface FieldErrorProps extends PresencePartProps {}

const FIELD_MACHINE_KEYS = machinePropKeys(fieldSpec);

/**
 * Reads the api of the nearest {@link FieldRoot}: `invalid`, `disabled`, `required`,
 * `readOnly`, `ids`, the control binding, and the part prop getters. Returns a getter, so a read
 * in a render function or `computed` stays reactive. Throws outside a field; controls use
 * `useFieldControl()` instead, whose getter returns `null` there.
 *
 * @example
 * ```ts
 * const getField = useField();
 * return () => h("span", { "data-invalid": getField().invalid || undefined }, `${count} / 280`);
 * ```
 */
export function useField(): () => FieldApi<VuePropTypes> {
  return useFieldContext().getApi;
}

/**
 * Renders the field's `<div>` and runs the field machine. The label, control, description, and
 * error inside it are wired to each other, and every part carries the field state
 * (`data-invalid`, `data-disabled`, `data-required`, `data-readonly`).
 */
export const FieldRoot = defineComponent({
  name: "KimakFieldRoot",
  inheritAttrs: false,
  props: {
    id: String,
    ids: Object as PropType<CoreFieldProps["ids"]>,
    dir: String as PropType<Direction>,
    disabled: optionalBoolean,
    invalid: optionalBoolean,
    required: optionalBoolean,
    readOnly: optionalBoolean,
    // Vue matches props after camelizing the attribute name, and `readonly` does not camelize to
    // `readOnly`. Declared so the native spelling reaches the machine instead of the `<div>`.
    readonly: optionalBoolean,
    getRootNode: Function as PropType<CoreFieldProps["getRootNode"]>,
    as: asProp(),
  },
  setup(props, { slots, attrs }) {
    const defaultId = createKimakId();
    const dir = useDirection(() => props.dir);
    const service = useMachine(createFieldMachine, () => {
      const [machineProps] = splitProps(props, FIELD_MACHINE_KEYS);
      return {
        ...machineProps,
        id: props.id ?? defaultId,
        dir: dir(),
        readOnly: props.readOnly ?? props.readonly,
      };
    });

    const getApi = () => connectField(tracked(service), normalizeProps);
    provideFieldContext({ getApi, service });
    provideFieldControl(service);

    return (): VNode =>
      h(props.as ?? "div", mergeProps(getApi().getRootProps(), attrs), slots.default?.());
  },
});

/**
 * Renders the `<label>` that points at the field's control (`for`): at the id the control was
 * given, or else at the field's control id. A `for` you pass wins.
 */
export const FieldLabel = defineComponent({
  name: "KimakFieldLabel",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { getApi } = useFieldContext();
    return (): VNode =>
      h(props.as ?? "label", mergeProps(getApi().getLabelProps(), attrs), slots.default?.());
  },
});

/**
 * Renders the field's control: an `<input>` by default, or another element through `as`
 * (`as="textarea"`, `as="select"`). It takes the id the label points at, `aria-describedby`,
 * `aria-invalid`, and native `disabled` / `required` / `readOnly`. Its own `disabled`,
 * `required`, and `readOnly` win over the field's, and so does its own `id`: the label then
 * points at it once the control has mounted.
 *
 * Kimak controls (Input, Textarea, Checkbox, …) join the field on their own; use this part for a
 * native or third-party element.
 */
export const FieldControl = defineComponent({
  name: "KimakFieldControl",
  inheritAttrs: false,
  props: {
    ...partProps,
    disabled: optionalBoolean,
    required: optionalBoolean,
    readOnly: optionalBoolean,
    // Vue matches props after camelizing the attribute name, and `readonly` does not camelize to
    // `readOnly`. Declared so the native spelling is the control's own flag instead of a plain
    // attribute that bypasses the field.
    readonly: optionalBoolean,
  },
  setup(props, { slots, attrs }) {
    const { getApi } = useFieldContext();
    return (): VNode =>
      h(
        props.as ?? "input",
        mergeProps(
          getApi().getControlProps({
            disabled: props.disabled,
            required: props.required,
            readOnly: props.readOnly ?? props.readonly,
          }),
          attrs,
        ),
        slots.default?.(),
      );
  },
});

/**
 * Renders the `<div>` that stacks the label, the description, and the error in one column
 * beside the control, for a horizontal field (a checkbox or a switch next to its text). It adds
 * no ARIA; the parts inside keep their wiring.
 */
export const FieldContent = defineComponent({
  name: "KimakFieldContent",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { getApi } = useFieldContext();
    return (): VNode =>
      h(props.as ?? "div", mergeProps(getApi().getContentProps(), attrs), slots.default?.());
  },
});

/** Renders the `<p>` of help text that describes the control (`aria-describedby`). */
export const FieldDescription = defineComponent({
  name: "KimakFieldDescription",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { getApi } = useFieldContext();
    return (): VNode =>
      h(props.as ?? "p", mergeProps(getApi().getDescriptionProps(), attrs), slots.default?.());
  },
});

/**
 * Renders the `role="alert"` error message while the field is invalid. It describes the control
 * while invalid, and stays mounted until its exit animation finishes when the field turns valid.
 */
export const FieldError = defineComponent({
  name: "KimakFieldError",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const { getApi } = useFieldContext();
    const presence = usePresence({
      present: () => getApi().invalid,
      forceMount: () => props.forceMount,
    });
    return (): VNode | null => {
      if (!presence.mounted.value) return null;
      return h(
        props.as ?? "div",
        mergeProps(getApi().getErrorProps(), { ref: presence.ref }, attrs),
        slots.default?.(),
      );
    };
  },
});
