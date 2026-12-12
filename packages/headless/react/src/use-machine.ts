"use client";

import { useEffect, useState } from "react";
import type { Service } from "@kimak/core";

/**
 * Creates a machine service once per component instance and keeps its props current.
 *
 * The latest props reach the service during render (`setProps`, which does not notify), and
 * `service.flush()` runs after every commit. Parts subscribe on their own, so the flush is
 * what lets a part behind a `React.memo` boundary see a prop-driven change such as a
 * controlled `open`. The service only notifies for a change that can alter what parts render,
 * so new callback identities and equal inline objects (`ids`) notify no one.
 *
 * The hook does not subscribe the calling component. A Root that renders DOM also calls
 * `useSnapshot(service)`; a Root that only provides the service does not, and so never
 * re-renders on a state change.
 *
 * @param create The core machine factory, such as `createPopoverMachine`. Called once.
 * @param props The machine props for this render.
 * @returns The service, with the same identity for the life of the component.
 *
 * @example
 * ```tsx
 * const service = useMachine(createPopoverMachine, { ...props, id: props.id ?? reactId });
 * return <PopoverServiceContext value={service}>{children}</PopoverServiceContext>;
 * ```
 */
export function useMachine<TContext, TProps, TEvent extends { type: string }>(
  create: (props: TProps) => Service<TContext, TProps, TEvent>,
  props: TProps,
): Service<TContext, TProps, TEvent> {
  const [service] = useState(() => create(props));

  service.setProps(props);

  // No dependency list: every commit may carry new props, and `flush` is a no-op when it does
  // not. The flush waits for the end of the passive phase: `useSyncExternalStore` records the
  // snapshot a component rendered with in a passive effect, so notifying any earlier would make
  // every part that already rendered with the new props render a second time. After it, only
  // parts that did not render in this commit (behind a memo boundary) pick up the change.
  useEffect(() => {
    queueMicrotask(() => service.flush());
  });

  return service;
}
