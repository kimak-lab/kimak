import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { flushSync } from "svelte";
import { sheetAnatomy, sheetSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import AsContentExample from "./__fixtures__/as-content-example.svelte";
import ControlledExample from "./__fixtures__/controlled-example.svelte";
import EmptyCloseExample from "./__fixtures__/empty-close-example.svelte";
import Example from "./__fixtures__/example.svelte";
import FixedExample from "./__fixtures__/fixed-example.svelte";
import NestedExample from "./__fixtures__/nested-example.svelte";
import Orphan from "./__fixtures__/orphan.svelte";
import StateExample from "./__fixtures__/state-example.svelte";
import UnboundExample from "./__fixtures__/unbound-example.svelte";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetPortal,
  SheetRoot,
  SheetTitle,
  SheetTrigger,
} from "./index.js";

type User = ReturnType<typeof userEvent.setup>;

// Not `getByRole`: while a modal sheet is open the trigger is hidden from the accessibility tree.
const trigger = () => screen.getByText("Open filters");
const sheet = () => screen.queryByRole("dialog");
const overlay = () => document.querySelector('[data-slot="overlay"]');

/**
 * Simulates a CSS exit animation: while it runs, `getAnimations` on a closing presence node
 * reports it, the way a `[data-state="closed"]` keyframe would.
 */
function stubExitAnimation() {
  let settle = () => {};
  const animation = {
    playState: "running" as AnimationPlayState,
    effect: {
      getTiming: () => ({ iterations: 1 }),
      getComputedTiming: () => ({ endTime: 150 }),
    },
    finished: new Promise<void>((resolve) => {
      settle = resolve;
    }),
  };
  Object.defineProperty(Element.prototype, "getAnimations", {
    configurable: true,
    value(this: Element) {
      const closing = this.matches('[data-state="closed"]');
      return closing && animation.playState === "running" ? [animation] : [];
    },
  });
  return {
    finish() {
      animation.playState = "finished";
      settle();
    },
  };
}

/** `trackDialog` starts a tick after the content mounts, so focus arrives a moment after the click. */
async function opened(user: User) {
  await user.click(trigger());
  await focusedInside();
}

async function focusedInside() {
  await waitFor(() => {
    const content = screen.getByRole("dialog");
    expect(content).toContainElement(document.activeElement as HTMLElement);
  });
}

