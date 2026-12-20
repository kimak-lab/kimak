import userEvent from "@testing-library/user-event";
import {
  Toast as HeadlessToast,
  ToastAction as ToastActionPart,
  ToastClose as ToastClosePart,
  ToastDescription as ToastDescriptionPart,
  ToastRoot as ToastRootPart,
  ToastTitle as ToastTitlePart,
  Toaster as ToasterPart,
  createToaster as createToasterPart,
  createToastFunction as createToastFunctionPart,
  useToast as useToastPart,
} from "@kimak/headless-vue/toast";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { createSSRApp, h, nextTick } from "vue";
import { renderToString } from "vue/server-renderer";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getByRole,
  renderInto,
  renderTree,
  settle,
  unmountAll,
} from "../dropdown-menu/__fixtures__/queries.js";
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRoot,
  ToastTitle,
  Toaster,
  createToaster,
  createToastFunction,
  toast,
  toaster,
  useToast,
  type ToastRenderer,
} from "./index.js";

const region = (name = "Notifications") => getByRole("region", name);
const roots = () => [
  ...document.querySelectorAll<HTMLElement>('[data-scope="toast"][data-slot="root"]'),
];
const closeButton = (scope: ParentNode = document) =>
  scope.querySelector<HTMLElement>('button[aria-label="Close"]') as HTMLElement;
const button = (name: string, scope: ParentNode = document) =>
  [...scope.querySelectorAll<HTMLElement>("button")].find(
    (element) => (element.getAttribute("aria-label") ?? element.textContent?.trim()) === name,
  ) as HTMLElement;

/** Runs a change on a toaster and lets Vue render what it caused. */
async function act(change: () => unknown): Promise<void> {
  await change();
  await settle();
}

