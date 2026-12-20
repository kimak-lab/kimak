import {
  contextMenuVariant,
  type ContextMenuProps as CoreContextMenuProps,
  type Direction,
} from "@kimak/core";
import type { ContextMenuTriggerProps as SpecTriggerProps } from "@kimak/spec";
import { defineComponent, h, type PropType, type VNode } from "vue";
import {
  DropdownMenuContent,
  DropdownMenuPortal,
  DropdownMenuPositioner,
  DropdownMenuRoot,
  type DropdownMenuContentProps,
  type DropdownMenuPortalProps,
  type DropdownMenuPositionerProps,
} from "../dropdown-menu/dropdown-menu.js";
import { mergeProps } from "../merge-props.js";
import { optionalBoolean, partProps, presencePartProps, type PartProps } from "../part.js";
import { useContextMenuContext } from "./context.js";
import { useContextMenuTriggerApi } from "./use-context-menu-api.js";

// The context menu is the dropdown menu machine and the dropdown menu parts under another
// variant. Only the root and the area are written here; every other part checks that it is
// inside a context menu, so its error names the context menu, and forwards to its dropdown menu
// part, which reads the variant from the root. The attributes (and with them the `update:*`
// listeners of `v-model`) pass on untouched, so each listener runs once.

/**
 * Props of {@link ContextMenuRoot}: the context menu machine props (`modal`, `onOpenChange`, …).
 * There is no `open`, so no `v-model:open`: the menu opens at a point, which a boolean cannot
 * say.
 */
export interface ContextMenuRootProps extends CoreContextMenuProps {}

/** Props of {@link ContextMenuTrigger}: `disabled` and the host tag. Its default tag is `div`. */
export interface ContextMenuTriggerProps extends PartProps, SpecTriggerProps {}

/** Props of {@link ContextMenuPortal}. */
export interface ContextMenuPortalProps extends DropdownMenuPortalProps {}

/** Props of {@link ContextMenuPositioner}. Its default tag is `div`. */
export interface ContextMenuPositionerProps extends DropdownMenuPositionerProps {}

/** Props of {@link ContextMenuContent}. Its default tag is `div`. */
export interface ContextMenuContentProps extends DropdownMenuContentProps {}

/**
 * Runs the context menu machine and provides it to the parts. Renders no element and does not
 * follow the snapshot, so it does not re-render when the menu opens, closes, or moves or when
 * the highlight moves; the parts do.
 *
 * It is the dropdown menu under the context menu variant: the menu opens at the pointer, with
 * its top start corner on it. It declares only the machine props of the spec, so an `open`, a
 * `side`, or an `align` passed from untyped code is dropped. A `ContextMenuSub` inside creates
 * the machine of a submenu.
 */
export const ContextMenuRoot = defineComponent({
  name: "KimakContextMenuRoot",
  inheritAttrs: false,
  props: {
    id: String,
    ids: Object as PropType<CoreContextMenuProps["ids"]>,
    dir: String as PropType<Direction>,
    modal: optionalBoolean,
    collisionPadding: Number,
    loopFocus: optionalBoolean,
    closeOnEscape: optionalBoolean,
    closeOnInteractOutside: optionalBoolean,
    onOpenChange: Function as PropType<CoreContextMenuProps["onOpenChange"]>,
    getRootNode: Function as PropType<CoreContextMenuProps["getRootNode"]>,
  },
  setup(props, { slots }) {
    return (): VNode => h(DropdownMenuRoot, { ...props, variant: contextMenuVariant }, slots);
  },
});

/**
 * The `<div>` that marks the area the menu opens from. A right click, the context menu key,
 * Shift+F10, or a long press with a touch or a pen on it opens the menu at the pointer and
 * replaces the browser's own menu there. The area has no ARIA attributes and is not focusable.
 * A right click on it while the menu is open moves the menu. Your own `contextmenu` listener
 * runs too. With `as` it renders another element.
 */
export const ContextMenuTrigger = defineComponent({
  name: "KimakContextMenuTrigger",
  inheritAttrs: false,
  props: {
    ...partProps,
    disabled: optionalBoolean,
  },
  setup(props, { slots, attrs }) {
    const getApi = useContextMenuTriggerApi(useContextMenuContext());
    return (): VNode =>
      h(
        props.as ?? "div",
        mergeProps(getApi().getTriggerProps({ disabled: props.disabled }), attrs),
        slots.default?.(),
      );
  },
});

/**
 * Renders its children into `container` (`document.body` by default), so the menu escapes
 * clipping and stacking ancestors. Renders nothing on the server and in the first client render.
 */
export const ContextMenuPortal = defineComponent({
  name: "KimakContextMenuPortal",
  props: {
    container: {
      type: Object as PropType<HTMLElement | null>,
      default: null,
    },
  },
  setup(props, { slots }) {
    useContextMenuContext();
    return (): VNode => h(DropdownMenuPortal, { container: props.container }, slots);
  },
});

/**
 * The fixed-position wrapper that places the content with its top start corner at the point the
 * menu was opened at. While open it runs the context menu effects (positioning, dismissal,
 * focus, and for a modal menu the scroll lock and the inert page); it stays mounted while
 * closing until the exit animations of its subtree finish.
 */
export const ContextMenuPositioner = defineComponent({
  name: "KimakContextMenuPositioner",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    useContextMenuContext();
    return (): VNode =>
      h(DropdownMenuPositioner, { ...attrs, as: props.as, forceMount: props.forceMount }, slots);
  },
});

/**
 * The `role="menu"` panel. It has no trigger to be labelled by: pass an `aria-label`. Its
 * handlers move the highlight with the arrow keys, Home, End, and typeahead, activate the
 * highlighted item, and close the menu on Tab. It stays mounted while closing until its exit
 * animation finishes.
 */
export const ContextMenuContent = defineComponent({
  name: "KimakContextMenuContent",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    useContextMenuContext();
    return (): VNode =>
      h(DropdownMenuContent, { ...attrs, as: props.as, forceMount: props.forceMount }, slots);
  },
});
