import { mergeProps } from "@kimak/headless-vue";
import { defineComponent, h, type VNode } from "vue";
import { textControlEmits, textControlProps, useTextControl } from "../field/text-control.js";
import { textareaAttrs } from "./textarea-attrs.js";

/**
 * Props of {@link Textarea}. Other attributes (`rows`, `name`, `placeholder`, listeners) go to
 * the `<textarea>`.
 */
export interface TextareaProps {
  /** The value bound with `v-model`. Leave it unset to keep the textarea uncontrolled. */
  modelValue?: string | number;
  /** Disables the textarea. Inside a `Field`, wins over the field's `disabled`. */
  disabled?: boolean;
  /** Makes the textarea required. Inside a `Field`, wins over the field's `required`. */
  required?: boolean;
  /**
   * Makes the textarea read-only. Inside a `Field`, wins over the field's `readOnly`. Write it as
   * in a native `<textarea>` (`readonly`, `:readonly="false"`) or as `read-only`.
   */
  readOnly?: boolean;
  /** The native spelling of {@link TextareaProps.readOnly}. `readOnly` wins when both are set. */
  readonly?: boolean;
  /**
   * Host tag.
   * @default "textarea"
   */
  as?: string;
}

/**
 * A native `<textarea>` with the textarea look. It grows with its content (CSS
 * `field-sizing: content`) from a 4rem minimum; browsers without `field-sizing` keep the `rows`
 * height and the resize handle. Supports `v-model` (with `.trim`), next to `@input` listeners.
 *
 * Inside a `Field` it is the field's control without a wrapper, exactly like `Input`: it takes
 * the id the label points at, is described by the field's messages, and inherits `disabled`,
 * `required`, `readOnly`, and the invalid state. Its own `disabled`, `required`, and `readOnly`
 * win over the field's.
 *
 * @example
 * ```ts
 * h(Field, null, () => [
 *   h(FieldLabel, null, () => "Bio"),
 *   h(Textarea, { placeholder: "Tell us about yourself" }),
 * ]);
 * ```
 */
export const Textarea = defineComponent({
  name: "KimakTextarea",
  inheritAttrs: false,
  props: textControlProps,
  emits: textControlEmits,
  setup(props, { attrs, emit }) {
    const getControlProps = useTextControl(props, emit);
    return (): VNode =>
      h(props.as ?? "textarea", mergeProps(textareaAttrs(), getControlProps(), attrs));
  },
});
