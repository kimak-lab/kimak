import { render } from "@testing-library/svelte";
import { createToaster, type Toaster as ToasterStore } from "@kimak/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import EffectExample from "./__fixtures__/effect-example.svelte";
import { stubExitAnimation } from "./__fixtures__/exit-animation.js";
import {
  act,
  region,
  renderExample,
  settle,
  staying,
  toastByTitle,
  toastElements,
  toastTitles,
} from "./__fixtures__/helpers.js";

/** Counts the listeners that are on a toaster right now, by wrapping its `subscribe`. */
function countListeners(toaster: ToasterStore) {
  const subscribe = toaster.subscribe;
  let live = 0;
  toaster.subscribe = (listener) => {
    live += 1;
    const stop = subscribe(listener);
    let stopped = false;
    return () => {
      if (!stopped) live -= 1;
      stopped = true;
      stop();
    };
  };
  return { live: () => live };
}

afterEach(() => {
  delete (Element.prototype as Partial<Element>).getAnimations;
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Toast following a store", () => {
  it("subscribes to the toaster while the region is mounted, once for all its toasts, and leaves nothing after it", async () => {
    const toaster = staying();
    const listeners = countListeners(toaster);
    const view = await renderExample({ toaster });
    // The region's listener, and the ones the toaster's own effects add.
    const mounted = listeners.live();
    expect(mounted).toBeGreaterThan(0);
    await act(() => {
      toaster.toast("A");
      toaster.toast("B");
      toaster.toast("C");
    });
    expect(toastTitles()).toEqual(["A", "B", "C"]);
    expect(listeners.live()).toBe(mounted);
    view.unmount();
    await settle();
    expect(listeners.live()).toBe(0);
  });

  it("follows another toaster given to the region, and stops tracking the old one", async () => {
    vi.useFakeTimers();
    const first = createToaster({ duration: 1000 });
    const second = createToaster({ duration: 1000, placement: "top" });
    const firstListeners = countListeners(first);
    const secondListeners = countListeners(second);
    const onAutoClose = vi.fn();
    const view = await renderExample({ toaster: first });
    await act(() => {
      first.toast("one");
    });
    expect(toastTitles()).toEqual(["one"]);
    const before = firstListeners.live();
    expect(before).toBeGreaterThan(0);

    await view.rerender({ toaster: second });
    await settle();
    expect(region()).toHaveAttribute("data-placement", "top");
    expect(toastTitles()).toEqual([]);
    expect(firstListeners.live()).toBe(0);
    expect(secondListeners.live()).toBe(before);

    await act(() => {
      second.toast({ title: "two", onAutoClose });
      first.toast("late");
    });
    expect(toastTitles()).toEqual(["two"]);

    // The region tracks the new toaster only: its toast closes, and the old ones stay open.
    vi.advanceTimersByTime(1000);
    await settle();
    expect(onAutoClose).toHaveBeenCalledTimes(1);
    expect(toastTitles()).toEqual([]);
    expect(first.getSnapshot().context.toasts.map((toast) => toast.state)).toEqual([
      "open",
      "open",
    ]);
  });

  it("shows the toasts of the new toaster when it already has some", async () => {
    const first = staying();
    const second = staying();
    first.toast("from first");
    second.toast("from second");
    const view = await renderExample({ toaster: first });
    expect(toastTitles()).toEqual(["from first"]);
    await view.rerender({ toaster: second });
    await settle();
    expect(toastTitles()).toEqual(["from second"]);
  });

  it("does not make an effect that creates a toast depend on the toaster", async () => {
    const toaster = staying();
    const onRun = vi.fn();
    render(EffectExample, { props: { toaster, onRun } });
    await settle();
    expect(onRun).toHaveBeenCalledTimes(1);
    expect(toastTitles()).toEqual(["From an effect"]);

    // Every kind of change to the store, from outside the effect.
    await act(() => {
      toaster.toast("another");
    });
    await act(() => toaster.update("from-effect", { description: "changed" }));
    await act(() => toaster.dismiss("from-effect"));
    expect(toastTitles()).toEqual(["another"]);
    expect(onRun).toHaveBeenCalledTimes(1);
  });

  it("keeps the element of a toast when another toast is added or one leaves", async () => {
    const toaster = staying();
    await renderExample({ toaster });
    await act(() => {
      toaster.toast({ id: "a", title: "A" });
    });
    const a = toastByTitle("A");
    await act(() => {
      toaster.toast({ id: "b", title: "B" });
    });
    expect(toastElements()).toEqual([a, toastByTitle("B")]);
    await act(() => {
      toaster.toast({ id: "c", title: "C" });
      toaster.dismiss("b");
    });
    expect(toastElements()[0]).toBe(a);
    expect(toastTitles()).toEqual(["A", "C"]);
  });

  it("keeps the elements of the toasts when a top placement lists the newest first", async () => {
    const toaster = staying({ placement: "top" });
    await renderExample({ toaster });
    await act(() => {
      toaster.toast({ id: "a", title: "A" });
      toaster.toast({ id: "b", title: "B" });
    });
    const [b, a] = toastElements();
    await act(() => {
      toaster.toast({ id: "c", title: "C" });
    });
    expect(toastTitles()).toEqual(["C", "B", "A"]);
    expect(toastElements()[1]).toBe(b);
    expect(toastElements()[2]).toBe(a);
  });

  it("keeps the element of a toast when its id is shown again with new text", async () => {
    const toaster = staying();
    await renderExample({ toaster });
    await act(() => {
      toaster.toast({ id: "same", title: "First text" });
    });
    const element = toastByTitle("First text");
    await act(() => {
      toaster.toast({ id: "same", title: "Second text" });
    });
    expect(toastElements()).toEqual([element]);
    expect(element).toHaveTextContent("Second text");
  });

  it("removes a closed toast once when the region mounts again while it is closing", async () => {
    const animation = stubExitAnimation();
    const toaster = staying();
    const remove = vi.spyOn(toaster, "remove");
    const view = await renderExample({ toaster });
    let id = "";
    await act(() => {
      id = toaster.toast("Saved");
    });
    await act(() => toaster.dismiss(id));
    expect(toastByTitle("Saved")).toHaveAttribute("data-state", "closed");
    expect(remove).not.toHaveBeenCalled();

    view.unmount();
    await renderExample({ toaster });
    expect(toastElements()).toHaveLength(0);
    expect(remove.mock.calls.filter(([removed]) => removed === id)).toHaveLength(1);
    expect(toaster.getToast(id)).toBeUndefined();
    animation.finish();
  });
});
