import {
  shallowEqual,
  type Snapshot,
  type Toaster,
  type ToasterContext,
  type ToasterProps,
} from "@kimak/core";
import { createSubscriber } from "svelte/reactivity";

/** The snapshot of a toaster: its toasts and its options. */
export type ToasterSnapshot = Snapshot<ToasterContext, ToasterProps>;

/** One subscriber per toaster, shared by every region and part that reads it. */
const subscribers = new WeakMap<Toaster, () => void>();

function getSubscriber(toaster: Toaster): () => void {
  let subscribe = subscribers.get(toaster);
  if (!subscribe) {
    subscribe = createSubscriber((update) => toaster.subscribe(update));
    subscribers.set(toaster, subscribe);
  }
  return subscribe;
}

/**
 * Follows a toaster and returns a getter of its snapshot that changes whenever the store does.
 *
 * `useMachine`, `tracked()`, and `useSelector` cannot do this: they follow a service a Root
 * created, through a version signal only `useMachine` registers, and a toaster is a store
 * created outside the tree that no Root owns. `useSelector(toaster.service, …)` compiles and
 * never updates. A toaster has `subscribe` and `getSnapshot`, so this subscribes to it directly,
 * with `createSubscriber`: the listener is added when a rendered part first reads the getter and
 * removed when the last one unmounts, and it is never added on the server (nothing there is
 * reactive), so a module-level toaster collects no listeners during server rendering.
 *
 * Read the getter in a `$derived` or in markup. Reading it in an event handler returns the
 * current snapshot without subscribing.
 *
 * @param getToaster Returns the toaster to follow. Read inside, so a change of the toaster is
 *   followed.
 *
 * @example
 * ```ts
 * const getSnapshot = useToasterSnapshot(() => toaster);
 * const getIds = useToasterSelector(getSnapshot, selectToastIds);
 * ```
 */
export function useToasterSnapshot(getToaster: () => Toaster): () => ToasterSnapshot {
  const snapshot = $derived.by(() => {
    const toaster = getToaster();
    getSubscriber(toaster)();
    return toaster.getSnapshot();
  });
  return () => snapshot;
}

const UNSET = Symbol("unset");

/**
 * Reads one slice of a toaster snapshot. Dependents of the returned getter re-run only when the
 * slice changes according to `isEqual`, so the list of a region follows its ids and not the
 * text of its toasts.
 *
 * @param isEqual Decides whether a new slice equals the previous one. Defaults to a shallow
 *   comparison, so a list of ids that did not change keeps its identity.
 *
 * @example
 * ```ts
 * const getIds = useToasterSelector(getSnapshot, selectToastIds);
 * ```
 */
export function useToasterSelector<TSlice>(
  getSnapshot: () => ToasterSnapshot,
  selector: (snapshot: ToasterSnapshot) => TSlice,
  isEqual: (previous: TSlice, next: TSlice) => boolean = shallowEqual,
): () => TSlice {
  let previous: TSlice | typeof UNSET = UNSET;

  // Returning the previous value when the slice is equal keeps the derived's value identical,
  // so Svelte does not invalidate what depends on it.
  const slice = $derived.by(() => {
    const next = selector(getSnapshot());
    if (previous !== UNSET && isEqual(previous, next)) return previous;
    previous = next;
    return next;
  });

  return () => slice;
}
