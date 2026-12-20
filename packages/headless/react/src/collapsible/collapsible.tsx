"use client";

import { useId, useLayoutEffect, useRef, type ComponentProps } from "react";
import {
  connectCollapsible,
  createCollapsibleMachine,
  machinePropKeys,
  splitProps,
  trackCollapsibleContent,
  type CollapsibleApi,
  type CollapsibleProps as CoreCollapsibleProps,
  type CollapsibleService,
} from "@kimak/core";
import { collapsibleSpec } from "@kimak/spec";
import { createServiceContext } from "../create-service-context.js";
import { useDirection } from "../direction.js";
import { normalizeProps, type ReactPropTypes } from "../normalize-props.js";
import { Primitive } from "../primitive.js";
import { useMachine } from "../use-machine.js";
import { useMergedProps } from "../use-merged-props.js";
import { usePresence } from "../use-presence.js";
import type { WithRender } from "../use-render.js";
import { useSnapshot } from "../use-snapshot.js";

const COLLAPSIBLE_MACHINE_KEYS = machinePropKeys(collapsibleSpec);

const [CollapsibleServiceContext, useCollapsibleService] =
  createServiceContext<CollapsibleService>("Collapsible");

function useCollapsibleApi(service: CollapsibleService): CollapsibleApi<ReactPropTypes> {
  useSnapshot(service);
  return connectCollapsible(service, normalizeProps);
}

/**
 * Returns the api of the nearest {@link CollapsibleRoot} (`open`, `disabled`, `setOpen`,
 * `toggle`, and the part prop getters) and re-renders the caller when it changes.
 *
 * @example
 * ```tsx
 * function Summary() {
 *   const { open } = useCollapsible();
 *   return <span>{open ? "Show less" : "Show more"}</span>;
 * }
 * ```
 */
export function useCollapsible(): CollapsibleApi<ReactPropTypes> {
  return useCollapsibleApi(useCollapsibleService());
}

/**
 * Props of {@link CollapsibleRoot}: the collapsible machine props (`open`, `defaultOpen`,
 * `onOpenChange`, `disabled`, …), the native `<div>` attributes, and `render`.
 */
export interface CollapsibleRootProps
  extends Omit<ComponentProps<"div">, "dir">, CoreCollapsibleProps, WithRender {}

/**
 * Renders the root `<div>`, runs the collapsible machine, and provides it to the parts. The
 * root's `id` is the component `id`, so a `<label for>` or an anchor can point at it.
 */
export function CollapsibleRoot({ children, render, ...props }: CollapsibleRootProps) {
  const reactId = useId();
  const [machineProps, hostProps] = splitProps(props, COLLAPSIBLE_MACHINE_KEYS);
  const dir = useDirection(machineProps.dir);
  const service = useMachine(createCollapsibleMachine, {
    ...machineProps,
    dir,
    id: machineProps.id ?? reactId,
  });
  const api = useCollapsibleApi(service);
  const rootProps = useMergedProps(api.getRootProps(), hostProps);

  return (
    <CollapsibleServiceContext value={service}>
      <Primitive.div render={render} {...rootProps}>
        {children}
      </Primitive.div>
    </CollapsibleServiceContext>
  );
}

/** Props of {@link CollapsibleTrigger}: the native `<button>` attributes and `render`. */
export type CollapsibleTriggerProps = WithRender<Omit<ComponentProps<"button">, "type">>;

/**
 * Renders the `<button>` that opens and closes the content. It is natively `disabled` while the
 * collapsible is disabled, and `aria-expanded` and `aria-controls` describe the content.
 */
export function CollapsibleTrigger({ render, ...props }: CollapsibleTriggerProps) {
  const api = useCollapsibleApi(useCollapsibleService());
  const triggerProps = useMergedProps(api.getTriggerProps(), props);
  return <Primitive.button render={render} {...triggerProps} />;
}

/** Props of {@link CollapsibleContent}: the native `<div>` attributes, `render`, and `forceMount`. */
export type CollapsibleContentProps = WithRender<ComponentProps<"div">> & {
  /**
   * Keeps the content mounted while closed, with the `hidden` attribute.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the `<div>` that is shown while the collapsible is open. It is mounted only while open
 * and stays mounted until its exit animation finishes. While it is mounted it carries its natural
 * size in `--kimak-collapsible-content-height` and `--kimak-collapsible-content-width`, so CSS
 * can animate to and from it. Content that is open on the first render does not animate in.
 */
export function CollapsibleContent({ render, forceMount, ...props }: CollapsibleContentProps) {
  const service = useCollapsibleService();
  const api = useCollapsibleApi(service);
  const presence = usePresence(api.open, { forceMount });
  const contentProps = useMergedProps(api.getContentProps({ forceMount }), props, {
    ref: presence.ref,
  });

  // Content that is open on its first render does not play its opening animation. That ends with
  // the first change of the open state: later mounts (reopening) must animate.
  const initialOpenRef = useRef(api.open);
  const changedRef = useRef(false);
  useLayoutEffect(() => {
    if (api.open !== initialOpenRef.current) changedRef.current = true;
  }, [api.open]);

  // While mounted, not only while open: the closing animation still needs the variables. The
  // effect watches `data-state` itself, so a change of the open state does not restart it.
  // Declared after the effect above, which runs first in the same commit.
  useLayoutEffect(() => {
    const node = service.refs.content;
    if (!presence.mounted || !node) return undefined;
    return trackCollapsibleContent(node, {
      suppressInitialAnimation: initialOpenRef.current && !changedRef.current,
    });
  }, [service, presence.mounted]);

  if (!presence.mounted) return null;
  return <Primitive.div render={render} {...contentProps} />;
}
