import { getCurrentInstance, useId } from "vue";

/**
 * Returns a default id for a component instance, built on Vue `useId()` so the
 * server and the client agree during hydration. `app.config.idPrefix` keeps
 * ids unique when several apps share a page (for example one Astro island per
 * app).
 *
 * Call it once in `setup()` of a Root and use it when the consumer passes no
 * `id`. Outside `setup()` there is no instance to derive a stable id from, so
 * it throws instead of falling back to a counter that would break hydration.
 *
 * @example
 * ```ts
 * const defaultId = createKimakId();
 * const service = useMachine(createPopoverMachine, () => ({ ...props, id: props.id ?? defaultId }));
 * ```
 */
export function createKimakId(): string {
  if (!getCurrentInstance()) {
    throw new Error("[kimak] createKimakId() must be called inside a component's setup()");
  }
  return `kimak-${useId()}`;
}