afterEach(() => {
  unmountAll();
  // The default toaster lives for the whole module: leave it empty for the next test, with the
  // closed toasts that no region was mounted to remove.
  toaster.dismiss();
  for (const item of toaster.getSnapshot().context.toasts) toaster.remove(item.id);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Toast sugar", () => {
  it("re-exports the headless parts and the toaster factories unchanged", () => {
    expect(ToastRoot).toBe(ToastRootPart);
    expect(ToastTitle).toBe(ToastTitlePart);
    expect(ToastDescription).toBe(ToastDescriptionPart);
    expect(ToastAction).toBe(ToastActionPart);
    expect(ToastClose).toBe(ToastClosePart);
    expect(useToast).toBe(useToastPart);
    expect(createToaster).toBe(createToasterPart);
    expect(createToastFunction).toBe(createToastFunctionPart);
    expect(Toast).toBe(HeadlessToast);
    expect(Toast.Root).toBe(ToastRoot);
    expect(Toast.Close).toBe(ToastClose);
    expect(Toaster).not.toBe(ToasterPart);
  });

  it("shows a toast made with the default toast function in the default Toaster", async () => {
    await renderInto(Toaster);
    expect(region().children).toHaveLength(0);
    await act(() => {
      toast.success("Saved", { description: "Your changes are safe" });
    });
    const [root] = roots() as [HTMLElement];
    expect(root).toHaveAttribute("data-type", "success");
    expect(root).toHaveAttribute("role", "status");
    expect(root.querySelector('[data-slot="title"]')).toHaveTextContent("Saved");
    expect(root.querySelector('[data-slot="description"]')).toHaveTextContent(
      "Your changes are safe",
    );
  });

  it("shows a toast from a title and options", async () => {
    await renderInto(Toaster);
    await act(() => {
      toast("Moved", { description: "To the archive", type: "info" });
    });
    const [root] = roots() as [HTMLElement];
    expect(root).toHaveAttribute("data-type", "info");
    expect(root.querySelector('[data-slot="title"]')).toHaveTextContent("Moved");
    expect(root.querySelector('[data-slot="description"]')).toHaveTextContent("To the archive");
  });

  it("shares its toasts between toast and toaster", async () => {
    await renderInto(Toaster);
    await act(() => {
      toast("from the function");
      toaster.error("from the toaster");
    });
    const [first, second] = roots() as [HTMLElement, HTMLElement];
    expect(first).toHaveTextContent("from the function");
    expect(first).toHaveAttribute("data-type", "default");
    expect(second).toHaveTextContent("from the toaster");
    expect(second).toHaveAttribute("data-type", "error");
  });

  it("shows toasts created before the Toaster mounted", async () => {
    toast.info("Before");
    await renderInto(Toaster);
    await settle();
    expect(roots()).toHaveLength(1);
    expect(roots()[0]).toHaveTextContent("Before");
  });

  it("follows toast.promise and toast.dismiss", async () => {
    const user = userEvent.setup();
    await renderInto(Toaster);
    let resolve: (value: number) => void = () => {};
    let done: Promise<number> = Promise.resolve(0);
    await act(() => {
      done = toast.promise(new Promise<number>((r) => (resolve = r)), {
        loading: "Saving…",
        success: (value) => `Saved ${value}`,
        error: "Failed",
      });
    });
    expect(roots()[0]).toHaveAttribute("data-type", "loading");
    resolve(3);
    await done;
    await settle();
    expect(roots()[0]).toHaveAttribute("data-type", "success");
    expect(roots()[0]).toHaveTextContent("Saved 3");
    await user.click(closeButton());
    await settle();
    expect(roots()).toHaveLength(0);
  });

  it("shows a custom toaster through the toaster prop and leaves the default one alone", async () => {
    const mine = createToaster({ placement: "top", label: "Mine", duration: Infinity });
    const myToast = createToastFunction(mine);
    await renderTree(() => [h(Toaster, { toaster: mine }), h(Toaster)]);
    await act(() => {
      myToast("mine");
      toast("default");
    });
    expect(region("Mine")).toHaveAttribute("data-placement", "top");
    expect(region("Mine")).toHaveTextContent("mine");
    expect(region("Mine")).not.toHaveTextContent("default");
    expect(region()).toHaveAttribute("data-placement", "bottom-end");
    expect(region()).toHaveTextContent("default");
  });

  it("renders the default structure: title, description, action, and close, as the toast has them", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    await renderInto(Toaster);
    await act(() => {
      toast({
        title: "Deleted",
        description: "The file is gone",
        action: { label: "Undo", onClick },
      });
      toast({ title: "Plain", dismissible: false });
    });
    const [full, plain] = roots() as [HTMLElement, HTMLElement];
    expect([...full.children].map((child) => child.getAttribute("data-slot"))).toEqual([
      "title",
      "description",
      "action",
      "close",
    ]);
    expect([...plain.children].map((child) => child.getAttribute("data-slot"))).toEqual(["title"]);
    expect(closeButton(full)).toBeEmptyDOMElement();
    await user.click(button("Undo", full));
    await settle();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(roots()).toHaveLength(1);
  });

  it("adds no element for the type mark or the spinner: the recipe draws them", async () => {
    await renderInto(Toaster);
    await act(() => {
      toast.loading("Working");
      toast.warning("Careful");
    });
    for (const root of roots()) {
      // Every child is a part of the anatomy; none is a decorative icon.
      expect([...root.children].every((child) => child.hasAttribute("data-slot"))).toBe(true);
      expect(root.querySelector("svg, img, i")).toBeNull();
    }
  });

  it("renders the content of a toast through the scoped slot", async () => {
    const renderToast: ToastRenderer = ({ toast: item }) =>
      h(ToastRoot, { "data-custom": item.id }, () => [
        h(ToastTitle, null, () => `${item.meta?.emoji} ${item.title}`),
        h(ToastClose, null, () => "×"),
      ]);
    await renderTree(() => h(Toaster, null, { default: renderToast }));
    await act(() => {
      toast({ title: "Party", meta: { emoji: "🎉" } });
    });
    const [root] = roots();
    expect(root).toHaveAttribute("data-custom");
    expect(root).toHaveTextContent("🎉 Party");
    expect(closeButton()).toHaveTextContent("×");
  });

  it("forwards host attributes and the container to the region", async () => {
    const container = document.createElement("div");
    document.body.append(container);
    await renderInto(Toaster, { container, "data-testid": "host", class: "mine" });
    expect(document.querySelector('[data-testid="host"]')).toBe(region());
    expect(region()).toHaveClass("mine");
    expect(region().parentElement).toBe(container);
  });

  it("has no axe violations with toasts shown", async () => {
    await renderInto(Toaster);
    await act(() => {
      toast.success("Saved", { description: "Done" });
      toast.error("Failed", { action: { label: "Retry", onClick: () => {} } });
    });
    await expectNoAxeViolations(document.body);
  });

  it("renders nothing on the server and keeps the default toaster usable", async () => {
    toast("Early");
    const html = await renderToString(createSSRApp(Toaster));
    expect(html.replace(/<!--.*?-->/g, "")).toBe("");
    expect(html).not.toContain("Early");
    expect(toaster.getSnapshot().context.toasts).toHaveLength(1);
  });

  it("shows toasts created before hydration, without Vue warnings", async () => {
    toast("Early");
    const html = await renderToString(createSSRApp(Toaster));
    const host = document.createElement("div");
    host.innerHTML = html;
    document.body.append(host);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const app = createSSRApp(Toaster);
    app.mount(host);
    await nextTick();
    await settle();
    expect(warn).not.toHaveBeenCalled();
    expect(roots()).toHaveLength(1);
    expect(roots()[0]).toHaveTextContent("Early");
    app.unmount();
  });

  it("creates the default toaster and calls toast without a DOM", async () => {
    // Stand-in for a node environment: this suite's setup needs the DOM, so the globals are
    // removed while a fresh copy of the module is imported and used.
    vi.resetModules();
    vi.stubGlobal("window", undefined);
    vi.stubGlobal("document", undefined);
    expect(typeof document).toBe("undefined");
    const fresh = await import("./index.js");
    const id = fresh.toast.success("On the server");
    expect(fresh.toaster.getToast(id)?.title).toBe("On the server");
    fresh.toast.dismiss(id);
    vi.unstubAllGlobals();
    vi.resetModules();
  });
});
