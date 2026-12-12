import type { Dict } from "./types.js";

/** A callback ref, an object ref (`{ current }`), or nothing. */
export type PossibleRef<T> = ((node: T) => void) | { current: T | null } | null | undefined;

function isPlainObject(value: unknown): value is Dict {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isRef(value: unknown): value is NonNullable<PossibleRef<unknown>> {
  return typeof value === "function" || (isPlainObject(value) && "current" in value);
}

function compose<T extends unknown[]>(
  left: (...args: T) => void,
  right: (...args: T) => void,
): (...args: T) => void {
  return (...args) => {
    left(...args);
    right(...args);
  };
}

/**
 * Combines several refs into one callback ref that forwards the node to each.
 *
 * Callback refs are called with the node; object refs get it assigned to
 * `current`. Empty entries are skipped.
 *
 * @example
 * ```ts
 * const ref = composeRefs(service.ref("trigger"), consumerRef);
 * ```
 */
export function composeRefs<T>(...refs: PossibleRef<T>[]): (node: T) => void {
  return (node) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    }
  };
}

/**
 * Merges prop bags from left to right, the way a part merges the props from
 * `connect()` with the props a consumer passed.
 *
 * - `class` / `className` are joined with a space.
 * - `style` objects are shallow-merged; later keys win.
 * - Event handlers (any two functions under the same key) both run, in order.
 * - `ref` values are composed with {@link composeRefs}, so callback refs and
 *   object refs can be mixed.
 * - For everything else the last defined value wins; `undefined` never
 *   overwrites an earlier value.
 * - Symbol keys are carried over (Svelte attachments travel under symbols).
 *
 * @example
 * ```ts
 * const props = mergeProps(api.getTriggerProps(), consumerProps);
 * ```
 */
export function mergeProps(...bags: Array<object | undefined>): Dict {
  const result: Dict = {};

  for (const bag of bags as Array<Dict | undefined>) {
    if (!bag) continue;
    for (const key of Object.keys(bag)) {
      const incoming = bag[key];
      const current = result[key];

      if (key === "class" || key === "className") {
        const joined = [current, incoming].filter(Boolean).join(" ");
        result[key] = joined || undefined;
        continue;
      }

      if (key === "style" && isPlainObject(current) && isPlainObject(incoming)) {
        result[key] = { ...current, ...incoming };
        continue;
      }

      // Object refs are not functions, so refs need their own branch before the
      // generic "two functions compose" rule below.
      if (key === "ref" && isRef(current) && isRef(incoming)) {
        result[key] = composeRefs(current, incoming);
        continue;
      }

      if (typeof current === "function" && typeof incoming === "function") {
        result[key] = compose(
          current as (...args: unknown[]) => void,
          incoming as (...args: unknown[]) => void,
        );
        continue;
      }

      result[key] = incoming !== undefined ? incoming : current;
    }

    for (const key of Object.getOwnPropertySymbols(bag)) {
      const incoming = (bag as Record<symbol, unknown>)[key];
      (result as Record<symbol, unknown>)[key] =
        incoming !== undefined ? incoming : (result as Record<symbol, unknown>)[key];
    }
  }

  return result;
}
