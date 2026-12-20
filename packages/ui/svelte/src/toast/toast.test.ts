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
} from "@kimak/headless-svelte";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { render, screen, within } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import CustomExample from "./__fixtures__/custom-example.svelte";
import { act, emptyDefaultToaster, region, roots, settle } from "./__fixtures__/helpers.js";
import TwoExample from "./__fixtures__/two-example.svelte";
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
} from "./index.js";

afterEach(() => {
  // The default toaster lives for the whole module: leave it empty for the next test.
  emptyDefaultToaster();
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
    render(Toaster);
    await settle();
    expect(region().children).toHaveLength(0);
    await act(() => {
      toast.success("Saved", { description: "Your changes are safe" });
    });
    const [root] = roots();
    expect(root).toHaveAttribute("data-type", "success");
    expect(root).toHaveAttribute("role", "status");
    expect(within(root as HTMLElement).getByText("Saved")).toBeInTheDocument();
    expect(within(root as HTMLElement).getByText("Your changes are safe")).toBeInTheDocument();
  });

  it("shows a toast from a title and options", async () => {
    render(Toaster);
    await settle();
    await act(() => {
      toast("Moved", { description: "To the archive", type: "info" });
    });
    const [root] = roots();
    expect(root).toHaveAttribute("data-type", "info");
    expect(within(root as HTMLElement).getByText("Moved")).toBeInTheDocument();
    expect(within(root as HTMLElement).getByText("To the archive")).toBeInTheDocument();
  });

  it("shares its toasts between toast and toaster", async () => {
    render(Toaster);
    await settle();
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
    render(Toaster);
    await settle();
    expect(roots()).toHaveLength(1);
    expect(roots()[0]).toHaveTextContent("Before");
  });

  it("follows toast.promise and toast.dismiss", async () => {
    const user = userEvent.setup();
    render(Toaster);
    await settle();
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
    await act(async () => {
      resolve(3);
      await done;
    });
    expect(roots()[0]).toHaveAttribute("data-type", "success");
    expect(roots()[0]).toHaveTextContent("Saved 3");
    await user.click(screen.getByRole("button", { name: "Close" }));
    await settle();
    expect(roots()).toHaveLength(0);
  });

  it("shows a custom toaster through the toaster prop and leaves the default one alone", async () => {
    const mine = createToaster({ placement: "top", label: "Mine", duration: Infinity });
    const myToast = createToastFunction(mine);
    render(TwoExample, { props: { mine } });
    await settle();
    await act(() => {
      myToast("mine");
      toast("default");
    });
    expect(region("Mine")).toHaveAttribute("data-placement", "top");
    expect(within(region("Mine")).getByText("mine")).toBeInTheDocument();
    expect(within(region("Mine")).queryByText("default")).toBeNull();
    expect(region()).toHaveAttribute("data-placement", "bottom-end");
    expect(within(region()).getByText("default")).toBeInTheDocument();
  });

  it("renders the default structure: title, description, action, and close, as the toast has them", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(Toaster);
    await settle();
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
    // Empty, for the recipe to draw a cross. Not `toBeEmptyDOMElement`: jsdom counts the anchor
    // Svelte leaves behind.
    const close = within(full).getByRole("button", { name: "Close" });
    expect(close.childElementCount).toBe(0);
    expect(close.textContent).toBe("");
    await user.click(within(full).getByRole("button", { name: "Undo" }));
    await settle();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(roots()).toHaveLength(1);
  });

  it("adds no element for the type mark or the spinner: the recipe draws them", async () => {
    render(Toaster);
    await settle();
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

  it("renders the content of a toast through the children snippet", async () => {
    render(CustomExample);
    await settle();
    await act(() => {
      toast({ title: "Party", meta: { emoji: "🎉" } });
    });
    const [root] = roots();
    expect(root).toHaveAttribute("data-custom");
    expect(root).toHaveTextContent("🎉 Party");
    expect(screen.getByRole("button", { name: "Close" })).toHaveTextContent("×");
  });

  it("forwards host attributes and the container to the region", async () => {
    const container = document.createElement("div");
    document.body.append(container);
    render(Toaster, { props: { container, "data-testid": "host", class: "mine" } });
    await settle();
    expect(screen.getByTestId("host")).toBe(region());
    expect(region()).toHaveClass("mine");
    expect(region().parentElement).toBe(container);
  });

  it("has no axe violations with toasts shown", async () => {
    render(Toaster);
    await settle();
    await act(() => {
      toast.success("Saved", { description: "Done" });
      toast.error("Failed", { action: { label: "Retry", onClick: () => {} } });
    });
    await expectNoAxeViolations(document.body);
  });

  // Server rendering has its own file, `toast.ssr.test.ts`.

  it("creates the default toaster and calls toast without a DOM", async () => {
    // Stand-in for a node environment: this suite's setup needs the DOM, so the globals are
    // removed while a fresh copy of the module is imported and used. The plain module, not the
    // index: the index pulls in the components, and this is about what runs on import.
    vi.resetModules();
    vi.stubGlobal("window", undefined);
    vi.stubGlobal("document", undefined);
    expect(typeof document).toBe("undefined");
    const fresh = await import("./toast.js");
    const id = fresh.toast.success("On the server");
    expect(fresh.toaster.getToast(id)?.title).toBe("On the server");
    fresh.toast.dismiss(id);
    vi.unstubAllGlobals();
    vi.resetModules();
  });
});
