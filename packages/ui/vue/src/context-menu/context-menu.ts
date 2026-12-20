import { mergeProps } from "@kimak/headless-vue";
import {
  ContextMenuCheckboxItem as ContextMenuCheckboxItemPart,
  ContextMenuContent as ContextMenuContentPart,
  ContextMenuGroup,
  ContextMenuItem as ContextMenuItemPart,
  ContextMenuItemIndicator,
  ContextMenuLabel as ContextMenuLabelPart,
  ContextMenuPortal,
  ContextMenuPositioner,
  ContextMenuRadioGroup,
  ContextMenuRadioItem as ContextMenuRadioItemPart,
  ContextMenuRoot,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent as ContextMenuSubContentPart,
  ContextMenuSubPositioner,
  ContextMenuSubTrigger as ContextMenuSubTriggerPart,
  ContextMenuTrigger,
  type ContextMenuCheckboxItemProps as ContextMenuCheckboxItemPartProps,
  type ContextMenuItemProps as ContextMenuItemPartProps,
  type ContextMenuLabelProps as ContextMenuLabelPartProps,
  type ContextMenuPositionerProps,
  type ContextMenuRadioItemProps as ContextMenuRadioItemPartProps,
  type ContextMenuSubPositionerProps,
  type ContextMenuSubTriggerProps as ContextMenuSubTriggerPartProps,
} from "@kimak/headless-vue/context-menu";
import { defineComponent, h, type PropType, type VNode } from "vue";
import {
  contextMenuItemAttrs,
  contextMenuLabelAttrs,
  contextMenuSubTriggerAttrs,
  type ContextMenuItemVariant,
} from "./context-menu-attrs.js";

export type { ContextMenuRootProps as ContextMenuProps } from "@kimak/headless-vue/context-menu";

/** The `positionerProps` of the content parts: attributes of the positioner element. */
type PositionerProps<T> = Omit<T, "forceMount"> & Record<string, unknown>;

