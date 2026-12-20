import {
  RadioGroupIndicator,
  RadioGroupItem as RadioGroupItemPart,
  RadioGroupRoot,
  type RadioGroupIndicatorProps,
  type RadioGroupItemProps as RadioGroupItemPartProps,
  type RadioGroupRootProps,
} from "@kimak/headless-vue/radio-group";
import { defineComponent, h, type PropType, type VNode } from "vue";

/** Props of {@link RadioGroup}: the headless root props. Supports `v-model:value`. */
export interface RadioGroupProps extends RadioGroupRootProps {}

/**
 * Props of {@link RadioGroupItem}: the headless item props, plus props for the indicator. Other
 * attributes go to the `<button>`.
 */
export interface RadioGroupItemProps extends RadioGroupItemPartProps {
  /**
   * Props forwarded to the indicator `<span>`, such as `forceMount`, a `class`, or its host tag
   * (`as`).
   */
  indicatorProps?: RadioGroupIndicatorProps & Record<string, unknown>;
}

/**
 * One option of a {@link RadioGroup} in one tag: the `role="radio"` button with its indicator
 * inside, and the hidden native radio after it. The default slot is the mark shown while the item
 * is checked, such as an icon; leave it empty for the dot the Tailwind recipe draws. Give it an
 * `id` for a `<label for>`, or wrap it in a `<label>`; items have no generated id.
 */
export const RadioGroupItem = defineComponent({
  name: "KimakRadioGroupItemSugar",
  inheritAttrs: false,
  props: {
    /** The value the group takes when this item is checked. */
    value: { type: String, required: true },
    indicatorProps: Object as PropType<RadioGroupItemProps["indicatorProps"]>,
  },
  setup(props, { slots, attrs }) {
    // `disabled`, `as`, and `hiddenInputProps` travel in `attrs` and are declared by the headless
    // item, which casts them.
    return (): VNode =>
      h(RadioGroupItemPart, { ...attrs, value: props.value }, () =>
        h(RadioGroupIndicator, props.indicatorProps ?? null, slots.default),
      );
  },
});

/**
 * A set of options of which at most one is checked: the headless `role="radiogroup"` root. It is
 * one tab stop, the arrow keys move focus and check the item they land on, and the hidden native
 * radios of its items submit, reset, and validate with a form. Name it with `aria-label`,
 * `aria-labelledby`, or a `FieldLabel`; inside a `Field` it is the field's control. Supports
 * `v-model:value`.
 *
 * `RadioGroup.Root` is the same root, `RadioGroup.Item` is {@link RadioGroupItem}, and
 * `RadioGroup.Indicator` is the headless indicator for a custom item layout.
 *
 * @example
 * ```vue
 * <RadioGroup v-model:value="density" name="density" aria-label="Density">
 *   <RadioGroupItem value="default" id="r1" />
 *   <Label for="r1">Default</Label>
 *   <RadioGroupItem value="comfortable" id="r2" />
 *   <Label for="r2">Comfortable</Label>
 * </RadioGroup>
 * ```
 */
export const RadioGroup = Object.assign(
  defineComponent({
    name: "KimakRadioGroup",
    inheritAttrs: false,
    setup(_props, { slots, attrs }) {
      // The root props (`value`, `name`, `disabled`, …) and the `v-model:value` listener travel
      // in `attrs` and are declared by `RadioGroupRoot`, which casts them.
      return (): VNode => h(RadioGroupRoot, attrs, slots);
    },
  }),
  {
    /** The headless root. Same as `RadioGroupRoot`. */
    Root: RadioGroupRoot,
    /** An item with its indicator bundled. Same as `RadioGroupItem`. */
    Item: RadioGroupItem,
    /** The headless indicator, for a custom item layout. Same as `RadioGroupIndicator`. */
    Indicator: RadioGroupIndicator,
  },
);
