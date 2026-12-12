import { mergeProps } from "@kimak/headless-vue";
import {
  FieldContent,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldRoot,
  type FieldRootProps,
} from "@kimak/headless-vue/field";
import { defineComponent, h, type PropType, type VNode } from "vue";
import { fieldAttrs, type FieldOrientation } from "./field-attrs.js";

/** Props of {@link Field}: the headless root props plus the `orientation` look prop. */
export interface FieldProps extends FieldRootProps {
  /**
   * Puts the label above the control (`vertical`) or beside it (`horizontal`, for a checkbox or
   * a switch). Written as `data-orientation`.
   *
   * @default "vertical"
   */
  orientation?: FieldOrientation;
}

/**
 * A form field: wires the `FieldLabel`, the control (`Input`, `Textarea`, or any Kimak form
 * control rendered inside it), `FieldDescription`, and `FieldError` to each other, and writes the
 * field state (`data-invalid`, `data-disabled`, `data-required`, `data-readonly`) on every part.
 * It does not validate: set `invalid` yourself.
 *
 * The flat parts (`FieldLabel`, `FieldError`, …) are the primary API; `Field.Label` and the other
 * static members are the same components. `Field.Root` is the headless root, without the
 * orientation look.
 *
 * @example
 * ```ts
 * h(Field, { invalid: !email.value.includes("@"), required: true }, () => [
 *   h(FieldLabel, null, () => "Email"),
 *   h(Input, { type: "email", modelValue: email.value, "onUpdate:modelValue": (value) => (email.value = value) }),
 *   h(FieldDescription, null, () => "We never share it."),
 *   h(FieldError, null, () => "Enter a valid email."),
 * ]);
 * ```
 */
export const Field = Object.assign(
  defineComponent({
    name: "KimakField",
    inheritAttrs: false,
    props: {
      orientation: String as PropType<FieldOrientation | undefined>,
    },
    setup(props, { slots, attrs }) {
      // The root props (`invalid`, `disabled`, `readonly`, …) travel in `attrs` and are declared
      // by `FieldRoot`, which casts them.
      return (): VNode =>
        h(FieldRoot, mergeProps(fieldAttrs({ orientation: props.orientation }), attrs), slots);
    },
  }),
  {
    Root: FieldRoot,
    Label: FieldLabel,
    Control: FieldControl,
    Description: FieldDescription,
    Error: FieldError,
    Content: FieldContent,
  },
);

export { FieldContent, FieldControl, FieldDescription, FieldError, FieldLabel };
