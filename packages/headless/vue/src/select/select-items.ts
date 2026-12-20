import { selectSelectItemState } from "@kimak/core";
import type { SelectItemProps as SpecItemProps } from "@kimak/spec";
import { defineComponent, h, inject, provide, type VNode } from "vue";
import { createKimakId } from "../create-id.js";
import { mergeProps } from "../merge-props.js";
import {
  optionalBoolean,
  partProps,
  presencePartProps,
  type PartProps,
  type PresencePartProps,
} from "../part.js";
import { usePresence } from "../use-presence.js";
import { useSelector } from "../use-selector.js";
import {
  SelectGroupLabelKey,
  SelectItemKey,
  useSelectContext,
  type SelectItemValue,
} from "./context.js";
import { useItemApi, useStaticApi, withoutClickWhileDisabled } from "./use-select-api.js";

/**
 * Props of {@link SelectItem}: `value`, `disabled`, `textValue`, and the host tag. Other
 * attributes go to the item. Its default tag is `div`.
 */
export interface SelectItemProps extends PartProps, SpecItemProps {}

/** Props of {@link SelectItemText}. Its default tag is `span`. */
export interface SelectItemTextProps extends PartProps {}

/** Props of {@link SelectItemIndicator}. Its default tag is `span`. */
export interface SelectItemIndicatorProps extends PresencePartProps {}

/** Props of {@link SelectGroup}. Its default tag is `div`. */
export interface SelectGroupProps extends PartProps {}

/** Props of {@link SelectLabel}: `id` and the host tag. Its default tag is `div`. */
export interface SelectLabelProps extends PartProps {
  /** The element id of the label. Ignored inside a group, where the group's id applies. */
  id?: string;
}

/** Props of {@link SelectSeparator}. Its default tag is `div`. */
export interface SelectSeparatorProps extends PartProps {}

function useItemValue(part: string): () => SelectItemValue {
  const getItem = inject(SelectItemKey, null);
  if (!getItem) throw new Error(`[kimak] ${part} must be wrapped in SelectItem`);
  return getItem;
}

/**
 * Renders one `role="option"` of the list. A click, Enter, or Space on it selects its value and
 * closes the list. Put a `SelectItemText` inside it to name the option, and a
 * `SelectItemIndicator` to mark the selected one.
 *
 * It re-renders only when it gains or loses the highlight or the selection, or when its own
 * props change, so moving the highlight does not re-render the other items. While it is disabled
 * it does not run an `onClick` listener you passed.
 */
export const SelectItem = defineComponent({
  name: "KimakSelectItem",
  inheritAttrs: false,
  props: {
    ...partProps,
    value: { type: String, required: true },
    disabled: optionalBoolean,
    textValue: String,
  },
  setup(props, { slots, attrs }) {
    const { service } = useSelectContext();
    const getApi = useItemApi(service, () => props.value);
    provide(SelectItemKey, () => ({ value: props.value }));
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
 * Renders the `<span>` that holds the label of an option. It is the text the trigger shows while
 * the option is selected and the text typeahead matches, so put icons and badges outside it.
 */
export const SelectItemText = defineComponent({
  name: "KimakSelectItemText",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const getItem = useItemValue("SelectItemText");
    const getApi = useStaticApi(useSelectContext().service);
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
export const SelectItemIndicator = defineComponent({
  name: "KimakSelectItemIndicator",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const getItem = useItemValue("SelectItemIndicator");
    const { service } = useSelectContext();
    const selected = useSelector(
      service,
      (snapshot) => selectSelectItemState(snapshot, getItem().value).selected,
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
 * Renders the `role="group"` `<div>` that groups related options. It is labelled by the
 * {@link SelectLabel} inside it, while one is rendered.
 */
export const SelectGroup = defineComponent({
  name: "KimakSelectGroup",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { service } = useSelectContext();
    const labelId = createKimakId();
    provide(SelectGroupLabelKey, labelId);
    // The group references its label only while the label is in the DOM, so it follows that one
    // fact and not the whole select.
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
 * Renders the visible name of a group. Inside a {@link SelectGroup} it takes the id the group
 * references, so an `id` prop is ignored there; alone it takes its own `id` or a generated one.
 * It is not an option: it cannot be highlighted or chosen.
 */
export const SelectLabel = defineComponent({
  name: "KimakSelectLabel",
  inheritAttrs: false,
  props: {
    ...partProps,
    id: String,
  },
  setup(props, { slots, attrs }) {
    const defaultId = createKimakId();
    const groupLabelId = inject(SelectGroupLabelKey, null);
    const getApi = useStaticApi(useSelectContext().service);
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
export const SelectSeparator = defineComponent({
  name: "KimakSelectSeparator",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const getApi = useStaticApi(useSelectContext().service);
    return (): VNode =>
      h(props.as ?? "div", mergeProps(getApi().getSeparatorProps(), attrs), slots.default?.());
  },
});
