import { trackToastFocus } from "./toast.focus.js";
import { trackPageIdle, trackPointerInside } from "./toast.interaction.js";
import { trackLifetimes } from "./toast.lifetimes.js";
import { createToastRegion } from "./toast.region.js";
import type { Toaster } from "./toast.toaster.js";

/** Starts everything a mounted region needs. See {@link trackToaster}. */
function startToaster(toaster: Toaster): () => void {
  const region = createToastRegion(toaster);
  const { props } = toaster.getSnapshot();
  const lifetimes = trackLifetimes(toaster);
  const stops: Array<() => void> = [lifetimes.stop];

  if (props.pauseOnPageIdle) {
    stops.push(
      trackPageIdle(region.doc, (idle) => {
        lifetimes.setPaused("idle", idle);
      }),
    );
  }
  if (props.pauseOnInteraction) {
    stops.push(
      trackPointerInside(region, (inside) => {
        lifetimes.setPaused("pointer", inside);
      }),
    );
  }
  stops.push(
    trackToastFocus(region, (inside) => {
      if (props.pauseOnInteraction) lifetimes.setPaused("focus", inside);
    }),
  );

  return () => {
    for (const stop of stops.reverse()) stop();
  };
}

/** One running tracker per toaster, shared by every caller, with the number of callers. */
const trackers = new WeakMap<Toaster, { count: number; stop: () => void }>();

/**
 * Behavior for a mounted toast region. Framework-agnostic. It starts:
 *
 * 1. **Lifetimes.** A countdown per open toast (`platform/timer`), which closes it and reports
 *    `onAutoClose` when it ends. A queued toast starts its countdown when it is shown. `update()`
 *    restarts it when `type` or `duration` changes. Toasts added before this runs, or while no
 *    region is mounted (also on a server), wait: their countdowns start now.
 * 2. **Pausing.** Every countdown is paused, keeping its remaining time, while the pointer is over
 *    the region or focus is inside it (`pauseOnInteraction`), and while the document is hidden
 *    (`pauseOnPageIdle`). They continue when no reason is left.
 * 3. **Focus.** The shortcut (`hotkey`), Escape, and moving focus off a toast that closes. See
 *    {@link trackToastFocus}.
 *
 * The listeners are on the window, and they read the region's elements when an event arrives, so
 * the adapter may call it before or after the viewport is in the DOM (a portal mounts one render
 * later). Call it after mount, never during setup or on the server (React `useLayoutEffect`, Vue
 * `watchPostEffect`, Svelte `$effect` + `tick()`), and run the cleanup on unmount.
 *
 * A toaster has one tracker. Calling this again for the same toaster (two `Toaster` components,
 * or a remount that overlaps) shares the running one instead of starting a second set of timers
 * and listeners; they stop when every caller has run its cleanup. It does not throw, so a
 * duplicated region degrades to one that works.
 *
 * Cleanup stops every countdown and removes every listener. Open toasts stay open; tracking again
 * starts their countdowns from the full duration.
 *
 * @returns A cleanup function. Safe to call twice.
 *
 * @example
 * ```ts
 * // after the viewport is mounted
 * const stop = trackToaster(toaster);
 * // on unmount
 * stop();
 * ```
 */
export function trackToaster(toaster: Toaster): () => void {
  let tracker = trackers.get(toaster);
  if (!tracker) {
    tracker = { count: 0, stop: startToaster(toaster) };
    trackers.set(toaster, tracker);
  }
  tracker.count += 1;
  const shared = tracker;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    shared.count -= 1;
    if (shared.count > 0) return;
    shared.stop();
    if (trackers.get(toaster) === shared) trackers.delete(toaster);
  };
}
