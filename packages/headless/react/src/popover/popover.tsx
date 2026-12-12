"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import {
  connectPopover,
  createPopoverMachine,
  trackPopover,
  type PopoverApi,
  type PopoverProps as CorePopoverProps,
  type PopoverService,
} from "@kimak/core";
import { createServiceContext } from "../create-service-context.js";
import { useDirection } from "../direction.js";
import { normalizeProps, type ReactPropTypes } from "../normalize-props.js";
import { Primitive } from "../primitive.js";
import { useMachine } from "../use-machine.js";
import { useMergedProps } from "../use-merged-props.js";
import { usePresence } from "../use-presence.js";
import type { WithRender } from "../use-render.js";
import { useSnapshot } from "../use-snapshot.js";
import { useTrackWhile } from "../use-track-while.js";

const [PopoverServiceContext, usePopoverService] = createServiceContext<PopoverService>("Popover");

function usePopoverApi(service: PopoverService): PopoverApi<ReactPropTypes> {
  useSnapshot(service);
  return connectPopover(service, normalizeProps);
}

/**
 * Returns the api of the nearest {@link PopoverRoot} (`open`, `setOpen`, `side`, `align`, and
 * the part prop getters) and re-renders the caller when it changes.
 *
 * @example
 * ```tsx
 * function Choice() {
 *   const popover = usePopover();
 *   return <button onClick={() => popover.setOpen(false)}>Pick</button>;
 * }
 * ```
 */
export function usePopover(): PopoverApi<ReactPropTypes> {
  return usePopoverApi(usePopoverService());
}

/** Props of {@link PopoverRoot}: the popover machine props and the parts. */
export interface PopoverRootProps extends CorePopoverProps {
  /** The popover parts. */
  children?: ReactNode;
}

/**
 * Runs the popover machine and provides it to the parts. Renders no DOM and does not
 * re-render when the popover opens or closes; the parts do.
 */
export function PopoverRoot({ children, id, dir, ...props }: PopoverRootProps) {
  const reactId = useId();
  const resolvedDir = useDirection(dir);
  const service = useMachine(createPopoverMachine, {
    ...props,
    dir: resolvedDir,
    id: id ?? reactId,
  });

  return <PopoverServiceContext value={service}>{children}</PopoverServiceContext>;
}

/** Props of {@link PopoverTrigger}: the native `<button>` attributes and `render`. */
export type PopoverTriggerProps = WithRender<Omit<ComponentProps<"button">, "type">>;

/** Renders the `<button>` that toggles the popover and anchors its position. */
export function PopoverTrigger({ render, ...props }: PopoverTriggerProps) {
  const api = usePopoverApi(usePopoverService());
  const triggerProps = useMergedProps(api.getTriggerProps(), props);
  return <Primitive.button render={render} {...triggerProps} />;
}

/** Props of {@link PopoverPositioner}: the native `<div>` attributes, `render`, and `forceMount`. */
export type PopoverPositionerProps = WithRender<ComponentProps<"div">> & {
  /**
   * Keeps the positioner and its content mounted while closed.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the fixed-position `<div>` that places the content next to the trigger. While open it
 * runs the popover effects (positioning, dismissal, focus); it stays mounted while closing until
 * the exit animations of its subtree finish.
 */
export function PopoverPositioner({ render, forceMount, ...props }: PopoverPositionerProps) {
  const service = usePopoverService();
  const api = usePopoverApi(service);
  const presence = usePresence(api.open, { forceMount });
  const positionerProps = useMergedProps(api.getPositionerProps(), props, { ref: presence.ref });

  // Effects run while open only. During the exit animation the popover is already closed, so
  // focus has returned and outside clicks are no longer intercepted.
  useTrackWhile(api.open, service, trackPopover);

  if (!presence.mounted) return null;
  return <Primitive.div render={render} {...positionerProps} />;
}

/** Props of {@link PopoverContent}: the native `<div>` attributes, `render`, and `forceMount`. */
export type PopoverContentProps = WithRender<ComponentProps<"div">> & {
  /**
   * Keeps the content mounted while closed.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the `role="dialog"` panel, labelled by {@link PopoverTitle} and described by
 * {@link PopoverDescription}. It stays mounted while closing until its exit animation finishes.
 */
export function PopoverContent({ render, forceMount, ...props }: PopoverContentProps) {
  const api = usePopoverApi(usePopoverService());
  const presence = usePresence(api.open, { forceMount });
  const contentProps = useMergedProps(api.getContentProps(), props, { ref: presence.ref });

  if (!presence.mounted) return null;
  return <Primitive.div render={render} {...contentProps} />;
}

/** Props of {@link PopoverTitle}: the native `<h2>` attributes and `render`. */
export type PopoverTitleProps = WithRender<ComponentProps<"h2">>;

/** Renders the `<h2>` that names the content (`aria-labelledby`). */
export function PopoverTitle({ render, ...props }: PopoverTitleProps) {
  const api = usePopoverApi(usePopoverService());
  const titleProps = useMergedProps(api.getTitleProps(), props);
  return <Primitive.h2 render={render} {...titleProps} />;
}

/** Props of {@link PopoverDescription}: the native `<p>` attributes and `render`. */
export type PopoverDescriptionProps = WithRender<ComponentProps<"p">>;

/** Renders the `<p>` that describes the content (`aria-describedby`). */
export function PopoverDescription({ render, ...props }: PopoverDescriptionProps) {
  const api = usePopoverApi(usePopoverService());
  const descriptionProps = useMergedProps(api.getDescriptionProps(), props);
  return <Primitive.p render={render} {...descriptionProps} />;
}

/** Props of {@link PopoverClose}: the native `<button>` attributes and `render`. */
export type PopoverCloseProps = WithRender<Omit<ComponentProps<"button">, "type">>;

/** Renders a `<button>` inside the content that closes the popover and returns focus. */
export function PopoverClose({ render, ...props }: PopoverCloseProps) {
  const api = usePopoverApi(usePopoverService());
  const closeProps = useMergedProps(api.getCloseProps(), props);
  return <Primitive.button render={render} {...closeProps} />;
}
