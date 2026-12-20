"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import {
  createDropdownMenuMachine,
  dropdownMenuVariant,
  machinePropKeys,
  splitProps,
  type DropdownMenuProps as CoreDropdownMenuProps,
  type DropdownMenuVariant,
} from "@kimak/core";
import { dropdownMenuSpec } from "@kimak/spec";
import { useDirection } from "../direction.js";
import { Portal, type PortalProps } from "../portal.js";
import { Primitive } from "../primitive.js";
import { useMachine } from "../use-machine.js";
import { useMergedProps } from "../use-merged-props.js";
import { usePresence } from "../use-presence.js";
import type { WithRender } from "../use-render.js";
import { useTrackWhile } from "../use-track-while.js";
import {
  DropdownMenuServiceContext,
  DropdownMenuVariantContext,
  useDropdownMenuService,
  useDropdownMenuVariant,
} from "./context.js";
import { useMenuApi, useTrackDropdownMenu } from "./use-dropdown-menu-api.js";

const DROPDOWN_MENU_MACHINE_KEYS = machinePropKeys(dropdownMenuSpec);

/**
 * Props of {@link DropdownMenuRoot}: the dropdown menu machine props (`open`, `modal`, `side`,
 * …), the variant, and the parts.
 */
export interface DropdownMenuRootProps extends Omit<CoreDropdownMenuProps, "parent"> {
  /**
   * What a component built on the dropdown menu changes: the anatomy its parts are emitted under
   * and the defaults of the behavior props. The parts, and the submenus under the root, read it
   * from here. It is not a machine prop and is read on every render, so keep the object stable.
   *
   * @default dropdownMenuVariant
   */
  variant?: DropdownMenuVariant;
  /** The dropdown menu parts. */
  children?: ReactNode;
}

/**
 * Runs the dropdown menu machine and provides it, with its variant, to the parts. Renders no
 * DOM and does not re-render when the menu opens or closes or when the highlight moves; the
 * parts do. A `DropdownMenuSub` inside creates the machine of a submenu.
 */
export function DropdownMenuRoot({
  children,
  variant = dropdownMenuVariant,
  ...props
}: DropdownMenuRootProps) {
  const reactId = useId();
  const [machineProps] = splitProps(props, DROPDOWN_MENU_MACHINE_KEYS);
  const dir = useDirection(machineProps.dir);
  const service = useMachine(createDropdownMenuMachine, {
    ...machineProps,
    dir,
    id: machineProps.id ?? reactId,
  });

  return (
    <DropdownMenuServiceContext value={service}>
      <DropdownMenuVariantContext value={variant}>{children}</DropdownMenuVariantContext>
    </DropdownMenuServiceContext>
  );
}

/** Props of {@link DropdownMenuTrigger}: the native `<button>` attributes and `render`. */
export type DropdownMenuTriggerProps = WithRender<Omit<ComponentProps<"button">, "type">>;

/**
 * Renders the `<button>` that opens the menu and anchors it. Enter, Space, and the arrow keys
 * open it from the keyboard. With `disabled` it leaves the tab order and does not open the menu.
 */
export function DropdownMenuTrigger({ render, disabled, ...props }: DropdownMenuTriggerProps) {
  const api = useMenuApi(useDropdownMenuService());
  const triggerProps = useMergedProps(api.getTriggerProps({ disabled }), props);
  return <Primitive.button render={render} {...triggerProps} />;
}

/** Props of {@link DropdownMenuPortal}: what to render and where. */
export type DropdownMenuPortalProps = PortalProps;

/**
 * Renders its children into `container` (`document.body` by default), so the menu escapes
 * clipping and stacking ancestors. Renders nothing on the server and in the first client render.
 */
export function DropdownMenuPortal(props: DropdownMenuPortalProps) {
  return <Portal {...props} />;
}

/** Props of {@link DropdownMenuPositioner}: the native `<div>` attributes, `render`, and `forceMount`. */
export type DropdownMenuPositionerProps = WithRender<ComponentProps<"div">> & {
  /**
   * Keeps the positioner mounted while closed.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the fixed-position `<div>` that places the content next to the trigger. While open it
 * runs the dropdown menu effects (positioning, dismissal, focus, and for a modal menu the scroll
 * lock and the inert page); it stays mounted while closing until the exit animations of its
 * subtree finish.
 */
export function DropdownMenuPositioner({
  render,
  forceMount,
  ...props
}: DropdownMenuPositionerProps) {
  const service = useDropdownMenuService();
  const api = useMenuApi(service);
  const presence = usePresence(api.open, { forceMount });
  const positionerProps = useMergedProps(api.getPositionerProps(), props, { ref: presence.ref });
  const track = useTrackDropdownMenu(useDropdownMenuVariant());

  // Effects run while open only. During the exit animation the menu is already closed, so the
  // page is usable again and focus has returned.
  useTrackWhile(api.open, service, track);

  if (!presence.mounted) return null;
  return <Primitive.div render={render} {...positionerProps} />;
}

/** Props of {@link DropdownMenuContent}: the native `<div>` attributes, `render`, and `forceMount`. */
export type DropdownMenuContentProps = WithRender<ComponentProps<"div">> & {
  /**
   * Keeps the content mounted while closed.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the `role="menu"` panel, labelled by the trigger. Its handlers move the highlight with
 * the arrow keys, Home, End, and typeahead, activate the highlighted item, and close the menu on
 * Tab. It stays mounted while closing until its exit animation finishes.
 */
export function DropdownMenuContent({ render, forceMount, ...props }: DropdownMenuContentProps) {
  const api = useMenuApi(useDropdownMenuService());
  const presence = usePresence(api.open, { forceMount });
  const contentProps = useMergedProps(api.getContentProps(), props, { ref: presence.ref });

  if (!presence.mounted) return null;
  return <Primitive.div render={render} {...contentProps} />;
}

/** Props of {@link DropdownMenuArrow}: the native `<div>` attributes and `render`. */
export type DropdownMenuArrowProps = WithRender<ComponentProps<"div">>;

/**
 * Renders the decorative pointer toward the trigger. Place it inside the positioner, next to the
 * content and not inside it: the content scrolls, and an arrow inside it would be clipped. Core
 * measures it and exposes `--kimak-arrow-x` and `--kimak-arrow-y` on the positioner.
 */
export function DropdownMenuArrow({ render, ...props }: DropdownMenuArrowProps) {
  const api = useMenuApi(useDropdownMenuService());
  const arrowProps = useMergedProps(api.getArrowProps(), props);
  return <Primitive.div render={render} {...arrowProps} />;
}
