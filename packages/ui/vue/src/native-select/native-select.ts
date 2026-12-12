import { mergeProps, optionalBoolean } from "@kimak/headless-vue";
import { getFieldControlAttrs, useFieldControl } from "@kimak/headless-vue/field";
import {
  defineComponent,
  h,
  vModelSelect,
  withDirectives,
  type ObjectDirective,
  type PropType,
  type VNode,
} from "vue";
import {
  nativeSelectAttrs,
  nativeSelectIconAttrs,
  nativeSelectSelectAttrs,
  type NativeSelectSize,
} from "./native-select-attrs.js";

/**
 * Props of {@link NativeSelect}. Other attributes (`name`, `multiple`, `class`, listeners) go
 * to the `<select>`; `rootProps` reach the wrapper. The native numeric `size` attribute, which
 * turns a select into a list box, is replaced by the look prop; use `multiple` for a list box.
 */
export interface NativeSelectProps {
  /**
   * The size, written as `data-size` on the wrapper. Each size has the height of the Input size
   * of the same name.
   * @default "md"
   */
  size?: NativeSelectSize;
  /**
   * The value bound with `v-model`: the selected option's value, or an array (or `Set`) of
   * values for a `multiple` select. Leave it unset to keep the select uncontrolled.
   */
  modelValue?: unknown;
  /** Disables the select. Inside a `Field`, wins over the field's `disabled`. */
  disabled?: boolean;
  /** Makes the select required. Inside a `Field`, wins over the field's `required`. */
  required?: boolean;
  /** Attributes of the wrapper `<div>`, such as a `class` that sets its width. */
  rootProps?: Record<string, unknown>;
}

// Vue's own `v-model` directive for <select>: it reads the selected options (including
// `multiple`, `Set` values, and non-string `:value` bindings) and re-selects after the options
// change. It is applied only while the model is bound, so an uncontrolled select keeps the
// option the browser selected instead of being cleared by an `undefined` model.
// Vue types the element with its private bookkeeping keys, which only the directive sets.
const nativeModel = vModelSelect as unknown as ObjectDirective<HTMLSelectElement, unknown>;
const modelSelect: ObjectDirective<HTMLSelectElement, unknown> = {
  ...nativeModel,
  mounted(element, binding, vnode, previous) {
    if (binding.value !== undefined) nativeModel.mounted?.(element, binding, vnode, previous);
  },
  updated(element, binding, vnode, previous) {
    if (binding.value !== undefined) nativeModel.updated?.(element, binding, vnode, previous);
  },
};

/**
 * A native `<select>` with the input look and a chevron, inside a wrapper `<div>`. Options are
 * plain `<option>` and `<optgroup>` elements. Supports `v-model` (with `.number`), next to
 * `@change` listeners.
 *
 * Inside a `Field` it is the field's control without a wrapper component: it takes the id the
 * field's label points at, is described by the field's description and error, and inherits
 * `disabled`, `required`, and the invalid state. Its own `disabled` and `required` win over the
 * field's. A native select has no read-only state, so a read-only field only adds
 * `data-readonly`.
 *
 * @example
 * ```ts
 * h(NativeSelect, { modelValue: country.value, "onUpdate:modelValue": (value) => (country.value = value) }, () => [
 *   h("option", { value: "id" }, "Indonesia"),
 *   h("option", { value: "jp" }, "Japan"),
 * ]);
 * ```
 */
export const NativeSelect = defineComponent({
  name: "KimakNativeSelect",
  inheritAttrs: false,
  props: {
    size: String as PropType<NativeSelectSize | undefined>,
    // Any type, as a native v-model: an option value, or an array or Set for `multiple`.
    modelValue: { type: null as unknown as PropType<unknown>, required: false },
    disabled: optionalBoolean,
    required: optionalBoolean,
    rootProps: Object as PropType<Record<string, unknown> | undefined>,
  },
  emits: {
    "update:modelValue": (_value: unknown) => true,
  },
  setup(props, { slots, attrs, emit }) {
    const field = useFieldControl();
    const onUpdate = (value: unknown) => emit("update:modelValue", value);

    return (): VNode => {
      const binding = field();
      const own = { disabled: props.disabled, required: props.required };
      let control: object = own;
      if (binding) {
        // `readonly` is not an attribute of <select>; the field state still reaches
        // data-readonly.
        const { readOnly: _readOnly, ...fieldAttrs } = getFieldControlAttrs(binding, own);
        control = fieldAttrs;
      }
      const select = h(
        "select",
        mergeProps(nativeSelectSelectAttrs(), control, { "onUpdate:modelValue": onUpdate }, attrs),
        slots.default?.(),
      );
      return h("div", mergeProps(nativeSelectAttrs({ size: props.size }), props.rootProps), [
        withDirectives(select, [[modelSelect, props.modelValue]]),
        h("span", mergeProps(nativeSelectIconAttrs(), { "aria-hidden": "true" })),
      ]);
    };
  },
});
