/**
 * Creates a lookup that builds one value per service, on first use, and keeps it in a `WeakMap`
 * keyed by the service.
 *
 * `connect()` runs on every render, while a hover controller holds timers and a pointer tracker
 * that must survive re-renders. The service is the one object that exists exactly as long as the
 * component in every adapter, so the same lookup works in React, Vue, and Svelte and the entry
 * is collected with the service.
 *
 * @example
 * ```ts
 * const getHover = createServiceLookup((service: TooltipService) => createTooltipHover(service));
 * getHover(service) === getHover(service); // true
 * ```
 */
export function createServiceLookup<Service extends object, Value>(
  create: (service: Service) => Value,
): (service: Service) => Value {
  const values = new WeakMap<Service, Value>();
  return (service) => {
    let value = values.get(service);
    if (value === undefined) {
      value = create(service);
      values.set(service, value);
    }
    return value;
  };
}
