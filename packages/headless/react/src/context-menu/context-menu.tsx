"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  contextMenuVariant,
  machinePropKeys,
  splitProps,
  type ContextMenuProps as CoreContextMenuProps,
} from "@kimak/core";
import { contextMenuSpec } from "@kimak/spec";
import {
  DropdownMenuContent,
  DropdownMenuPortal,
  DropdownMenuPositioner,
  DropdownMenuRoot,
  type DropdownMenuContentProps,
  type DropdownMenuPortalProps,
  type DropdownMenuPositionerProps,
} from "../dropdown-menu/dropdown-menu.js";
import { Primitive } from "../primitive.js";
import { useMergedProps } from "../use-merged-props.js";
import type { WithRender } from "../use-render.js";
import { useContextMenuService } from "./context.js";
import { useContextMenuTriggerApi } from "./use-context-menu-api.js";

// The context menu is the dropdown menu machine and the dropdown menu parts under another
// variant. Only the root and the area are written here; every other part checks that it is inside
// a context menu, so its error names the context menu, and forwards to its dropdown menu part,
// which reads the variant from the root.

const CONTEXT_MENU_MACHINE_KEYS = machinePropKeys(contextMenuSpec);

/**
 * Props of {@link ContextMenuRoot}: the context menu machine props (`modal`, `onOpenChange`, …)
 * and the parts.
 */
export interface ContextMenuRootProps extends CoreContextMenuProps {
  /** The context menu parts. */
  children?: ReactNode;
}

/**
 * Runs the context menu machine and provides it to the parts. Renders no DOM and does not
 * re-render when the menu opens, closes, or moves or when the highlight moves; the parts do.
 *
 * It is the dropdown menu under the context menu variant: the menu opens at the pointer, with
 * its top start corner on it. Only the machine props of the spec reach the machine, so an
 * `open`, a `side`, or an `align` passed from untyped code is dropped. A `ContextMenuSub`
 * inside creates the machine of a submenu.
 */
export function ContextMenuRoot({ children, ...props }: ContextMenuRootProps) {
  const [machineProps] = splitProps(props, CONTEXT_MENU_MACHINE_KEYS);
  return (
    <DropdownMenuRoot {...machineProps} variant={contextMenuVariant}>
      {children}
    </DropdownMenuRoot>
  );
}

/** Props of {@link ContextMenuTrigger}: `disabled`, the native `<div>` attributes, and `render`. */
export type ContextMenuTriggerProps = WithRender<ComponentProps<"div">> & {
  /**
   * The area does not open the menu, and the browser's own context menu opens instead.
   *
   * @default false
   */
  disabled?: boolean;
};

/**
 * Renders the `<div>` that marks the area the menu opens from. A right click, the context menu
 * key, Shift+F10, or a long press with a touch or a pen on it opens the menu at the pointer and
 * replaces the browser's own menu there. The area has no ARIA attributes and is not focusable.
 * A right click on it while the menu is open moves the menu.
 */
export function ContextMenuTrigger({ render, disabled, ...props }: ContextMenuTriggerProps) {
  const api = useContextMenuTriggerApi(useContextMenuService());
  const triggerProps = useMergedProps(api.getTriggerProps({ disabled }), props);
  return <Primitive.div render={render} {...triggerProps} />;
}

/** Props of {@link ContextMenuPortal}: what to render and where. */
export type ContextMenuPortalProps = DropdownMenuPortalProps;

/**
 * Renders its children into `container` (`document.body` by default), so the menu escapes
 * clipping and stacking ancestors. Renders nothing on the server and in the first client render.
 */
export function ContextMenuPortal(props: ContextMenuPortalProps) {
  useContextMenuService();
  return <DropdownMenuPortal {...props} />;
}

/** Props of {@link ContextMenuPositioner}: the native `<div>` attributes, `render`, and `forceMount`. */
export type ContextMenuPositionerProps = DropdownMenuPositionerProps;

/**
 * Renders the fixed-position `<div>` that places the content with its top start corner at the
 * point the menu was opened at. While open it runs the context menu effects (positioning,
 * dismissal, focus, and for a modal menu the scroll lock and the inert page); it stays mounted
 * while closing until the exit animations of its subtree finish.
 */
export function ContextMenuPositioner(props: ContextMenuPositionerProps) {
  useContextMenuService();
  return <DropdownMenuPositioner {...props} />;
}

/** Props of {@link ContextMenuContent}: the native `<div>` attributes, `render`, and `forceMount`. */
export type ContextMenuContentProps = DropdownMenuContentProps;

/**
 * Renders the `role="menu"` panel. It has no trigger to be labelled by: pass an `aria-label`.
 * Its handlers move the highlight with the arrow keys, Home, End, and typeahead, activate the
 * highlighted item, and close the menu on Tab. It stays mounted while closing until its exit
 * animation finishes.
 */
export function ContextMenuContent(props: ContextMenuContentProps) {
  useContextMenuService();
  return <DropdownMenuContent {...props} />;
}
