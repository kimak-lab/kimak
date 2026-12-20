import { mergeProps } from "@kimak/headless-vue";
import {
  DropdownMenuArrow,
  DropdownMenuCheckboxItem as DropdownMenuCheckboxItemPart,
  DropdownMenuContent as DropdownMenuContentPart,
  DropdownMenuGroup,
  DropdownMenuItem as DropdownMenuItemPart,
  DropdownMenuItemIndicator,
  DropdownMenuLabel as DropdownMenuLabelPart,
  DropdownMenuPortal,
  DropdownMenuPositioner,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem as DropdownMenuRadioItemPart,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent as DropdownMenuSubContentPart,
  DropdownMenuSubPositioner,
  DropdownMenuSubTrigger as DropdownMenuSubTriggerPart,
  DropdownMenuTrigger,
  type DropdownMenuCheckboxItemProps as DropdownMenuCheckboxItemPartProps,
  type DropdownMenuItemProps as DropdownMenuItemPartProps,
  type DropdownMenuLabelProps as DropdownMenuLabelPartProps,
  type DropdownMenuPositionerProps,
  type DropdownMenuRadioItemProps as DropdownMenuRadioItemPartProps,
  type DropdownMenuSubPositionerProps,
  type DropdownMenuSubTriggerProps as DropdownMenuSubTriggerPartProps,
} from "@kimak/headless-vue/dropdown-menu";
import { defineComponent, h, type PropType, type VNode } from "vue";
import {
  dropdownMenuItemAttrs,
  dropdownMenuLabelAttrs,
  dropdownMenuSubTriggerAttrs,
  type DropdownMenuItemVariant,
} from "./dropdown-menu-attrs.js";

export type { DropdownMenuRootProps as DropdownMenuProps } from "@kimak/headless-vue/dropdown-menu";

/** The `positionerProps` of the content parts: attributes of the positioner element. */
type PositionerProps<T> = Omit<T, "forceMount"> & Record<string, unknown>;

