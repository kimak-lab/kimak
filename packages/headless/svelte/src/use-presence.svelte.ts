import { onAnimationsFinished, shouldMount, type PresenceState } from "@kimak/core";

/** What a presence part reads from {@link usePresence}. */
export interface UsePresenceReturn {
  /** Whether the part should be in the DOM. Wrap the part's element in `{#if presence.mounted}`. */
  readonly mounted: boolean;
  /**
   * Callback ref that gives the presence the part's node, so it can wait for
   * the exit animation. Merge it into the part props (`mergeProps` turns it
   * into an attachment). Its identity never changes.
   */
  readonly ref: (node: HTMLElement | null) => void;
}

/**
 * Keeps a presence part (one listed in `spec.presence.parts`) mounted while it
 * is present, while `forceMount` is set, and, after it stops being present,
 * until `onAnimationsFinished` reports that the exit animations on its node
 * and subtree are done.
 *
 * - The part never unmounts for a frame when it closes: `mounted` stays true
 *   from the moment `present` turns false until the wait ends.
 * - Becoming present again during the exit cancels the wait.
 * - Without `Element.getAnimations` (jsdom) the wait ends at once, so a
 *   closed part unmounts in the same update.
 *
 * Call it during component initialisation.
 *
 * @param getState Returns `present` and `forceMount`. Read reactive values inside it.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   let { as = "div", forceMount = false, children, ...rest }: PopoverContentProps = $props();
 *   const { getApi } = usePopoverContext();
 *   const presence = usePresence(() => ({ present: getApi().open, forceMount }));
 *   const merged = $derived(mergeProps(getApi().getContentProps(), { ref: presence.ref }, rest));
 * </script>
 *
 * {#if presence.mounted}
 *   <svelte:element this={as} {...merged}>{@render children?.()}</svelte:element>
 * {/if}
 * ```
 */
export function usePresence(getState: () => PresenceState): UsePresenceReturn {
  const present = $derived(getState().present);
  const forceMount = $derived(Boolean(getState().forceMount));
  // Plain variable: the node is only read when an exit starts, never rendered.
  let node: HTMLElement | null = null;
  // True once the last exit finished, or when the part starts absent. Seeded from the getter,
  // not from the derived above: only the initial value is wanted here.
  let exited = $state(!getState().present);

  $effect(() => {
    if (present) {
      exited = false;
      return;
    }
    if (exited) return;
    if (!node) {
      exited = true;
      return;
    }
    // Returning the cancel function stops the wait when the part becomes
    // present again or unmounts.
    return onAnimationsFinished(node, () => {
      exited = true;
    });
  });

  const mounted = $derived(shouldMount({ present, forceMount }) || !exited);

  const ref = (next: HTMLElement | null) => {
    node = next;
  };

  return {
    get mounted() {
      return mounted;
    },
    ref,
  };
}
