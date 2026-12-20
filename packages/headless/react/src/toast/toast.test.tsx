import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode, type ReactNode } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { toastAnatomy, toastSpec } from "@kimak/spec";
import { createToaster } from "@kimak/core";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { ToastRegionContext } from "./context.js";
import {
  Example,
  outside,
  region,
  toastByTitle,
  toastElements,
  toastTitles,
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
  type ToasterOptions,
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
    render(<Example toaster={toaster} />);
    act(() => outside().focus());
    await press(user, binding);
    expect(region()).toHaveFocus();
  },
  "F8:viewport#2": async (user, binding) => {
    const toaster = staying();
    toaster.success("Saved");
    render(<Example toaster={toaster} />);
    act(() => outside().focus());
    await press(user, binding);
    expect(region()).toHaveFocus();
    await press(user, binding);
    expect(outside()).toHaveFocus();
  },
  "Tab:root": async (user, binding) => {
    const toaster = staying();
    toaster.toast({ title: "A", action: { label: "Undo", onClick: () => {} } });
    render(<Example toaster={toaster} />);
    // From the region itself the first button of the first toast is next: the toast is no tab stop.
    act(() => region().focus());
    await press(user, binding);
    expect(screen.getByRole("button", { name: "Undo" })).toHaveFocus();
    act(() => toastByTitle("A").focus());
    await press(user, binding);
    expect(screen.getByRole("button", { name: "Undo" })).toHaveFocus();
    await press(user, binding);
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
  },
  "Shift + Tab:root": async (user, binding) => {
    const toaster = staying();
    toaster.toast({ title: "A" });
    toaster.toast({ title: "B", action: { label: "Undo", onClick: () => {} } });
    render(<Example toaster={toaster} />);
    act(() => screen.getByRole("button", { name: "Undo" }).focus());
    await press(user, binding);
    expect(within(toastByTitle("A")).getByRole("button", { name: "Close" })).toHaveFocus();
  },
  "Escape:root": async (user, binding) => {
    const toaster = staying();
    const onDismiss = vi.fn();
    toaster.toast({ title: "A", onDismiss });
    toaster.toast({ title: "B" });
    render(<Example toaster={toaster} />);
    act(() => toastByTitle("A").focus());
    await press(user, binding);
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(toastTitles()).toEqual(["B"]);
    expect(toastByTitle("B")).toHaveFocus();
  },
  "Escape:viewport": async (user, binding) => {
    const toaster = staying();
    toaster.toast("A");
    render(<Example toaster={toaster} />);
    act(() => outside().focus());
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
    render(<Example toaster={toaster} />);
    act(() => screen.getByRole("button", { name: "Undo" }).focus());
    await press(user, binding);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(toastElements()).toHaveLength(0);
  },
  "Space:action": async (user, binding) => {
    const toaster = staying();
    const onClick = vi.fn();
    toaster.toast({ title: "A", action: { label: "Undo", onClick } });
    render(<Example toaster={toaster} />);
    act(() => screen.getByRole("button", { name: "Undo" }).focus());
    await press(user, binding);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(toastElements()).toHaveLength(0);
  },
  "Enter:close": async (user, binding) => {
    const toaster = staying();
    const onDismiss = vi.fn();
    toaster.toast({ title: "A", onDismiss });
    render(<Example toaster={toaster} />);
    act(() => screen.getByRole("button", { name: "Close" }).focus());
    await press(user, binding);
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(toastElements()).toHaveLength(0);
  },
  "Space:close": async (user, binding) => {
    const toaster = staying();
    const onDismiss = vi.fn();
    toaster.toast({ title: "A", onDismiss });
    render(<Example toaster={toaster} />);
    act(() => screen.getByRole("button", { name: "Close" }).focus());
    await press(user, binding);
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(toastElements()).toHaveLength(0);
  },
};

