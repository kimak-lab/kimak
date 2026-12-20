import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { toastAnatomy, toastSpec } from "@kimak/spec";
import { createToaster, type ToasterOptions } from "@kimak/core";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { createSSRApp, defineComponent, h, ref, type Component } from "vue";
import { renderToString } from "vue/server-renderer";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  focus,
  getAllByRole,
  getByRole,
  renderTree,
  settle,
  unmountAll,
} from "../dropdown-menu/__fixtures__/queries.js";
import { provideToastRegion } from "./context.js";
import {
  Example,
  act,
  button,
  outside,
  queryButton,
  region,
  renderExample,
  toastByTitle,
  toastElements,
  toastTitles,
  waitFor,
} from "./__fixtures__/example.js";
import { stubExitAnimation } from "./__fixtures__/exit-animation.js";
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRoot,
  ToastTitle,
  Toaster,
  useToast,
  useToaster,
} from "./index.js";

/** A toaster whose toasts stay, so a test controls their end itself. */
const staying = (options: ToasterOptions = {}) => createToaster({ duration: Infinity, ...options });

const keyboardRowKey = (binding: (typeof toastSpec.keyboard)[number], index: number): string => {
  const base = `${binding.key}:${binding.slot}`;
  const same = toastSpec.keyboard.filter((row) => `${row.key}:${row.slot}` === base);
  return same.length === 1 ? base : `${base}#${same.indexOf(binding) + 1 || index + 1}`;
};

/** What the page looks like after each key of the spec: one outcome per row, keyed by key and slot. */
type KeyOutcome = (
  user: ReturnType<typeof userEvent.setup>,
  binding: (typeof toastSpec.keyboard)[number],
) => Promise<void>;

const keyOutcomes: Record<string, KeyOutcome> = {
  "F8:viewport#1": async (user, binding) => {
    const toaster = staying();
    toaster.success("Saved");
    await renderExample(toaster);
    await focus(outside());
    await press(user, binding);
    expect(region()).toHaveFocus();
  },
  "F8:viewport#2": async (user, binding) => {
    const toaster = staying();
    toaster.success("Saved");
    await renderExample(toaster);
    await focus(outside());
    await press(user, binding);
    expect(region()).toHaveFocus();
    await press(user, binding);
    expect(outside()).toHaveFocus();
  },
  "Tab:root": async (user, binding) => {
    const toaster = staying();
    toaster.toast({ title: "A", action: { label: "Undo", onClick: () => {} } });
    await renderExample(toaster);
    // From the region itself the first button of the first toast is next: the toast is no tab stop.
    await focus(region());
    await press(user, binding);
    expect(button("Undo")).toHaveFocus();
    await focus(toastByTitle("A"));
    await press(user, binding);
    expect(button("Undo")).toHaveFocus();
    await press(user, binding);
    expect(button("Close")).toHaveFocus();
  },
  "Shift + Tab:root": async (user, binding) => {
    const toaster = staying();
    toaster.toast({ title: "A" });
    toaster.toast({ title: "B", action: { label: "Undo", onClick: () => {} } });
    await renderExample(toaster);
    await focus(button("Undo"));
    await press(user, binding);
    expect(button("Close", toastByTitle("A"))).toHaveFocus();
  },
  "Escape:root": async (user, binding) => {
    const toaster = staying();
    const onDismiss = vi.fn();
    toaster.toast({ title: "A", onDismiss });
    toaster.toast({ title: "B" });
    await renderExample(toaster);
    await focus(toastByTitle("A"));
    await press(user, binding);
    await settle();
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(toastTitles()).toEqual(["B"]);
    expect(toastByTitle("B")).toHaveFocus();
  },
  "Escape:viewport": async (user, binding) => {
    const toaster = staying();
    toaster.toast("A");
    await renderExample(toaster);
    await focus(outside());
    await press(user, "F8");
    expect(region()).toHaveFocus();
    await press(user, binding);
    expect(outside()).toHaveFocus();
    expect(toastTitles()).toEqual(["A"]);
  },
  "Enter:action": async (user, binding) => {
    const toaster = staying();
    const onClick = vi.fn();
    toaster.toast({ title: "A", action: { label: "Undo", onClick } });
    await renderExample(toaster);
    await focus(button("Undo"));
    await press(user, binding);
    await settle();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(toastElements()).toHaveLength(0);
  },
  "Space:action": async (user, binding) => {
    const toaster = staying();
    const onClick = vi.fn();
    toaster.toast({ title: "A", action: { label: "Undo", onClick } });
    await renderExample(toaster);
    await focus(button("Undo"));
    await press(user, binding);
    await settle();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(toastElements()).toHaveLength(0);
  },
  "Enter:close": async (user, binding) => {
    const toaster = staying();
    const onDismiss = vi.fn();
    toaster.toast({ title: "A", onDismiss });
    await renderExample(toaster);
    await focus(button("Close"));
    await press(user, binding);
    await settle();
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(toastElements()).toHaveLength(0);
  },
  "Space:close": async (user, binding) => {
    const toaster = staying();
    const onDismiss = vi.fn();
    toaster.toast({ title: "A", onDismiss });
    await renderExample(toaster);
    await focus(button("Close"));
    await press(user, binding);
    await settle();
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(toastElements()).toHaveLength(0);
  },
};

