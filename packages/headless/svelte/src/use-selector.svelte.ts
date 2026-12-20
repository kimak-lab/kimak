import { shallowEqual, type Service, type Snapshot } from "@kimak/core";
import { tracked } from "./use-machine.svelte.js";

/** Returns whether two selected slices are equal, so dependents can skip an update. */
export type SelectorEqualityFn<T> = (previous: T, next: T) => boolean;

const UNSET = Symbol("unset");

/**
 * Reads one slice of a service's snapshot. Dependents of the returned getter
 * re-run only when the slice changes according to `isEqual`, not on every
 * change of the machine.
 *
 * Item parts of collection components (Tabs, Select, Menu) render from it so
 * that moving the highlight updates two items, not the whole list. Select
 * through the component's pure `select<Pascal>ItemState(snapshot, value)`,
 * read the slice in the part's `$derived`, and call `connect()` with the plain
 * service: its `getSnapshot()` is not reactive, so the part depends on the
 * slice only. This is correct because core builds item props from that slice
 * only. The getter reads the machine through `tracked()` itself, so callers do
 * not.
 *
 * Call it during component initialisation, with the service from the Root's
 * context (the one `useMachine` returned).
 *
 * @param selector Picks the slice. It runs on every snapshot change, so keep it cheap.
 * @param isEqual Decides whether a new slice equals the previous one.
 *   Defaults to a shallow comparison of objects and arrays.
 * @returns A getter for the current slice. Its identity stays the same while
 *   the slice is equal.
 *
 * @example
 * ```ts
 * // tabs/trigger.svelte
 * let { value, as = "button", ...rest }: TabsTriggerProps = $props();
 * const { service } = useTabsContext();
 * const getItem = useSelector(service, (snapshot) => selectTabsItemState(snapshot, value));
 * const merged = $derived.by(() => {
 *   getItem(); // re-derive only when this item's slice changes
 *   const api = connectTabs(service, normalizeProps);
 *   return mergeProps(api.getTriggerProps({ value }), rest);
 * });
 * ```
 */
export function useSelector<TContext, TProps, TEvent extends { type: string }, TSlice>(
  service: Service<TContext, TProps, TEvent>,
  selector: (snapshot: Snapshot<TContext, TProps>) => TSlice,
  isEqual: SelectorEqualityFn<TSlice> = shallowEqual,
): () => TSlice {
  let previous: TSlice | typeof UNSET = UNSET;

  // Returning the previous object when the slice is equal keeps the derived's
  // value identical, so Svelte does not invalidate what depends on it.
  const slice = $derived.by(() => {
    const next = selector(tracked(service).getSnapshot());
    if (previous !== UNSET && isEqual(previous, next)) return previous;
    previous = next;
    return next;
  });

  return () => slice;
}
