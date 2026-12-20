import { getDropdownMenuCheckedState, type DropdownMenuCheckedState } from "@kimak/core";
import type {
  DropdownMenuCheckboxItemProps as SpecCheckboxItemProps,
  DropdownMenuItemProps as SpecItemProps,
  DropdownMenuRadioGroupProps as SpecRadioGroupProps,
  DropdownMenuRadioItemProps as SpecRadioItemProps,
} from "@kimak/spec";
import { defineComponent, h, inject, provide, type PropType, type VNode } from "vue";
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
  GroupLabelKey,
  ItemCheckedKey,
  RadioGroupKey,
  useDropdownMenuContext,
  type DropdownMenuRadioGroupContext,
} from "./context.js";
import { useItemApi, useStaticApi, withoutClickWhileDisabled } from "./use-dropdown-menu-api.js";

/**
 * Props of {@link DropdownMenuItem}: `id`, `disabled`, `closeOnSelect`, `textValue`, and the host
 * tag. Other attributes go to the item. Its default tag is `div`.
 */
export interface DropdownMenuItemProps extends PartProps, SpecItemProps {
  /** The element id of the item. Generated when omitted. */
  id?: string;
}

/**
 * Props of {@link DropdownMenuCheckboxItem}: `checked`, `onCheckedChange`, `id`, `disabled`,
 * `closeOnSelect`, `textValue`, and the host tag. Supports `v-model:checked`. Its default tag is
 * `div`.
 */
export interface DropdownMenuCheckboxItemProps extends PartProps, SpecCheckboxItemProps {
  /** The element id of the item. Generated when omitted. */
  id?: string;
}

/**
 * Props of {@link DropdownMenuRadioGroup}: `value`, `onValueChange`, and the host tag. Supports
 * `v-model:value`. Its default tag is `div`.
 */
export interface DropdownMenuRadioGroupProps extends PartProps, SpecRadioGroupProps {}

/**
 * Props of {@link DropdownMenuRadioItem}: `value`, `id`, `disabled`, `closeOnSelect`,
 * `textValue`, and the host tag. Its default tag is `div`.
 */
export interface DropdownMenuRadioItemProps extends PartProps, SpecRadioItemProps {
  /** The element id of the item. Generated when omitted. */
  id?: string;
}

/** Props of {@link DropdownMenuItemIndicator}. Its default tag is `span`. */
export interface DropdownMenuItemIndicatorProps extends PresencePartProps {}

/** Props of {@link DropdownMenuGroup}. Its default tag is `div`. */
export interface DropdownMenuGroupProps extends PartProps {}

/** Props of {@link DropdownMenuLabel}: `id` and the host tag. Its default tag is `div`. */
export interface DropdownMenuLabelProps extends PartProps {
  /** The element id of the label. Ignored inside a group, where the group's id applies. */
  id?: string;
}

/** Props of {@link DropdownMenuSeparator}. Its default tag is `div`. */
export interface DropdownMenuSeparatorProps extends PartProps {}

/** Props of {@link DropdownMenuShortcut}. Its default tag is `span`. */
export interface DropdownMenuShortcutProps extends PartProps {}

const checkedProp = {
  // `Boolean` first, so `<DropdownMenuCheckboxItem checked>` casts to `true`; `default:
  // undefined` keeps an absent `checked` from casting to `false`, so the item can tell.
  type: [Boolean, String] as PropType<DropdownMenuCheckedState | undefined>,
  default: undefined,
};

/**
 * One `role="menuitem"` action of the menu. A click, Enter, or Space on it runs your `onClick`
 * and closes the menu. Render it as a link with `as="a"` and an `href`.
 *
 * It re-renders only when it gains or loses the highlight or when its own props change, so
 * moving the highlight does not re-render the other items. While it is disabled it does not run
 * an `onClick` listener you passed.
 */
export const DropdownMenuItem = defineComponent({
  name: "KimakDropdownMenuItem",
  inheritAttrs: false,
  props: {
    ...partProps,
    id: String,
    disabled: optionalBoolean,
    closeOnSelect: optionalBoolean,
    textValue: String,
  },
  setup(props, { slots, attrs }) {
    const defaultId = createKimakId();
    const getItemId = () => props.id ?? defaultId;
    const getApi = useItemApi(useDropdownMenuContext(), getItemId);
    return (): VNode => {
      const itemProps = mergeProps(
        getApi().getItemProps({
          id: getItemId(),
          disabled: props.disabled,
          closeOnSelect: props.closeOnSelect,
          textValue: props.textValue,
        }),
        withoutClickWhileDisabled(attrs, props.disabled),
      );
      return h(props.as ?? "div", itemProps, slots.default?.());
    };
  },
});

