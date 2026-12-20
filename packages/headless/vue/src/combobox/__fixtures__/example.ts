import { defineComponent, h, type PropType, type VNodeChild } from "vue";
import {
  ComboboxClear,
  ComboboxContent,
  ComboboxControl,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxItemText,
  ComboboxLabel,
  ComboboxList,
  ComboboxPortal,
  ComboboxPositioner,
  ComboboxRoot,
  ComboboxSeparator,
  ComboboxTrigger,
  type ComboboxInputProps,
  type ComboboxItemFilter,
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
  return h(ComboboxItem, { value, disabled }, () => [
    h(ComboboxItemText, null, () => text),
    h(ComboboxItemIndicator),
  ]);
}

/**
 * A labelled combobox with a clear button, a trigger, and the six fruit options: the second is
 * disabled. With the `elements` layout the fourth and fifth are in a group named "Berries" and a
 * separator sits before the group. An empty message sits before the list. A button follows the
 * combobox, outside it. Every attribute and listener it does not declare goes to the root, so its
 * props are the root's (`id` defaults to `"fruit"`, `items` to {@link fruitItems}).
 *
 * - `forceMount` keeps the positioner, the content, and the empty part mounted while closed.
 * - `inputProps` are the props of the visible input, `hiddenInputProps` among them.
 * - `label` is the text of the `<label for>`; `null` renders none (the input is then named by
 *   `inputProps`).
 * - `layout` is `"items"` for the `item` slot of the list (the options narrow as the user types)
 *   or `"elements"` for fixed elements, a group, and a separator, which the consumer would have
 *   to filter.
 * - `filter` is the `filter` of the list. Absent is the default matcher, `null` shows everything.
 * - `extra` renders inside the content after the list.
 * - `noClear` renders no clear button.
 */
export const Example = defineComponent({
  name: "ComboboxExample",
  inheritAttrs: false,
  props: {
    forceMount: { type: Boolean, default: undefined },
    inputProps: Object as PropType<ComboboxInputProps & Record<string, unknown>>,
    label: { type: String as PropType<string | null>, default: "Fruit" },
    layout: { type: String as PropType<"items" | "elements">, default: "items" },
    filter: {
      type: Function as unknown as PropType<ComboboxItemFilter | null>,
      default: undefined,
    },
    extra: Function as PropType<() => VNodeChild>,
    noClear: Boolean,
  },
  setup(props, { attrs }) {
    return () => {
      const id = (attrs.id as string | undefined) ?? "fruit";
      return [
        props.label === null ? null : h("label", { for: id }, props.label),
        h(ComboboxRoot, { items: fruitItems, ...attrs, id }, () => [
          h(ComboboxControl, null, () => [
            h(ComboboxInput, { placeholder: "Search fruit", ...props.inputProps }),
            props.noClear ? null : h(ComboboxClear, { "aria-label": "Clear" }),
            h(ComboboxTrigger, { "aria-label": "Show options" }),
          ]),
          h(ComboboxPortal, null, () =>
            h(ComboboxPositioner, { forceMount: props.forceMount }, () =>
              h(ComboboxContent, { forceMount: props.forceMount }, () => [
                h(ComboboxEmpty, { forceMount: props.forceMount }, () => "No results"),
                props.layout === "items"
                  ? h(
                      ComboboxList,
                      { "aria-label": "Fruits", filter: props.filter },
                      {
                        item: ({ item }: { item: (typeof fruitItems)[number] }) =>
                          Option(item.value, item.label, "disabled" in item && item.disabled),
                      },
                    )
                  : h(ComboboxList, { "aria-label": "Fruits" }, () => [
                      Option("apple", "Apple"),
                      Option("banana", "Banana", true),
                      Option("cherry", "Cherry"),
                      h(ComboboxSeparator),
                      h(ComboboxGroup, null, () => [
                        h(ComboboxLabel, null, () => "Berries"),
                        Option("blueberry", "Blueberry"),
                        Option("cranberry", "Cranberry"),
                      ]),
                      Option("plum", "Plum"),
                    ]),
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

/** The visible input of {@link Example}. */
export const input = () =>
  document.querySelector<HTMLInputElement>('[data-scope="combobox"][data-slot="input"]')!;

/** The main hidden input of {@link Example}. */
export const hiddenInput = () =>
  document.querySelector<HTMLInputElement>('[data-scope="combobox"][data-slot="hiddenInput"]')!;

/** Every hidden input of {@link Example}, the main one first. */
export const hiddenInputs = () => [
  ...document.querySelectorAll<HTMLInputElement>(
    '[data-scope="combobox"][data-slot="hiddenInput"]',
  ),
];
