import { getCurrentInstance, inject, onMounted, ssrContextKey } from "vue";

/**
 * Returns a function that runs a callback once the calling component has mounted: right away
 * after that, and in call order at the mounted hook before it. Call it in `setup()`.
 *
 * It exists for what a ref reports to a machine. Vue calls function refs while it hydrates, one
 * element at a time, so a report made there changes the machine between the first client render
 * of two parts. A part that renders after the reporting
 * element then renders values the server never had, and Vue does not patch attributes during
 * hydration (it only warns), so the server's markup stays. Held until `onMounted`, which runs
 * after the whole tree has hydrated, the first client render equals the server render and the
 * report arrives as a normal update that patches the DOM. On a client-only mount the hook runs in
 * the same flush as the refs, so nothing is delayed in a way a user sees.
 *
 * Outside a component instance, and while rendering on the server (where no hook runs and
 * nothing hydrates), there is nothing to wait for and callbacks run immediately.
 *
 * @example
 * ```ts
 * const afterMount = useAfterMount();
 * const report = (node: HTMLElement | null) => afterMount(() => ref(node));
 * ```
 */
export function useAfterMount(): (run: () => void) => void {
  const waits = getCurrentInstance() !== null && inject(ssrContextKey, null) === null;
  let queue: Array<() => void> | undefined = waits ? [] : undefined;
  if (queue) {
    onMounted(() => {
      const pending = queue;
      queue = undefined;
      for (const run of pending ?? []) run();
    });
  }
  return (run) => {
    if (queue) queue.push(run);
    else run();
  };
}
