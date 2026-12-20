"use client";

import {
  createContext,
  useContext,
  useId,
  useMemo,
  type ComponentProps,
  type ReactNode,
} from "react";
import {
  connectTooltip,
  createTooltipGroup,
  createTooltipMachine,
  trackTooltip,
  type TooltipApi,
  type TooltipGroup,
  type TooltipProps as CoreTooltipProps,
  type TooltipService,
} from "@kimak/core";
import { createServiceContext } from "../create-service-context.js";
import { useDirection } from "../direction.js";
import { normalizeProps, type ReactPropTypes } from "../normalize-props.js";
import { Portal, type PortalProps } from "../portal.js";
import { Primitive } from "../primitive.js";
import { useMachine } from "../use-machine.js";
import { useMergedProps } from "../use-merged-props.js";
import { usePresence } from "../use-presence.js";
import type { WithRender } from "../use-render.js";
import { useSnapshot } from "../use-snapshot.js";
import { useTrackWhile } from "../use-track-while.js";

const [TooltipServiceContext, useTooltipService] = createServiceContext<TooltipService>("Tooltip");

const TooltipGroupContext = createContext<TooltipGroup | null>(null);
TooltipGroupContext.displayName = "TooltipGroupContext";

function useTooltipApi(service: TooltipService): TooltipApi<ReactPropTypes> {
  useSnapshot(service);
  return connectTooltip(service, normalizeProps);
}

/**
 * Returns the api of the nearest {@link TooltipRoot} (`open`, `instant`, `setOpen`, `side`,
 * `align`, and the part prop getters) and re-renders the caller when it changes.
 *
 * @example
 * ```tsx
 * function Hint() {
 *   const tooltip = useTooltip();
 *   return <span>{tooltip.open ? "Showing" : "Hidden"}</span>;
 * }
 * ```
 */
export function useTooltip(): TooltipApi<ReactPropTypes> {
  return useTooltipApi(useTooltipService());
}

/** Props of {@link TooltipProvider}. */
export interface TooltipProviderProps {
  /**
   * The open delay of the tooltips inside that set none of their own, in ms.
   *
   * @default 700
   */
  openDelay?: number;
  /**
   * The close delay of the tooltips inside that set none of their own, in ms.
   *
   * @default 0
   */
  closeDelay?: number;
  /**
   * How long after a tooltip closed the next one still opens without its open delay, in ms.
   *
   * @default 300
   */
  skipDelay?: number;
  /** The tooltips, anywhere below. */
  children?: ReactNode;
}

/**
 * Groups the tooltips below it, usually the whole app or one toolbar. They share their delays,
 * the next tooltip opens at once while one is shown or has just closed (`skipDelay`), and only one
 * is open at a time. A tooltip with its own `openDelay` or `closeDelay` keeps it. Renders no DOM.
 *
 * Changing a prop creates a new group, which forgets that a tooltip was just shown.
 *
 * @example
 * ```tsx
 * <TooltipProvider openDelay={400}>
 *   <Toolbar />
 * </TooltipProvider>
 * ```
 */
export function TooltipProvider({
  openDelay,
  closeDelay,
  skipDelay,
  children,
}: TooltipProviderProps) {
  const group = useMemo(
    () => createTooltipGroup({ openDelay, closeDelay, skipDelay }),
    [openDelay, closeDelay, skipDelay],
  );
  return <TooltipGroupContext value={group}>{children}</TooltipGroupContext>;
}

/** Props of {@link TooltipRoot}: the tooltip machine props and the parts. */
export interface TooltipRootProps extends Omit<CoreTooltipProps, "group"> {
  /** The tooltip parts. */
  children?: ReactNode;
}

/**
 * Runs the tooltip machine and provides it to the parts, with the group of the nearest
 * {@link TooltipProvider}. Renders no DOM and does not re-render when the tooltip opens or
 * closes; the parts do.
 */
