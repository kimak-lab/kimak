// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getPresenceState, onAnimationsFinished, shouldMount } from "./presence.js";

describe("shouldMount", () => {
  it("keeps presence mounted when forceMount is set", () => {
    expect(shouldMount({ present: false })).toBe(false);
    expect(shouldMount({ present: true })).toBe(true);
    expect(shouldMount({ present: false, forceMount: true })).toBe(true);
  });
});

describe("getPresenceState", () => {
  it("maps presence to open and closed", () => {
    expect(getPresenceState(true)).toBe("open");
    expect(getPresenceState(false)).toBe("closed");
  });
});

interface FakeAnimation {
  animation: Animation;
  finish: () => void;
  cancel: () => void;
}

function fakeAnimation(
  options: { playState?: AnimationPlayState; iterations?: number; endTime?: number } = {},
): FakeAnimation {
  const { playState = "running", iterations = 1, endTime = 200 } = options;
  let resolve!: () => void;
  let reject!: (reason: unknown) => void;
  const finished = new Promise<void>((onResolve, onReject) => {
    resolve = onResolve;
    reject = onReject;
  });
  // Nothing awaits a cancelled animation in tests other than the code under test.
  finished.catch(() => {});
  const animation = {
    playState,
    finished,
    effect: {
      getTiming: () => ({ iterations }),
      getComputedTiming: () => ({ endTime }),
    },
  } as unknown as Animation;
  return {
    animation,
    finish: () => resolve(),
    cancel: () => reject(new DOMException("cancelled", "AbortError")),
  };
}

describe("onAnimationsFinished", () => {
  let frames: Array<FrameRequestCallback | null>;

  function flushFrame(): void {
    const pending = frames;
    frames = [];
    for (const callback of pending) callback?.(performance.now());
  }

  async function settle(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  function animated(...lists: Animation[][]): HTMLElement {
    const node = document.createElement("div");
    let call = 0;
    node.getAnimations = vi.fn(() => lists[Math.min(call++, lists.length - 1)] ?? []);
    return node;
  }

  beforeEach(() => {
    frames = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      frames.push(callback);
      return frames.length;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation((id) => {
      frames[id - 1] = null;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("calls back synchronously without Element.getAnimations", () => {
    const node = document.createElement("div");
    expect(typeof node.getAnimations).toBe("undefined");
    const callback = vi.fn();
    onAnimationsFinished(node, callback);
    expect(callback).toHaveBeenCalledTimes(1);
    expect(frames).toHaveLength(0);
  });

  it("waits one frame before reading animations, then calls back when there are none", () => {
    const node = animated([]);
    const callback = vi.fn();
    onAnimationsFinished(node, callback);
    expect(node.getAnimations).not.toHaveBeenCalled();
    expect(callback).not.toHaveBeenCalled();

    flushFrame();
    expect(node.getAnimations).toHaveBeenCalledWith({ subtree: true });
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("waits for running animations to finish, then checks again", async () => {
    const fade = fakeAnimation();
    const slide = fakeAnimation();
    const node = animated([fade.animation, slide.animation], []);
    const callback = vi.fn();
    onAnimationsFinished(node, callback);

    flushFrame();
    fade.finish();
    await settle();
    expect(callback).not.toHaveBeenCalled();

    slide.cancel();
    await settle();
    expect(callback).not.toHaveBeenCalled();

    flushFrame();
    expect(node.getAnimations).toHaveBeenCalledTimes(2);
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("ignores infinite and non-running animations", () => {
    const spinner = fakeAnimation({ iterations: Infinity, endTime: Infinity });
    const endless = fakeAnimation({ endTime: Infinity });
    const paused = fakeAnimation({ playState: "paused" });
    const done = fakeAnimation({ playState: "finished" });
    const node = animated([spinner.animation, endless.animation, paused.animation, done.animation]);
    const callback = vi.fn();
    onAnimationsFinished(node, callback);
    flushFrame();
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("waits for an animation started by another one", async () => {
    const first = fakeAnimation();
    const second = fakeAnimation();
    const node = animated([first.animation], [second.animation], []);
    const callback = vi.fn();
    onAnimationsFinished(node, callback);

    flushFrame();
    first.finish();
    await settle();
    flushFrame();
    expect(callback).not.toHaveBeenCalled();

    second.finish();
    await settle();
    flushFrame();
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("never calls back after cancel, before the first frame", () => {
    const node = animated([]);
    const callback = vi.fn();
    const cancel = onAnimationsFinished(node, callback);
    cancel();
    flushFrame();
    expect(callback).not.toHaveBeenCalled();
    expect(window.cancelAnimationFrame).toHaveBeenCalled();
  });

  it("never calls back after cancel, while animations run", async () => {
    const fade = fakeAnimation();
    const node = animated([fade.animation], []);
    const callback = vi.fn();
    const cancel = onAnimationsFinished(node, callback);
    flushFrame();
    cancel();
    fade.finish();
    await settle();
    flushFrame();
    expect(callback).not.toHaveBeenCalled();
    expect(node.getAnimations).toHaveBeenCalledTimes(1);
  });

  it("calls back at most once", () => {
    const node = animated([]);
    const callback = vi.fn();
    const cancel = onAnimationsFinished(node, callback);
    flushFrame();
    flushFrame();
    cancel();
    expect(callback).toHaveBeenCalledTimes(1);
  });
});
