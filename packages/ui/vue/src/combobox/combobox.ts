import { mergeProps, optionalBoolean } from "@kimak/headless-vue";
import {
  ComboboxClear,
  ComboboxContent as ComboboxContentPart,
  ComboboxControl,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput as ComboboxInputPart,
  ComboboxItem as ComboboxItemPart,
  ComboboxItemIndicator,
  ComboboxItemText,
  ComboboxLabel,
  ComboboxList,
  ComboboxPortal,
  ComboboxPositioner,
  ComboboxRoot,
  ComboboxSeparator,
  ComboboxTrigger,
  type ComboboxControlProps,
  type ComboboxInputProps as ComboboxInputPartProps,
  type ComboboxItemProps as ComboboxItemPartProps,
  type ComboboxPositionerProps,
  type ComboboxRootProps,
} from "@kimak/headless-vue/combobox";
import { defineComponent, h, ref, type PropType, type VNode } from "vue";
import { comboboxControlAttrs, type ComboboxSize } from "./combobox-attrs.js";

/**
 * Props of {@link Combobox}: the combobox machine props (`value`, `onValueChange`, `inputValue`,
 * `items`, `multiple`, `name`, …). Supports `v-model:value`, `v-model:inputValue`, and
 * `v-model:open`.
 */
export type ComboboxProps = ComboboxRootProps;

/** The `controlProps` and `positionerProps`: attributes of the element a bundled part wraps. */
type HostProps<T> = Omit<T, "forceMount"> & Record<string, unknown>;

/**
 * Props of {@link ComboboxInput}: the headless input props (`as`, `hiddenInputProps`) plus the
 * look and bundling props. Other attributes go to the `<input>`. The native numeric `size`
 * attribute is replaced by the look prop; set a width in CSS instead.
 */
export interface ComboboxInputProps extends ComboboxInputPartProps {
  /**
   * The size of the control, written as `data-size` on it; the heights match the Input sizes.
   * A `data-size` passed in `controlProps` wins.
   *
   * @default "md"
   */
  size?: ComboboxSize;
  /**
   * Renders the trigger button, the chevron that opens the list.
   *
   * @default true
   */
  showTrigger?: boolean;
  /**
   * Renders the clear button, a cross that shows while there is something to clear.
   *
   * @default false
   */
  showClear?: boolean;
  /**
   * The accessible name of the trigger button.
   *
   * @default "Toggle options"
   */
  triggerLabel?: string;
  /**
   * The accessible name of the clear button.
   *
   * @default "Clear"
   */
  clearLabel?: string;
  /** Attributes and listeners for the control `<div>` that wraps the input and its buttons. */
  controlProps?: HostProps<ComboboxControlProps>;
}

/**
 * The whole text control: the control `<div>` with the input, the clear button, and the trigger
 * button in it, and the hidden inputs that submit the value. `h(ComboboxInput, { placeholder:
 * "Search…" })` is all it takes. The recipe draws the chevron and the cross while the buttons
 * are empty.
 *
 * Attributes go to the `<input>`; `controlProps` reaches the wrapper and `hiddenInputProps` the
 * hidden input. Name the input with a `<label for>`, a `FieldLabel`, or `aria-label`: a
 * placeholder is not a name.
 *
 * It renders a wrapper around several elements, so a template `ref` on it receives the component
 * instance, not the input: read the element from its `input` property.
 *
 * @example
 * ```ts
 * h(ComboboxInput, { "aria-label": "Fruit", placeholder: "Search fruit…", showClear: true });
 * ```
 */
export const ComboboxInput = defineComponent({
  name: "KimakComboboxInputSugar",
  inheritAttrs: false,
  props: {
    size: String as PropType<ComboboxSize | undefined>,
    showTrigger: { type: Boolean, default: true },
    showClear: { type: Boolean, default: false },
    triggerLabel: { type: String, default: "Toggle options" },
    clearLabel: { type: String, default: "Clear" },
    controlProps: Object as PropType<ComboboxInputProps["controlProps"]>,
  },
  setup(props, { attrs, expose }) {
    const inner = ref<{ input: HTMLInputElement | null } | null>(null);
    expose({
      /** The visible `<input>`, or `null` while it is not rendered. */
      get input(): HTMLInputElement | null {
        return inner.value?.input ?? null;
      },
    });
    // `as` and `hiddenInputProps` travel in `attrs` and are declared by the headless input.
    return (): VNode =>
      h(
        ComboboxControl,
        mergeProps(comboboxControlAttrs({ size: props.size }), props.controlProps),
        () => [
          h(ComboboxInputPart, { ...attrs, ref: inner }),
          props.showClear ? h(ComboboxClear, { "aria-label": props.clearLabel }) : null,
          props.showTrigger ? h(ComboboxTrigger, { "aria-label": props.triggerLabel }) : null,
        ],
      );
  },
});

