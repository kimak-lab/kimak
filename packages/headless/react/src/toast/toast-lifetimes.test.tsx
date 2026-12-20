import { act, fireEvent, render } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createToaster } from "@kimak/core";
import {
  Example,
  outside,
  region,
  toastByTitle,
  toastElements,
  toastTitles,
} from "./__fixtures__/example.js";

/** Runs fake timers inside `act`, so the state updates they cause are flushed. */
function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

describe("Toast lifetimes", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("closes a toast after the duration of the toaster and reports onAutoClose once", () => {
    const toaster = createToaster({ duration: 3000 });
    const onAutoClose = vi.fn();
    const onDismiss = vi.fn();
    render(<Example toaster={toaster} />);
    act(() => {
      toaster.toast({ title: "Saved", onAutoClose, onDismiss });
    });
    advance(2999);
    expect(toastTitles()).toEqual(["Saved"]);
    advance(1);
    expect(toastElements()).toHaveLength(0);
    expect(onAutoClose).toHaveBeenCalledTimes(1);
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it("uses the duration of the toast over the one of the toaster", () => {
    const toaster = createToaster({ duration: 10_000 });
    render(<Example toaster={toaster} />);
    act(() => {
      toaster.toast({ title: "Quick", duration: 500 });
    });
    advance(500);
    expect(toastElements()).toHaveLength(0);
  });

  it("closes each toast on its own clock", () => {
    const toaster = createToaster({ duration: 1000 });
    render(<Example toaster={toaster} />);
    act(() => {
      toaster.toast("first");
    });
    advance(600);
    act(() => {
      toaster.toast("second");
    });
    advance(400);
    expect(toastTitles()).toEqual(["second"]);
    advance(600);
    expect(toastElements()).toHaveLength(0);
  });

  it("keeps a toast with an infinite duration and a loading toast until they are dismissed", () => {
    const toaster = createToaster({ duration: 1000 });
    render(<Example toaster={toaster} />);
    act(() => {
      toaster.toast({ title: "Forever", duration: Infinity });
      toaster.loading("Working");
    });
    advance(60_000);
    expect(toastTitles()).toEqual(["Forever", "Working"]);
  });

  it("restarts the countdown when update changes the duration", () => {
    const toaster = createToaster({ duration: 1000 });
    render(<Example toaster={toaster} />);
    let id = "";
    act(() => {
      id = toaster.loading("Working");
    });
    advance(5000);
    act(() => toaster.update(id, { title: "Done", type: "success" }));
    advance(999);
    expect(toastTitles()).toEqual(["Done"]);
    advance(1);
    expect(toastElements()).toHaveLength(0);
  });

  it("starts the countdown of a queued toast when it is shown", () => {
    const toaster = createToaster({ duration: 1000, max: 1 });
    render(<Example toaster={toaster} />);
    act(() => {
      toaster.toast("one");
      toaster.toast("two");
    });
    advance(1000);
    expect(toastTitles()).toEqual(["two"]);
    advance(999);
    expect(toastTitles()).toEqual(["two"]);
    advance(1);
    expect(toastElements()).toHaveLength(0);
  });

  it("pauses every toast while the pointer is over the region and continues when it leaves", () => {
    const toaster = createToaster({ duration: 1000 });
    render(<Example toaster={toaster} />);
    act(() => {
      toaster.toast("A");
    });
    advance(600);
    fireEvent.pointerOver(toastByTitle("A"));
    advance(10_000);
    expect(toastTitles()).toEqual(["A"]);
    fireEvent.pointerOver(outside());
    advance(399);
    expect(toastTitles()).toEqual(["A"]);
    advance(1);
    expect(toastElements()).toHaveLength(0);
  });

  it("pauses while focus is inside the region and continues when it leaves", async () => {
    const toaster = createToaster({ duration: 1000 });
    render(<Example toaster={toaster} />);
    act(() => {
      toaster.toast("A");
    });
    advance(600);
    act(() => toastByTitle("A").focus());
    advance(10_000);
    expect(toastTitles()).toEqual(["A"]);
    // The region decides after the focus move settled, one microtask later.
    await act(async () => outside().focus());
    advance(399);
    expect(toastTitles()).toEqual(["A"]);
    advance(1);
    expect(toastElements()).toHaveLength(0);
  });

  it("keeps counting while the pointer is over the region when pauseOnInteraction is off", () => {
    const toaster = createToaster({ duration: 1000, pauseOnInteraction: false });
    render(<Example toaster={toaster} />);
    act(() => {
      toaster.toast("A");
    });
    fireEvent.pointerOver(region());
    advance(1000);
    expect(toastElements()).toHaveLength(0);
  });

  it("pauses while the page is hidden", () => {
    const toaster = createToaster({ duration: 1000 });
    render(<Example toaster={toaster} />);
    act(() => {
      toaster.toast("A");
    });
    const visibility = vi.spyOn(document, "visibilityState", "get");
    visibility.mockReturnValue("hidden");
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    advance(5000);
    expect(toastTitles()).toEqual(["A"]);
    visibility.mockReturnValue("visible");
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    advance(1000);
    expect(toastElements()).toHaveLength(0);
  });

  it("starts the countdown of toasts created before the region mounted when it mounts", () => {
    const toaster = createToaster({ duration: 1000 });
    toaster.toast("Early");
    vi.advanceTimersByTime(5000);
    render(<Example toaster={toaster} />);
    expect(toastTitles()).toEqual(["Early"]);
    advance(999);
    expect(toastTitles()).toEqual(["Early"]);
    advance(1);
    expect(toastElements()).toHaveLength(0);
  });

  it("stops every timer when the region unmounts, and resumes when it mounts again", () => {
    const toaster = createToaster({ duration: 1000 });
    const onAutoClose = vi.fn();
    const view = render(<Example toaster={toaster} />);
    act(() => {
      toaster.toast({ title: "A", onAutoClose });
    });
    advance(500);
    view.unmount();
    advance(10_000);
    expect(onAutoClose).not.toHaveBeenCalled();
    expect(toaster.getSnapshot().context.toasts.map((toast) => toast.state)).toEqual(["open"]);

    render(<Example toaster={toaster} />);
    expect(toastTitles()).toEqual(["A"]);
    advance(999);
    expect(toastTitles()).toEqual(["A"]);
    advance(1);
    expect(toastElements()).toHaveLength(0);
    expect(onAutoClose).toHaveBeenCalledTimes(1);
  });

  it("closes a toast once, after its duration, when effects run twice in StrictMode", () => {
    const toaster = createToaster({ duration: 1000 });
    const onAutoClose = vi.fn();
    toaster.toast({ title: "A", onAutoClose });
    render(
      <StrictMode>
        <Example toaster={toaster} />
      </StrictMode>,
    );
    advance(999);
    expect(toastTitles()).toEqual(["A"]);
    advance(1);
    expect(toastElements()).toHaveLength(0);
    expect(onAutoClose).toHaveBeenCalledTimes(1);
  });

  it("shares the timers of one toaster between two regions", () => {
    const toaster = createToaster({ duration: 1000 });
    const onAutoClose = vi.fn();
    render(
      <>
        <Example toaster={toaster} />
        <Example toaster={toaster} />
      </>,
    );
    act(() => {
      toaster.toast({ title: "A", onAutoClose });
    });
    advance(1000);
    expect(onAutoClose).toHaveBeenCalledTimes(1);
  });
});
