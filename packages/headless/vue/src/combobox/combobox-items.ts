import { selectComboboxItemState, type ComboboxItemData } from "@kimak/core";
import type { ComboboxItemProps as SpecItemProps } from "@kimak/spec";
import {
  defineComponent,
  h,
  inject,
  provide,
  type PropType,
  type SlotsType,
  type VNode,
  type VNodeChild,
} from "vue";
import { createKimakId } from "../create-id.js";
import { mergeProps } from "../merge-props.js";
import {
  optionalBoolean,
  partProps,
  presencePartProps,
  type PartProps,
  type PresencePartProps,
} from "../part.js";
import { SlotBoundary } from "../slot-boundary.js";
import { usePresence } from "../use-presence.js";
import { useSelector } from "../use-selector.js";
import {
  ComboboxGroupLabelKey,
  ComboboxItemKey,
  useComboboxContext,
  type ComboboxItemValue,
} from "./context.js";
import {
  useEmptyApi,
  useItemApi,
  useItemTextApi,
  useShellApi,
  useStaticApi,
  withoutClickWhileDisabled,
} from "./use-combobox-api.js";
import { useVisibleItems, type ComboboxItemFilter } from "./use-combobox-items.js";

/** What the `item` slot of {@link ComboboxList} receives for each visible option. */
export interface ComboboxItemSlotProps {
  /** The option, as it is in the root's `items`. */
  item: ComboboxItemData;
  /** The position of the option among the visible options. */
  index: number;
}

/**
 * Renders one visible option of the list. Return an item (and what it holds) for the `item` slot;
 * the list keys it by `item.value`, so the slot needs no `key`.
 */
export type ComboboxItemRenderer = (props: ComboboxItemSlotProps) => VNodeChild;

/**
 * Props of {@link ComboboxList}: `filter` and the host tag. Other attributes go to the list. Its
 * default tag is `div`.
 */
export interface ComboboxListProps extends PartProps {
  /**
   * Decides which options match the text, for the `item` slot. Defaults to finding the text
   * anywhere in the label, ignoring case and accents (`createComboboxFilter().contains`). `null`
   * renders every option always, for `items` that already come filtered from a server. Pass a
   * stable function.
   */
  filter?: ComboboxItemFilter | null;
}

/**
 * Props of {@link ComboboxItem}: `value`, `disabled`, `textValue`, and the host tag. Other
 * attributes go to the item. Its default tag is `div`.
 */
export interface ComboboxItemProps extends PartProps, SpecItemProps {}

/** Props of {@link ComboboxItemText}. Its default tag is `span`. */
export interface ComboboxItemTextProps extends PartProps {}

/** Props of {@link ComboboxItemIndicator}. Its default tag is `span`. */
export interface ComboboxItemIndicatorProps extends PresencePartProps {}

/** Props of {@link ComboboxEmpty}. Its default tag is `div`. */
export interface ComboboxEmptyProps extends PresencePartProps {}

/** Props of {@link ComboboxGroup}. Its default tag is `div`. */
export interface ComboboxGroupProps extends PartProps {}

/** Props of {@link ComboboxLabel}: `id` and the host tag. Its default tag is `div`. */
export interface ComboboxLabelProps extends PartProps {
  /** The element id of the label. Ignored inside a group, where the group's id applies. */
  id?: string;
}

/** Props of {@link ComboboxSeparator}. Its default tag is `div`. */
export interface ComboboxSeparatorProps extends PartProps {}

/**
 * One rendered option of the `item` slot, in a component of its own. The list re-renders when the
 * visible options change, and creates this vnode for each one with the same `item`, `index`, and
 * renderer; Vue skips a component whose props did not change, so an option that stays in the list
 * does not run the slot again. It re-renders when its item, its position, or the renderer
 * changes, or when something the slot reads does. Keep the `items` objects stable for it to work.
 */
const ComboboxRenderedItem = defineComponent({
  name: "KimakComboboxRenderedItem",
  props: {
    item: { type: Object as PropType<ComboboxItemData>, required: true },
    index: { type: Number, required: true },
    renderItem: { type: Function as PropType<ComboboxItemRenderer>, required: true },
  },
  setup(props) {
    return (): VNodeChild => props.renderItem({ item: props.item, index: props.index });
  },
});

