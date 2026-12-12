import type { Service } from "@kimak/core";
import { untrack } from "svelte";

/**
 * Creates a machine service for the lifetime of the calling component and
 * binds it to Svelte's reactivity. A Root calls it once and provides the
 * service to its parts.
 *
 * - `getProps` is read inside a pre-effect: whenever a prop it reads changes,
 *   the service gets the new props before the DOM updates, and subscribers
 *   are notified once. Reading the snapshot never syncs props.
 * - `getSnapshot()` on the returned service is reactive: reading it inside
 *   `$derived`, `$effect`, or markup re-runs when the machine context or the
 *   props change. Everything else is the service itself.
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
 * const api = $derived(connectPopover(service, normalizeProps));
 * ```
 */
export function useMachine<TContext, TProps, TEvent extends { type: string }>(
  create: (props: TProps) => Service<TContext, TProps, TEvent>,
  getProps: () => TProps,
): Service<TContext, TProps, TEvent> {
  const service = create(untrack(getProps));
  let version = $state(0);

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

  return {
    ...service,
    getSnapshot: () => {
      void version;
      return service.getSnapshot();
    },
  };
}
