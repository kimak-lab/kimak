import type { Service } from "@kimak/core";
import { getCurrentScope, onScopeDispose, shallowRef, watchEffect } from "vue";

const untrackedServices = new WeakMap<object, object>();

/**
 * Creates a machine service for a Root component and binds it to Vue.
 *
 * The service is created once. `getProps` runs inside a `watchEffect`, so every
 * reactive value it reads (component props, the inherited direction) is pushed
 * to the machine when it changes. The returned service has a reactive
 * `getSnapshot()`: a render function or `computed` that calls it, directly or
 * through `connect()`, re-runs when the snapshot changes. Everything else on
 * the service (`send`, `ref`, `refs`) is the core service unchanged.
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
 * const getApi = () => connectPopover(service, normalizeProps);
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

  const getTrackedSnapshot = () => snapshot.value;
  const tracked = new Proxy(service, {
    get(target, key, receiver) {
      if (key === "getSnapshot") return getTrackedSnapshot;
      return Reflect.get(target, key, receiver) as unknown;
    },
  });
  untrackedServices.set(tracked, service);
  return tracked;
}

/**
 * Returns the core service behind a service from {@link useMachine}, whose
 * `getSnapshot()` does not register a reactive dependency.
 *
 * Item parts of list components use it to call `connect()` in render after
 * they subscribed to their own slice with `useSelector`, so a change elsewhere
 * in the snapshot does not re-render them. A service that did not come from
 * `useMachine` is returned as is.
 */
export function untracked<TService extends object>(service: TService): TService {
  return (untrackedServices.get(service) as TService | undefined) ?? service;
}