describe("Sheet", () => {
  afterEach(() => {
    delete (Element.prototype as Partial<Element>).getAnimations;
  });

  it("exposes each part as a flat export and a namespace member", () => {
    expect(Sheet).toEqual({
      Root: SheetRoot,
      Trigger: SheetTrigger,
      Portal: SheetPortal,
      Overlay: SheetOverlay,
      Content: SheetContent,
      Header: SheetHeader,
      Title: SheetTitle,
      Description: SheetDescription,
      Footer: SheetFooter,
      Close: SheetClose,
    });
  });

  it("throws when a part is used outside its root", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(Orphan)).toThrow("[kimak] Dialog parts must be wrapped in DialogRoot");
    vi.restoreAllMocks();
  });

  it("does not mount overlay or content while closed", () => {
    render(Example);
    expect(trigger()).toHaveAttribute("data-scope", "sheet");
    expect(trigger()).toHaveAttribute("data-slot", "trigger");
    expect(trigger()).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(sheet()).toBeNull();
    expect(overlay()).toBeNull();
  });

  it("emits the sheet scope on every part, with the slot of the part", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());

    for (const slot of sheetAnatomy.parts) {
      const part = document.querySelector(`[data-slot="${slot}"]`);
      expect(part, slot).not.toBeNull();
      expect(part, slot).toHaveAttribute("data-scope", "sheet");
    }
    expect(document.querySelector('[data-scope="dialog"]')).toBeNull();
  });

  it("writes no data-side: the side is look, written by the sugar", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());
    expect(document.querySelector("[data-side]")).toBeNull();
  });

  it("opens on click, wires aria, and moves focus into the content", async () => {
    const user = userEvent.setup();
    render(Example);
    await opened(user);

    const content = screen.getByRole("dialog", { name: "Filters" });
    expect(content).toHaveAttribute("data-state", "open");
    expect(content).toHaveAttribute("aria-modal", "true");
    expect(content).toHaveAccessibleDescription("Narrow the results.");
    expect(overlay()).toHaveAttribute("data-state", "open");
    expect(trigger()).toHaveAttribute("aria-controls", content.id);
    expect(screen.getByRole("textbox", { name: "Query" })).toHaveFocus();
  });

  it("omits aria-labelledby when no title is rendered", async () => {
    const user = userEvent.setup();
    render(Example, { withTitle: false });
    await user.click(trigger());
    expect(sheet()).not.toHaveAttribute("aria-labelledby");
  });

  it("omits aria-modal when modal is false", async () => {
    const user = userEvent.setup();
    render(Example, { modal: false });
    await user.click(trigger());
    expect(sheet()).not.toHaveAttribute("aria-modal");
  });

  it.each(sheetSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    render(Example);

    switch (binding.code) {
      case "Enter":
      case "Space": {
        trigger().focus();
        await press(user, binding);
        expect(sheet()).not.toBeNull();
        return;
      }
      case "Escape": {
        await opened(user);
        expect(sheet()).not.toBeNull();
        await press(user, binding);
        expect(sheet()).toBeNull();
        expect(trigger()).toHaveFocus();
        return;
      }
      case "Tab": {
        await opened(user);
        const first = screen.getByRole("textbox", { name: "Query" });
        const last = screen.getByRole("button", { name: "Apply" });
        if ("shift" in binding && binding.shift) {
          flushSync(() => first.focus());
          await press(user, binding);
          expect(last).toHaveFocus();
        } else {
          flushSync(() => last.focus());
          await press(user, binding);
          expect(first).toHaveFocus();
        }
        expect(sheet()).not.toBeNull();
        return;
      }
      default: {
        const exhaustive: never = binding;
        throw new Error(`Unhandled binding ${String(exhaustive)}`);
      }
    }
  });

  it("closes on a press on the overlay and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(Example);
    await opened(user);
    await user.click(overlay() as Element);
    expect(sheet()).toBeNull();
    await waitFor(() => expect(trigger()).toHaveFocus());
  });

  it("stays open on a press outside when closeOnInteractOutside is false", async () => {
    const user = userEvent.setup();
    render(Example, { closeOnInteractOutside: false });
    await opened(user);
    await user.click(overlay() as Element);
    expect(sheet()).not.toBeNull();
  });

  it("closes from SheetClose and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(Example, { onOpenChange });
    await opened(user);
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(sheet()).toBeNull();
    expect(trigger()).toHaveFocus();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("starts open with defaultOpen", async () => {
    render(Example, { defaultOpen: true });
    expect(await screen.findByRole("dialog", { name: "Filters" })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Query" })).toHaveFocus());
  });

  it("follows a controlled open prop", async () => {
    const user = userEvent.setup();
    render(ControlledExample);
    await opened(user);
    expect(screen.getByTestId("state")).toHaveTextContent("open");
    expect(sheet()).not.toBeNull();
    await user.keyboard("{Escape}");
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    expect(sheet()).toBeNull();
  });

  it("updates a bind:open variable that starts undefined", async () => {
    const user = userEvent.setup();
    render(UnboundExample);
    expect(screen.getByTestId("state")).toHaveTextContent("undefined");
    await opened(user);
    expect(screen.getByTestId("state")).toHaveTextContent("true");
    expect(sheet()).not.toBeNull();
    await user.keyboard("{Escape}");
    expect(screen.getByTestId("state")).toHaveTextContent("false");
    expect(sheet()).toBeNull();
  });

  it("only requests a change while controlled", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(FixedExample, { onOpenChange });
    await user.click(trigger());
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(sheet()).toBeNull();
  });

  it("locks the page scroll and makes the page inert while open, and restores both on close", async () => {
    const user = userEvent.setup();
    const { container } = render(Example);
    await opened(user);
    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(container).toHaveAttribute("inert");
    await user.keyboard("{Escape}");
    expect(document.documentElement.style.overflow).toBe("");
    expect(container).not.toHaveAttribute("inert");
  });

  it("merges as onto the content", async () => {
    const user = userEvent.setup();
    render(AsContentExample);
    await user.click(screen.getByRole("button", { name: "Open" }));
    const custom = await screen.findByTestId("custom");
    expect(custom.tagName).toBe("ASIDE");
    expect(custom).toHaveAttribute("role", "dialog");
    expect(custom).toHaveAttribute("data-scope", "sheet");
  });

  it("keeps content mounted until its exit animation finishes", async () => {
    const user = userEvent.setup();
    const exit = stubExitAnimation();
    render(Example);
    await opened(user);
    const content = screen.getByRole("dialog");

    await user.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
    expect(overlay()).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveFocus();

    exit.finish();
    await waitFor(() => expect(sheet()).toBeNull());
    expect(overlay()).toBeNull();
  });

  it("keeps overlay and content mounted while closed with forceMount", async () => {
    const user = userEvent.setup();
    render(Example, { forceMount: true });
    const content = await screen.findByRole("dialog");
    expect(content).toHaveAttribute("data-state", "closed");
    expect(overlay()).toHaveAttribute("data-state", "closed");

    await user.click(trigger());
    expect(content).toHaveAttribute("data-state", "open");
    await focusedInside();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
  });

  it("opens a plain dialog from inside a sheet, and the sheet from inside a plain dialog", async () => {
    const user = userEvent.setup();
    render(NestedExample);
    await user.click(screen.getByRole("button", { name: "Open sheet" }));
    await focusedInside();
    await user.click(screen.getByRole("button", { name: "Open dialog" }));
    await user.click(await screen.findByRole("button", { name: "Open nested sheet" }));

    expect(document.querySelector('[aria-label="Outer sheet"]')).toHaveAttribute(
      "data-scope",
      "sheet",
    );
    expect(document.querySelector('[aria-label="Inner dialog"]')).toHaveAttribute(
      "data-scope",
      "dialog",
    );
    expect(await screen.findByRole("dialog", { name: "Nested sheet" })).toHaveAttribute(
      "data-scope",
      "sheet",
    );
    await waitFor(() =>
      expect(screen.getByRole("dialog", { name: "Nested sheet" })).toContainElement(
        document.activeElement as HTMLElement,
      ),
    );

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "Nested sheet" })).toBeNull();
    expect(screen.getByRole("dialog", { name: "Inner dialog" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open nested sheet" })).toHaveFocus();
  });

  it("re-renders useSheet consumers when the sheet opens", async () => {
    const user = userEvent.setup();
    render(StateExample);
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    await user.click(trigger());
    expect(screen.getByTestId("state")).toHaveTextContent("open");
  });

  it("has no axe violations while open", async () => {
    const user = userEvent.setup();
    render(Example);
    await opened(user);
    expect(sheet()).not.toBeNull();
    await expectNoAxeViolations(document.body);
  });

  it("has no axe violations while closed", async () => {
    const { container } = render(Example);
    expect(sheet()).toBeNull();
    await expectNoAxeViolations(container);
  });

  it("renders an empty close button without a render anchor", async () => {
    render(EmptyCloseExample);
    const close = await screen.findByRole("button", { name: "Close" });
    expect(close).toHaveAttribute("data-slot", "close");
    expect(close.childElementCount).toBe(0);
    expect(close.textContent).toBe("");
  });
});
