import { createToaster } from "@kimak/core";
import { h } from "vue";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Toaster } from "./index.js";
import { renderTree, settle, unmountAll } from "../dropdown-menu/__fixtures__/queries.js";
import {
  act,
  flush,
  outside,
  region,
  renderExample,
  toastByTitle,
  toastElements,
  toastTitles,
} from "./__fixtures__/example.js";

/** Pointer events as a browser fires them: a `PointerEvent` where jsdom has one. */
function pointerOver(element: Element): void {
  const Event_ = typeof PointerEvent === "function" ? PointerEvent : MouseEvent;
  element.dispatchEvent(new Event_("pointerover", { bubbles: true, cancelable: true }));
}

/** Runs the fake timers, then lets Vue render what they caused. */
async function advance(ms: number) {
  vi.advanceTimersByTime(ms);
  await settle();
}

describe("Toast lifetimes", () => {
  beforeEach(() => {
    // `flushPromises` waits on `setImmediate`, so only the clock the lifetimes read is faked.
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
  });

  afterEach(() => {
    unmountAll();
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("closes a toast after the duration of the toaster and reports onAutoClose once", async () => {
    const toaster = createToaster({ duration: 3000 });
    const onAutoClose = vi.fn();
    const onDismiss = vi.fn();
    await renderExample(toaster);
    await act(() => {
      toaster.toast({ title: "Saved", onAutoClose, onDismiss });
    });
    await advance(2999);
    expect(toastTitles()).toEqual(["Saved"]);
    await advance(1);
    expect(toastElements()).toHaveLength(0);
    expect(onAutoClose).toHaveBeenCalledTimes(1);
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it("uses the duration of the toast over the one of the toaster", async () => {
    const toaster = createToaster({ duration: 10_000 });
    await renderExample(toaster);
    await act(() => {
      toaster.toast({ title: "Quick", duration: 500 });
    });
    await advance(500);
    expect(toastElements()).toHaveLength(0);
  });

  it("closes each toast on its own clock", async () => {
    const toaster = createToaster({ duration: 1000 });
    await renderExample(toaster);
    await act(() => {
      toaster.toast("first");
    });
    await advance(600);
    await act(() => {
      toaster.toast("second");
    });
    await advance(400);
    expect(toastTitles()).toEqual(["second"]);
    await advance(600);
    expect(toastElements()).toHaveLength(0);
  });

  it("keeps a toast with an infinite duration and a loading toast until they are dismissed", async () => {
    const toaster = createToaster({ duration: 1000 });
    await renderExample(toaster);
    await act(() => {
      toaster.toast({ title: "Forever", duration: Infinity });
      toaster.loading("Working");
    });
    await advance(60_000);
    expect(toastTitles()).toEqual(["Forever", "Working"]);
  });

  it("restarts the countdown when update changes the duration", async () => {
    const toaster = createToaster({ duration: 1000 });
    await renderExample(toaster);
    let id = "";
    await act(() => {
      id = toaster.loading("Working");
    });
    await advance(5000);
    await act(() => toaster.update(id, { title: "Done", type: "success" }));
    await advance(999);
    expect(toastTitles()).toEqual(["Done"]);
    await advance(1);
    expect(toastElements()).toHaveLength(0);
  });

  it("starts the countdown of a queued toast when it is shown", async () => {
    const toaster = createToaster({ duration: 1000, max: 1 });
    await renderExample(toaster);
    await act(() => {
      toaster.toast("one");
      toaster.toast("two");
    });
    await advance(1000);
    expect(toastTitles()).toEqual(["two"]);
    await advance(999);
    expect(toastTitles()).toEqual(["two"]);
    await advance(1);
    expect(toastElements()).toHaveLength(0);
  });

  it("pauses every toast while the pointer is over the region and continues when it leaves", async () => {
    const toaster = createToaster({ duration: 1000 });
    await renderExample(toaster);
    await act(() => {
      toaster.toast("A");
    });
    await advance(600);
    pointerOver(toastByTitle("A"));
    await advance(10_000);
    expect(toastTitles()).toEqual(["A"]);
    pointerOver(outside());
    await advance(399);
    expect(toastTitles()).toEqual(["A"]);
    await advance(1);
    expect(toastElements()).toHaveLength(0);
  });

  it("pauses while focus is inside the region and continues when it leaves", async () => {
    const toaster = createToaster({ duration: 1000 });
    await renderExample(toaster);
    await act(() => {
      toaster.toast("A");
    });
    await advance(600);
    toastByTitle("A").focus();
    await settle();
    await advance(10_000);
    expect(toastTitles()).toEqual(["A"]);
    // The region decides after the focus move settled, one microtask later.
    outside().focus();
    await flush();
    await advance(399);
    expect(toastTitles()).toEqual(["A"]);
    await advance(1);
    expect(toastElements()).toHaveLength(0);
  });

  it("keeps counting while the pointer is over the region when pauseOnInteraction is off", async () => {
    const toaster = createToaster({ duration: 1000, pauseOnInteraction: false });
    await renderExample(toaster);
    await act(() => {
      toaster.toast("A");
    });
    pointerOver(region());
    await advance(1000);
    expect(toastElements()).toHaveLength(0);
  });

  it("pauses while the page is hidden", async () => {
    const toaster = createToaster({ duration: 1000 });
    await renderExample(toaster);
    await act(() => {
      toaster.toast("A");
    });
    const visibility = vi.spyOn(document, "visibilityState", "get");
    visibility.mockReturnValue("hidden");
    document.dispatchEvent(new Event("visibilitychange"));
    await advance(5000);
    expect(toastTitles()).toEqual(["A"]);
    visibility.mockReturnValue("visible");
    document.dispatchEvent(new Event("visibilitychange"));
    await advance(1000);
    expect(toastElements()).toHaveLength(0);
  });

  it("starts the countdown of toasts created before the region mounted when it mounts", async () => {
    const toaster = createToaster({ duration: 1000 });
    toaster.toast("Early");
    vi.advanceTimersByTime(5000);
    await renderExample(toaster);
    await settle();
    expect(toastTitles()).toEqual(["Early"]);
    await advance(999);
    expect(toastTitles()).toEqual(["Early"]);
    await advance(1);
    expect(toastElements()).toHaveLength(0);
  });

  it("stops every timer when the region unmounts, and resumes when it mounts again", async () => {
    const toaster = createToaster({ duration: 1000 });
    const onAutoClose = vi.fn();
    const view = await renderExample(toaster);
    await act(() => {
      toaster.toast({ title: "A", onAutoClose });
    });
    await advance(500);
    view.unmount();
    await advance(10_000);
    expect(onAutoClose).not.toHaveBeenCalled();
    expect(toaster.getSnapshot().context.toasts.map((toast) => toast.state)).toEqual(["open"]);

    await renderExample(toaster);
    await settle();
    expect(toastTitles()).toEqual(["A"]);
    await advance(999);
    expect(toastTitles()).toEqual(["A"]);
    await advance(1);
    expect(toastElements()).toHaveLength(0);
    expect(onAutoClose).toHaveBeenCalledTimes(1);
  });

  it("closes a toast once, after its duration, when the region mounts twice", async () => {
    const toaster = createToaster({ duration: 1000 });
    const onAutoClose = vi.fn();
    toaster.toast({ title: "A", onAutoClose });
    const first = await renderExample(toaster);
    await settle();
    first.unmount();
    await renderExample(toaster);
    await settle();
    await advance(999);
    expect(toastTitles()).toEqual(["A"]);
    await advance(1);
    expect(toastElements()).toHaveLength(0);
    expect(onAutoClose).toHaveBeenCalledTimes(1);
  });

  it("shares the timers of one toaster between two regions", async () => {
    const toaster = createToaster({ duration: 1000 });
    const onAutoClose = vi.fn();
    await renderTree(() => [h(Toaster, { toaster }), h(Toaster, { toaster })]);
    await act(() => {
      toaster.toast({ title: "A", onAutoClose });
    });
    await advance(1000);
    expect(onAutoClose).toHaveBeenCalledTimes(1);
  });

  it("stops tracking the old toaster and starts the new one when the toaster prop changes", async () => {
    const first = createToaster({ duration: 1000 });
    const second = createToaster({ duration: 1000 });
    const onFirst = vi.fn();
    const onSecond = vi.fn();
    first.toast({ title: "old", onAutoClose: onFirst });
    second.toast({ title: "new", onAutoClose: onSecond });
    const { wrapper } = await renderExample(first);
    await settle();
    await advance(500);
    await wrapper.setProps({ toaster: second });
    await settle();
    expect(toastTitles()).toEqual(["new"]);
    await advance(10_000);
    expect(onFirst).not.toHaveBeenCalled();
    expect(onSecond).toHaveBeenCalledTimes(1);
    expect(first.getSnapshot().context.toasts.map((toast) => toast.state)).toEqual(["open"]);
  });
});
