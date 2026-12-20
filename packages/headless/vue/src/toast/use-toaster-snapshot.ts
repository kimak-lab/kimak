import {
  shallowEqual,
  type Snapshot,
  type Toaster,
  type ToasterContext,
  type ToasterProps,
} from "@kimak/core";
import { computed, shallowRef, watchPostEffect, type ComputedRef, type ShallowRef } from "vue";

/** The snapshot of a toaster: its toasts and its options. */
export type ToasterSnapshot = Snapshot<ToasterContext, ToasterProps>;

/**
 * Follows a toaster, and returns its snapshot as a ref that changes whenever the store does.
 *
 * `useMachine` and `useSelector` cannot do this: they follow a service a Root created, through a
 * signal only `useMachine` registers, and a toaster is a store created outside the tree that no
 * Root owns. A toaster has `subscribe` and `getSnapshot`, so this subscribes to it directly.
 *
 * The subscription starts in a post-flush effect: never on the server, where nothing would ever
 * stop it and the module-level toaster would collect one listener per request, and after
 * mount, which also reads the store once to catch a change between `setup()` and the mount. It
 * stops when the component unmounts.
 *
 * @example
 * ```ts
 * const snapshot = useToasterSnapshot(toaster);
 * const ids = useToasterSelector(snapshot, selectToastIds);
 * ```
 */
export function useToasterSnapshot(toaster: Toaster): Readonly<ShallowRef<ToasterSnapshot>> {
  const snapshot = shallowRef(toaster.getSnapshot());
  const sync = () => {
    snapshot.value = toaster.getSnapshot();
  };
  watchPostEffect((onCleanup) => {
    onCleanup(toaster.subscribe(sync));
    sync();
  });
  return snapshot;
}

/**
 * Derives a slice of a toaster snapshot that only notifies its dependents when the slice itself
 * changes: a render that reads `slice.value` re-renders for its own slice and for nothing else.
 *
 * @param isEqual - Decides whether a new slice equals the previous one. Defaults to a shallow
 *   comparison, so a list of ids that did not change keeps its identity. Pass `Object.is` for one
 *   toast, which the store replaces when that toast changes and keeps otherwise.
 *
 * @example
 * ```ts
 * const toast = useToasterSelector(snapshot, (value) => selectToast(value, id), Object.is);
 * ```
 */
export function useToasterSelector<TSlice>(
  snapshot: Readonly<ShallowRef<ToasterSnapshot>>,
  selector: (snapshot: ToasterSnapshot) => TSlice,
  isEqual: (previous: TSlice, next: TSlice) => boolean = shallowEqual,
): ComputedRef<TSlice> {
  return computed((previous: TSlice | undefined) => {
    const next = selector(snapshot.value);
    return previous !== undefined && isEqual(previous, next) ? previous : next;
  });
}
