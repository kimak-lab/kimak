"use client";

import { getDropdownMenuParent } from "@kimak/core";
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
import { useContextMenuService } from "./context.js";

/** Throws when the part is not inside a `ContextMenuSub`: the service it reads is the root's. */
function useSubService(part: string): void {
  if (!getDropdownMenuParent(useContextMenuService())) {
    throw new Error(`[kimak] ${part} must be wrapped in ContextMenuSub`);
  }
}

/**
 * Props of {@link ContextMenuSub}: the machine props of a submenu (`open`, `defaultOpen`,
 * `onOpenChange`, `sideOffset`, `alignOffset`, `collisionPadding`, `loopFocus`) and the parts.
 */
export type ContextMenuSubProps = DropdownMenuSubProps;

/**
 * Runs the machine of a submenu and provides it to the parts inside as their menu, linked to the
 * menu around it. Renders no DOM. Put a `ContextMenuSubTrigger` and a `ContextMenuSubContent`
 * inside, in a menu content or in another submenu's content. The submenu takes the `dir` of the
 * menu around it; its `modal`, `closeOnEscape`, and `closeOnInteractOutside` are the root's.
 */
export function ContextMenuSub(props: ContextMenuSubProps) {
  useContextMenuService();
  return <DropdownMenuSub {...props} />;
}

/**
 * Props of {@link ContextMenuSubTrigger}: `disabled`, `textValue`, the native `<div>`
 * attributes, and `render`.
 */
export type ContextMenuSubTriggerProps = DropdownMenuSubTriggerProps;

/**
 * Renders the `role="menuitem"` that opens a submenu. It is an item of the menu around the
 * submenu and the trigger of the submenu: the arrow key that points toward it, Enter, and Space
 * open it, the pointer opens it after a short rest, and a click opens it at once.
 */
export function ContextMenuSubTrigger(props: ContextMenuSubTriggerProps) {
  useSubService("ContextMenuSubTrigger");
  return <DropdownMenuSubTrigger {...props} />;
}

/** Props of {@link ContextMenuSubPositioner}: the native `<div>` attributes, `render`, and `forceMount`. */
export type ContextMenuSubPositionerProps = DropdownMenuSubPositionerProps;

/**
 * Renders the fixed-position `<div>` that places the submenu on the inline-end side of its sub
 * trigger. While the submenu is open it runs the context menu effects for it (positioning,
 * dismissal, focus); it stays mounted while closing until the exit animations of its subtree
 * finish.
 */
export function ContextMenuSubPositioner(props: ContextMenuSubPositionerProps) {
  useSubService("ContextMenuSubPositioner");
  return <DropdownMenuSubPositioner {...props} />;
}

/** Props of {@link ContextMenuSubContent}: the native `<div>` attributes, `render`, and `forceMount`. */
export type ContextMenuSubContentProps = DropdownMenuSubContentProps;

/**
 * Renders the `role="menu"` panel of a submenu, labelled by its sub trigger. Focus moves into
 * it when it is opened with the keyboard. It stays mounted while closing until its exit
 * animation finishes.
 */
export function ContextMenuSubContent(props: ContextMenuSubContentProps) {
  useSubService("ContextMenuSubContent");
  return <DropdownMenuSubContent {...props} />;
}