function useItemValue(part: string): () => ComboboxItemValue {
  const getItem = inject(ComboboxItemKey, null);
  if (!getItem) throw new Error(`[kimak] ${part} must be wrapped in ComboboxItem`);
  return getItem;
}

/**
 * Renders the `role="listbox"` that holds the items, the groups, and the separators. Keep it
 * rendered while the popup is open, even when it holds no items: the empty message is a sibling
 * of it. It is named by the field's label inside a field; otherwise pass an `aria-label` or
 * `aria-labelledby`.
 *
 * With an `item` slot and `items` on the root it renders the visible options itself: typing
 * narrows the list, and an option that stays in it does not re-render. The list re-renders only
 * when the visible options change, and not when the highlight moves. Without that slot it renders
 * its default slot as is, and then the consumer renders the options that match.
 *
 * @example
 * ```vue
 * <ComboboxList aria-label="Fruits">
 *   <template #item="{ item }">
 *     <ComboboxItem :value="item.value">{{ item.label }}</ComboboxItem>
 *   </template>
 * </ComboboxList>
 * ```
 */
export const ComboboxList = defineComponent({
  name: "KimakComboboxList",
  inheritAttrs: false,
  props: {
    ...partProps,
    // `undefined` (absent) is the default matcher, `null` never filters: Vue keeps the two apart
    // as long as the prop has an explicit `undefined` default.
    filter: {
      type: Function as unknown as PropType<ComboboxItemFilter | null>,
      default: undefined,
    },
  },
  slots: Object as SlotsType<{
    default?: () => VNode[];
    // Written as a function: with `item?: Props` the optional key would make the slot's props
    // `Props | undefined`, and `#item="{ item }"` would not type-check in a template.
    item?: (props: ComboboxItemSlotProps) => VNode[];
  }>,
  setup(props, { slots, attrs }) {
    const getApi = useShellApi(useComboboxContext().service);
    const getVisible = useVisibleItems(() => props.filter);
    return (): VNode => {
      const renderItem = slots.item;
      // A list of elements does not follow the text: the options are read only with an `item`
      // slot, so only then does the list depend on them.
      const children = renderItem
        ? getVisible().map((item, index) =>
            h(ComboboxRenderedItem, { key: item.value, item, index, renderItem }),
          )
        : slots.default
          ? h(SlotBoundary, { content: slots.default })
          : undefined;
      return h(props.as ?? "div", mergeProps(getApi().getListProps(), attrs), children);
    };
  },
});

/**
 * Renders one `role="option"` of the list. A click on it, or Enter while it is highlighted,
 * chooses its value. It never takes focus: the combobox highlights it with
 * `aria-activedescendant`. Put a `ComboboxItemText` inside it to name the option, and a
 * `ComboboxItemIndicator` to mark the selected one.
 *
 * It re-renders only when it gains or loses the highlight or the selection, or when its own props
 * change, so moving the highlight or typing does not re-render the other items. While it is
 * disabled it does not run an `onClick` listener you passed.
 */
export const ComboboxItem = defineComponent({
  name: "KimakComboboxItem",
  inheritAttrs: false,
  props: {
    ...partProps,
    value: { type: String, required: true },
    disabled: optionalBoolean,
    textValue: String,
  },
  setup(props, { slots, attrs }) {
    const { service } = useComboboxContext();
    const getApi = useItemApi(service, () => props.value);
    provide(ComboboxItemKey, () => ({ value: props.value }));
    return (): VNode =>
      h(
        props.as ?? "div",
        mergeProps(
          getApi().getItemProps({
            value: props.value,
            disabled: props.disabled,
            textValue: props.textValue,
          }),
          withoutClickWhileDisabled(attrs, props.disabled),
        ),
        slots.default?.(),
      );
  },
});

/**
 * Renders the `<span>` that holds the label of an option. It is the text the input shows while
 * the option is selected, so put icons and badges outside it.
 */
export const ComboboxItemText = defineComponent({
  name: "KimakComboboxItemText",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const getItem = useItemValue("ComboboxItemText");
    const getApi = useItemTextApi(useComboboxContext().service);
    return (): VNode =>
      h(
        props.as ?? "span",
        mergeProps(getApi().getItemTextProps({ value: getItem().value }), attrs),
        slots.default?.(),
      );
  },
});