afterEach(() => {
  unmountAll();
  delete (Element.prototype as Partial<Element>).getAnimations;
  vi.restoreAllMocks();
});

/** Mounts `child` inside a region of `toaster`, but outside any toast. */
function mountInRegion(toaster: ReturnType<typeof staying>, child: Component) {
  return mount(
    defineComponent({
      setup() {
        provideToastRegion(toaster);
        return () => h(child);
      },
    }),
  );
}

describe("Toast", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Toast).toEqual({
      Root: ToastRoot,
      Title: ToastTitle,
      Description: ToastDescription,
      Action: ToastAction,
      Close: ToastClose,
    });
  });

  it("throws when a part is used outside a Toaster", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => mount(ToastRoot)).toThrow("[kimak] Toast parts must be rendered inside a Toaster");
    expect(() => mount(ToastTitle)).toThrow(
      "[kimak] Toast parts must be rendered inside a Toaster",
    );
  });

  it("throws when a part or useToast is used inside a Toaster but outside a toast", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const toaster = staying();
    expect(() => mountInRegion(toaster, ToastClose)).toThrow(
      "[kimak] ToastClose must be rendered inside a toast",
    );
    const Probe = defineComponent({
      setup() {
        useToast();
        return () => null;
      },
    });
    expect(() => mountInRegion(toaster, Probe)).toThrow(
      "[kimak] useToast must be rendered inside a toast",
    );
  });

  it("covers every row of the spec's keyboard table with an outcome", () => {
    const rows = toastSpec.keyboard.map(keyboardRowKey);
    expect(new Set(rows).size).toBe(rows.length);
    expect(Object.keys(keyOutcomes).sort()).toEqual([...rows].sort());
  });

  it.each(toastSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    const outcome = keyOutcomes[keyboardRowKey(binding, toastSpec.keyboard.indexOf(binding))];
    if (!outcome) throw new Error(`no outcome for ${binding.key} on ${binding.slot}`);
    await outcome(user, binding);
  });

  describe("the region", () => {
    it("renders the viewport in a portal that is a direct child of body, with its role, label, and placement", async () => {
      await renderExample(staying({ placement: "top-end" }));
      const viewport = region();
      expect(viewport.parentElement).toBe(document.body);
      expect(viewport).toHaveAttribute("data-scope", "toast");
      expect(viewport).toHaveAttribute("data-slot", "viewport");
      expect(viewport).toHaveAttribute("data-placement", "top-end");
      expect(viewport).toHaveAttribute("aria-live", "off");
      expect(viewport).toHaveAttribute("aria-keyshortcuts", "F8");
      expect(viewport).toHaveAttribute("tabindex", "-1");
    });

    it("renders nothing but the viewport while there are no toasts", async () => {
      await renderExample(staying());
      expect(region()).toBeEmptyDOMElement();
    });

    it("renders nothing where it is placed, only in the portal", async () => {
      const { container } = await renderExample(staying());
      expect(container.querySelector('[data-scope="toast"]')).toBeNull();
    });

    it("names the region with the label option and lists its hotkeys", async () => {
      await renderExample(staying({ label: "Mitteilungen", hotkey: ["Alt+T", "F8"] }));
      expect(region("Mitteilungen")).toHaveAttribute("aria-keyshortcuts", "Alt+T F8");
    });

    it("follows the direction of the document unless the toaster sets dir", async () => {
      const toaster = staying();
      toaster.toast("A");
      await renderExample(toaster);
      expect(region()).not.toHaveAttribute("dir");
      expect(toastByTitle("A")).not.toHaveAttribute("dir");
    });

    it("emits the dir option on the region and on every toast", async () => {
      const toaster = staying({ dir: "rtl" });
      toaster.toast("A");
      await renderExample(toaster);
      expect(region()).toHaveAttribute("dir", "rtl");
      expect(toastByTitle("A")).toHaveAttribute("dir", "rtl");
    });

    it("renders into the container", async () => {
      const container = document.createElement("div");
      document.body.append(container);
      await renderExample(staying(), { container });
      expect(region().parentElement).toBe(container);
    });

    it("forwards host attributes and as to the viewport, and exposes its element", async () => {
      // A template ref on `Toaster` would be the component, and the viewport lives in a portal:
      // `onVnodeMounted` hands over the element the way a ref does for a part.
      let mounted: unknown;
      await renderExample(staying(), {
        "data-testid": "host",
        class: "custom",
        as: "section",
        onVnodeMounted: (vnode: { el: unknown }) => {
          mounted ??= vnode.el;
        },
      });
      const viewport = document.querySelector<HTMLElement>('[data-testid="host"]');
      expect(viewport?.tagName).toBe("SECTION");
      expect(viewport).toHaveClass("custom");
      expect(viewport).toHaveAttribute("data-slot", "viewport");
      expect(viewport).toBe(region());
      expect(mounted).toBeDefined();
    });

    it("lets a host attribute override what the machine emits", async () => {
      await renderExample(staying(), { "aria-label": "Alerts", dir: "rtl" });
      expect(region("Alerts")).toHaveAttribute("dir", "rtl");
    });

    it("does not mix the toasts of two toasters", async () => {
      const first = staying({ label: "First" });
      const second = staying({ label: "Second", placement: "top" });
      await renderTree(() => [h(Toaster, { toaster: first }), h(Toaster, { toaster: second })]);
      await act(() => {
        first.success("one");
        second.error("two");
      });
      expect(region("First")).toHaveTextContent("one");
      expect(region("First")).not.toHaveTextContent("two");
      expect(region("Second")).toHaveTextContent("two");
      expect(region("Second")).not.toHaveTextContent("one");
    });
  });

  describe("showing toasts", () => {
    it("shows a toast from a string and from options", async () => {
      const toaster = staying();
      await renderExample(toaster);
      await act(() => {
        toaster.toast("Saved");
        toaster.toast({ title: "Deleted", description: "The file is gone", type: "warning" });
      });
      expect(toastTitles()).toEqual(["Saved", "Deleted"]);
      expect(toastByTitle("Saved")).toHaveAttribute("data-type", "default");
      expect(toastByTitle("Deleted")).toHaveAttribute("data-type", "warning");
      expect(toastByTitle("Deleted")).toHaveTextContent("The file is gone");
    });

    it("gives the toast its anatomy attributes and data-state", async () => {
      const toaster = staying({ placement: "top" });
      await renderExample(toaster);
      await act(() => {
        toaster.toast({ id: "a", title: "A", dismissible: false });
      });
      const [element] = toastElements();
      expect(element).toHaveAttribute("data-scope", toastAnatomy.root.attrs()["data-scope"]);
      expect(element).toHaveAttribute("data-slot", "root");
      expect(element).toHaveAttribute("data-state", "open");
      expect(element).toHaveAttribute("data-placement", "top");
      expect(element).not.toHaveAttribute("data-dismissible");
      expect(element).toHaveAttribute("tabindex", "-1");
    });

    it.each([
      ["default", "status", "polite"],
      ["success", "status", "polite"],
      ["warning", "status", "polite"],
      ["info", "status", "polite"],
      ["loading", "status", "polite"],
      ["error", "alert", "assertive"],
    ] as const)("gives a %s toast the role %s and aria-live %s", async (type, role, live) => {
      const toaster = staying();
      await renderExample(toaster);
      await act(() => {
        toaster.toast({ title: "Hello", type });
      });
      const element = getByRole(role);
      expect(element).toBe(toastByTitle("Hello"));
      expect(element).toHaveAttribute("aria-live", live);
      expect(element).toHaveAttribute("aria-atomic", "true");
      expect(element).not.toHaveAttribute("aria-labelledby");
      expect(element).not.toHaveAttribute("aria-describedby");
    });

    it("renders the title, description, action, and close only when the toast has them", async () => {
      const toaster = staying();
      await renderExample(toaster);
      await act(() => {
        toaster.toast({ id: "plain", title: "Plain", dismissible: false });
        toaster.toast({
          id: "full",
          title: "Full",
          description: "More",
          action: { label: "Undo", onClick: () => {} },
        });
        toaster.toast({ id: "text", description: "Only a description" });
      });
      const plain = toastByTitle("Plain");
      expect(plain.querySelector('[data-slot="description"]')).toBeNull();
      expect(plain.querySelector('[data-slot="action"]')).toBeNull();
      expect(plain.querySelector('[data-slot="close"]')).toBeNull();

      const full = toastByTitle("Full");
      expect(full.querySelector('[data-slot="description"]')).toHaveTextContent("More");
      expect(full.querySelector('[data-slot="action"]')).toHaveTextContent("Undo");
      const close = full.querySelector('[data-slot="close"]');
      expect(close).toHaveAttribute("aria-label", "Close");
      expect(close).toHaveAttribute("type", "button");
      expect(close).toBeEmptyDOMElement();

      const text = toastElements()[2];
      expect(text?.querySelector('[data-slot="title"]')).toBeNull();
      expect(text?.querySelector('[data-slot="description"]')).toHaveTextContent(
        "Only a description",
      );
    });

    it("orders the toasts so the newest is nearest the edge of the placement", async () => {
      const bottom = staying({ placement: "bottom", label: "Bottom" });
      const top = staying({ placement: "top", label: "Top" });
      await renderTree(() => [h(Toaster, { toaster: bottom }), h(Toaster, { toaster: top })]);
      await act(() => {
        for (const toaster of [bottom, top]) {
          toaster.toast("first");
          toaster.toast("second");
          toaster.toast("third");
        }
      });
      const titles = (name: string) =>
        [...region(name).querySelectorAll('[data-slot="title"]')].map((node) => node.textContent);
      expect(titles("Bottom")).toEqual(["first", "second", "third"]);
      expect(titles("Top")).toEqual(["third", "second", "first"]);
    });

    it("shows max toasts and queues the rest until one leaves", async () => {
      const toaster = staying({ max: 2 });
      await renderExample(toaster);
      let first = "";
      await act(() => {
        first = toaster.toast("one");
        toaster.toast("two");
        toaster.toast("three");
      });
      expect(toastTitles()).toEqual(["one", "two"]);
      await act(() => toaster.dismiss(first));
      expect(toastTitles()).toEqual(["two", "three"]);
    });

    it("updates the text in place, on the same element", async () => {
      const toaster = staying();
      await renderExample(toaster);
      let id = "";
      await act(() => {
        id = toaster.loading("Uploading…");
      });
      const element = toastByTitle("Uploading…");
      await act(() =>
        toaster.update(id, { title: "Uploaded", description: "3 files", type: "success" }),
      );
      expect(toastElements()).toEqual([element]);
      expect(element).toHaveTextContent("Uploaded");
      expect(element).toHaveTextContent("3 files");
      expect(element).toHaveAttribute("data-type", "success");
    });

    it("adds a description and an action with update and removes them again", async () => {
      const toaster = staying();
      await renderExample(toaster);
      let id = "";
      await act(() => {
        id = toaster.toast("Saved");
      });
      await act(() =>
        toaster.update(id, { description: "Now", action: { label: "Undo", onClick: () => {} } }),
      );
      expect(button("Undo")).toBeInTheDocument();
      expect(toastByTitle("Saved")).toHaveTextContent("Now");
      await act(() => toaster.update(id, { description: undefined, action: undefined }));
      expect(queryButton("Undo")).toBeNull();
      expect(toastByTitle("Saved").querySelector('[data-slot="description"]')).toBeNull();
    });

    it("removes a dismissed toast from the DOM and from the store when nothing animates", async () => {
      const toaster = staying();
      await renderExample(toaster);
      let id = "";
      await act(() => {
        id = toaster.toast("Saved");
      });
      await act(() => toaster.dismiss(id));
      expect(toastElements()).toHaveLength(0);
      expect(toaster.getToast(id)).toBeUndefined();
    });

    it("keeps a dismissed toast mounted while it closes, then removes it from the store", async () => {
      const animation = stubExitAnimation();
      const toaster = staying();
      await renderExample(toaster);
      let id = "";
      await act(() => {
        id = toaster.toast("Saved");
      });
      await act(() => toaster.dismiss(id));

      expect(toastByTitle("Saved")).toHaveAttribute("data-state", "closed");
      expect(toaster.getToast(id)?.state).toBe("closed");

      animation.finish();
      await waitFor(() => expect(toastElements()).toHaveLength(0));
      expect(toaster.getToast(id)).toBeUndefined();
    });

    it("removes the toast once, however often it re-renders while closing", async () => {
      const animation = stubExitAnimation();
      const toaster = staying();
      const remove = vi.spyOn(toaster, "remove");
      await renderExample(toaster);
      let id = "";
      await act(() => {
        id = toaster.toast("Saved");
        toaster.toast("Other");
      });
      await act(() => toaster.dismiss(id));
      await act(() => toaster.update("toast-2", { description: "changed while the other closes" }));
      animation.finish();
      await waitFor(() => expect(toastTitles()).toEqual(["Other"]));
      expect(remove.mock.calls.filter(([removed]) => removed === id)).toHaveLength(1);
      expect(toaster.getToast(id)).toBeUndefined();
    });

    it("shows toasts created before the region mounted", async () => {
      const toaster = staying();
      toaster.success("Before");
      toaster.error("Also before");
      await renderExample(toaster);
      await settle();
      expect(toastTitles()).toEqual(["Before", "Also before"]);
    });

    it("clears a toast dismissed before the region mounted", async () => {
      const toaster = staying();
      const id = toaster.toast("Gone");
      toaster.dismiss(id);
      await renderExample(toaster);
      await settle();
      expect(toastElements()).toHaveLength(0);
      expect(toaster.getToast(id)).toBeUndefined();
    });

    it("follows a promise from loading to success and to error", async () => {
      const toaster = staying();
      await renderExample(toaster);
      let resolve: (value: string) => void = () => {};
      let reject: (error: Error) => void = () => {};
      let done: Promise<unknown> = Promise.resolve();
      await act(() => {
        done = toaster.promise(new Promise<string>((r) => (resolve = r)), {
          loading: { id: "ok", title: "Saving…" },
          success: (value) => `Saved ${value}`,
          error: "Failed",
        });
        void toaster
          .promise(new Promise<string>((_, r) => (reject = r)), {
            loading: { id: "bad", title: "Sending…" },
            success: "Sent",
            error: (error) => `Failed: ${(error as Error).message}`,
          })
          .catch(() => {});
      });
      expect(toastByTitle("Saving…")).toHaveAttribute("data-type", "loading");
      resolve("report");
      await done;
      await settle();
      expect(toastByTitle("Saved report")).toHaveAttribute("data-type", "success");
      reject(new Error("offline"));
      await Promise.resolve();
      await settle();
      expect(toastByTitle("Failed: offline")).toHaveAttribute("role", "alert");
    });
  });

  describe("keyboard and focus", () => {
    it("moves focus to the region with the shortcut and back with it", async () => {
      const user = userEvent.setup();
      const toaster = staying();
      toaster.success("Saved");
      await renderExample(toaster);
      await focus(outside());
      await user.keyboard("{F8}");
      expect(region()).toHaveFocus();
      await user.keyboard("{F8}");
      expect(outside()).toHaveFocus();
    });

    it("leaves the shortcut alone while no toast is shown", async () => {
      const user = userEvent.setup();
      await renderExample(staying());
      await focus(outside());
      await user.keyboard("{F8}");
      expect(outside()).toHaveFocus();
    });

    it("honors another hotkey from the toaster options", async () => {
      const user = userEvent.setup();
      const toaster = staying({ hotkey: ["Alt+T"] });
      toaster.info("Hello");
      await renderExample(toaster);
      await focus(outside());
      await user.keyboard("{F8}");
      expect(outside()).toHaveFocus();
      await user.keyboard("{Alt>}t{/Alt}");
      expect(region()).toHaveFocus();
    });

    it("moves focus to the next toast when the focused one is dismissed with Escape", async () => {
      const user = userEvent.setup();
      const toaster = staying();
      toaster.toast("A");
      toaster.toast("B");
      toaster.toast("C");
      await renderExample(toaster);
      await focus(toastByTitle("B"));
      await user.keyboard("{Escape}");
      await settle();
      expect(toastTitles()).toEqual(["A", "C"]);
      expect(toastByTitle("C")).toHaveFocus();
      await user.keyboard("{Escape}");
      await settle();
      expect(toastTitles()).toEqual(["A"]);
      expect(toastByTitle("A")).toHaveFocus();
    });

    it("returns focus to where it was when the last toast is dismissed with Escape", async () => {
      const user = userEvent.setup();
      const toaster = staying();
      toaster.toast("A");
      await renderExample(toaster);
      await focus(outside());
      await user.keyboard("{F8}");
      await user.tab();
      expect(button("Close")).toHaveFocus();
      await user.keyboard("{Escape}");
      await settle();
      expect(toastElements()).toHaveLength(0);
      expect(outside()).toHaveFocus();
    });

    it("does not dismiss a toast that is not dismissible on Escape", async () => {
      const user = userEvent.setup();
      const toaster = staying();
      toaster.toast({ title: "Pinned", dismissible: false });
      await renderExample(toaster);
      await focus(toastByTitle("Pinned"));
      await user.keyboard("{Escape}");
      await settle();
      expect(toastTitles()).toEqual(["Pinned"]);
    });

    it("dismisses with the close button and calls onDismiss once", async () => {
      const user = userEvent.setup();
      const toaster = staying();
      const onDismiss = vi.fn();
      toaster.toast({ title: "A", onDismiss });
      toaster.toast("B");
      await renderExample(toaster);
      await user.click(button("Close", toastByTitle("A")));
      await settle();
      expect(toastTitles()).toEqual(["B"]);
      expect(onDismiss).toHaveBeenCalledTimes(1);
    });

    it("runs the action callback and dismisses the toast", async () => {
      const user = userEvent.setup();
      const toaster = staying();
      const onClick = vi.fn();
      const onDismiss = vi.fn();
      toaster.toast({ title: "Deleted", action: { label: "Undo", onClick }, onDismiss });
      await renderExample(toaster);
      await user.click(button("Undo"));
      await settle();
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onDismiss).toHaveBeenCalledTimes(1);
      expect(toastElements()).toHaveLength(0);
    });

    it("acts on the current action after update, without the item re-rendering by hand", async () => {
      const user = userEvent.setup();
      const toaster = staying();
      const first = vi.fn();
      const second = vi.fn();
      const id = toaster.toast({ title: "Deleted", action: { label: "Undo", onClick: first } });
      await renderExample(toaster);
      await act(() => toaster.update(id, { action: { label: "Undo", onClick: second } }));
      await user.click(button("Undo"));
      expect(first).not.toHaveBeenCalled();
      expect(second).toHaveBeenCalledTimes(1);
    });

    it("names the close button with the closeLabel option", async () => {
      const toaster = staying({ closeLabel: "Schließen" });
      toaster.toast("A");
      await renderExample(toaster);
      expect(button("Schließen")).toHaveAttribute("data-slot", "close");
    });

    it("lets the close button take another label and children", async () => {
      const toaster = staying();
      toaster.toast("A");
      await renderExample(toaster, {}, () =>
        h(ToastRoot, null, () => [
          h(ToastTitle),
          h(ToastClose, { "aria-label": "Schließen" }, () => "×"),
        ]),
      );
      expect(button("Schließen")).toHaveTextContent("×");
    });
  });

  describe("custom rendering", () => {
    it("passes the toast to the scoped slot and renders what it returns", async () => {
      const toaster = staying();
      toaster.toast({ id: "a", title: "A", description: "first", type: "info" });
      const seen: string[] = [];
      await renderExample(toaster, {}, ({ toast }) => {
        seen.push(`${toast.id}:${toast.title}:${toast.type}`);
        return h(ToastRoot, { "data-custom": "yes" }, () => h("b", null, toast.title));
      });
      expect(seen).toContain("a:A:info");
      const [element] = toastElements();
      expect(element).toHaveAttribute("data-custom", "yes");
      expect(element).toHaveAttribute("data-type", "info");
      expect(element?.querySelector("b")).toHaveTextContent("A");
      expect(element?.querySelector('[data-slot="description"]')).toBeNull();
    });

    it("runs the scoped slot again when its toast changes", async () => {
      const toaster = staying();
      const id = toaster.toast("Before");
      await renderExample(toaster, {}, ({ toast }) =>
        h(ToastRoot, null, () => h("span", null, toast.title)),
      );
      expect(region()).toHaveTextContent("Before");
      await act(() => toaster.update(id, { title: "After" }));
      expect(region()).toHaveTextContent("After");
      expect(region()).not.toHaveTextContent("Before");
    });

    it("lets the parts read the surrounding toast: their text, the action, and the close button", async () => {
      const toaster = staying();
      toaster.toast({
        title: "Deleted",
        description: "The file is gone",
        action: { label: "Undo", onClick: () => {} },
      });
      await renderExample(toaster, {}, () =>
        h(ToastRoot, null, () => [
          h(ToastTitle),
          h(ToastDescription),
          h(ToastAction),
          h(ToastClose),
        ]),
      );
      const [element] = toastElements();
      expect(element?.querySelector('[data-slot="title"]')).toHaveTextContent("Deleted");
      expect(element?.querySelector('[data-slot="description"]')).toHaveTextContent(
        "The file is gone",
      );
      expect(button("Undo")).toBeInTheDocument();
      expect(button("Close")).toBeInTheDocument();
    });

    it("renders the action and the close button of a toast that has neither as nothing", async () => {
      const toaster = staying();
      toaster.toast({ title: "Pinned", dismissible: false });
      await renderExample(toaster, {}, () =>
        h(ToastRoot, null, () => [h(ToastTitle), h(ToastAction), h(ToastClose)]),
      );
      expect(toastElements()[0]?.querySelector("button")).toBeNull();
    });

    it("gives slot content and as to the parts", async () => {
      const toaster = staying();
      toaster.toast({ title: "Saved", action: { label: "Undo", onClick: () => {} } });
      await renderExample(toaster, {}, () =>
        h(ToastRoot, { as: "section" }, () => [
          h(ToastTitle, { as: "h3" }, () => "Own title"),
          h(ToastAction, { as: "a", href: "#undo" }, () => "Own action"),
        ]),
      );
      expect(toastElements()[0]?.tagName).toBe("SECTION");
      expect(region().querySelector("h3")).toHaveTextContent("Own title");
      const link = region().querySelector("a");
      expect(link).toHaveTextContent("Own action");
      expect(link).toHaveAttribute("data-slot", "action");
      expect(link).not.toHaveAttribute("type");
    });

    it("exposes the element of a part through a template ref", async () => {
      const toaster = staying();
      toaster.toast("Saved");
      const rootRef = ref<{ $el: HTMLElement } | null>(null);
      await renderExample(toaster, {}, () => h(ToastRoot, { ref: rootRef }, () => h(ToastTitle)));
      expect(rootRef.value?.$el).toBe(toastElements()[0]);
    });

    it("reads the surrounding toast through useToast, with meta, and follows its changes", async () => {
      const toaster = staying();
      const id = toaster.toast({ title: "Upload", meta: { progress: 10, icon: "cloud" } });
      const Progress = defineComponent({
        setup() {
          const toast = useToast();
          return () =>
            h("progress", {
              value: Number(toast().meta?.progress),
              max: 100,
              "aria-label": String(toast().meta?.icon),
            });
        },
      });
      await renderExample(toaster, {}, () =>
        h(ToastRoot, null, () => [h(ToastTitle), h(Progress)]),
      );
      const progress = () => region().querySelector<HTMLProgressElement>("progress");
      expect(progress()).toHaveAttribute("aria-label", "cloud");
      expect(progress()?.value).toBe(10);
      await act(() => toaster.update(id, { meta: { progress: 60, icon: "cloud" } }));
      expect(progress()?.value).toBe(60);
    });

    it("gives a component in the toast the toaster through useToaster", async () => {
      const user = userEvent.setup();
      const toaster = staying();
      toaster.toast("A");
      toaster.toast("B");
      const ClearAll = defineComponent({
        setup() {
          const store = useToaster();
          return () => h("button", { type: "button", onClick: () => store.dismiss() }, "Clear all");
        },
      });
      await renderExample(toaster, {}, () =>
        h(ToastRoot, null, () => [h(ToastTitle), h(ClearAll)]),
      );
      await user.click(
        document.querySelector<HTMLElement>("button[type=button]:not(:first-child)") as HTMLElement,
      );
      await settle();
      expect(toastElements()).toHaveLength(0);
    });
  });

  describe("accessibility", () => {
    it("has no axe violations with toasts shown", async () => {
      const toaster = staying();
      toaster.toast({ title: "Saved", description: "Your changes are safe" });
      toaster.error("Could not sync", { action: { label: "Retry", onClick: () => {} } });
      await renderExample(toaster);
      await settle();
      expect(toastElements()).toHaveLength(2);
      await expectNoAxeViolations(document.body);
    });

    it("has no axe violations without toasts", async () => {
      await renderExample(staying());
      await expectNoAxeViolations(document.body);
    });
  });

  describe("server rendering", () => {
    it("renders nothing for the region on the server, with or without toasts", async () => {
      const toaster = staying();
      toaster.success("Saved");
      const html = await renderToString(createSSRApp(Example, { toaster }));
      expect(html).toContain("Outside");
      expect(html).not.toContain("data-scope");
      expect(html).not.toContain("Saved");
      expect(document.body.children).toHaveLength(0);
    });

    it("renders the region on the server without touching the document", async () => {
      const toaster = staying();
      toaster.success("Saved");
      vi.stubGlobal("document", undefined);
      let html: string;
      try {
        html = await renderToString(createSSRApp(Example, { toaster }));
      } finally {
        vi.unstubAllGlobals();
      }
      expect(html).toContain("Outside");
      expect(html).not.toContain("Saved");
    });

    it("does not subscribe to the toaster on the server", async () => {
      const toaster = staying();
      const subscribe = vi.spyOn(toaster, "subscribe");
      await renderToString(createSSRApp(Example, { toaster }));
      expect(subscribe).not.toHaveBeenCalled();
    });

    it("shows toasts created before hydration when the client mounts, without Vue warnings", async () => {
      const toaster = staying();
      toaster.success("Saved");
      const html = await renderToString(createSSRApp(Example, { toaster }));
      const host = document.createElement("div");
      host.innerHTML = html;
      document.body.append(host);
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      const app = createSSRApp(Example, { toaster });
      app.mount(host);
      await settle();
      expect(warn).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
      expect(toastTitles()).toEqual(["Saved"]);
      app.unmount();
    });
  });

  describe("mounting twice", () => {
    it("shows each toast once when the region mounts, unmounts, and mounts again", async () => {
      const toaster = staying();
      toaster.toast("A");
      toaster.toast("B");
      const first = await renderExample(toaster);
      first.unmount();
      await renderExample(toaster);
      await settle();
      expect(toastTitles()).toEqual(["A", "B"]);
      expect(document.querySelectorAll('[role="region"]')).toHaveLength(1);
    });

    it("shows each toast once in two regions of one toaster", async () => {
      const toaster = staying();
      toaster.toast("A");
      await renderTree(() => [h(Toaster, { toaster }), h(Toaster, { toaster })]);
      await settle();
      const regions = getAllByRole("region", { name: "Notifications" });
      expect(regions).toHaveLength(2);
      for (const viewport of regions) {
        expect(viewport.querySelectorAll('[data-slot="root"]')).toHaveLength(1);
      }
    });
  });

  describe("another toaster", () => {
    it("follows the toaster it is given when the prop changes", async () => {
      const first = staying({ placement: "bottom" });
      const second = staying({ placement: "top" });
      first.toast("from the first");
      second.toast("from the second");
      const { wrapper } = await renderExample(first);
      await settle();
      expect(toastTitles()).toEqual(["from the first"]);

      await wrapper.setProps({ toaster: second });
      await settle();
      expect(getAllByRole("region")).toHaveLength(1);
      expect(region()).toHaveAttribute("data-placement", "top");
      expect(toastTitles()).toEqual(["from the second"]);

      await act(() => {
        first.toast("late, for the old toaster");
        second.toast("late, for the new toaster");
      });
      expect(region()).toHaveTextContent("late, for the new toaster");
      expect(region()).not.toHaveTextContent("late, for the old toaster");
    });
  });
});