/**
 * One `role="menuitemcheckbox"` item. The parent owns the state: activating the item reports the
 * next state through `onCheckedChange` (or `v-model:checked`) and the item shows `checked`.
 * Unlike a plain item it keeps the menu open, unless `closeOnSelect` is set. Put a
 * `DropdownMenuItemIndicator` inside to show the mark.
 */
export const DropdownMenuCheckboxItem = defineComponent({
  name: "KimakDropdownMenuCheckboxItem",
  inheritAttrs: false,
  props: {
    ...partProps,
    id: String,
    checked: checkedProp,
    onCheckedChange: Function as PropType<(checked: boolean) => void>,
    disabled: optionalBoolean,
    closeOnSelect: optionalBoolean,
    textValue: String,
  },
  emits: {
    "update:checked": (_checked: boolean) => true,
  },
  setup(props, { slots, attrs, emit }) {
    const defaultId = createKimakId();
    const getItemId = () => props.id ?? defaultId;
    const getChecked = (): DropdownMenuCheckedState => props.checked ?? false;
    const getApi = useItemApi(useDropdownMenuContext(), getItemId);
    provide(ItemCheckedKey, getChecked);
    return (): VNode => {
      const itemProps = mergeProps(
        getApi().getCheckboxItemProps({
          id: getItemId(),
          checked: getChecked(),
          onCheckedChange: (next) => {
            emit("update:checked", next);
            props.onCheckedChange?.(next);
          },
          disabled: props.disabled,
          closeOnSelect: props.closeOnSelect,
          textValue: props.textValue,
        }),
        withoutClickWhileDisabled(attrs, props.disabled),
      );
      return h(props.as ?? "div", itemProps, slots.default?.());
    };
  },
});

/**
 * The `role="group"` element around radio items. The parent owns the state: the radio item whose
 * `value` equals `value` is checked, and activating another one reports its value through
 * `onValueChange` (or `v-model:value`). Name the group with a `DropdownMenuLabel` inside a
 * `DropdownMenuGroup`, or with `aria-label`.
 */
export const DropdownMenuRadioGroup = defineComponent({
  name: "KimakDropdownMenuRadioGroup",
  inheritAttrs: false,
  props: {
    ...partProps,
    value: String,
    onValueChange: Function as PropType<(value: string) => void>,
  },
  emits: {
    "update:value": (_value: string) => true,
  },
  setup(props, { slots, attrs, emit }) {
    const getApi = useStaticApi(useDropdownMenuContext());
    // A getter and a callback that never change identity, so the radio items follow `value` only:
    // a parent that passes an inline `onValueChange` does not re-render them.
    const group: DropdownMenuRadioGroupContext = {
      getValue: () => props.value,
      onValueChange: (next) => {
        emit("update:value", next);
        props.onValueChange?.(next);
      },
    };
    provide(RadioGroupKey, group);
    return (): VNode =>
      h(props.as ?? "div", mergeProps(getApi().getRadioGroupProps(), attrs), slots.default?.());
  },
});

/**
 * One `role="menuitemradio"` item of a {@link DropdownMenuRadioGroup}. It is checked while the
 * group's value equals its own `value`, and keeps the menu open when activated unless
 * `closeOnSelect` is set. Put a `DropdownMenuItemIndicator` inside to show the mark.
 */
