/**
 * Simulates a CSS exit animation: while it runs, `getAnimations` on a closing presence node
 * (or an ancestor of one) reports it, the way a `[data-state="closed"]` keyframe would. Delete
 * `Element.prototype.getAnimations` after the test.
 */
export function stubExitAnimation(): { finish: () => void } {
  let settle = () => {};
  const animation = {
    playState: "running" as AnimationPlayState,
    effect: {
      getTiming: () => ({ iterations: 1 }),
      getComputedTiming: () => ({ endTime: 150 }),
    },
    finished: new Promise<void>((resolve) => {
      settle = resolve;
    }),
  };
  Object.defineProperty(Element.prototype, "getAnimations", {
    configurable: true,
    value(this: Element) {
      const closing =
        this.matches('[data-state="closed"]') ||
        this.querySelector(
          '[data-slot="content"][data-state="closed"], [data-slot="sub-content"][data-state="closed"]',
        ) !== null;
      return closing && animation.playState === "running" ? [animation] : [];
    },
  });
  return {
    finish() {
      animation.playState = "finished";
      settle();
    },
  };
}
