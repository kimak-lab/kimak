"use client";

import { useMemo, useSyncExternalStore } from "react";
import { shallowEqual, type Service, type Snapshot } from "@kimak/core";

/**
 * Subscribes the calling component to one slice of a service's snapshot and re-renders it only
 * when that slice changes.
 *
 * `selector` runs on every snapshot change; its result is compared with the previous one by
 * `isEqual` (shallow equality by default), so a selector may build a fresh object. Item parts of
 * collection components pass the core reader (`select<Pascal>ItemState(snapshot, value)`), so
 * moving the highlight re-renders the two items involved, not the whole list.
 *
 * Pass a stable `selector` (module-level or memoized) when the slice is expensive to compute;
 * an inline function works but is re-run on every render of the component.
 *
 * @param service The service from the component's context.
 * @param selector Reads the slice from a snapshot. Must be pure.
 * @param isEqual Decides whether a new slice equals the previous one.
 * @returns The current slice.
 *
 * @example
 * ```tsx
 * const item = useSelector(service, (snapshot) => selectListboxItemState(snapshot, value));
 * ```
 */
export function useSelector<TContext, TProps, TSelected>(
  service: Pick<Service<TContext, TProps, never>, "subscribe" | "getSnapshot">,
  selector: (snapshot: Snapshot<TContext, TProps>) => TSelected,
  isEqual: (previous: TSelected, next: TSelected) => boolean = shallowEqual,
): TSelected {
  const getSelection = useMemo(
    () => createSelectionGetter(service, selector, isEqual),
    [service, selector, isEqual],
  );
  return useSyncExternalStore(service.subscribe, getSelection, getSelection);
}

/**
 * `useSyncExternalStore` compares results with `Object.is`, so the getter memoizes the selection
 * per snapshot and returns the previous object when the new selection is equal to it.
 */
function createSelectionGetter<TContext, TProps, TSelected>(
  service: Pick<Service<TContext, TProps, never>, "getSnapshot">,
  selector: (snapshot: Snapshot<TContext, TProps>) => TSelected,
  isEqual: (previous: TSelected, next: TSelected) => boolean,
): () => TSelected {
  let memo: { snapshot: Snapshot<TContext, TProps>; selection: TSelected } | null = null;
  return () => {
    const snapshot = service.getSnapshot();
    if (memo && memo.snapshot === snapshot) return memo.selection;
    const next = selector(snapshot);
    const selection = memo && isEqual(memo.selection, next) ? memo.selection : next;
    memo = { snapshot, selection };
    return selection;
  };
}
