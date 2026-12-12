"use client";

import { useSyncExternalStore } from "react";
import type { Service, Snapshot } from "@kimak/core";

/**
 * Subscribes the calling component to the whole snapshot of a service and returns it.
 *
 * The component re-renders whenever the machine context or the props change. Parts call it
 * before `connect()`, because `connect()` reads the snapshot without subscribing. Item parts
 * of a collection use {@link useSelector} instead, so one change does not re-render every item.
 *
 * @example
 * ```tsx
 * function usePopoverApi(service: PopoverService) {
 *   useSnapshot(service);
 *   return connectPopover(service, normalizeProps);
 * }
 * ```
 */
export function useSnapshot<TContext, TProps>(
  service: Pick<Service<TContext, TProps, never>, "subscribe" | "getSnapshot">,
): Snapshot<TContext, TProps> {
  return useSyncExternalStore(service.subscribe, service.getSnapshot, service.getSnapshot);
}