export const DropdownMenuRadioItem = defineComponent({
  name: "KimakDropdownMenuRadioItem",
  inheritAttrs: false,
  props: {
    ...partProps,
    id: String,
    value: { type: String, required: true },
    disabled: optionalBoolean,
    closeOnSelect: optionalBoolean,
    textValue: String,
  },
  setup(props, { slots, attrs }) {
    const group = inject(RadioGroupKey, null);
    if (!group) {
      throw new Error("[kimak] DropdownMenuRadioItem must be wrapped in DropdownMenuRadioGroup");
    }
    const defaultId = createKimakId();
    const getItemId = () => props.id ?? defaultId;
    const getApi = useItemApi(useDropdownMenuContext(), getItemId);
    provide(ItemCheckedKey, () => {
      const value = group.getValue();
      return value !== undefined && value === props.value;
    });
    return (): VNode => {
      const itemProps = mergeProps(
        getApi().getRadioItemProps({
          id: getItemId(),
          value: props.value,
          groupValue: group.getValue(),
          onValueChange: group.onValueChange,
          disabled: props.disabled,
          closeOnSelect: props.closeOnSelect,
          textValue: props.textValue,
        }),
        withoutClickWhileDisabled(attrs, props.disabled),
      );
      return h(props.as ?? "div", itemProps, slots.default?.());
    };
  },
});

/**
 * The decorative `<span aria-hidden>` mark of a checkbox item or a radio item. It is rendered
 * only while the item is checked or indeterminate, and stays mounted while it leaves until its
 * exit animation finishes. Its `data-state` follows the item's.
 */
export const DropdownMenuItemIndicator = defineComponent({
  name: "KimakDropdownMenuItemIndicator",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const getChecked = inject(ItemCheckedKey, null);
    if (!getChecked) {
      throw new Error(
        "[kimak] DropdownMenuItemIndicator must be wrapped in DropdownMenuCheckboxItem or DropdownMenuRadioItem",
      );
    }
    const getApi = useStaticApi(useDropdownMenuContext());
    const presence = usePresence({
      present: () => getDropdownMenuCheckedState(getChecked()) !== "unchecked",
      forceMount: () => props.forceMount,
    });
    return (): VNode | null => {
      if (!presence.mounted.value) return null;
      return h(
        props.as ?? "span",
        mergeProps(
          getApi().getItemIndicatorProps({ checked: getChecked() }),
          { ref: presence.ref },
          attrs,
        ),
        slots.default?.(),
      );
    };
  },
});

/**
 * The `role="group"` element that groups related items. It is labelled by the
 * {@link DropdownMenuLabel} inside it, while one is rendered.
 */
export const DropdownMenuGroup = defineComponent({
  name: "KimakDropdownMenuGroup",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const context = useDropdownMenuContext();
    const labelId = createKimakId();
    provide(GroupLabelKey, labelId);
    // The group references its label only while the label is in the DOM, so it follows that one
    // fact and not the whole menu.
    const labelRendered = useSelector(context.service, (snapshot) =>
      snapshot.context.labels.has(labelId),
    );
    const getApi = useStaticApi(context);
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
 * The visible name of a group. Inside a {@link DropdownMenuGroup} it takes the id the group
 * references, so an `id` prop is ignored there; alone it takes its own `id` or a generated one.
 * It is not an item: it cannot be highlighted or focused.
 */
export const DropdownMenuLabel = defineComponent({
  name: "KimakDropdownMenuLabel",
  inheritAttrs: false,
  props: {
    ...partProps,
    id: String,
  },
  setup(props, { slots, attrs }) {
    const defaultId = createKimakId();
    const groupLabelId = inject(GroupLabelKey, null);
    const getApi = useStaticApi(useDropdownMenuContext());
    return (): VNode =>
      h(
        props.as ?? "div",
        mergeProps(getApi().getLabelProps({ id: groupLabelId ?? props.id ?? defaultId }), attrs),
        slots.default?.(),
      );
  },
});

/** The `role="separator"` line between two sets of items. */
export const DropdownMenuSeparator = defineComponent({
  name: "KimakDropdownMenuSeparator",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const getApi = useStaticApi(useDropdownMenuContext());
    return (): VNode =>
      h(props.as ?? "div", mergeProps(getApi().getSeparatorProps(), attrs), slots.default?.());
  },
});

/**
 * The `<span>` that shows the keyboard shortcut of the item it is in, such as `⌘K`. It is
 * decorative text: the menu does not bind the shortcut.
 */
export const DropdownMenuShortcut = defineComponent({
  name: "KimakDropdownMenuShortcut",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { getVariant } = useDropdownMenuContext();
    return (): VNode =>
      h(
        props.as ?? "span",
        mergeProps(getVariant().anatomy.shortcut.attrs(), attrs),
        slots.default?.(),
      );
  },
});
