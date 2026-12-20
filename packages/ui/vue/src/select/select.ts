import { mergeProps, optionalBoolean } from "@kimak/headless-vue";
import {
  SelectContent as SelectContentPart,
  SelectGroup,
  SelectIcon,
  SelectItem as SelectItemPart,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPortal,
  SelectPositioner,
  SelectRoot,
  SelectSeparator,
  SelectTrigger as SelectTriggerPart,
  SelectValue,
  type SelectItemProps as SelectItemPartProps,
  type SelectPositionerProps,
  type SelectTriggerProps as SelectTriggerPartProps,
} from "@kimak/headless-vue/select";
import { defineComponent, h, type PropType, type VNode } from "vue";
import { selectTriggerAttrs, type SelectSize } from "./select-attrs.js";

export type { SelectRootProps as SelectProps } from "@kimak/headless-vue/select";

/** The `positionerProps` of the content: attributes of the positioner element. */
type PositionerProps<T> = Omit<T, "forceMount"> & Record<string, unknown>;

/**
 * Props of {@link SelectTrigger}: the headless trigger props (`as`, `hiddenInputProps`) plus the
 * look props. Other attributes go to the button.
 */
export interface SelectTriggerProps extends SelectTriggerPartProps {
  /**
   * The size, written as `data-size`; the heights match the Input sizes. A `data-size`
   * attribute passed directly wins.
   * @default "md"
   */
  size?: SelectSize;
}

/**
 * The button that shows the chosen option and opens the list, with the chevron: the headless
 * trigger with an icon slot after its default slot, which the recipe draws as a chevron while it
 * is empty. Fill the `icon` slot to put your own icon there. Attributes go to the button;
 * `hiddenInputProps` reaches the hidden input. Name it with a `<label for>`, a `FieldLabel`, or
 * `aria-label`: its content is the value, not its name.
 *
 * @example
 * ```ts
 * h(SelectTrigger, { "aria-label": "Fruit", size: "sm" }, () => h(SelectValue, { placeholder: "Pick a fruit" }));
 * ```
 */
export const SelectTrigger = defineComponent({
  name: "KimakSelectTriggerSugar",
  inheritAttrs: false,
  props: {
    size: String as PropType<SelectSize | undefined>,
  },
  setup(props, { slots, attrs }) {
    // `as` and `hiddenInputProps` travel in `attrs` and are declared by the headless trigger.
    return (): VNode =>
      h(SelectTriggerPart, mergeProps(selectTriggerAttrs({ size: props.size }), attrs), () => [
        slots.default?.(),
        h(SelectIcon, null, slots.icon),
      ]);
  },
});

/** Props of {@link SelectContent}: the bundled parts' options. Other attributes go to the content. */
export interface SelectContentProps {
  /**
   * The portal target.
   * @default document.body
   */
  container?: HTMLElement | null;
  /** Props forwarded to the positioner element that wraps the content. */
  positionerProps?: PositionerProps<SelectPositionerProps>;
  /**
   * Keep the positioner and content mounted while closed.
   * @default false
   */
  forceMount?: boolean;
  /**
   * Host tag of the content element.
   * @default "div"
   */
  as?: string;
}

/**
 * The list with its plumbing: a portal, the positioner, and the `role="listbox"` content in one
 * part. Props other than the ones listed go to the content. The list is at least as wide as the
 * trigger and scrolls when it is taller than the space the positioner measured.
 */
export const SelectContent = defineComponent({
  name: "KimakSelectContentSugar",
  inheritAttrs: false,
  props: {
    container: { type: Object as PropType<HTMLElement | null>, default: null },
    positionerProps: Object as PropType<SelectContentProps["positionerProps"]>,
    forceMount: optionalBoolean,
    as: String,
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(SelectPortal, { container: props.container }, () =>
        h(SelectPositioner, { ...props.positionerProps, forceMount: props.forceMount }, () =>
          h(SelectContentPart, { ...attrs, as: props.as, forceMount: props.forceMount }, slots),
        ),
      );
  },
});

/** Props of {@link SelectItem}: the headless item props (`value`, `disabled`, `textValue`, `as`). */
export type SelectItemProps = SelectItemPartProps;

/**
 * One option of the list, with its text and its mark: the headless item with its default slot
 * wrapped in a `SelectItemText`, followed by an empty `SelectItemIndicator`, which the recipe
 * draws as a check inside the selected option. A click, Enter, or Space on it selects its `value`
 * and closes the list.
 *
 * @example
 * ```ts
 * h(SelectItem, { value: "apple" }, () => "Apple");
 * ```
 */
export const SelectItem = defineComponent({
  name: "KimakSelectItemSugar",
  inheritAttrs: false,
  props: {
    /** The value the select takes when the item is chosen. */
    value: { type: String, required: true },
  },
  setup(props, { slots, attrs }) {
    // `disabled`, `textValue`, and `as` travel in `attrs` and are declared (and cast) by the
    // headless item.
    return (): VNode =>
      h(SelectItemPart, { ...attrs, value: props.value }, () => [
        h(SelectItemText, null, () => slots.default?.()),
        h(SelectItemIndicator),
      ]);
  },
});

/**
 * The select root: runs the machine and provides it to `SelectTrigger`, `SelectContent`, and the
 * other parts. Renders no element. Supports `v-model:value` and `v-model:open`. Inside a `Field`
 * it is the field's control. A copy of the headless `SelectRoot`, so the static members below do
 * not leak onto the headless component.
 *
 * The flat parts (`SelectTrigger`, `SelectContent`, …) are the primary API; `Select.Trigger` and
 * the other static members are the same components.
 *
 * @example
 * ```ts
 * h(Select, { name: "fruit", items: fruits }, () => [
 *   h(SelectTrigger, { "aria-label": "Fruit" }, () => h(SelectValue, { placeholder: "Pick a fruit" })),
 *   h(SelectContent, null, () => [
 *     h(SelectItem, { value: "apple" }, () => "Apple"),
 *     h(SelectItem, { value: "plum" }, () => "Plum"),
 *   ]),
 * ]);
 * ```
 */
export const Select = Object.assign({ ...SelectRoot, name: "KimakSelect" } as typeof SelectRoot, {
  /** The headless root. Same as `SelectRoot`. */
  Root: SelectRoot,
  /** The trigger with its chevron. Same as {@link SelectTrigger}. */
  Trigger: SelectTrigger,
  /** The value inside the trigger. Same as `SelectValue`. */
  Value: SelectValue,
  /** The portalled, positioned list. Same as {@link SelectContent}. */
  Content: SelectContent,
  /** A group of options. Same as `SelectGroup`. */
  Group: SelectGroup,
  /** The name of a group. Same as `SelectLabel`. */
  Label: SelectLabel,
  /** An option with its text and its mark. Same as {@link SelectItem}. */
  Item: SelectItem,
  /** The line between two sets of options. Same as `SelectSeparator`. */
  Separator: SelectSeparator,
});
