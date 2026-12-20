import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { createToaster } from "@kimak/core";
import { describe, expect, it, vi } from "vitest";
import CountedExample from "./__fixtures__/counted-example.svelte";
import { act, region, settle, toastElements } from "./__fixtures__/helpers.js";
import RefExample from "./__fixtures__/ref-example.svelte";

/**
 * Records which part of which toast derived its props. Each part carries a probe getter that
 * `mergeProps` reads when the part's props re-derive (more than once per derivation, as the props
 * proxy answers key and descriptor lookups), so the getter fires exactly then, and the names are
 * compared as sets. Patches of the element are not a measure: Svelte skips attributes whose
 * values did not change.
 */
function createCounters() {
  const names: string[] = [];
  return {
    onCompute: (name: string) => names.push(name),
    /** The distinct `<id>:<part>` names that derived since the last call, sorted. */
    take: () => {
      const distinct = [...new Set(names)].sort();
      names.length = 0;
      return distinct;
    },
    /** The distinct ids of the toasts that derived since the last call, sorted. */
    takeIds: () => [...new Set(names.splice(0).map((name) => name.split(":")[0]))].sort(),
  };
}

/**
 * Watches the children of the viewport. The list is the only thing that adds or removes them, and
 * it does so only when the ids change, so no record means the list did not re-render. (The region
 * has no probe of its own: its props do not depend on the ids.)
 */
function watchViewport() {
  let records = 0;
  const observer = new MutationObserver((list) => {
    records += list.length;
  });
  observer.observe(region(), { childList: true });
  return {
    take: () => {
      const count = records + observer.takeRecords().length;
      records = 0;
      return count;
    },
  };
}

async function setup() {
  const toaster = createToaster({ duration: Infinity });
  const counters = createCounters();
  const view = render(CountedExample, { props: { toaster, onCompute: counters.onCompute } });
  await settle();
  return { toaster, counters, view };
}

describe("Toast render counts", () => {
  it("re-renders only the toast that changed when it is updated", async () => {
    const { toaster, counters } = await setup();
    let second = "";
    await act(() => {
      toaster.toast("first");
      second = toaster.toast("second");
      toaster.toast("third");
    });
    counters.take();
    await act(() => toaster.update(second, { title: "second, changed", description: "more" }));
    expect(counters.takeIds()).toEqual([second]);
    expect(screen.getByText("second, changed")).toBeInTheDocument();
  });

  it("derives only the root of the toast that changed, and updates the text of its parts in place", async () => {
    const { toaster, counters } = await setup();
    let id = "";
    await act(() => {
      id = toaster.toast("first");
    });
    counters.take();
    await act(() => toaster.update(id, { title: "changed", description: "added" }));
    // The root builds its props from the toast (`data-type`, `data-state`), so it derives. The
    // title and the description show their text through the markup, which patches the text node.
    expect(counters.take()).toEqual([`${id}:root`]);
    expect(screen.getByText("changed")).toBeInTheDocument();
    expect(screen.getByText("added")).toBeInTheDocument();
  });

  it("does not re-render the region when the text of a toast changes", async () => {
    const { toaster } = await setup();
    let id = "";
    await act(() => {
      id = toaster.toast("first");
    });
    const viewport = watchViewport();
    await act(() => toaster.update(id, { title: "changed" }));
    await act(() => toaster.update(id, { description: "added" }));
    expect(viewport.take()).toBe(0);
  });

  it("re-renders the region, and not the toasts that stay, when a toast is added", async () => {
    const { toaster, counters } = await setup();
    await act(() => {
      toaster.toast("first");
      toaster.toast("second");
    });
    counters.take();
    const viewport = watchViewport();
    let added = "";
    await act(() => {
      added = toaster.toast("third");
    });
    expect(viewport.take()).toBeGreaterThan(0);
    expect(counters.takeIds()).toEqual([added]);
    expect(toastElements()).toHaveLength(3);
  });

  it("does not re-render the toasts that stay when a toast is dismissed", async () => {
    const { toaster, counters } = await setup();
    let first = "";
    await act(() => {
      first = toaster.toast("first");
      toaster.toast("second");
      toaster.toast("third");
    });
    counters.take();
    await act(() => toaster.dismiss(first));
    expect(counters.takeIds().filter((id) => id !== first)).toEqual([]);
    expect(toastElements()).toHaveLength(2);
  });

  it("does not re-render the toasts when the page around the region re-renders", async () => {
    const user = userEvent.setup();
    const toaster = createToaster({ duration: Infinity });
    const counters = createCounters();
    toaster.toast("first");
    toaster.toast("second");
    render(CountedExample, { props: { toaster, onCompute: counters.onCompute } });
    await settle();
    counters.take();
    const viewport = watchViewport();
    await user.click(screen.getByRole("button", { name: "Page 0" }));
    await settle();
    expect(screen.getByRole("button", { name: "Page 1" })).toBeInTheDocument();
    expect(counters.take()).toEqual([]);
    expect(viewport.take()).toBe(0);
  });

  it("does not attach the refs of a toast again when it re-renders", async () => {
    const toaster = createToaster({ duration: Infinity });
    const ref = vi.fn();
    const id = toaster.toast("first");
    render(RefExample, { props: { toaster, onRef: ref } });
    await settle();
    expect(ref).toHaveBeenCalledTimes(1);
    await act(() => toaster.update(id, { title: "changed" }));
    await act(() => toaster.update(id, { description: "changed" }));
    expect(ref).toHaveBeenCalledTimes(1);
    expect(ref.mock.calls.every(([node]) => node !== null)).toBe(true);
  });
});
