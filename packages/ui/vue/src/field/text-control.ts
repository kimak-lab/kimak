import { asProp, mergeProps, optionalBoolean } from "@kimak/headless-vue";
import { getFieldControlAttrs, useFieldControl } from "@kimak/headless-vue/field";
import type { PropType } from "vue";

// Shared by Input and Textarea: a native text control that joins the field around it and
// supports `v-model`. Internal to the package; not exported from the field entry.

/** Vue prop definitions of a native text control. Spread them into `props`. */
export const textControlProps = {
  /** The value bound with `v-model`. Leave it unset to keep the element uncontrolled. */
  modelValue: [String, Number] as PropType<string | number | undefined>,
  /** Disables the control. Wins over the field's `disabled`; omit it to inherit. */
  disabled: optionalBoolean,
  /** Makes the control required. Wins over the field's `required`; omit it to inherit. */
  required: optionalBoolean,
  /** Makes the control read-only. Wins over the field's `readOnly`; omit it to inherit. */
  readOnly: optionalBoolean,
  // Vue matches props after camelizing the attribute name, and `readonly` does not camelize to
  // `readOnly`. Declared so the native spelling is the control's own flag instead of a plain
  // attribute that bypasses the field.
  /** The native spelling of `readOnly`. `readOnly` wins when both are set. */
  readonly: optionalBoolean,
  /** Host tag. */
  as: asProp(),
} as const;

/** Events of a native text control: `update:modelValue` for `v-model`. */
export const textControlEmits = {
  "update:modelValue": (_value: string) => true,
};

/** The props {@link useTextControl} reads. */
interface TextControlState {
  modelValue?: string | number | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
  readOnly?: boolean | undefined;
  readonly?: boolean | undefined;
}

/**
 * Binds a native text control to the field around it and to `v-model`. Call it in `setup()`;
 * the returned function builds the element props in render. Merge them before the consumer's
 * attributes, so a consumer's `id` or `aria-describedby` wins and its `@input` runs after the
 * model update.
 *
 * Like the native `v-model`, the model is not updated while an IME composition is in progress,
 * only when it ends. `v-model.trim` and `v-model.number` work through Vue's component `emit`.
 */
export function useTextControl(
  props: TextControlState,
  emit: (event: "update:modelValue", value: string) => void,
): () => Record<string, unknown> {
  const field = useFieldControl();
  let composing = false;

  const update = (event: Event) => {
    emit("update:modelValue", (event.target as HTMLInputElement | HTMLTextAreaElement).value);
  };
  const listeners = {
    onInput: (event: Event) => {
      if (!composing) update(event);
    },
    onCompositionstart: () => {
      composing = true;
    },
    onCompositionend: (event: Event) => {
      if (!composing) return;
      composing = false;
      update(event);
    },
  };

  return () => {
    const binding = field();
    const own = {
      disabled: props.disabled,
      required: props.required,
      readOnly: props.readOnly ?? props.readonly,
    };
    return mergeProps(
      binding ? getFieldControlAttrs(binding, own) : own,
      props.modelValue === undefined ? undefined : { value: props.modelValue },
      listeners,
    );
  };
}