/** Props of {@link ContextMenuContent}. Other attributes go to the content element. */
export interface ContextMenuContentProps {
  /**
   * The portal target.
   * @default document.body
   */
  container?: HTMLElement | null;
  /** Props forwarded to the positioner element that wraps the content. */
  positionerProps?: PositionerProps<ContextMenuPositionerProps>;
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
 * The menu panel with its plumbing: a portal, the positioner, and the `role="menu"` content in
 * one part. Props other than the ones listed go to the content. The content has no trigger to
 * be labelled by, so pass an `aria-label`.
 */
export const ContextMenuContent = defineComponent({
  name: "KimakContextMenuContentSugar",
  inheritAttrs: false,
  props: {
    container: { type: Object as PropType<HTMLElement | null>, default: null },
    positionerProps: Object as PropType<ContextMenuContentProps["positionerProps"]>,
    forceMount: { type: Boolean as PropType<boolean | undefined>, default: undefined },
    as: String,
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(ContextMenuPortal, { container: props.container }, () =>
        h(ContextMenuPositioner, { ...props.positionerProps, forceMount: props.forceMount }, () =>
          h(
            ContextMenuContentPart,
            { ...attrs, as: props.as, forceMount: props.forceMount },
            slots,
          ),
        ),
      );
  },
});

/** Props of {@link ContextMenuItem}: the headless item props plus the look props. */
export interface ContextMenuItemProps extends ContextMenuItemPartProps {
  /**
   * The look, written as `data-variant`. A `data-variant` attribute passed directly wins.
   * `destructive` is for an action that deletes something.
   * @default "default"
   */
  variant?: ContextMenuItemVariant;
  /**
   * Indents the item by the width of the indicator column of a checkbox item or a radio item,
   * written as `data-inset`.
   * @default false
   */
  inset?: boolean;
}

/**
 * One action of the menu. A click, Enter, or Space on it runs your `onClick` and closes the
 * menu. Render it as a link with `as="a"` and an `href`. Put a `ContextMenuShortcut` inside to
 * show its keyboard shortcut.
 */
export const ContextMenuItem = defineComponent({
  name: "KimakContextMenuItemSugar",
  inheritAttrs: false,
  props: {
    variant: String as PropType<ContextMenuItemVariant | undefined>,
    inset: Boolean,
  },
  setup(props, { slots, attrs }) {
    // `disabled`, `as`, `id`, and the other part props travel in `attrs` and are declared by the
    // headless item, which casts them.
    return (): VNode =>
      h(
        ContextMenuItemPart,
        mergeProps(contextMenuItemAttrs({ variant: props.variant, inset: props.inset }), attrs),
        slots,
      );
  },
});

/** Props of {@link ContextMenuCheckboxItem}: the headless checkbox item props. */
export type ContextMenuCheckboxItemProps = ContextMenuCheckboxItemPartProps;

/**
 * An item that toggles an on/off setting, with its check mark: the headless checkbox item with a
 * `ContextMenuItemIndicator` in front of its content. The recipe draws a check, or a dash while
 * the state is `"indeterminate"`. The parent owns the state: pass `checked` and
 * `onCheckedChange`, or use `v-model:checked`.
 */
export const ContextMenuCheckboxItem = defineComponent({
  name: "KimakContextMenuCheckboxItemSugar",
  inheritAttrs: false,
  setup(_props, { slots, attrs }) {
    return (): VNode =>
      h(ContextMenuCheckboxItemPart, attrs, () => [h(ContextMenuItemIndicator), slots.default?.()]);
  },
});

/** Props of {@link ContextMenuRadioItem}: the headless radio item props. */
export type ContextMenuRadioItemProps = ContextMenuRadioItemPartProps;

/**
 * An item that selects one value of its `ContextMenuRadioGroup`, with its mark: the headless
 * radio item with a `ContextMenuItemIndicator` in front of its content. The recipe draws a dot.
 */
export const ContextMenuRadioItem = defineComponent({
  name: "KimakContextMenuRadioItemSugar",
  inheritAttrs: false,
  props: {
    /** The value the item gives the group when it is checked. */
    value: { type: String, required: true },
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(ContextMenuRadioItemPart, { ...attrs, value: props.value }, () => [
        h(ContextMenuItemIndicator),
        slots.default?.(),
      ]);
  },
});

/** Props of {@link ContextMenuLabel}: the headless label props plus `inset`. */
export interface ContextMenuLabelProps extends ContextMenuLabelPartProps {
  /**
   * Indents the label so its text lines up with items that have an indicator, written as
   * `data-inset`.
   * @default false
   */
  inset?: boolean;
}

/** The visible name of a group, or of the menu. Inside a `ContextMenuGroup` it names the group. */
export const ContextMenuLabel = defineComponent({
  name: "KimakContextMenuLabelSugar",
  inheritAttrs: false,
  props: {
    inset: Boolean,
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(
        ContextMenuLabelPart,
        mergeProps(contextMenuLabelAttrs({ inset: props.inset }), attrs),
        slots,
      );
  },
});

/** Props of {@link ContextMenuSubTrigger}: the headless sub trigger props plus `inset`. */
export interface ContextMenuSubTriggerProps extends ContextMenuSubTriggerPartProps {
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
export const ContextMenuSubTrigger = defineComponent({
  name: "KimakContextMenuSubTriggerSugar",
  inheritAttrs: false,
  props: {
    inset: Boolean,
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(
        ContextMenuSubTriggerPart,
        mergeProps(contextMenuSubTriggerAttrs({ inset: props.inset }), attrs),
        slots,
      );
  },
});

/** Props of {@link ContextMenuSubContent}. Other attributes go to the sub content element. */
export interface ContextMenuSubContentProps {
  /**
   * The portal target.
   * @default document.body
   */
  container?: HTMLElement | null;
  /** Props forwarded to the sub positioner element that wraps the content. */
  positionerProps?: PositionerProps<ContextMenuSubPositionerProps>;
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
export const ContextMenuSubContent = defineComponent({
  name: "KimakContextMenuSubContentSugar",
  inheritAttrs: false,
  props: {
    container: { type: Object as PropType<HTMLElement | null>, default: null },
    positionerProps: Object as PropType<ContextMenuSubContentProps["positionerProps"]>,
    forceMount: { type: Boolean as PropType<boolean | undefined>, default: undefined },
    as: String,
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(ContextMenuPortal, { container: props.container }, () =>
        h(
          ContextMenuSubPositioner,
          { ...props.positionerProps, forceMount: props.forceMount },
          () =>
            h(
              ContextMenuSubContentPart,
              { ...attrs, as: props.as, forceMount: props.forceMount },
              slots,
            ),
        ),
      );
  },
});

/**
 * The context menu root: runs the machine and provides it to `ContextMenuTrigger`,
 * `ContextMenuContent`, and the other parts. It renders no element. A copy of the headless
 * `ContextMenuRoot`, so the static members below do not leak onto the headless component.
 *
 * The flat parts (`ContextMenuTrigger`, `ContextMenuContent`, …) are the primary API;
 * `ContextMenu.Trigger` and the other static members are the same components.
 *
 * @example
 * ```ts
 * h(ContextMenu, null, () => [
 *   h(ContextMenuTrigger, { class: "canvas" }, () => "Right click here"),
 *   h(ContextMenuContent, { "aria-label": "Canvas" }, () => [
 *     h(ContextMenuItem, null, () => ["Copy", h(ContextMenuShortcut, null, () => "⌘C")]),
 *     h(ContextMenuSeparator),
 *     h(ContextMenuItem, { variant: "destructive" }, () => "Delete"),
 *   ]),
 * ]);
 * ```
 */
export const ContextMenu = Object.assign(
  { ...ContextMenuRoot, name: "KimakContextMenu" } as typeof ContextMenuRoot,
  {
    /** The headless root. Same as `ContextMenuRoot`. */
    Root: ContextMenuRoot,
    /** The area the menu opens from. Same as `ContextMenuTrigger`. */
    Trigger: ContextMenuTrigger,
    /** The portalled, positioned menu panel. Same as {@link ContextMenuContent}. */
    Content: ContextMenuContent,
    /** A group of items. Same as `ContextMenuGroup`. */
    Group: ContextMenuGroup,
    /** The name of a group. Same as {@link ContextMenuLabel}. */
    Label: ContextMenuLabel,
    /** An action. Same as {@link ContextMenuItem}. */
    Item: ContextMenuItem,
    /** An on/off item with its check mark. Same as {@link ContextMenuCheckboxItem}. */
    CheckboxItem: ContextMenuCheckboxItem,
    /** The group of radio items. Same as `ContextMenuRadioGroup`. */
    RadioGroup: ContextMenuRadioGroup,
    /** A radio item with its mark. Same as {@link ContextMenuRadioItem}. */
    RadioItem: ContextMenuRadioItem,
    /** The line between two sets of items. Same as `ContextMenuSeparator`. */
    Separator: ContextMenuSeparator,
    /** The keyboard shortcut text of an item. Same as `ContextMenuShortcut`. */
    Shortcut: ContextMenuShortcut,
    /** The root of a submenu. Same as `ContextMenuSub`. */
    Sub: ContextMenuSub,
    /** The item that opens a submenu. Same as {@link ContextMenuSubTrigger}. */
    SubTrigger: ContextMenuSubTrigger,
    /** The portalled, positioned submenu panel. Same as {@link ContextMenuSubContent}. */
    SubContent: ContextMenuSubContent,
  },
);

export {
  ContextMenuGroup,
  ContextMenuRadioGroup,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuTrigger,
};
