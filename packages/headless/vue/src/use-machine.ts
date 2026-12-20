import type { Service } from "@kimak/core";
import { getCurrentScope, onScopeDispose, shallowRef, watchEffect, type ShallowRef } from "vue";
import { useAfterMount } from "./use-after-mount.js";

/** The signal each machine keeps for {@link tracked}, keyed by the service `useMachine` returned. */
const snapshotSignals = new WeakMap<object, ShallowRef<unknown>>();

/**
 * Creates a machine service for a Root component and binds it to Vue.
 *
 * The service is created once, and it is the only object that stands for the machine: parts read
 * it from the Root's context, `connect()` receives it, and `track<Pascal>()` effects receive it.
 * Core keeps per-service state keyed by that object (the tooltip's hover controller), so a
 * second object for the same machine would split it.
 *
 * Its `getSnapshot()` is **not** reactive. Reading it never subscribes whatever is running, and
 * that is what keeps an event handler safe: a handler can fire inside another component's effect
 * (a dialog that moves focus onto a tooltip trigger), and a reactive read there would restart
 * that effect on every change of the machine. A render or `computed` that must follow the machine
 * opts in with {@link tracked}: `connect<Pascal>(tracked(service), normalizeProps)`. Item parts
 * subscribe to a slice with `useSelector(service, selector)` instead.
 *
 * `getProps` runs inside a `watchEffect`, so every reactive value it reads (component props, the
 * inherited direction) is pushed to the machine when it changes.
 *
 * `send` is held until the component that created the machine has mounted: events sent before
 * that run in order at `onMounted`, and later ones go straight through. Before mount only refs
 * send (a user cannot interact yet), and Vue calls function refs while it hydrates, one element
 * at a time. A report made there (a label that has rendered, a control's own id) would change
 * what a later part renders in its first client render, which then differs from the server
 * markup, and Vue does not patch attributes against the server markup while hydrating. Held
 * until the whole tree has hydrated, the first client render equals the server's and the report
 * is an ordinary update. On the server, and without a component instance, `send` is never held.
 *
 * Call it in `setup()` of the Root, then `provide` the service to the parts.
 *
 * @param create The core machine factory, such as `createPopoverMachine`.
 * @param getProps Builds the machine props from reactive state. Return a new
 * object; the machine treats every call as a prop update.
 *
 * @example
 * ```ts
 * const dir = useDirection(() => props.dir);
 * const service = useMachine(createPopoverMachine, () => ({ ...props, dir: dir() }));
 * const getApi = () => connectPopover(tracked(service), normalizeProps);
 * ```
 */
export function useMachine<TContext, TProps, TEvent extends { type: string }>(
  create: (props: TProps) => Service<TContext, TProps, TEvent>,
  getProps: () => TProps,
): Service<TContext, TProps, TEvent> {
  const service = create(getProps());
  const snapshot = shallowRef(service.getSnapshot());
  const syncSnapshot = () => {
    snapshot.value = service.getSnapshot();
  };

  // Pre-flush: props reach the machine before the parts re-render. `flush()`
  // then notifies other subscribers of the prop change, the way adapters do
  // after a commit.
  watchEffect(() => {
    service.setProps(getProps());
    syncSnapshot();
    service.flush();
  });

  if (getCurrentScope()) {
    onScopeDispose(service.subscribe(syncSnapshot));
  }

  const afterMount = useAfterMount();
  const send: typeof service.send = (event) => afterMount(() => service.send(event));
  // The one service every part sees: `send` held until mount, everything else the core service.
  const held = new Proxy(service, {
    get(target, key, receiver) {
      if (key === "send") return send;
      return Reflect.get(target, key, receiver) as unknown;
    },
  });
  snapshotSignals.set(held, snapshot);
  return held;
}

/**
 * Makes the render or `computed` that is running depend on the machine's snapshot, and returns
 * the same service. Call it where the result is read, not where the service is stored:
 * `connect<Pascal>(tracked(service), normalizeProps)` in a Root's `getApi()` or in a part's
 * render, so that part re-renders on every change of the machine.
 *
 * Do not use it in an event handler or an effect, and not in an item part that subscribes to a
 * slice with `useSelector`: those read `service.getSnapshot()` plainly. A service that did not
 * come from {@link useMachine} is returned as is.
 *
 * @example
 * ```ts
 * const getApi = () => connectTabs(tracked(service), normalizeProps);
 * return () => h("div", mergeProps(getApi().getRootProps(), attrs), slots.default?.());
 * ```
 */
export function tracked<TService extends object>(service: TService): TService {
  void snapshotSignals.get(service)?.value;
  return service;
}
