import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createTimer } from "./timer.js";

describe("createTimer", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("does nothing until started", () => {
    const onDone = vi.fn();
    const timer = createTimer(1000, onDone);
    vi.advanceTimersByTime(5000);
    expect(onDone).not.toHaveBeenCalled();
    expect(timer.isRunning()).toBe(false);
    expect(timer.getRemaining()).toBe(1000);
  });

  it("calls onDone once after the duration", () => {
    const onDone = vi.fn();
    const timer = createTimer(1000, onDone);
    timer.start();
    expect(timer.isRunning()).toBe(true);
    vi.advanceTimersByTime(999);
    expect(onDone).not.toHaveBeenCalled();
    expect(timer.getRemaining()).toBe(1);
    vi.advanceTimersByTime(1);
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(timer.isRunning()).toBe(false);
    expect(timer.getRemaining()).toBe(0);
    vi.advanceTimersByTime(5000);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("start() restarts with the full duration", () => {
    const onDone = vi.fn();
    const timer = createTimer(1000, onDone);
    timer.start();
    vi.advanceTimersByTime(800);
    timer.start();
    expect(timer.getRemaining()).toBe(1000);
    vi.advanceTimersByTime(800);
    expect(onDone).not.toHaveBeenCalled();
    vi.advanceTimersByTime(200);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("runs again after a completed run, calling onDone once per run", () => {
    const onDone = vi.fn();
    const timer = createTimer(100, onDone);
    timer.start();
    vi.advanceTimersByTime(100);
    timer.start();
    vi.advanceTimersByTime(100);
    expect(onDone).toHaveBeenCalledTimes(2);
  });

  it("pause() keeps the remaining time and resume() continues with it", () => {
    const onDone = vi.fn();
    const timer = createTimer(1000, onDone);
    timer.start();
    vi.advanceTimersByTime(300);
    timer.pause();
    expect(timer.isRunning()).toBe(false);
    expect(timer.getRemaining()).toBe(700);

    vi.advanceTimersByTime(10_000);
    expect(onDone).not.toHaveBeenCalled();
    expect(timer.getRemaining()).toBe(700);

    timer.resume();
    expect(timer.isRunning()).toBe(true);
    vi.advanceTimersByTime(400);
    timer.pause();
    expect(timer.getRemaining()).toBe(300);

    timer.resume();
    vi.advanceTimersByTime(299);
    expect(onDone).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("start() while paused restarts with the full duration", () => {
    const onDone = vi.fn();
    const timer = createTimer(1000, onDone);
    timer.start();
    vi.advanceTimersByTime(600);
    timer.pause();
    timer.start();
    expect(timer.getRemaining()).toBe(1000);
    vi.advanceTimersByTime(999);
    expect(onDone).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("ignores pause and resume in the wrong state", () => {
    const onDone = vi.fn();
    const timer = createTimer(1000, onDone);

    timer.resume();
    expect(timer.isRunning()).toBe(false);
    timer.pause();
    expect(timer.getRemaining()).toBe(1000);

    timer.start();
    vi.advanceTimersByTime(200);
    timer.resume();
    expect(timer.getRemaining()).toBe(800);

    timer.pause();
    vi.advanceTimersByTime(100);
    timer.pause();
    expect(timer.getRemaining()).toBe(800);

    timer.resume();
    vi.advanceTimersByTime(800);
    expect(onDone).toHaveBeenCalledTimes(1);

    timer.resume();
    timer.pause();
    vi.advanceTimersByTime(5000);
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(timer.isRunning()).toBe(false);
  });

  it("stop() cancels and resets to the full duration", () => {
    const onDone = vi.fn();
    const timer = createTimer(1000, onDone);
    timer.start();
    vi.advanceTimersByTime(400);
    timer.stop();
    expect(timer.isRunning()).toBe(false);
    expect(timer.getRemaining()).toBe(1000);
    vi.advanceTimersByTime(5000);
    expect(onDone).not.toHaveBeenCalled();

    timer.start();
    vi.advanceTimersByTime(300);
    timer.pause();
    timer.stop();
    timer.resume();
    expect(timer.isRunning()).toBe(false);
    vi.advanceTimersByTime(5000);
    expect(onDone).not.toHaveBeenCalled();
  });

  it("never fires with an Infinity duration", () => {
    const onDone = vi.fn();
    const timer = createTimer(Number.POSITIVE_INFINITY, onDone);
    timer.start();
    vi.advanceTimersByTime(1_000_000_000);
    expect(onDone).not.toHaveBeenCalled();
    expect(timer.isRunning()).toBe(true);
    expect(timer.getRemaining()).toBe(Number.POSITIVE_INFINITY);
    timer.pause();
    timer.resume();
    vi.advanceTimersByTime(1_000_000_000);
    expect(onDone).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("waits durations longer than the setTimeout limit in full", () => {
    const onDone = vi.fn();
    const limit = 2_147_483_647;
    const timer = createTimer(limit + 1000, onDone);
    timer.start();
    vi.advanceTimersByTime(limit);
    expect(onDone).not.toHaveBeenCalled();
    expect(timer.getRemaining()).toBe(1000);
    vi.advanceTimersByTime(1000);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("fires on the next tick for a zero duration", () => {
    const onDone = vi.fn();
    createTimer(0, onDone).start();
    expect(onDone).not.toHaveBeenCalled();
    vi.advanceTimersByTime(0);
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});
