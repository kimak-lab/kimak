import { getDropdownMenuParent } from "@kimak/core";
import type { DropdownMenuSubEvents } from "@kimak/spec";
import { defineComponent, h, type PropType, type VNode } from "vue";
import {
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubPositioner,
  DropdownMenuSubTrigger,
  type DropdownMenuSubContentProps,
  type DropdownMenuSubPositionerProps,
  type DropdownMenuSubProps,
  type DropdownMenuSubTriggerProps,
} from "../dropdown-menu/dropdown-menu-sub.js";
import { optionalBoolean, partProps, presencePartProps } from "../part.js";
import { useContextMenuContext } from "./context.js";

/** Throws when the part is not inside a `ContextMenuSub`: the service it reads is the root's. */
function assertInSub(part: string): void {
  if (!getDropdownMenuParent(useContextMenuContext().service)) {
    throw new Error(`[kimak] ${part} must be wrapped in ContextMenuSub`);
  }
}

/**
 * Props of {@link ContextMenuSub}: the machine props of a submenu (`open`, `defaultOpen`,
 * `onOpenChange`, `sideOffset`, `alignOffset`, `collisionPadding`, `loopFocus`). Supports
 * `v-model:open`.
 */
export interface ContextMenuSubProps extends DropdownMenuSubProps {}

/**
 * Runs the machine of a submenu and provides it to the parts inside as their menu, linked to the
 * menu around it. Renders no element. Put a `ContextMenuSubTrigger` and a `ContextMenuSubContent`
 * inside, in a menu content or in another submenu's content. The submenu takes the `dir` of the
 * menu around it; its `modal`, `closeOnEscape`, and `closeOnInteractOutside` are the root's.
 * Supports `v-model:open` next to `onOpenChange`.
 */
export const ContextMenuSub = defineComponent({
  name: "KimakContextMenuSub",
  inheritAttrs: false,
  props: {
    open: optionalBoolean,
    defaultOpen: optionalBoolean,
    onOpenChange: Function as PropType<DropdownMenuSubEvents["onOpenChange"]>,
    sideOffset: Number,
    alignOffset: Number,
    collisionPadding: Number,
    loopFocus: optionalBoolean,
  },
  setup(props, { slots, attrs }) {
    useContextMenuContext();
    return (): VNode => h(DropdownMenuSub, { ...attrs, ...props }, slots);
  },
});

/**
 * Props of {@link ContextMenuSubTrigger}: `disabled`, `textValue`, and the host tag. Its default
 * tag is `div`.
 */
export interface ContextMenuSubTriggerProps extends DropdownMenuSubTriggerProps {}

/**
 * The `role="menuitem"` that opens a submenu. It is an item of the menu around the submenu and
 * the trigger of the submenu: the arrow key that points toward it, Enter, and Space open it, the
 * pointer opens it after a short rest, and a click opens it at once.
 */
export const ContextMenuSubTrigger = defineComponent({
  name: "KimakContextMenuSubTrigger",
  inheritAttrs: false,
  props: {
    ...partProps,
    disabled: optionalBoolean,
    textValue: String,
  },
  setup(props, { slots, attrs }) {
    assertInSub("ContextMenuSubTrigger");
    return (): VNode => h(DropdownMenuSubTrigger, { ...attrs, ...props }, slots);
  },
});

/** Props of {@link ContextMenuSubPositioner}. Its default tag is `div`. */
export interface ContextMenuSubPositionerProps extends DropdownMenuSubPositionerProps {}

/**
 * The fixed-position wrapper that places the submenu on the inline-end side of its sub trigger.
 * While the submenu is open it runs the context menu effects for it (positioning, dismissal,
 * focus); it stays mounted while closing until the exit animations of its subtree finish.
 */
export const ContextMenuSubPositioner = defineComponent({
  name: "KimakContextMenuSubPositioner",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    assertInSub("ContextMenuSubPositioner");
    return (): VNode =>
      h(DropdownMenuSubPositioner, { ...attrs, as: props.as, forceMount: props.forceMount }, slots);
  },
});

/** Props of {@link ContextMenuSubContent}. Its default tag is `div`. */
export interface ContextMenuSubContentProps extends DropdownMenuSubContentProps {}

/**
 * The `role="menu"` panel of a submenu, labelled by its sub trigger. Focus moves into it when it
 * is opened with the keyboard. It stays mounted while closing until its exit animation finishes.
 */
export const ContextMenuSubContent = defineComponent({
  name: "KimakContextMenuSubContent",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    assertInSub("ContextMenuSubContent");
    return (): VNode =>
      h(DropdownMenuSubContent, { ...attrs, as: props.as, forceMount: props.forceMount }, slots);
  },
});