export function TooltipRoot({ children, id, dir, ...props }: TooltipRootProps) {
  const reactId = useId();
  const resolvedDir = useDirection(dir);
  const group = useContext(TooltipGroupContext);
  const service = useMachine(createTooltipMachine, {
    ...props,
    dir: resolvedDir,
    id: id ?? reactId,
    group: group ?? undefined,
  });

  return <TooltipServiceContext value={service}>{children}</TooltipServiceContext>;
}

/** Props of {@link TooltipTrigger}: the native `<button>` attributes and `render`. */
export type TooltipTriggerProps = WithRender<Omit<ComponentProps<"button">, "type">>;

/**
 * Renders the `<button>` the tooltip describes. Hover, focus, and press open and close it. With
 * `render` it composes onto any focusable element.
 *
 * A disabled `<button>` receives no pointer events, so the tooltip would never open. Put the
 * trigger on a wrapper (`render={<span tabIndex={0} />}`) or keep the button focusable with
 * `aria-disabled` instead of `disabled`.
 */
export function TooltipTrigger({ render, ...props }: TooltipTriggerProps) {
  const api = useTooltipApi(useTooltipService());
  const triggerProps = useMergedProps(api.getTriggerProps(), props);
  return <Primitive.button render={render} {...triggerProps} />;
}

/** Props of {@link TooltipPortal}: what to render and where. */
export type TooltipPortalProps = PortalProps;

/**
 * Renders its children into `container` (`document.body` by default), so the tooltip escapes
 * clipping and stacking ancestors. Renders nothing on the server and in the first client render.
 */
export function TooltipPortal(props: TooltipPortalProps) {
  return <Portal {...props} />;
}

/** Props of {@link TooltipPositioner}: the native `<div>` attributes, `render`, and `forceMount`. */
export type TooltipPositionerProps = WithRender<ComponentProps<"div">> & {
  /**
   * Keeps the positioner and its content mounted while closed.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the fixed-position `<div>` that places the content next to the trigger. While open it
 * runs the tooltip effects (positioning, dismissal, scroll, group); it stays mounted while closing
 * until the exit animations of its subtree finish.
 */
export function TooltipPositioner({ render, forceMount, ...props }: TooltipPositionerProps) {
  const service = useTooltipService();
  const api = useTooltipApi(service);
  const presence = usePresence(api.open, { forceMount });
  const positionerProps = useMergedProps(api.getPositionerProps(), props, { ref: presence.ref });

  // Effects run while open only. During the exit animation the tooltip is already closed, so it
  // no longer holds its place in the group or listens for Escape.
  useTrackWhile(api.open, service, trackTooltip);

  if (!presence.mounted) return null;
  return <Primitive.div render={render} {...positionerProps} />;
}

/** Props of {@link TooltipContent}: the native `<div>` attributes, `render`, and `forceMount`. */
export type TooltipContentProps = WithRender<ComponentProps<"div">> & {
  /**
   * Keeps the content mounted while closed.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the `role="tooltip"` bubble. The trigger references it with `aria-describedby` while
 * it is open. It is never focusable: keep text in it, not buttons or links. It stays mounted
 * while closing until its exit animation finishes.
 */
export function TooltipContent({ render, forceMount, ...props }: TooltipContentProps) {
  const api = useTooltipApi(useTooltipService());
  const presence = usePresence(api.open, { forceMount });
  const contentProps = useMergedProps(api.getContentProps(), props, { ref: presence.ref });

  if (!presence.mounted) return null;
  return <Primitive.div render={render} {...contentProps} />;
}

/** Props of {@link TooltipArrow}: the native `<div>` attributes and `render`. */
export type TooltipArrowProps = WithRender<ComponentProps<"div">>;

/**
 * Renders the decorative `<div aria-hidden>` that points at the trigger. Place it inside
 * {@link TooltipContent} and position it with `--kimak-arrow-x` and `--kimak-arrow-y`, which the
 * positioner sets.
 */
export function TooltipArrow({ render, ...props }: TooltipArrowProps) {
  const api = useTooltipApi(useTooltipService());
  const arrowProps = useMergedProps(api.getArrowProps(), props);
  return <Primitive.div render={render} {...arrowProps} />;
}
