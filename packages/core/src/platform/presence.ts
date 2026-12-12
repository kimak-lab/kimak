/** Input to {@link shouldMount}: whether a presence part should be in the DOM. */
export interface PresenceState {
  /** Whether the part is logically present, for example because its overlay is open. */
  present: boolean;
  /**
   * Keeps the part mounted while it is not present, for example to animate it
   * with an external library or to keep it in the DOM for search.
   *
   * @default false
   */
  forceMount?: boolean;
}

/** The `data-state` value a presence part emits. */
export type PresenceDataState = "open" | "closed";

/**
 * Returns whether a presence part should be mounted: when it is present or
 * when `forceMount` is set.
 *
 * Adapters that animate exits keep the part mounted a little longer, until
 * {@link onAnimationsFinished} calls back.
 */
export function shouldMount({ present, forceMount }: PresenceState): boolean {
  return Boolean(forceMount || present);
}

/** Maps presence to the part's `data-state` value: `"open"` or `"closed"`. */
export function getPresenceState(present: boolean): PresenceDataState {
  return present ? "open" : "closed";
}

/**
 * Calls `callback` once no finite CSS animation or transition is running on
 * `node` or its subtree. Adapters use it to keep a closing part mounted until
 * its exit animation ends.
 *
 * Without `Element.getAnimations` (for example jsdom) the callback runs
 * synchronously, so parts unmount in the same tick when nothing can animate.
 * Otherwise it waits one animation frame, so an animation started by the
 * attribute change that triggered the exit (`data-state="closed"`) is
 * registered, then waits for the running animations to finish or be
 * cancelled, and checks again in the next frame because one animation can
 * start another. Animations that never end (infinite iterations, such as a
 * spinner inside a closing dialog) and animations that are not running
 * (paused, idle, finished) are ignored.
 *
 * `callback` runs at most once, and never after the returned cancel function
 * has been called.
 *
 * @returns A function that cancels the wait.
 *
 * @example
 * ```ts
 * node.dataset.state = "closed";
 * const cancel = onAnimationsFinished(node, () => setMounted(false));
 * // if the part opens again before the exit animation ends
 * cancel();
 * ```
 */
export function onAnimationsFinished(node: HTMLElement, callback: () => void): () => void {
  if (typeof node.getAnimations !== "function") {
    callback();
    return () => {};
  }

  const view = node.ownerDocument.defaultView;
  const requestFrame = (run: () => void): (() => void) => {
    if (view && typeof view.requestAnimationFrame === "function") {
      const id = view.requestAnimationFrame(run);
      return () => view.cancelAnimationFrame(id);
    }
    const id = setTimeout(run, 16);
    return () => clearTimeout(id);
  };

  let done = false;
  let cancelFrame: (() => void) | null = null;

  const scheduleCheck = () => {
    cancelFrame = requestFrame(() => {
      cancelFrame = null;
      check();
    });
  };

  const check = () => {
    if (done) return;
    const running = node.getAnimations({ subtree: true }).filter(isFiniteAndRunning);
    if (running.length === 0) {
      done = true;
      callback();
      return;
    }
    // `finished` rejects when an animation is cancelled; that also counts as settled.
    void Promise.allSettled(running.map((animation) => animation.finished)).then(() => {
      if (!done) scheduleCheck();
    });
  };

  scheduleCheck();

  return () => {
    done = true;
    cancelFrame?.();
    cancelFrame = null;
  };
}

function isFiniteAndRunning(animation: Animation): boolean {
  if (animation.playState !== "running") return false;
  const effect = animation.effect;
  if (!effect) return false;
  if (effect.getTiming().iterations === Infinity) return false;
  const { endTime } = effect.getComputedTiming();
  return typeof endTime !== "number" || Number.isFinite(endTime);
}
