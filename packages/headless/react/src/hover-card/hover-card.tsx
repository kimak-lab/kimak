"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import {
  connectHoverCard,
  createHoverCardMachine,
  trackHoverCard,
  type HoverCardApi,
  type HoverCardProps as CoreHoverCardProps,
  type HoverCardService,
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

const [HoverCardServiceContext, useHoverCardService] =
  createServiceContext<HoverCardService>("HoverCard");

function useHoverCardApi(service: HoverCardService): HoverCardApi<ReactPropTypes> {
  useSnapshot(service);
  return connectHoverCard(service, normalizeProps);
}

/**
 * Returns the api of the nearest {@link HoverCardRoot} (`open`, `setOpen`, `side`, `align`, and
 * the part prop getters) and re-renders the caller when it changes.
 *
 * @example
 * ```tsx
 * function Status() {
 *   const hoverCard = useHoverCard();
 *   return <span>{hoverCard.open ? "Showing" : "Hidden"}</span>;
 * }
 * ```
 */
export function useHoverCard(): HoverCardApi<ReactPropTypes> {
  return useHoverCardApi(useHoverCardService());
}

/** Props of {@link HoverCardRoot}: the hover card machine props and the parts. */
export interface HoverCardRootProps extends CoreHoverCardProps {
  /** The hover card parts. */
  children?: ReactNode;
}

/**
 * Runs the hover card machine and provides it to the parts. Renders no DOM and does not
 * re-render when the card opens or closes; the parts do.
 */
export function HoverCardRoot({ children, id, dir, ...props }: HoverCardRootProps) {
  const reactId = useId();
  const resolvedDir = useDirection(dir);
  const service = useMachine(createHoverCardMachine, {
    ...props,
    dir: resolvedDir,
    id: id ?? reactId,
  });

  return <HoverCardServiceContext value={service}>{children}</HoverCardServiceContext>;
}

/** Props of {@link HoverCardTrigger}: the native `<a>` attributes and `render`. */
export type HoverCardTriggerProps = WithRender<ComponentProps<"a">>;

/**
 * Renders the `<a>` the hover card previews. Hover and keyboard focus open the card after the
 * open delay, and the card closes once the pointer and focus have left both the trigger and the
 * card. The trigger keeps the semantics of a link: a hover card adds no ARIA to it, and everything
 * in the card must also be reachable by following the link. With `render` it composes onto any
 * focusable element.
 */
export function HoverCardTrigger({ render, ...props }: HoverCardTriggerProps) {
  const api = useHoverCardApi(useHoverCardService());
  const triggerProps = useMergedProps(api.getTriggerProps(), props);
  return <Primitive.a render={render} {...triggerProps} />;
}

/** Props of {@link HoverCardPortal}: what to render and where. */
export type HoverCardPortalProps = PortalProps;

/**
 * Renders its children into `container` (`document.body` by default), so the card escapes
 * clipping and stacking ancestors. Renders nothing on the server and in the first client render.
 */
export function HoverCardPortal(props: HoverCardPortalProps) {
  return <Portal {...props} />;
}

/** Props of {@link HoverCardPositioner}: the native `<div>` attributes, `render`, and `forceMount`. */
export type HoverCardPositionerProps = WithRender<ComponentProps<"div">> & {
  /**
   * Keeps the positioner and its content mounted while closed.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the fixed-position `<div>` that places the content next to the trigger. While open it
 * runs the hover card effects (positioning, dismissal, scroll, focus inside the content); it
 * stays mounted while closing until the exit animations of its subtree finish.
 */
export function HoverCardPositioner({ render, forceMount, ...props }: HoverCardPositionerProps) {
  const service = useHoverCardService();
  const api = useHoverCardApi(service);
  const presence = usePresence(api.open, { forceMount });
  const positionerProps = useMergedProps(api.getPositionerProps(), props, { ref: presence.ref });

  // Effects run while open only. During the exit animation the card is already closed, so it no
  // longer listens for Escape.
  useTrackWhile(api.open, service, trackHoverCard);

  if (!presence.mounted) return null;
  return <Primitive.div render={render} {...positionerProps} />;
}

/** Props of {@link HoverCardContent}: the native `<div>` attributes, `render`, and `forceMount`. */
export type HoverCardContentProps = WithRender<ComponentProps<"div">> & {
  /**
   * Keeps the content mounted while closed.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the card. It has no role and is not announced. It can hold links and text: the card
 * stays open while the pointer is on it or focus is inside it, and its text can be selected.
 * It stays mounted while closing until its exit animation finishes.
 */
export function HoverCardContent({ render, forceMount, ...props }: HoverCardContentProps) {
  const api = useHoverCardApi(useHoverCardService());
  const presence = usePresence(api.open, { forceMount });
  const contentProps = useMergedProps(api.getContentProps(), props, { ref: presence.ref });

  if (!presence.mounted) return null;
  return <Primitive.div render={render} {...contentProps} />;
}

/** Props of {@link HoverCardArrow}: the native `<div>` attributes and `render`. */
export type HoverCardArrowProps = WithRender<ComponentProps<"div">>;

/**
 * Renders the decorative `<div aria-hidden>` that points at the trigger. Place it inside
 * {@link HoverCardContent} and position it with `--kimak-arrow-x` and `--kimak-arrow-y`, which
 * the positioner sets.
 */
export function HoverCardArrow({ render, ...props }: HoverCardArrowProps) {
  const api = useHoverCardApi(useHoverCardService());
  const arrowProps = useMergedProps(api.getArrowProps(), props);
  return <Primitive.div render={render} {...arrowProps} />;
}
