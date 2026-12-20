import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Profiler, useState, type ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { createToaster } from "@kimak/core";
import {
  Toaster,
  ToastClose,
  ToastDescription,
  ToastRoot,
  ToastTitle,
  type ToastRenderer,
} from "./index.js";
import { toastElements } from "./__fixtures__/example.js";

/** Records the id of every Profiler whose subtree committed, and how often the viewport rendered. */
function createCounters() {
  const commits: string[] = [];
  const viewportRenders = { count: 0 };
  const renderItem: ToastRenderer = (toast) => (
    <Profiler id={toast.id} onRender={(id) => commits.push(id)}>
      <ToastRoot>
        <ToastTitle />
        <ToastDescription />
        <ToastClose />
      </ToastRoot>
    </Profiler>
  );
  // The viewport renders through this function every time the region renders.
  const renderViewport = (props: Record<string, unknown>): ReactElement => {
    viewportRenders.count += 1;
    return <div {...props} />;
  };
  return {
    commits,
    viewportRenders,
    renderItem,
    renderViewport,
    reset: () => {
      commits.length = 0;
      viewportRenders.count = 0;
    },
  };
}

function setup() {
  const toaster = createToaster({ duration: Infinity });
  const counters = createCounters();
  const view = render(
    <Toaster toaster={toaster} render={counters.renderViewport}>
      {counters.renderItem}
    </Toaster>,
  );
  return { toaster, counters, view };
}

describe("Toast render counts", () => {
  it("re-renders only the toast that changed when it is updated", () => {
    const { toaster, counters } = setup();
    let second = "";
    act(() => {
      toaster.toast("first");
      second = toaster.toast("second");
      toaster.toast("third");
    });
    counters.reset();
    act(() => toaster.update(second, { title: "second, changed", description: "more" }));
    expect(new Set(counters.commits)).toEqual(new Set([second]));
    expect(screen.getByText("second, changed")).toBeInTheDocument();
  });

  it("does not re-render the region when the text of a toast changes", () => {
    const { toaster, counters } = setup();
    let id = "";
    act(() => {
      id = toaster.toast("first");
    });
    counters.reset();
    act(() => toaster.update(id, { title: "changed" }));
    act(() => toaster.update(id, { description: "added" }));
    expect(counters.viewportRenders.count).toBe(0);
  });

  it("re-renders the region, and not the toasts that stay, when a toast is added", () => {
    const { toaster, counters } = setup();
    act(() => {
      toaster.toast("first");
      toaster.toast("second");
    });
    counters.reset();
    let added = "";
    act(() => {
      added = toaster.toast("third");
    });
    expect(counters.viewportRenders.count).toBeGreaterThan(0);
    expect(new Set(counters.commits)).toEqual(new Set([added]));
    expect(toastElements()).toHaveLength(3);
  });

  it("does not re-render the toasts that stay when a toast is dismissed", () => {
    const { toaster, counters } = setup();
    let first = "";
    act(() => {
      first = toaster.toast("first");
      toaster.toast("second");
      toaster.toast("third");
    });
    counters.reset();
    act(() => toaster.dismiss(first));
    expect(counters.commits.filter((id) => id !== first)).toEqual([]);
    expect(toastElements()).toHaveLength(2);
  });

  it("does not re-render the toasts when the page around the region re-renders", async () => {
    const user = userEvent.setup();
    const toaster = createToaster({ duration: Infinity });
    const counters = createCounters();
    toaster.toast("first");
    toaster.toast("second");
    function Page() {
      const [count, setCount] = useState(0);
      return (
        <>
          <button type="button" onClick={() => setCount(count + 1)}>
            {`Page ${count}`}
          </button>
          <Toaster toaster={toaster}>{counters.renderItem}</Toaster>
        </>
      );
    }
    render(<Page />);
    counters.reset();
    await user.click(screen.getByRole("button", { name: "Page 0" }));
    expect(screen.getByRole("button", { name: "Page 1" })).toBeInTheDocument();
    expect(counters.commits).toEqual([]);
  });

  it("does not attach the refs of a toast again when it re-renders", () => {
    const toaster = createToaster({ duration: Infinity });
    const ref = vi.fn();
    const id = toaster.toast("first");
    render(
      <Toaster toaster={toaster}>
        {() => (
          <ToastRoot ref={ref}>
            <ToastTitle />
          </ToastRoot>
        )}
      </Toaster>,
    );
    expect(ref).toHaveBeenCalledTimes(1);
    act(() => toaster.update(id, { title: "changed" }));
    act(() => toaster.update(id, { description: "changed" }));
    expect(ref).toHaveBeenCalledTimes(1);
    expect(ref.mock.calls.every(([node]) => node !== null)).toBe(true);
  });
});
