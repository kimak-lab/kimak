import { shallowEqual, type EqualityFn, type Service, type Snapshot } from "@kimak/core";
import { computed, type ComputedRef } from "vue";
import { tracked } from "./use-machine.js";

/**
 * Derives a slice of a machine snapshot that only notifies its dependents
 * when the slice itself changes.
 *
 * The computed re-runs `selector` on every snapshot change, but keeps the
 * previous value when `isEqual` says the new one is the same, so a render
 * function that reads `slice.value` re-renders only when its slice changed.
 * `service` must be the service {@link useMachine} returned; the computed subscribes to its
 * snapshot itself, so the selector is the only thing an item depends on.
 *
 * Item parts of list components (Tabs, Select, Menu) render from it, so that
 * moving the highlight re-renders the two affected items, not the whole list:
 *
 * 1. Select the item's state with core's pure reader:
 *    `useSelector(service, (snapshot) => selectTabsItemState(snapshot, props.value))`.
 * 2. In render, read `slice.value` and nothing else that is reactive.
 * 3. To build the item props, call `connect()` on the plain `service`, not on
 *    `tracked(service)`. Its `getSnapshot()` does not subscribe, so the item
 *    still depends on its slice only. Everything the item renders must
 *    therefore be part of the slice.
 * 4. Event handlers may read the service freely; reads outside render and
 *    `computed` never subscribe.
 *
 * @param isEqual Decides whether a new slice equals the previous one.
 * Defaults to a shallow comparison (`Object.is` per key of an object or array).
 *
 * @example
 * ```ts
 * const state = useSelector(service, (snapshot) => selectTabsItemState(snapshot, props.value));
 * return () => {
 *   void state.value;
 *   const api = connectTabs(service, normalizeProps);
 *   return h("button", mergeProps(api.getTriggerProps({ value: props.value }), attrs), slots);
 * };
 * ```
 */
export function useSelector<TContext, TProps, TEvent extends { type: string }, TSlice>(
  service: Service<TContext, TProps, TEvent>,
  selector: (snapshot: Snapshot<TContext, TProps>) => TSlice,
  isEqual: EqualityFn<TSlice> = shallowEqual,
): ComputedRef<TSlice> {
  return computed((previous: TSlice | undefined) => {
    const next = selector(tracked(service).getSnapshot());
    return previous !== undefined && isEqual(previous, next) ? previous : next;
  });
}
