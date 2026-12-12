import { mergeProps } from "@kimak/headless-vue";
import { defineComponent, h, type PropType, type VNode } from "vue";
import { textControlEmits, textControlProps, useTextControl } from "../field/text-control.js";
import { inputAttrs, type InputSize } from "./input-attrs.js";

/**
 * Props of {@link Input}. Other attributes (`type`, `name`, `placeholder`, listeners) go to the
 * `<input>`. The native numeric `size` attribute is replaced by the look prop; set a width in
 * CSS instead.
 */
export interface InputProps {
  /**
   * The size, written as `data-size`. Each size has the height of the Button size of the same
   * name. A `data-size` attribute passed directly wins.
   *
   * @default "md"
   */
  size?: InputSize;
  /** The value bound with `v-model`. Leave it unset to keep the input uncontrolled. */
  modelValue?: string | number;
  /** Disables the input. Inside a `Field`, wins over the field's `disabled`. */
  disabled?: boolean;
  /** Makes the input required. Inside a `Field`, wins over the field's `required`. */
  required?: boolean;
  /**
   * Makes the input read-only. Inside a `Field`, wins over the field's `readOnly`. Write it as
   * in a native `<input>` (`readonly`, `:readonly="false"`) or as `read-only`.
   */
  readOnly?: boolean;
  /** The native spelling of {@link InputProps.readOnly}. `readOnly` wins when both are set. */
  readonly?: boolean;
  /**
   * Host tag.
   * @default "input"
   */
  as?: string;
}

/**
 * A native `<input>` with the input look. Supports `v-model` (with `.trim` and `.number`), next
 * to `@input` listeners.
 *
 * Inside a `Field` it is the field's control without a wrapper: it takes the id the field's label
 * points at, is described by the field's description and error, and inherits `disabled`,
 * `required`, `readOnly`, and the invalid state. Its own `disabled`, `required`, and `readOnly`
 * win over the field's. An `id` you set wins too, and the field's label points at it once the
 * input has mounted.
 *
 * Standalone, it is a plain styled input; mark an invalid value with `aria-invalid`.
 *
 * @example
 * ```ts
 * h(Field, { invalid: !email.value.includes("@") }, () => [
 *   h(FieldLabel, null, () => "Email"),
 *   h(Input, { type: "email", modelValue: email.value, "onUpdate:modelValue": (value) => (email.value = value) }),
 *   h(FieldError, null, () => "Enter a valid email."),
 * ]);
 * ```
 */
export const Input = defineComponent({
  name: "KimakInput",
  inheritAttrs: false,
  props: {
    ...textControlProps,
    size: String as PropType<InputSize | undefined>,
  },
  emits: textControlEmits,
  setup(props, { attrs, emit }) {
    const getControlProps = useTextControl(props, emit);
    return (): VNode =>
      h(
        props.as ?? "input",
        mergeProps(inputAttrs({ size: props.size }), getControlProps(), attrs),
      );
  },
});