afterEach(() => {
  delete (Element.prototype as Partial<Element>).getAnimations;
  vi.restoreAllMocks();
});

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
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<ToastRoot />)).toThrow(
      "[kimak] Toast parts must be rendered inside a Toaster",
    );
    expect(() => render(<ToastTitle />)).toThrow(
      "[kimak] Toast parts must be rendered inside a Toaster",
    );
  });

  it("throws when a part or useToast is used inside a Toaster but outside a toast", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const toaster = staying();
    const inRegion = (node: ReactNode) =>
      render(<ToastRegionContext value={toaster}>{node}</ToastRegionContext>);
    expect(() => inRegion(<ToastClose />)).toThrow(
      "[kimak] ToastClose must be rendered inside a toast",
    );
    function Probe() {
      useToast();
      return null;
    }
    expect(() => inRegion(<Probe />)).toThrow("[kimak] useToast must be rendered inside a toast");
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
    it("renders the viewport in a portal that is a direct child of body, with its role, label, and placement", () => {
      render(<Example toaster={staying({ placement: "top-end" })} />);
      const viewport = region();
      expect(viewport.parentElement).toBe(document.body);
      expect(viewport).toHaveAttribute("data-scope", "toast");
      expect(viewport).toHaveAttribute("data-slot", "viewport");
      expect(viewport).toHaveAttribute("data-placement", "top-end");
      expect(viewport).toHaveAttribute("aria-live", "off");
      expect(viewport).toHaveAttribute("aria-keyshortcuts", "F8");
      expect(viewport).toHaveAttribute("tabindex", "-1");
    });

    it("renders nothing but the viewport while there are no toasts", () => {
      render(<Example toaster={staying()} />);
      expect(region()).toBeEmptyDOMElement();
    });

    it("renders nothing where it is placed, only in the portal", () => {
      const { container } = render(<Example toaster={staying()} />);
      expect(container.querySelector('[data-scope="toast"]')).toBeNull();
    });

    it("names the region with the label option and lists its hotkeys", () => {
      render(<Example toaster={staying({ label: "Mitteilungen", hotkey: ["Alt+T", "F8"] })} />);
      expect(region("Mitteilungen")).toHaveAttribute("aria-keyshortcuts", "Alt+T F8");
    });

    it("follows the direction of the document unless the toaster sets dir", () => {
      const toaster = staying();
      toaster.toast("A");
      render(<Example toaster={toaster} />);
      expect(region()).not.toHaveAttribute("dir");
      expect(toastByTitle("A")).not.toHaveAttribute("dir");
    });

    it("emits the dir option on the region and on every toast", () => {
      const toaster = staying({ dir: "rtl" });
      toaster.toast("A");
      render(<Example toaster={toaster} />);
      expect(region()).toHaveAttribute("dir", "rtl");
      expect(toastByTitle("A")).toHaveAttribute("dir", "rtl");
    });

    it("renders into the container", () => {
      const container = document.createElement("div");
      document.body.append(container);
      render(<Example toaster={staying()} container={container} />);
      expect(region().parentElement).toBe(container);
    });

    it("forwards host attributes, a ref, and render to the viewport", () => {
      const ref = vi.fn();
      render(
        <Example
          toaster={staying()}
          data-testid="host"
          className="custom"
          ref={ref}
          render={<section />}
        />,
      );
      const viewport = screen.getByTestId("host");
      expect(viewport.tagName).toBe("SECTION");
      expect(viewport).toHaveClass("custom");
      expect(viewport).toHaveAttribute("data-slot", "viewport");
      expect(ref).toHaveBeenCalledWith(viewport);
    });

    it("lets a host attribute override what the machine emits", () => {
      render(<Example toaster={staying()} aria-label="Alerts" dir="rtl" />);
      expect(region("Alerts")).toHaveAttribute("dir", "rtl");
    });

    it("does not mix the toasts of two toasters", () => {
      const first = staying({ label: "First" });
      const second = staying({ label: "Second", placement: "top" });
      render(
        <>
          <Toaster toaster={first} />
          <Toaster toaster={second} />
        </>,
      );
      act(() => {
        first.success("one");
        second.error("two");
      });
      expect(within(region("First")).getByText("one")).toBeInTheDocument();
      expect(within(region("First")).queryByText("two")).toBeNull();
      expect(within(region("Second")).getByText("two")).toBeInTheDocument();
      expect(within(region("Second")).queryByText("one")).toBeNull();
    });
  });

  describe("showing toasts", () => {
    it("shows a toast from a string and from options", () => {
      const toaster = staying();
      render(<Example toaster={toaster} />);
      act(() => {
        toaster.toast("Saved");
        toaster.toast({ title: "Deleted", description: "The file is gone", type: "warning" });
      });
      expect(toastTitles()).toEqual(["Saved", "Deleted"]);
      expect(toastByTitle("Saved")).toHaveAttribute("data-type", "default");
      expect(toastByTitle("Deleted")).toHaveAttribute("data-type", "warning");
      expect(toastByTitle("Deleted")).toHaveTextContent("The file is gone");
    });

    it("gives the toast its anatomy attributes and data-state", () => {
      const toaster = staying({ placement: "top" });
      render(<Example toaster={toaster} />);
      act(() => {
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
    ] as const)("gives a %s toast the role %s and aria-live %s", (type, role, live) => {
      const toaster = staying();
      render(<Example toaster={toaster} />);
      act(() => {
        toaster.toast({ title: "Hello", type });
      });
      const element = screen.getByRole(role);
      expect(element).toBe(toastByTitle("Hello"));
      expect(element).toHaveAttribute("aria-live", live);
      expect(element).toHaveAttribute("aria-atomic", "true");
      expect(element).not.toHaveAttribute("aria-labelledby");
      expect(element).not.toHaveAttribute("aria-describedby");
    });

    it("renders the title, description, action, and close only when the toast has them", () => {
      const toaster = staying();
      render(<Example toaster={toaster} />);
      act(() => {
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

    it("orders the toasts so the newest is nearest the edge of the placement", () => {
      const bottom = staying({ placement: "bottom", label: "Bottom" });
      const top = staying({ placement: "top", label: "Top" });
      render(
        <>
          <Toaster toaster={bottom} />
          <Toaster toaster={top} />
        </>,
      );
      act(() => {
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

    it("shows max toasts and queues the rest until one leaves", () => {
      const toaster = staying({ max: 2 });
      render(<Example toaster={toaster} />);
      let first = "";
      act(() => {
        first = toaster.toast("one");
        toaster.toast("two");
        toaster.toast("three");
      });
      expect(toastTitles()).toEqual(["one", "two"]);
      act(() => toaster.dismiss(first));
      expect(toastTitles()).toEqual(["two", "three"]);
    });

    it("updates the text in place, on the same element", () => {
      const toaster = staying();
      render(<Example toaster={toaster} />);
      let id = "";
      act(() => {
        id = toaster.loading("Uploading…");
      });
      const element = toastByTitle("Uploading…");
      act(() => toaster.update(id, { title: "Uploaded", description: "3 files", type: "success" }));
      expect(toastElements()).toEqual([element]);
      expect(element).toHaveTextContent("Uploaded");
      expect(element).toHaveTextContent("3 files");
      expect(element).toHaveAttribute("data-type", "success");
    });

    it("adds a description and an action with update and removes them again", () => {
      const toaster = staying();
      render(<Example toaster={toaster} />);
      let id = "";
      act(() => {
        id = toaster.toast("Saved");
      });
      act(() =>
        toaster.update(id, { description: "Now", action: { label: "Undo", onClick: () => {} } }),
      );
      expect(screen.getByRole("button", { name: "Undo" })).toBeInTheDocument();
      expect(toastByTitle("Saved")).toHaveTextContent("Now");
      act(() => toaster.update(id, { description: undefined, action: undefined }));
      expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
      expect(toastByTitle("Saved").querySelector('[data-slot="description"]')).toBeNull();
    });

    it("removes a dismissed toast from the DOM and from the store when nothing animates", () => {
      const toaster = staying();
      render(<Example toaster={toaster} />);
      let id = "";
      act(() => {
        id = toaster.toast("Saved");
      });
      act(() => toaster.dismiss(id));
      expect(toastElements()).toHaveLength(0);
      expect(toaster.getToast(id)).toBeUndefined();
    });

    it("keeps a dismissed toast mounted while it closes, then removes it from the store", async () => {
      const animation = stubExitAnimation();
      const toaster = staying();
      render(<Example toaster={toaster} />);
      let id = "";
      act(() => {
        id = toaster.toast("Saved");
      });
      act(() => toaster.dismiss(id));

      expect(toastByTitle("Saved")).toHaveAttribute("data-state", "closed");
      expect(toaster.getToast(id)?.state).toBe("closed");

      await act(async () => animation.finish());
      await waitFor(() => expect(toastElements()).toHaveLength(0));
      expect(toaster.getToast(id)).toBeUndefined();
    });

    it("removes the toast once, however often it re-renders while closing", async () => {
      const animation = stubExitAnimation();
      const toaster = staying();
      const remove = vi.spyOn(toaster, "remove");
      render(
        <StrictMode>
          <Example toaster={toaster} />
        </StrictMode>,
      );
      let id = "";
      act(() => {
        id = toaster.toast("Saved");
        toaster.toast("Other");
      });
      act(() => toaster.dismiss(id));
      act(() => toaster.update("toast-2", { description: "changed while the other closes" }));
      await act(async () => animation.finish());
      await waitFor(() => expect(toastTitles()).toEqual(["Other"]));
      expect(remove.mock.calls.filter(([removed]) => removed === id)).toHaveLength(1);
      expect(toaster.getToast(id)).toBeUndefined();
    });

    it("shows toasts created before the region mounted", () => {
      const toaster = staying();
      toaster.success("Before");
      toaster.error("Also before");
      render(<Example toaster={toaster} />);
      expect(toastTitles()).toEqual(["Before", "Also before"]);
    });

    it("clears a toast dismissed before the region mounted", () => {
      const toaster = staying();
      const id = toaster.toast("Gone");
      toaster.dismiss(id);
      render(<Example toaster={toaster} />);
      expect(toastElements()).toHaveLength(0);
      expect(toaster.getToast(id)).toBeUndefined();
    });

    it("follows a promise from loading to success and to error", async () => {
      const toaster = staying();
      render(<Example toaster={toaster} />);
      let resolve: (value: string) => void = () => {};
      let reject: (error: Error) => void = () => {};
      let done: Promise<unknown> = Promise.resolve();
      act(() => {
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
      await act(async () => {
        resolve("report");
        await done;
      });
      expect(toastByTitle("Saved report")).toHaveAttribute("data-type", "success");
      await act(async () => {
        reject(new Error("offline"));
        await Promise.resolve();
      });
      expect(toastByTitle("Failed: offline")).toHaveAttribute("role", "alert");
    });
  });

  describe("keyboard and focus", () => {
    it("moves focus to the region with the shortcut and back with it", async () => {
      const user = userEvent.setup();
      const toaster = staying();
      toaster.success("Saved");
      render(<Example toaster={toaster} />);
      act(() => outside().focus());
      await user.keyboard("{F8}");
      expect(region()).toHaveFocus();
      await user.keyboard("{F8}");
      expect(outside()).toHaveFocus();
    });

    it("leaves the shortcut alone while no toast is shown", async () => {
      const user = userEvent.setup();
      render(<Example toaster={staying()} />);
      act(() => outside().focus());
      await user.keyboard("{F8}");
      expect(outside()).toHaveFocus();
    });

    it("honors another hotkey from the toaster options", async () => {
      const user = userEvent.setup();
      const toaster = staying({ hotkey: ["Alt+T"] });
      toaster.info("Hello");
      render(<Example toaster={toaster} />);
      act(() => outside().focus());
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
      render(<Example toaster={toaster} />);
      act(() => toastByTitle("B").focus());
      await user.keyboard("{Escape}");
      expect(toastTitles()).toEqual(["A", "C"]);
      expect(toastByTitle("C")).toHaveFocus();
      await user.keyboard("{Escape}");
      expect(toastTitles()).toEqual(["A"]);
      expect(toastByTitle("A")).toHaveFocus();
    });

    it("returns focus to where it was when the last toast is dismissed with Escape", async () => {
      const user = userEvent.setup();
      const toaster = staying();
      toaster.toast("A");
      render(<Example toaster={toaster} />);
      act(() => outside().focus());
      await user.keyboard("{F8}");
      await user.tab();
      expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
      await user.keyboard("{Escape}");
      expect(toastElements()).toHaveLength(0);
      expect(outside()).toHaveFocus();
    });

    it("does not dismiss a toast that is not dismissible on Escape", async () => {
      const user = userEvent.setup();
      const toaster = staying();
      toaster.toast({ title: "Pinned", dismissible: false });
      render(<Example toaster={toaster} />);
      act(() => toastByTitle("Pinned").focus());
      await user.keyboard("{Escape}");
      expect(toastTitles()).toEqual(["Pinned"]);
    });

    it("dismisses with the close button and calls onDismiss once", async () => {
      const user = userEvent.setup();
      const toaster = staying();
      const onDismiss = vi.fn();
      toaster.toast({ title: "A", onDismiss });
      toaster.toast("B");
      render(<Example toaster={toaster} />);
      await user.click(within(toastByTitle("A")).getByRole("button", { name: "Close" }));
      expect(toastTitles()).toEqual(["B"]);
      expect(onDismiss).toHaveBeenCalledTimes(1);
    });

    it("runs the action callback and dismisses the toast", async () => {
      const user = userEvent.setup();
      const toaster = staying();
      const onClick = vi.fn();
      const onDismiss = vi.fn();
      toaster.toast({ title: "Deleted", action: { label: "Undo", onClick }, onDismiss });
      render(<Example toaster={toaster} />);
      await user.click(screen.getByRole("button", { name: "Undo" }));
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onDismiss).toHaveBeenCalledTimes(1);
      expect(toastElements()).toHaveLength(0);
    });

    it("acts on the current action after update, without the item re-rendering by hand", async () => {
      const user = userEvent.setup();
      const toaster = staying();
      const first = vi.fn();
      const second = vi.fn();
      let id = "";
      act(() => {
        id = toaster.toast({ title: "Deleted", action: { label: "Undo", onClick: first } });
      });
      render(<Example toaster={toaster} />);
      act(() => toaster.update(id, { action: { label: "Undo", onClick: second } }));
      await user.click(screen.getByRole("button", { name: "Undo" }));
      expect(first).not.toHaveBeenCalled();
      expect(second).toHaveBeenCalledTimes(1);
    });

    it("names the close button with the closeLabel option", () => {
      const toaster = staying({ closeLabel: "Schließen" });
      toaster.toast("A");
      render(<Example toaster={toaster} />);
      expect(screen.getByRole("button", { name: "Schließen" })).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    });

    it("lets the close button take another label and children", () => {
      const toaster = staying();
      toaster.toast("A");
      render(
        <Example toaster={toaster}>
          {() => (
            <ToastRoot>
              <ToastTitle />
              <ToastClose aria-label="Schließen">×</ToastClose>
            </ToastRoot>
          )}
        </Example>,
      );
      expect(screen.getByRole("button", { name: "Schließen" })).toHaveTextContent("×");
    });
  });

  describe("custom rendering", () => {
    it("passes the toast to the render function and renders what it returns", () => {
      const toaster = staying();
      toaster.toast({ id: "a", title: "A", description: "first", type: "info" });
      const seen: string[] = [];
      render(
        <Example toaster={toaster}>
          {(toast) => {
            seen.push(`${toast.id}:${toast.title}:${toast.type}`);
            return (
              <ToastRoot data-custom="yes">
                <b>{toast.title}</b>
              </ToastRoot>
            );
          }}
        </Example>,
      );
      expect(seen).toContain("a:A:info");
      const [element] = toastElements();
      expect(element).toHaveAttribute("data-custom", "yes");
      expect(element).toHaveAttribute("data-type", "info");
      expect(element?.querySelector("b")).toHaveTextContent("A");
      expect(element?.querySelector('[data-slot="description"]')).toBeNull();
    });

    it("runs the render function again when its toast changes", () => {
      const toaster = staying();
      const id = toaster.toast("Before");
      render(
        <Example toaster={toaster}>
          {(toast) => (
            <ToastRoot>
              <span>{toast.title}</span>
            </ToastRoot>
          )}
        </Example>,
      );
      expect(screen.getByText("Before")).toBeInTheDocument();
      act(() => toaster.update(id, { title: "After" }));
      expect(screen.getByText("After")).toBeInTheDocument();
      expect(screen.queryByText("Before")).toBeNull();
    });

    it("lets the parts read the surrounding toast: their text, the action, and the close button", () => {
      const toaster = staying();
      toaster.toast({
        title: "Deleted",
        description: "The file is gone",
        action: { label: "Undo", onClick: () => {} },
      });
      render(
        <Example toaster={toaster}>
          {() => (
            <ToastRoot>
              <ToastTitle />
              <ToastDescription />
              <ToastAction />
              <ToastClose />
            </ToastRoot>
          )}
        </Example>,
      );
      const [element] = toastElements();
      expect(element?.querySelector('[data-slot="title"]')).toHaveTextContent("Deleted");
      expect(element?.querySelector('[data-slot="description"]')).toHaveTextContent(
        "The file is gone",
      );
      expect(screen.getByRole("button", { name: "Undo" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
    });

    it("renders the action and the close button of a toast that has neither as nothing", () => {
      const toaster = staying();
      toaster.toast({ title: "Pinned", dismissible: false });
      render(
        <Example toaster={toaster}>
          {() => (
            <ToastRoot>
              <ToastTitle />
              <ToastAction />
              <ToastClose />
            </ToastRoot>
          )}
        </Example>,
      );
      expect(toastElements()[0]?.querySelector("button")).toBeNull();
    });

    it("gives children and render to the parts", () => {
      const toaster = staying();
      toaster.toast({ title: "Saved", action: { label: "Undo", onClick: () => {} } });
      render(
        <Example toaster={toaster}>
          {() => (
            <ToastRoot render={<section />}>
              <ToastTitle render={<h3 />}>Own title</ToastTitle>
              <ToastAction render={<a href="#undo" />}>Own action</ToastAction>
            </ToastRoot>
          )}
        </Example>,
      );
      expect(toastElements()[0]?.tagName).toBe("SECTION");
      expect(screen.getByRole("heading", { name: "Own title", level: 3 })).toBeInTheDocument();
      const link = screen.getByRole("link", { name: "Own action" });
      expect(link).toHaveAttribute("data-slot", "action");
      expect(link).not.toHaveAttribute("type");
    });

    it("reads the surrounding toast through useToast, with meta, and follows its changes", () => {
      const toaster = staying();
      const id = toaster.toast({ title: "Upload", meta: { progress: 10, icon: "cloud" } });
      function Progress() {
        const toast = useToast();
        return (
          <progress
            value={Number(toast.meta?.progress)}
            max={100}
            aria-label={String(toast.meta?.icon)}
          />
        );
      }
      render(
        <Example toaster={toaster}>
          {() => (
            <ToastRoot>
              <ToastTitle />
              <Progress />
            </ToastRoot>
          )}
        </Example>,
      );
      expect(screen.getByRole("progressbar", { name: "cloud" })).toHaveAttribute("value", "10");
      act(() => toaster.update(id, { meta: { progress: 60, icon: "cloud" } }));
      expect(screen.getByRole("progressbar", { name: "cloud" })).toHaveAttribute("value", "60");
    });

    it("gives a component in the toast the toaster through useToaster", async () => {
      const user = userEvent.setup();
      const toaster = staying();
      toaster.toast("A");
      toaster.toast("B");
      function ClearAll() {
        const store = useToaster();
        return (
          <button type="button" onClick={() => store.dismiss()}>
            Clear all
          </button>
        );
      }
      render(
        <Example toaster={toaster}>
          {() => (
            <ToastRoot>
              <ToastTitle />
              <ClearAll />
            </ToastRoot>
          )}
        </Example>,
      );
      await user.click(screen.getAllByRole("button", { name: "Clear all" })[0] as HTMLElement);
      expect(toastElements()).toHaveLength(0);
    });
  });

  describe("accessibility", () => {
    it("has no axe violations with toasts shown", async () => {
      const toaster = staying();
      toaster.toast({ title: "Saved", description: "Your changes are safe" });
      toaster.error("Could not sync", { action: { label: "Retry", onClick: () => {} } });
      render(<Example toaster={toaster} />);
      expect(toastElements()).toHaveLength(2);
      await expectNoAxeViolations(document.body);
    });

    it("has no axe violations without toasts", async () => {
      render(<Example toaster={staying()} />);
      await expectNoAxeViolations(document.body);
    });
  });

  describe("server rendering", () => {
    it("renders nothing for the region on the server, with or without toasts", () => {
      const toaster = staying();
      toaster.success("Saved");
      const html = renderToString(<Example toaster={toaster} />);
      expect(html).toContain("Outside");
      expect(html).not.toContain("data-scope");
      expect(html).not.toContain("Saved");
      expect(document.body.children).toHaveLength(0);
    });

    it("shows toasts created before hydration when the client mounts, without hydration errors", async () => {
      const toaster = staying();
      toaster.success("Saved");
      const html = renderToString(<Example toaster={toaster} />);
      const host = document.createElement("div");
      host.innerHTML = html;
      document.body.append(host);
      const errors = vi.spyOn(console, "error").mockImplementation(() => {});
      await act(async () => {
        hydrateRoot(host, <Example toaster={toaster} />);
      });
      expect(errors).not.toHaveBeenCalled();
      expect(toastTitles()).toEqual(["Saved"]);
    });
  });

  describe("StrictMode", () => {
    it("shows each toast once", () => {
      const toaster = staying();
      toaster.toast("A");
      toaster.toast("B");
      render(
        <StrictMode>
          <Example toaster={toaster} />
        </StrictMode>,
      );
      expect(toastTitles()).toEqual(["A", "B"]);
      expect(screen.getAllByRole("region")).toHaveLength(1);
    });
  });
});
