"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import {
  createDropdownMenuMachine,
  getDropdownMenuIds,
  getDropdownMenuParent,
  selectDropdownMenuItemState,
  splitProps,
  type DropdownMenuContext,
  type DropdownMenuProps as CoreDropdownMenuProps,
  type Snapshot,
} from "@kimak/core";
import {
  dropdownMenuSpec,
  type DropdownMenuSubEvents,
  type DropdownMenuSubProps as SpecSubProps,
  type DropdownMenuSubTriggerProps as SpecSubTriggerProps,
} from "@kimak/spec";
import { Primitive } from "../primitive.js";
import { useMachine } from "../use-machine.js";
import { useMergedProps } from "../use-merged-props.js";
import { usePresence } from "../use-presence.js";
import type { WithRender } from "../use-render.js";
import { useSelector } from "../use-selector.js";
import { useTrackWhile } from "../use-track-while.js";
import {
  DropdownMenuServiceContext,
  useDropdownMenuService,
  useDropdownMenuVariant,
} from "./context.js";
import {
  useMenuApi,
  useTrackDropdownMenu,
  renderWithoutClickWhileDisabled,
  withoutClickWhileDisabled,
} from "./use-dropdown-menu-api.js";

const SUB_MACHINE_KEYS = Object.keys(dropdownMenuSpec.parts.sub.props) as (keyof (SpecSubProps &
  DropdownMenuSubEvents))[];

type MenuSnapshot = Snapshot<DropdownMenuContext, CoreDropdownMenuProps>;

/** The direction of the menu around a submenu, which the submenu shares. */
const selectDir = (snapshot: MenuSnapshot) => snapshot.props.dir ?? "ltr";

/**
 * Props of {@link DropdownMenuSub}: the machine props of a submenu (`open`, `defaultOpen`,
 * `onOpenChange`, `sideOffset`, `alignOffset`, `collisionPadding`, `loopFocus`) and the parts.
 */
export interface DropdownMenuSubProps extends SpecSubProps, DropdownMenuSubEvents {
  /** The sub trigger and the sub content. */
  children?: ReactNode;
}

/**
 * Runs the machine of a submenu and provides it to the parts inside as their menu, linked to the
 * menu around it. Renders no DOM. Put a `DropdownMenuSubTrigger` and a `DropdownMenuSubContent`
 * inside, in a menu content or in another submenu's content. The submenu takes the `dir` and the
 * variant of the menu around it; its `modal`, `closeOnEscape`, and `closeOnInteractOutside` are
 * the root's.
 */
export function DropdownMenuSub({ children, ...props }: DropdownMenuSubProps) {
  const parent = useDropdownMenuService();
  const reactId = useId();
  const [machineProps] = splitProps(props, SUB_MACHINE_KEYS);
  const dir = useSelector(parent, selectDir);
  const service = useMachine(createDropdownMenuMachine, {
    ...machineProps,
    dir,
    id: reactId,
    parent,
  });

  return <DropdownMenuServiceContext value={service}>{children}</DropdownMenuServiceContext>;
}

/**
 * Props of {@link DropdownMenuSubTrigger}: `disabled`, `textValue`, the native `<div>`
 * attributes, and `render`.
 */
export interface DropdownMenuSubTriggerProps
  extends ComponentProps<"div">, SpecSubTriggerProps, WithRender {}

/**
 * Renders the `role="menuitem"` that opens a submenu. It is an item of the menu around the
 * submenu and the trigger of the submenu: the arrow key that points toward it, Enter, and Space
 * open it, the pointer opens it after a short rest, and a click opens it at once.
 *
 * It follows two subscriptions: the highlight of the menu around it, for its own id, and the
 * open state of its submenu. Moving the highlight between the other items does not re-render it.
 */
export function DropdownMenuSubTrigger({
  render,
  disabled,
  textValue,
  ...props
}: DropdownMenuSubTriggerProps) {
  const service = useDropdownMenuService();
  const variant = useDropdownMenuVariant();
  const parent = getDropdownMenuParent(service);
  if (!parent) {
    throw new Error("[kimak] DropdownMenuSubTrigger must be wrapped in DropdownMenuSub");
  }
  const triggerId = getDropdownMenuIds(service.getSnapshot().props, variant)["sub-trigger"];

  // Two subscriptions: the highlight lives in the menu around the submenu and the open state in
  // the submenu itself.
  useSelector(parent, (snapshot: MenuSnapshot) => selectDropdownMenuItemState(snapshot, triggerId));
  const api = useMenuApi(service);
  const triggerProps = useMergedProps(
    api.getSubTriggerProps({ disabled, textValue }),
    withoutClickWhileDisabled(props, disabled),
  );
  return (
    <Primitive.div render={renderWithoutClickWhileDisabled(render, disabled)} {...triggerProps} />
  );
}

/** Props of {@link DropdownMenuSubPositioner}: the native `<div>` attributes, `render`, and `forceMount`. */
export type DropdownMenuSubPositionerProps = WithRender<ComponentProps<"div">> & {
  /**
   * Keeps the sub positioner mounted while the submenu is closed.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the fixed-position `<div>` that places the submenu on the inline-end side of its sub
 * trigger. While the submenu is open it runs the dropdown menu effects for it (positioning,
 * dismissal, focus); it stays mounted while closing until the exit animations of its subtree
 * finish.
 */
export function DropdownMenuSubPositioner({
  render,
  forceMount,
  ...props
}: DropdownMenuSubPositionerProps) {
  const service = useDropdownMenuService();
  const api = useMenuApi(service);
  const presence = usePresence(api.open, { forceMount });
  const positionerProps = useMergedProps(api.getSubPositionerProps(), props, {
    ref: presence.ref,
  });
  const track = useTrackDropdownMenu(useDropdownMenuVariant());

  useTrackWhile(api.open, service, track);

  if (!presence.mounted) return null;
  return <Primitive.div render={render} {...positionerProps} />;
}

/** Props of {@link DropdownMenuSubContent}: the native `<div>` attributes, `render`, and `forceMount`. */
export type DropdownMenuSubContentProps = WithRender<ComponentProps<"div">> & {
  /**
   * Keeps the sub content mounted while the submenu is closed.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the `role="menu"` panel of a submenu, labelled by its sub trigger. Focus moves into
 * it when it is opened with the keyboard. It stays mounted while closing until its exit
 * animation finishes.
 */
export function DropdownMenuSubContent({
  render,
  forceMount,
  ...props
}: DropdownMenuSubContentProps) {
  const api = useMenuApi(useDropdownMenuService());
  const presence = usePresence(api.open, { forceMount });
  const contentProps = useMergedProps(api.getSubContentProps(), props, { ref: presence.ref });

  if (!presence.mounted) return null;
  return <Primitive.div render={render} {...contentProps} />;
}