/** Props of {@link ComboboxContent}: the bundled parts' options. Other attributes go to the content. */
export interface ComboboxContentProps {
  /**
   * The portal target.
   * @default document.body
   */
  container?: HTMLElement | null;
  /** Props forwarded to the positioner element that wraps the content. */
  positionerProps?: HostProps<ComboboxPositionerProps>;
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
 * The popup with its plumbing: a portal, the positioner, and the content in one part. Put a
 * `ComboboxEmpty` and a `ComboboxList` in it. Props other than the ones listed go to the content.
 * The popup is at least as wide as the control and as tall as the space allows; the list scrolls.
 */
export const ComboboxContent = defineComponent({
  name: "KimakComboboxContentSugar",
  inheritAttrs: false,
  props: {
    container: { type: Object as PropType<HTMLElement | null>, default: null },
    positionerProps: Object as PropType<ComboboxContentProps["positionerProps"]>,
    forceMount: optionalBoolean,
    as: String,
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(ComboboxPortal, { container: props.container }, () =>
        h(ComboboxPositioner, { ...props.positionerProps, forceMount: props.forceMount }, () =>
          h(ComboboxContentPart, { ...attrs, as: props.as, forceMount: props.forceMount }, slots),
        ),
      );
  },
});

/** Props of {@link ComboboxItem}: the headless item props (`value`, `disabled`, `textValue`, `as`). */
export type ComboboxItemProps = ComboboxItemPartProps;

/**
 * One option of the list, with its text and its mark: the headless item with its default slot
 * wrapped in a `ComboboxItemText`, followed by an empty `ComboboxItemIndicator`, which the recipe
 * draws as a check inside the selected option. A click on it, or Enter while it is highlighted,
 * chooses its `value`.
 *
 * @example
 * ```ts
 * h(ComboboxItem, { value: "apple" }, () => "Apple");
 * ```
 */
export const ComboboxItem = defineComponent({
  name: "KimakComboboxItemSugar",
  inheritAttrs: false,
  props: {
    /** The value the combobox takes when the item is chosen. */
    value: { type: String, required: true },
  },
  setup(props, { slots, attrs }) {
    // `disabled`, `textValue`, and `as` travel in `attrs` and are declared (and cast) by the
    // headless item.
    return (): VNode =>
      h(ComboboxItemPart, { ...attrs, value: props.value }, () => [
        h(ComboboxItemText, null, () => slots.default?.()),
        h(ComboboxItemIndicator),
      ]);
  },
});

/**
 * The combobox root: runs the machine and provides it to `ComboboxInput`, `ComboboxContent`, and
 * the other parts. Renders no element. Supports `v-model:value` (always an array),
 * `v-model:inputValue`, and `v-model:open`. Inside a `Field` it is the field's control. A copy of
 * the headless `ComboboxRoot`, so the static members below do not leak onto the headless
 * component.
 *
 * The component does not filter. With `items` here and an `item` slot in `ComboboxList` it renders
 * the options that match the text; otherwise render them yourself.
 *
 * The flat parts (`ComboboxInput`, `ComboboxContent`, …) are the primary API; `Combobox.Input`
 * and the other static members are the same components.
 *
 * @example
 * ```vue
 * <Combobox v-model:value="fruit" :items="fruits" name="fruit">
 *   <ComboboxInput aria-label="Fruit" placeholder="Search fruit…" />
 *   <ComboboxContent>
 *     <ComboboxEmpty>No results.</ComboboxEmpty>
 *     <ComboboxList aria-label="Fruits">
 *       <template #item="{ item }">
 *         <ComboboxItem :value="item.value">{{ item.label }}</ComboboxItem>
 *       </template>
 *     </ComboboxList>
 *   </ComboboxContent>
 * </Combobox>
 * ```
 */
export const Combobox = Object.assign(
  { ...ComboboxRoot, name: "KimakCombobox" } as typeof ComboboxRoot,
  {
    /** The headless root. Same as `ComboboxRoot`. */
    Root: ComboboxRoot,
    /** The whole text control. Same as {@link ComboboxInput}. */
    Input: ComboboxInput,
    /** The portalled, positioned popup. Same as {@link ComboboxContent}. */
    Content: ComboboxContent,
    /** The listbox, with the `item` slot. Same as `ComboboxList`. */
    List: ComboboxList,
    /** An option with its text and its mark. Same as {@link ComboboxItem}. */
    Item: ComboboxItem,
    /** The message shown while nothing matches. Same as `ComboboxEmpty`. */
    Empty: ComboboxEmpty,
    /** A group of options. Same as `ComboboxGroup`. */
    Group: ComboboxGroup,
    /** The name of a group. Same as `ComboboxLabel`. */
    Label: ComboboxLabel,
    /** The line between two sets of options. Same as `ComboboxSeparator`. */
    Separator: ComboboxSeparator,
  },
);
