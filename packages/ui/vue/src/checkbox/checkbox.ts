import {
  CheckboxIndicator,
  CheckboxRoot,
  type CheckboxIndicatorProps,
  type CheckboxRootProps,
} from "@kimak/headless-vue/checkbox";
import { defineComponent, h, type PropType, type VNode } from "vue";

/**
 * Props of {@link Checkbox}: the headless root props, plus props for the indicator. Other
 * attributes go to the `<button>`. Supports `v-model:checked`.
 */
export interface CheckboxProps extends CheckboxRootProps {
  /**
   * Props forwarded to the indicator `<span>`, such as `forceMount`, a `class`, or its host tag
   * (`as`).
   */
  indicatorProps?: CheckboxIndicatorProps & Record<string, unknown>;
}

/**
 * A checkbox in one tag: the `role="checkbox"` button with its indicator inside, and the hidden
 * native input that submits, resets, and validates with the form. Supports `v-model:checked`.
 * Inside a `Field` it is the field's control: the `FieldLabel` names it and the field's state
 * reaches it.
 *
 * The default slot is the mark shown while checked or indeterminate, such as an icon; leave it
 * empty for the check and the dash the Tailwind recipe draws. Use `useCheckbox()` inside it to
 * pick an icon per state.
 *
 * `Checkbox.Root` and `Checkbox.Indicator` are the headless parts, for a custom layout.
 *
 * @example
 * ```ts
 * h(Field, { orientation: "horizontal" }, () => [
 *   h(Checkbox, { name: "terms", required: true }),
 *   h(FieldLabel, null, () => "Accept the terms"),
 * ]);
 * ```
 */
export const Checkbox = Object.assign(
  defineComponent({
    name: "KimakCheckbox",
    inheritAttrs: false,
    props: {
      indicatorProps: Object as PropType<CheckboxProps["indicatorProps"]>,
    },
    setup(props, { slots, attrs }) {
      // The root props (`checked`, `name`, `disabled`, …) and the `v-model:checked` listener
      // travel in `attrs` and are declared by `CheckboxRoot`, which casts them.
      return (): VNode =>
        h(CheckboxRoot, attrs, () =>
          h(CheckboxIndicator, props.indicatorProps ?? null, slots.default),
        );
    },
  }),
  {
    /** The headless root, for a checkbox with a custom layout. Same as `CheckboxRoot`. */
    Root: CheckboxRoot,
    /** The headless indicator. Same as `CheckboxIndicator`. */
    Indicator: CheckboxIndicator,
  },
);
