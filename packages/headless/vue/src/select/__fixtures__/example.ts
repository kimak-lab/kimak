import { defineComponent, h, type PropType, type VNodeChild } from "vue";
import {
  SelectContent,
  SelectGroup,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPortal,
  SelectPositioner,
  SelectRoot,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  type SelectTriggerProps,
} from "../index.js";

/** The options of {@link Example}, as the `items` prop describes them. */
export const fruitItems = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana", disabled: true },
  { value: "cherry", label: "Cherry" },
  { value: "blueberry", label: "Blueberry" },
  { value: "cranberry", label: "Cranberry" },
  { value: "plum", label: "Plum" },
] as const;

/** One option with its text and its indicator. */
export function Option(value: string, text: string, disabled?: boolean): VNodeChild {
  return h(SelectItem, { value, disabled }, () => [
    h(SelectItemText, null, () => text),
    h(SelectItemIndicator),
  ]);
}

/**
 * A labelled select with a placeholder, a chevron slot, and six options: the second is disabled,
 * the fourth and fifth are in a group named "Berries", and a separator sits before the group. A
 * button follows the select, outside it. Every attribute and listener it does not declare goes
 * to the root, so its props are the root's (`id` defaults to `"fruit"`).
 *
 * - `forceMount` keeps the positioner and the content mounted while closed.
 * - `triggerProps` are the props of the trigger, `hiddenInputProps` among them.
 * - `label` is the text of the `<label for>`; `null` renders none (the trigger is then named by
 *   `triggerProps`).
 * - `extra` renders inside the content after the last item.
 */
export const Example = defineComponent({
  name: "SelectExample",
  inheritAttrs: false,
  props: {
    forceMount: { type: Boolean, default: undefined },
    triggerProps: Object as PropType<SelectTriggerProps & Record<string, unknown>>,
    label: { type: String as PropType<string | null>, default: "Fruit" },
    extra: Function as PropType<() => VNodeChild>,
  },
  setup(props, { attrs }) {
    return () => {
      const id = (attrs.id as string | undefined) ?? "fruit";
      return [
        props.label === null ? null : h("label", { for: id }, props.label),
        h(SelectRoot, { ...attrs, id }, () => [
          h(SelectTrigger, props.triggerProps, () => [
            h(SelectValue, { placeholder: "Pick a fruit" }),
            h(SelectIcon),
          ]),
          h(SelectPortal, null, () =>
            h(SelectPositioner, { forceMount: props.forceMount }, () =>
              h(SelectContent, { forceMount: props.forceMount }, () => [
                Option("apple", "Apple"),
                Option("banana", "Banana", true),
                Option("cherry", "Cherry"),
                h(SelectSeparator),
                h(SelectGroup, null, () => [
                  h(SelectLabel, null, () => "Berries"),
                  Option("blueberry", "Blueberry"),
                  Option("cranberry", "Cranberry"),
                ]),
                Option("plum", "Plum"),
                props.extra?.(),
              ]),
            ),
          ),
        ]),
        h("button", { type: "button" }, "Outside"),
      ];
    };
  },
});

/** The trigger of {@link Example}. */
export const trigger = () =>
  document.querySelector<HTMLElement>('[data-scope="select"][data-slot="trigger"]')!;

/** The hidden input of {@link Example}. */
export const hiddenInput = () =>
  document.querySelector<HTMLInputElement>('[data-scope="select"][data-slot="hiddenInput"]')!;

/** The value part of {@link Example}. */
export const value = () =>
  document.querySelector<HTMLElement>('[data-scope="select"][data-slot="value"]')!;
