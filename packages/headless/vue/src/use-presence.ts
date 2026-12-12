import { onAnimationsFinished, shouldMount } from "@kimak/core";
import { computed, onScopeDispose, shallowRef, watch, type ComputedRef } from "vue";

/** Input of {@link usePresence}. */
export interface UsePresenceOptions {
  /** Reads whether the part is logically present, for example `() => getApi().open`. */
  present: () => boolean;
  /** Reads the part's `forceMount` prop. */
  forceMount?: () => boolean | undefined;
}

/** What a presence part needs from {@link usePresence}. */
export interface UsePresenceReturn {
  /** Whether the part renders its element. Return `null` from render while it is `false`. */
  mounted: ComputedRef<boolean>;
  /**
   * Callback ref for the part's host element. Merge it into the host props
   * (`mergeProps(partProps, { ref: presence.ref }, attrs)`) so the exit
   * animation can be observed.
   */
  ref: (node: HTMLElement | null) => void;
}

/**
 * Keeps a presence part (one listed in `spec.presence.parts`) mounted until
 * its exit animation has finished.
 *
 * When `present` turns `false`, the part stays mounted, now with
 * `data-state="closed"` from `connect()`, until `onAnimationsFinished` reports
 * that no finite animation runs on the host element or its subtree. Turning
 * `present` back on during the exit cancels the wait. `forceMount` keeps the
 * part mounted regardless. Where nothing can animate (jsdom, no
 * `getAnimations`), the part unmounts in the same flush that closed it.
 *
 * Effects that belong to the open state (`trackPopover`) keep watching
 * `present`, not `mounted`, so they stop as soon as the exit starts.
 *
 * @example
 * ```ts
 * const presence = usePresence({ present: () => getApi().open, forceMount: () => props.forceMount });
 * return () => {
 *   if (!presence.mounted.value) return null;
 *   return h("div", mergeProps(getApi().getContentProps(), { ref: presence.ref }, attrs), slots);
 * };
 * ```
 */
export function usePresence(options: UsePresenceOptions): UsePresenceReturn {
  const present = computed(options.present);
  const exiting = shallowRef(false);
  let node: HTMLElement | null = null;
  let cancelExit: (() => void) | undefined;

  const stopExit = () => {
    cancelExit?.();
    cancelExit = undefined;
  };

  // `sync` so `exiting` is set in the same tick `present` turns false: the
  // render that applies `data-state="closed"` already sees it, and the part is
  // never unmounted for a frame. `onAnimationsFinished` waits a frame itself,
  // after that render, before it looks for animations.
  watch(
    present,
    (isPresent, wasPresent) => {
      stopExit();
      if (isPresent || !wasPresent || !node) {
        exiting.value = false;
        return;
      }
      exiting.value = true;
      cancelExit = onAnimationsFinished(node, () => {
        cancelExit = undefined;
        exiting.value = false;
      });
    },
    { flush: "sync" },
  );

  onScopeDispose(stopExit);

  const mounted = computed(
    () =>
      shouldMount({ present: present.value, forceMount: options.forceMount?.() }) || exiting.value,
  );

  return {
    mounted,
    ref: (element) => {
      node = element;
    },
  };
}