/** Props of {@link DropdownMenuContent}. Other attributes go to the content element. */
export interface DropdownMenuContentProps {
  /**
   * The portal target.
   * @default document.body
   */
  container?: HTMLElement | null;
  /**
   * Renders an arrow that points at the trigger. It sits in the positioner next to the content,
   * so the content's own scrolling does not clip it.
   * @default false
   */
  showArrow?: boolean;
  /** Props forwarded to the positioner element that wraps the content. */
  positionerProps?: PositionerProps<DropdownMenuPositionerProps>;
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
 * The menu panel with its plumbing: a portal, the positioner, the `role="menu"` content, and an
 * arrow when `showArrow` is set, in one part. Props other than the ones listed go to the content.
 */
export const DropdownMenuContent = defineComponent({
  name: "KimakDropdownMenuContentSugar",
  inheritAttrs: false,
  props: {
    container: { type: Object as PropType<HTMLElement | null>, default: null },
    showArrow: { type: Boolean, default: false },
    positionerProps: Object as PropType<DropdownMenuContentProps["positionerProps"]>,
    forceMount: { type: Boolean as PropType<boolean | undefined>, default: undefined },
    as: String,
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(DropdownMenuPortal, { container: props.container }, () =>
        h(
          DropdownMenuPositioner,
          { ...props.positionerProps, forceMount: props.forceMount },
          () => [
            h(
              DropdownMenuContentPart,
              { ...attrs, as: props.as, forceMount: props.forceMount },
              slots,
            ),
            props.showArrow ? h(DropdownMenuArrow) : null,
          ],
        ),
      );
  },
});

/** Props of {@link DropdownMenuItem}: the headless item props plus the look props. */
export interface DropdownMenuItemProps extends DropdownMenuItemPartProps {
  /**
   * The look, written as `data-variant`. A `data-variant` attribute passed directly wins.
   * `destructive` is for an action that deletes something.
   * @default "default"
   */
  variant?: DropdownMenuItemVariant;
  /**
   * Indents the item by the width of the indicator column of a checkbox item or a radio item,
   * written as `data-inset`.
   * @default false
   */
  inset?: boolean;
}

/**
 * One action of the menu. A click, Enter, or Space on it runs your `onClick` and closes the
 * menu. Render it as a link with `as="a"` and an `href`. Put a `DropdownMenuShortcut` inside to
 * show its keyboard shortcut.
 */
export const DropdownMenuItem = defineComponent({
  name: "KimakDropdownMenuItemSugar",
  inheritAttrs: false,
  props: {
    variant: String as PropType<DropdownMenuItemVariant | undefined>,
    inset: Boolean,
  },
  setup(props, { slots, attrs }) {
    // `disabled`, `as`, `id`, and the other part props travel in `attrs` and are declared by the
    // headless item, which casts them.
    return (): VNode =>
      h(
        DropdownMenuItemPart,
        mergeProps(dropdownMenuItemAttrs({ variant: props.variant, inset: props.inset }), attrs),
        slots,
      );
  },
});

/** Props of {@link DropdownMenuCheckboxItem}: the headless checkbox item props. */
export type DropdownMenuCheckboxItemProps = DropdownMenuCheckboxItemPartProps;

/**
 * An item that toggles an on/off setting, with its check mark: the headless checkbox item with a
 * `DropdownMenuItemIndicator` in front of its content. The recipe draws a check, or a dash while
 * the state is `"indeterminate"`. The parent owns the state: pass `checked` and
 * `onCheckedChange`, or use `v-model:checked`.
 */
export const DropdownMenuCheckboxItem = defineComponent({
  name: "KimakDropdownMenuCheckboxItemSugar",
  inheritAttrs: false,
  setup(_props, { slots, attrs }) {
    return (): VNode =>
      h(DropdownMenuCheckboxItemPart, attrs, () => [
        h(DropdownMenuItemIndicator),
        slots.default?.(),
      ]);
  },
});

/** Props of {@link DropdownMenuRadioItem}: the headless radio item props. */
export type DropdownMenuRadioItemProps = DropdownMenuRadioItemPartProps;

/**
 * An item that selects one value of its `DropdownMenuRadioGroup`, with its mark: the headless
 * radio item with a `DropdownMenuItemIndicator` in front of its content. The recipe draws a dot.
 */
export const DropdownMenuRadioItem = defineComponent({
  name: "KimakDropdownMenuRadioItemSugar",
  inheritAttrs: false,
  props: {
    /** The value the item gives the group when it is checked. */
    value: { type: String, required: true },
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(DropdownMenuRadioItemPart, { ...attrs, value: props.value }, () => [
        h(DropdownMenuItemIndicator),
        slots.default?.(),
      ]);
  },
});

/** Props of {@link DropdownMenuLabel}: the headless label props plus `inset`. */
export interface DropdownMenuLabelProps extends DropdownMenuLabelPartProps {
  /**
   * Indents the label so its text lines up with items that have an indicator, written as
   * `data-inset`.
   * @default false
   */
  inset?: boolean;
}

/** The visible name of a group, or of the menu. Inside a `DropdownMenuGroup` it names the group. */
export const DropdownMenuLabel = defineComponent({
  name: "KimakDropdownMenuLabelSugar",
  inheritAttrs: false,
  props: {
    inset: Boolean,
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(
        DropdownMenuLabelPart,
        mergeProps(dropdownMenuLabelAttrs({ inset: props.inset }), attrs),
        slots,
      );
  },
});

/** Props of {@link DropdownMenuSubTrigger}: the headless sub trigger props plus `inset`. */
export interface DropdownMenuSubTriggerProps extends DropdownMenuSubTriggerPartProps {
  /**
   * Indents the sub trigger so its text lines up with items that have an indicator, written as
   * `data-inset`.
   * @default false
   */
  inset?: boolean;
}

/**
 * The item that opens a submenu. The recipe draws a chevron at its end that points toward the
 * submenu, also in right-to-left text.
 */
export const DropdownMenuSubTrigger = defineComponent({
  name: "KimakDropdownMenuSubTriggerSugar",
  inheritAttrs: false,
  props: {
    inset: Boolean,
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(
        DropdownMenuSubTriggerPart,
        mergeProps(dropdownMenuSubTriggerAttrs({ inset: props.inset }), attrs),
        slots,
      );
  },
});

/** Props of {@link DropdownMenuSubContent}. Other attributes go to the sub content element. */
export interface DropdownMenuSubContentProps {
  /**
   * The portal target.
   * @default document.body
   */
  container?: HTMLElement | null;
  /** Props forwarded to the sub positioner element that wraps the content. */
  positionerProps?: PositionerProps<DropdownMenuSubPositionerProps>;
  /**
   * Keep the sub positioner and sub content mounted while the submenu is closed.
   * @default false
   */
  forceMount?: boolean;
  /**
   * Host tag of the sub content element.
   * @default "div"
   */
  as?: string;
}

/**
 * The submenu panel with its plumbing: a portal, the sub positioner, and the `role="menu"` sub
 * content in one part. Props other than the ones listed go to the sub content.
 */
export const DropdownMenuSubContent = defineComponent({
  name: "KimakDropdownMenuSubContentSugar",
  inheritAttrs: false,
  props: {
    container: { type: Object as PropType<HTMLElement | null>, default: null },
    positionerProps: Object as PropType<DropdownMenuSubContentProps["positionerProps"]>,
    forceMount: { type: Boolean as PropType<boolean | undefined>, default: undefined },
    as: String,
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(DropdownMenuPortal, { container: props.container }, () =>
        h(
          DropdownMenuSubPositioner,
          { ...props.positionerProps, forceMount: props.forceMount },
          () =>
            h(
              DropdownMenuSubContentPart,
              { ...attrs, as: props.as, forceMount: props.forceMount },
              slots,
            ),
        ),
      );
  },
});

/**
 * The dropdown menu root: owns the open state and provides it to `DropdownMenuTrigger`,
 * `DropdownMenuContent`, and the other parts. Supports `v-model:open`. It renders no element. A
 * copy of the headless `DropdownMenuRoot`, so the static members below do not leak onto the
 * headless component.
 *
 * The flat parts (`DropdownMenuTrigger`, `DropdownMenuContent`, …) are the primary API;
 * `DropdownMenu.Trigger` and the other static members are the same components.
 *
 * @example
 * ```ts
 * h(DropdownMenu, null, () => [
 *   h(DropdownMenuTrigger, null, () => "Actions"),
 *   h(DropdownMenuContent, null, () => [
 *     h(DropdownMenuLabel, null, () => "Edit"),
 *     h(DropdownMenuItem, null, () => ["Copy", h(DropdownMenuShortcut, null, () => "⌘C")]),
 *     h(DropdownMenuSeparator),
 *     h(DropdownMenuItem, { variant: "destructive" }, () => "Delete"),
 *   ]),
 * ]);
 * ```
 */
export const DropdownMenu = Object.assign(
  { ...DropdownMenuRoot, name: "KimakDropdownMenu" } as typeof DropdownMenuRoot,
  {
    /** The headless root. Same as `DropdownMenuRoot`. */
    Root: DropdownMenuRoot,
    /** The trigger button. Same as `DropdownMenuTrigger`. */
    Trigger: DropdownMenuTrigger,
    /** The portalled, positioned menu panel. Same as {@link DropdownMenuContent}. */
    Content: DropdownMenuContent,
    /** A group of items. Same as `DropdownMenuGroup`. */
    Group: DropdownMenuGroup,
    /** The name of a group. Same as {@link DropdownMenuLabel}. */
    Label: DropdownMenuLabel,
    /** An action. Same as {@link DropdownMenuItem}. */
    Item: DropdownMenuItem,
    /** An on/off item with its check mark. Same as {@link DropdownMenuCheckboxItem}. */
    CheckboxItem: DropdownMenuCheckboxItem,
    /** The group of radio items. Same as `DropdownMenuRadioGroup`. */
    RadioGroup: DropdownMenuRadioGroup,
    /** A radio item with its mark. Same as {@link DropdownMenuRadioItem}. */
    RadioItem: DropdownMenuRadioItem,
    /** The line between two sets of items. Same as `DropdownMenuSeparator`. */
    Separator: DropdownMenuSeparator,
    /** The keyboard shortcut text of an item. Same as `DropdownMenuShortcut`. */
    Shortcut: DropdownMenuShortcut,
    /** The root of a submenu. Same as `DropdownMenuSub`. */
    Sub: DropdownMenuSub,
    /** The item that opens a submenu. Same as {@link DropdownMenuSubTrigger}. */
    SubTrigger: DropdownMenuSubTrigger,
    /** The portalled, positioned submenu panel. Same as {@link DropdownMenuSubContent}. */
    SubContent: DropdownMenuSubContent,
  },
);

export {
  DropdownMenuGroup,
  DropdownMenuRadioGroup,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuTrigger,
};
