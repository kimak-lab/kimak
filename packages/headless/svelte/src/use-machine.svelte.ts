import type { Service } from "@kimak/core";
import { untrack } from "svelte";

/** Reads the version signal each machine keeps for {@link tracked}, keyed by its service. */
const versionReaders = new WeakMap<object, () => number>();

/**
 * Creates a machine service for the lifetime of the calling component and
 * binds it to Svelte's reactivity. A Root calls it once and provides the
 * service to its parts.
 *
 * The service is created once, and it is the only object that stands for the
 * machine: the Root puts it in context, `connect<Pascal>()` receives it, and
 * `track<Pascal>()` effects receive it. Core keeps per-service state keyed by
 * that object (the hover controller of Tooltip and Hover Card), so a second
 * object for the same machine would split it.
 *
 * Its `getSnapshot()` is **not** reactive. Reading it never subscribes
 * whatever is running, and that is what keeps an event handler safe: a handler
 * or a document listener from a `track<Pascal>()` effect can fire inside
 * another component's `$effect` (a dialog that moves focus onto a hover card
 * trigger), and a reactive read there would restart that effect on every
 * change of the machine. A `$derived` or template that must follow the machine
 * opts in with {@link tracked}: `$derived.by(() => connect<Pascal>(tracked(service), normalizeProps))`.
 * Item parts follow a slice with `useSelector(service, selector)` instead.
 *
 * - `getProps` is read inside a pre-effect: whenever a prop it reads changes,
 *   the service gets the new props before the DOM updates, and subscribers
 *   are notified once.
 * - The service is a plain object, never a `$state` proxy, so `service.refs`
 *   holds the real nodes that `track*()` effects read.
 *
 * Call it during component initialisation.
 *
 * @param create The machine factory, such as `createPopoverMachine`.
 * @param getProps Returns the current machine props. Read every reactive value
 *   the machine depends on inside it.
 *
 * @example
 * ```ts
 * const service = useMachine(createPopoverMachine, () => ({ ...props, id: id ?? uid }));
 * const api = $derived.by(() => connectPopover(tracked(service), normalizeProps));
 * ```
 */
export function useMachine<TContext, TProps, TEvent extends { type: string }>(
  create: (props: TProps) => Service<TContext, TProps, TEvent>,
  getProps: () => TProps,
): Service<TContext, TProps, TEvent> {
  const service = create(untrack(getProps));
  let version = $state(0);
  versionReaders.set(service, () => version);

  // The listener can run inside the props effect below (through `flush`), so
  // the increment must not make that effect depend on `version`.
  $effect.pre(() =>
    service.subscribe(() => {
      untrack(() => (version += 1));
    }),
  );

  // Before the DOM updates, so parts that read the snapshot in this update
  // already see the new props.
  $effect.pre(() => {
    service.setProps(getProps());
    service.flush();
  });

  return service;
}

/**
 * Makes the `$derived` or template effect that is running depend on the
 * machine, and returns the same service. Call it where the result is read, not
 * where the service is stored: `$derived.by(() => connect<Pascal>(tracked(service), normalizeProps))`
 * in a Root, or in a part that must follow every change of the machine.
 *
 * Do not use it in an event handler or a `$effect`, and not in an item part
 * that follows a slice with `useSelector`: those read `service.getSnapshot()`
 * plainly. A service that did not come from {@link useMachine} is returned as is.
 *
 * @example
 * ```ts
 * const api = $derived.by(() => connectTabs(tracked(service), normalizeProps));
 * ```
 */
export function tracked<TService extends object>(service: TService): TService {
  void versionReaders.get(service)?.();
  return service;
}
