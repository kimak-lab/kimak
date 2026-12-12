/**
 * The longest delay `setTimeout` honors (2^31 - 1 ms, about 24.8 days). Longer delays overflow
 * and fire immediately, so the timer waits in chunks of at most this size.
 */
const MAX_TIMEOUT_DELAY = 2_147_483_647;

/** A pausable countdown, as returned by {@link createTimer}. */
export interface Timer {
  /** Starts the countdown with the full duration, restarting it if it is running or paused. */
  start: () => void;
  /** Pauses a running countdown and keeps the remaining time. Does nothing otherwise. */
  pause: () => void;
  /** Continues a paused countdown with the remaining time. Does nothing otherwise. */
  resume: () => void;
  /** Cancels the countdown without calling `onDone`, and resets it to the full duration. */
  stop: () => void;
  /**
   * The time left before `onDone`, in ms. It is the full duration before the first start and
   * after `stop()`, and `0` once a run has completed.
   */
  getRemaining: () => number;
  /** Whether the countdown is running. A paused or completed countdown is not running. */
  isRunning: () => boolean;
}

type TimerStatus = "idle" | "running" | "paused";

/**
 * Creates a pausable countdown that calls `onDone` once when `duration` ms have run.
 *
 * Nothing happens until `start()`. A duration of `Infinity` runs forever and never calls
 * `onDone`, which is how a toast that waits for the user to dismiss it is expressed.
 *
 * @param duration - The length of one run, in ms.
 * @param onDone - Called once per completed run. Not called when the run is stopped or restarted.
 *
 * @example
 * const timer = createTimer(5000, () => dismiss());
 * timer.start();
 * content.addEventListener("pointerenter", timer.pause);
 * content.addEventListener("pointerleave", timer.resume);
 */
export function createTimer(duration: number, onDone: () => void): Timer {
  let status: TimerStatus = "idle";
  let remaining = duration;
  let startedAt = 0;
  let handle: ReturnType<typeof setTimeout> | undefined;

  const clear = (): void => {
    if (handle !== undefined) clearTimeout(handle);
    handle = undefined;
  };

  const elapsedRemaining = (): number => Math.max(0, remaining - (Date.now() - startedAt));

  const schedule = (): void => {
    clear();
    startedAt = Date.now();
    // `setTimeout(fn, Infinity)` fires immediately, so an endless run must not schedule at all.
    if (!Number.isFinite(remaining)) return;
    handle = setTimeout(tick, Math.min(Math.max(0, remaining), MAX_TIMEOUT_DELAY));
  };

  const tick = (): void => {
    handle = undefined;
    const left = elapsedRemaining();
    if (left > 0) {
      remaining = left;
      schedule();
      return;
    }
    status = "idle";
    remaining = 0;
    onDone();
  };

  return {
    start() {
      status = "running";
      remaining = duration;
      schedule();
    },
    pause() {
      if (status !== "running") return;
      remaining = elapsedRemaining();
      clear();
      status = "paused";
    },
    resume() {
      if (status !== "paused") return;
      status = "running";
      schedule();
    },
    stop() {
      clear();
      status = "idle";
      remaining = duration;
    },
    getRemaining() {
      return status === "running" ? elapsedRemaining() : remaining;
    },
    isRunning() {
      return status === "running";
    },
  };
}
