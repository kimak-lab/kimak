import { createTimer, type Timer } from "../platform/timer.js";
import { getToastDuration } from "./toast.reducer.js";
import type { Toaster } from "./toast.toaster.js";

/** Why lifetimes are paused. They run again only when none of the reasons holds. */
export type PauseReason = "pointer" | "focus" | "idle";

/** The lifetimes of the open toasts of a toaster, as returned by {@link trackLifetimes}. */
export interface Lifetimes {
  /** Sets or clears one reason to pause. The remaining time of every running toast is kept. */
  setPaused: (reason: PauseReason, paused: boolean) => void;
  /** Stops every countdown and stops listening to the toaster. */
  stop: () => void;
}

interface Entry {
  timer: Timer;
  /** The `lifetime` of the toast the countdown was started for. */
  lifetime: number;
}

/**
 * Runs one countdown per open toast with a finite duration, and closes the toast
 * (`toaster.autoClose`) when it ends. A toast that was queued starts its countdown when it
 * becomes open, which is when this sees it. A new `lifetime` on the toast (an `update()` that
 * changed `type` or `duration`) restarts its countdown. A toast that closes or goes away stops its
 * countdown.
 *
 * While any reason to pause holds, new countdowns are started paused, so a toast that appears
 * under a resting pointer keeps its full duration until the pointer leaves.
 */
export function trackLifetimes(toaster: Toaster): Lifetimes {
  const entries = new Map<string, Entry>();
  const reasons = new Set<PauseReason>();

  const sync = (): void => {
    const { context, props } = toaster.getSnapshot();
    const open = new Set<string>();
    for (const toast of context.toasts) {
      if (toast.state !== "open") continue;
      open.add(toast.id);

      const entry = entries.get(toast.id);
      if (entry?.lifetime === toast.lifetime) continue;
      entry?.timer.stop();
      entries.delete(toast.id);

      // `Infinity` never closes by itself: no countdown at all.
      const duration = getToastDuration(toast, props);
      if (!Number.isFinite(duration)) continue;

      const { id } = toast;
      const timer = createTimer(duration, () => {
        entries.delete(id);
        toaster.autoClose(id);
      });
      entries.set(id, { timer, lifetime: toast.lifetime });
      timer.start();
      if (reasons.size > 0) timer.pause();
    }
    for (const [id, entry] of entries) {
      if (open.has(id)) continue;
      entry.timer.stop();
      entries.delete(id);
    }
  };

  const unsubscribe = toaster.subscribe(sync);
  sync();

  return {
    setPaused: (reason, paused) => {
      const was = reasons.size > 0;
      if (paused) reasons.add(reason);
      else reasons.delete(reason);
      const now = reasons.size > 0;
      if (was === now) return;
      for (const { timer } of entries.values()) {
        if (now) timer.pause();
        else timer.resume();
      }
    },
    stop: () => {
      unsubscribe();
      for (const { timer } of entries.values()) timer.stop();
      entries.clear();
    },
  };
}