/**
 * Renders the decorative `<span aria-hidden>` mark of an option. It is rendered only inside the
 * selected item, and stays mounted while it leaves until its exit animation finishes. Put your
 * icon inside, or leave it empty for the Tailwind recipe to draw a check.
 */
export const ComboboxItemIndicator = defineComponent({
  name: "KimakComboboxItemIndicator",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const getItem = useItemValue("ComboboxItemIndicator");
    const { service } = useComboboxContext();
    const selected = useSelector(
      service,
      (snapshot) => selectComboboxItemState(snapshot, getItem().value).selected,
    );
    const getApi = useStaticApi(service);
    const presence = usePresence({
      present: () => selected.value,
      forceMount: () => props.forceMount,
    });
    return (): VNode | null => {
      if (!presence.mounted.value) return null;
      return h(
        props.as ?? "span",
        mergeProps(
          getApi().getItemIndicatorProps({ selected: selected.value }),
          { ref: presence.ref },
          attrs,
        ),
        slots.default?.(),
      );
    };
  },
});

/**
 * Renders the message shown while the list holds no items, such as "No results". Put it next to
 * the list, inside the content, not inside the list: a listbox may contain only options and
 * groups. Its text is announced once through the shared live region when it appears. It stays
 * mounted while it leaves until its exit animation finishes.
 */
export const ComboboxEmpty = defineComponent({
  name: "KimakComboboxEmpty",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const getApi = useEmptyApi(useComboboxContext().service);
    const presence = usePresence({
      present: () => getApi().empty,
      forceMount: () => props.forceMount,
    });
    return (): VNode | null => {
      if (!presence.mounted.value) return null;
      return h(
        props.as ?? "div",
        mergeProps(
          getApi().getEmptyProps({ forceMount: props.forceMount }),
          { ref: presence.ref },
          attrs,
        ),
        slots.default?.(),
      );
    };
  },
});

/**
 * Renders the `role="group"` `<div>` that groups related options. It is labelled by the
 * {@link ComboboxLabel} inside it, while one is rendered.
 */
export const ComboboxGroup = defineComponent({
  name: "KimakComboboxGroup",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { service } = useComboboxContext();
    const labelId = createKimakId();
    provide(ComboboxGroupLabelKey, labelId);
    // The group references its label only while the label is in the DOM, so it follows that one
    // fact and not the whole combobox.
    const labelRendered = useSelector(service, (snapshot) => snapshot.context.labels.has(labelId));
    const getApi = useStaticApi(service);
    return (): VNode => {
      void labelRendered.value;
      return h(
        props.as ?? "div",
        mergeProps(getApi().getGroupProps({ labelId }), attrs),
        slots.default?.(),
      );
    };
  },
});

/**
 * Renders the visible name of a group. Inside a {@link ComboboxGroup} it takes the id the group
 * references, so an `id` prop is ignored there; alone it takes its own `id` or a generated one.
 * It is not an option: it cannot be highlighted or chosen.
 */
export const ComboboxLabel = defineComponent({
  name: "KimakComboboxLabel",
  inheritAttrs: false,
  props: {
    ...partProps,
    id: String,
  },
  setup(props, { slots, attrs }) {
    const defaultId = createKimakId();
    const groupLabelId = inject(ComboboxGroupLabelKey, null);
    const getApi = useStaticApi(useComboboxContext().service);
    return (): VNode =>
      h(
        props.as ?? "div",
        mergeProps(getApi().getLabelProps({ id: groupLabelId ?? props.id ?? defaultId }), attrs),
        slots.default?.(),
      );
  },
});

/**
 * Renders the line between two sets of options. It is decoration, hidden from assistive
 * technology (`aria-hidden`): a listbox may contain only options and groups.
 */
export const ComboboxSeparator = defineComponent({
  name: "KimakComboboxSeparator",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const getApi = useStaticApi(useComboboxContext().service);
    return (): VNode =>
      h(props.as ?? "div", mergeProps(getApi().getSeparatorProps(), attrs), slots.default?.());
  },
});
