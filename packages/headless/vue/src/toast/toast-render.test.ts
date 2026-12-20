import { config } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { createToaster } from "@kimak/core";
import { defineComponent, h, ref, type VNode } from "vue";
import { afterEach, describe, expect, it } from "vitest";
import {
  renderInto,
  renderTree,
  settle,
  unmountAll,
} from "../dropdown-menu/__fixtures__/queries.js";
import { act, button, toastElements } from "./__fixtures__/example.js";
import { ToastClose, ToastDescription, ToastRoot, ToastTitle, Toaster } from "./index.js";
import type { ToastRenderer } from "./index.js";

/**
 * Counts renders the way the Vue list suites do (Vue has no `<Profiler>`). The scoped slot runs
 * once per render of its item, so it is the render counter of an item, and the parts of the toast
 * get `onVnodeBeforeUpdate`, which runs when the part is patched. The region has no slot of its
 * own, so a global `updated` hook counts how often the list component (the region) and each item
 * re-rendered. Vue reserves the `onVnode*` hooks, so they never reach the viewport element.
 */
function createCounters() {
  const commits: string[] = [];
  const regionUpdates = { count: 0 };
  const itemUpdates: string[] = [];
  const renderItem: ToastRenderer = ({ toast }): VNode => {
    commits.push(toast.id);
    const hook = { onVnodeBeforeUpdate: () => commits.push(toast.id) };
    return h(ToastRoot, hook, () => [
      h(ToastTitle, hook),
      h(ToastDescription, hook),
      h(ToastClose, hook),
    ]);
  };
  config.global.mixins = [
    {
      updated() {
        const instance = this as unknown as {
          $options: { name?: string };
          $props: { id?: string };
        };
        if (instance.$options.name === "KimakToasterRegion") regionUpdates.count += 1;
        if (instance.$options.name === "KimakToastItem" && instance.$props.id) {
          itemUpdates.push(instance.$props.id);
        }
      },
    },
  ];
  return {
    commits,
    regionUpdates,
    itemUpdates,
    renderItem,
    reset: () => {
      commits.length = 0;
      itemUpdates.length = 0;
      regionUpdates.count = 0;
    },
  };
}

async function setup() {
  const toaster = createToaster({ duration: Infinity });
  const counters = createCounters();
  const view = await renderTree(() => h(Toaster, { toaster }, { default: counters.renderItem }));
  return { toaster, counters, view };
}

afterEach(() => {
  unmountAll();
  config.global.mixins = [];
});

describe("Toast render counts", () => {
  it("re-renders only the toast that changed when it is updated", async () => {
    const { toaster, counters } = await setup();
    let second = "";
    await act(() => {
      toaster.toast("first");
      second = toaster.toast("second");
      toaster.toast("third");
    });
    counters.reset();
    await act(() => toaster.update(second, { title: "second, changed", description: "more" }));
    expect(new Set(counters.commits)).toEqual(new Set([second]));
    expect(new Set(counters.itemUpdates)).toEqual(new Set([second]));
    expect(document.body).toHaveTextContent("second, changed");
  });

  it("does not re-render the region when the text of a toast changes", async () => {
    const { toaster, counters } = await setup();
    let id = "";
    await act(() => {
      id = toaster.toast("first");
    });
    counters.reset();
    await act(() => toaster.update(id, { title: "changed" }));
    await act(() => toaster.update(id, { description: "added" }));
    expect(counters.regionUpdates.count).toBe(0);
  });

  it("re-renders the region, and not the toasts that stay, when a toast is added", async () => {
    const { toaster, counters } = await setup();
    await act(() => {
      toaster.toast("first");
      toaster.toast("second");
    });
    counters.reset();
    let added = "";
    await act(() => {
      added = toaster.toast("third");
    });
    expect(counters.regionUpdates.count).toBeGreaterThan(0);
    expect(new Set(counters.commits)).toEqual(new Set([added]));
    expect(counters.itemUpdates).toEqual([]);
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
    counters.reset();
    await act(() => toaster.dismiss(first));
    expect(counters.commits.filter((id) => id !== first)).toEqual([]);
    expect(counters.itemUpdates.filter((id) => id !== first)).toEqual([]);
    expect(toastElements()).toHaveLength(2);
  });

  it("does not re-render the toasts when the page around the region re-renders", async () => {
    const user = userEvent.setup();
    const toaster = createToaster({ duration: Infinity });
    const counters = createCounters();
    toaster.toast("first");
    toaster.toast("second");
    // `$stable` is what a compiled template gives its slots: the region is not told its content
    // changed when the page renders again.
    const slots = { default: counters.renderItem, $stable: true };
    const Page = defineComponent({
      setup() {
        const count = ref(0);
        return () => [
          h("button", { type: "button", onClick: () => (count.value += 1) }, `Page ${count.value}`),
          h(Toaster, { toaster }, slots),
        ];
      },
    });
    await renderInto(Page);
    await settle();
    counters.reset();
    await user.click(button("Page 0"));
    await settle();
    expect(button("Page 1")).toBeInTheDocument();
    expect(counters.commits).toEqual([]);
    expect(counters.itemUpdates).toEqual([]);
    expect(counters.regionUpdates.count).toBe(0);
  });

  it("does not create the element of a toast again when it re-renders", async () => {
    const toaster = createToaster({ duration: Infinity });
    let mounted = 0;
    const id = toaster.toast("first");
    await renderTree(() =>
      h(
        Toaster,
        { toaster },
        {
          default: () =>
            h(ToastRoot, { onVnodeMounted: () => (mounted += 1) }, () => h(ToastTitle)),
        },
      ),
    );
    await settle();
    const element = toastElements()[0];
    expect(mounted).toBe(1);
    await act(() => toaster.update(id, { title: "changed" }));
    await act(() => toaster.update(id, { description: "changed" }));
    expect(mounted).toBe(1);
    expect(toastElements()[0]).toBe(element);
  });
});
