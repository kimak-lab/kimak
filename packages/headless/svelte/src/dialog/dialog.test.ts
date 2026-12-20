import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { flushSync } from "svelte";
import type { DialogService, DialogVariant } from "@kimak/core";
import { createAnatomy, dialogAnatomy, dialogSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import AsContentExample from "./__fixtures__/as-content-example.svelte";
import AsTriggerExample from "./__fixtures__/as-trigger-example.svelte";
import ControlledExample from "./__fixtures__/controlled-example.svelte";
import CounterExample from "./__fixtures__/counter-example.svelte";
import Example from "./__fixtures__/example.svelte";
import FixedExample from "./__fixtures__/fixed-example.svelte";
import NestedExample from "./__fixtures__/nested-example.svelte";
import Orphan from "./__fixtures__/orphan.svelte";
import PopoverExample from "./__fixtures__/popover-example.svelte";
import RefExample from "./__fixtures__/ref-example.svelte";
import StateExample from "./__fixtures__/state-example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";
import UnboundExample from "./__fixtures__/unbound-example.svelte";
import VariantCounterExample from "./__fixtures__/variant-counter-example.svelte";
import VariantExample from "./__fixtures__/variant-example.svelte";
import VariantNestedExample from "./__fixtures__/variant-nested-example.svelte";
import VariantProbeExample from "./__fixtures__/variant-probe-example.svelte";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from "./index.js";

type User = ReturnType<typeof userEvent.setup>;

// Not `getByRole`: while a modal dialog is open the trigger is hidden from the accessibility tree.
const trigger = () => screen.getByText("Edit profile");
const dialog = () => screen.queryByRole("dialog");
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

const settle = () => new Promise((done) => setTimeout(done, 50));

describe("Dialog", () => {
  afterEach(() => {
    delete (Element.prototype as Partial<Element>).getAnimations;
  });

  it("exposes each part as a flat export and a namespace member", () => {
    expect(Dialog).toEqual({
      Root: DialogRoot,
      Trigger: DialogTrigger,
      Portal: DialogPortal,
      Overlay: DialogOverlay,
      Content: DialogContent,
      Header: DialogHeader,
      Title: DialogTitle,
      Description: DialogDescription,
      Footer: DialogFooter,
      Close: DialogClose,
    });
  });

  it("throws when a part is used outside its root", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(Orphan)).toThrow("[kimak] Dialog parts must be wrapped in DialogRoot");
    vi.restoreAllMocks();
  });

  it("does not mount overlay or content while closed", () => {
    render(Example);
    expect(trigger()).toHaveAttribute("data-scope", "dialog");
    expect(trigger()).toHaveAttribute("data-slot", "trigger");
    expect(trigger()).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(trigger()).not.toHaveAttribute("aria-controls");
    expect(dialog()).toBeNull();
    expect(overlay()).toBeNull();
  });

  it("opens on click, wires aria, and moves focus into the content", async () => {
    const user = userEvent.setup();
    render(Example);
    await opened(user);

    const content = screen.getByRole("dialog", { name: "Profile" });
    expect(content).toHaveAttribute("data-state", "open");
    expect(content).toHaveAttribute("aria-modal", "true");
    expect(content).toHaveAccessibleDescription("Change your name.");
    expect(overlay()).toHaveAttribute("data-state", "open");
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(trigger()).toHaveAttribute("aria-controls", content.id);
    expect(trigger()).toHaveAttribute("data-state", "open");
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveFocus();
    expect(content.querySelector('[data-slot="header"]')).not.toBeNull();
    expect(content.querySelector('[data-slot="footer"]')).not.toBeNull();
  });

  it("omits aria-labelledby when no title is rendered", async () => {
    const user = userEvent.setup();
    render(Example, { withTitle: false });
    await opened(user);
    expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-labelledby");
  });

  it("omits aria-modal when modal is false", async () => {
    const user = userEvent.setup();
    render(Example, { modal: false });
    await opened(user);
    expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-modal");
  });

  it.each(dialogSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    render(Example);

    switch (binding.code) {
      case "Enter":
      case "Space": {
        trigger().focus();
        await press(user, binding);
        expect(dialog()).not.toBeNull();
        return;
      }
      case "Escape": {
        await opened(user);
        await press(user, binding);
        expect(dialog()).toBeNull();
        expect(trigger()).toHaveFocus();
        return;
      }
      case "Tab": {
        await opened(user);
        const first = screen.getByRole("textbox", { name: "Name" });
        const last = screen.getByRole("button", { name: "Save" });
        if ("shift" in binding && binding.shift) {
          flushSync(() => first.focus());
          await press(user, binding);
          expect(last).toHaveFocus();
        } else {
          flushSync(() => last.focus());
          await press(user, binding);
          expect(first).toHaveFocus();
        }
        expect(dialog()).not.toBeNull();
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
    expect(dialog()).toBeNull();
    await waitFor(() => expect(trigger()).toHaveFocus());
  });

  it("stays open on a press outside when closeOnInteractOutside is false", async () => {
    const user = userEvent.setup();
    render(Example, { closeOnInteractOutside: false });
    await opened(user);
    await user.click(overlay() as Element);
    expect(dialog()).not.toBeNull();
  });

  it("stays open on Escape when closeOnEscape is false", async () => {
    const user = userEvent.setup();
    render(Example, { closeOnEscape: false });
    await opened(user);
    await user.keyboard("{Escape}");
    expect(dialog()).not.toBeNull();
  });

  it("closes from DialogClose and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(Example, { onOpenChange });
    await opened(user);
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(dialog()).toBeNull();
    expect(trigger()).toHaveFocus();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("starts open with defaultOpen", async () => {
    render(Example, { defaultOpen: true });
    expect(await screen.findByRole("dialog", { name: "Profile" })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Name" })).toHaveFocus());
  });

  it("follows a controlled bind:open", async () => {
    const user = userEvent.setup();
    render(ControlledExample);
    await opened(user);
    expect(screen.getByTestId("state")).toHaveTextContent("open");
    expect(dialog()).not.toBeNull();
    await user.keyboard("{Escape}");
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    expect(dialog()).toBeNull();
  });

  it("updates a bind:open variable that starts undefined", async () => {
    const user = userEvent.setup();
    render(UnboundExample);
    expect(screen.getByTestId("state")).toHaveTextContent("undefined");
    await opened(user);
    expect(screen.getByTestId("state")).toHaveTextContent("true");
    expect(dialog()).not.toBeNull();
    await user.keyboard("{Escape}");
    expect(screen.getByTestId("state")).toHaveTextContent("false");
    expect(dialog()).toBeNull();
  });

  it("only requests a change while controlled", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(FixedExample, { onOpenChange });
    await user.click(trigger());
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(dialog()).toBeNull();
  });

  it("moves focus to initialFocus and returns it to finalFocus", async () => {
    const user = userEvent.setup();
    render(Example, {
      initialFocus: () => screen.getByRole("button", { name: "Save" }),
      finalFocus: () => screen.getByRole("button", { name: "Outside" }),
    });
    await user.click(trigger());
    await waitFor(() => expect(screen.getByRole("button", { name: "Save" })).toHaveFocus());
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
  });

  it("locks the page scroll and makes the page inert while open, and restores both on close", async () => {
    const user = userEvent.setup();
    const { container } = render(Example);
    await opened(user);

    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(container).toHaveAttribute("inert");
    expect(container).toHaveAttribute("aria-hidden", "true");
    expect(overlay()).toHaveAttribute("inert");
    expect(screen.getByRole("dialog")).not.toHaveAttribute("inert");

    await user.keyboard("{Escape}");
    expect(document.documentElement.style.overflow).toBe("");
    expect(container).not.toHaveAttribute("inert");
    expect(container).not.toHaveAttribute("aria-hidden");
  });

  it("renders no overlay while the dialog is not modal", async () => {
    const user = userEvent.setup();
    const { rerender } = render(Example, { modal: false });
    await opened(user);
    expect(dialog()).not.toBeNull();
    expect(overlay()).toBeNull();

    // The overlay follows the live prop, so it appears once the dialog turns modal.
    await rerender({ modal: true });
    expect(overlay()).not.toBeNull();
  });

  it("renders no overlay for a non-modal dialog even with forceMount", async () => {
    render(Example, { modal: false, forceMount: true });
    await waitFor(() => {
      expect(dialog()).not.toBeNull();
    });
    expect(overlay()).toBeNull();
  });

  it("closes on a press on the page behind a non-modal dialog and the press reaches the element", async () => {
    const user = userEvent.setup();
    render(Example, { modal: false });
    const onOutsideClick = vi.fn();
    const outside = screen.getByRole("button", { name: "Outside" });
    outside.addEventListener("click", onOutsideClick);

    await opened(user);
    await user.click(outside);

    expect(dialog()).toBeNull();
    expect(onOutsideClick).toHaveBeenCalledTimes(1);
  });

  it("does not lock, hide, or trap anything while not modal", async () => {
    const user = userEvent.setup();
    const { container } = render(Example, { modal: false });
    await opened(user);

    expect(document.documentElement.style.overflow).toBe("");
    expect(container).not.toHaveAttribute("inert");
    flushSync(() => screen.getByRole("button", { name: "Save" }).focus());
    await user.tab();
    expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(false);
  });

  it("renders the trigger as another tag through as", () => {
    render(AsTriggerExample);
    const custom = screen.getByTestId("custom");
    expect(custom.tagName).toBe("SPAN");
    expect(custom).toHaveAttribute("data-slot", "trigger");
    expect(custom).toHaveAttribute("aria-haspopup", "dialog");
    expect(custom).not.toHaveAttribute("type");
  });

  it("renders the content as another tag through as", async () => {
    const user = userEvent.setup();
    render(AsContentExample);
    await user.click(screen.getByRole("button", { name: "Open" }));
    const custom = await screen.findByTestId("custom");
    expect(custom.tagName).toBe("SECTION");
    expect(custom).toHaveAttribute("role", "dialog");
    expect(custom).toHaveAttribute("data-slot", "content");
  });

  it("gives each root its own id from $props.id()", () => {
    render(TwinExample);
    const first = screen.getByText("First");
    const second = screen.getByText("Second");
    expect(first.id).toMatch(/^kimak-.+:trigger$/);
    expect(first.id).not.toBe(second.id);
  });

  describe("presence", () => {
    it("keeps content mounted until its exit animation finishes", async () => {
      const user = userEvent.setup();
      const exit = stubExitAnimation();
      const { container } = render(Example);
      await opened(user);
      const content = screen.getByRole("dialog");

      await user.keyboard("{Escape}");
      expect(screen.getByRole("dialog")).toBe(content);
      expect(content).toHaveAttribute("data-state", "closed");
      expect(overlay()).toHaveAttribute("data-state", "closed");
      expect(trigger()).toHaveAttribute("aria-expanded", "false");
      // The page is usable again while the exit animation plays.
      expect(trigger()).toHaveFocus();
      expect(container).not.toHaveAttribute("inert");
      expect(document.documentElement.style.overflow).toBe("");

      exit.finish();
      await waitFor(() => expect(dialog()).toBeNull());
      expect(overlay()).toBeNull();
    });

    it("stays mounted when reopened during the exit animation", async () => {
      const user = userEvent.setup();
      const exit = stubExitAnimation();
      render(Example);
      await opened(user);
      const content = screen.getByRole("dialog");

      await user.keyboard("{Escape}");
      expect(content).toHaveAttribute("data-state", "closed");
      await user.click(trigger());
      expect(screen.getByRole("dialog")).toBe(content);
      expect(content).toHaveAttribute("data-state", "open");

      exit.finish();
      await settle();
      expect(screen.getByRole("dialog")).toBe(content);
      expect(content).toHaveAttribute("data-state", "open");
    });

    it("keeps overlay and content mounted while closed with forceMount", async () => {
      const user = userEvent.setup();
      render(Example, { forceMount: true });
      const content = await screen.findByRole("dialog");
      expect(content).toHaveAttribute("data-state", "closed");
      expect(overlay()).toHaveAttribute("data-state", "closed");
      expect(trigger()).toHaveAttribute("aria-expanded", "false");

      await user.click(trigger());
      expect(content).toHaveAttribute("data-state", "open");
      await focusedInside();
      await user.keyboard("{Escape}");
      expect(screen.getByRole("dialog")).toBe(content);
      expect(content).toHaveAttribute("data-state", "closed");
    });
  });

  it("renders overlay and content into a portal on document.body", async () => {
    const user = userEvent.setup();
    const { container } = render(Example);
    await opened(user);
    const content = screen.getByRole("dialog");
    expect(container.contains(content)).toBe(false);
    // The portal host is a `display: contents` wrapper appended to body.
    expect(content.parentElement?.parentElement).toBe(document.body);
    expect(overlay()?.parentElement).toBe(content.parentElement);
  });

  // The inner `Portal` is mounted, empty, before the outer dialog opens. Its host must not be in
  // the document yet, or the outer dialog would make it inert together with what renders into
  // it later.
  it("closes only the inner dialog of a nested dialog and returns focus level by level", async () => {
    const user = userEvent.setup();
    render(NestedExample);
    await user.click(screen.getByRole("button", { name: "Open outer" }));
    await focusedInside();
    await user.click(screen.getByRole("button", { name: "Open inner" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Inner action" })).toHaveFocus());
    expect(document.querySelectorAll('[role="dialog"]')).toHaveLength(2);
    expect(document.documentElement.style.overflow).toBe("hidden");

    await user.click(screen.getByRole("button", { name: "Inner action" }));
    expect(document.querySelectorAll('[role="dialog"]')).toHaveLength(2);

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "Inner" })).toBeNull();
    expect(screen.getByRole("dialog", { name: "Outer" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open inner" })).toHaveFocus();
    expect(document.documentElement.style.overflow).toBe("hidden");

    await user.keyboard("{Escape}");
    expect(dialog()).toBeNull();
    expect(screen.getByRole("button", { name: "Open outer" })).toHaveFocus();
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("keeps a popover inside a dialog usable and closes only the popover on Escape", async () => {
    const user = userEvent.setup();
    render(PopoverExample);
    await user.click(screen.getByRole("button", { name: "Open dialog" }));
    await focusedInside();
    await user.click(screen.getByRole("button", { name: "Density" }));
    const compact = await screen.findByRole("button", { name: "Compact" });
    await waitFor(() => expect(compact).toHaveFocus());

    // A press inside the popover is not a press outside the dialog.
    await user.click(compact);
    expect(screen.getByRole("dialog", { name: "Settings" })).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Density options" })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "Density options" })).toBeNull();
    expect(screen.getByRole("dialog", { name: "Settings" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Density" })).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(dialog()).toBeNull();
    expect(screen.getByRole("button", { name: "Open dialog" })).toHaveFocus();
  });

  it("does not re-attach part refs when the dialog re-renders", async () => {
    const user = userEvent.setup();
    const triggerRef = vi.fn();
    const contentRef = vi.fn();
    render(CounterExample, { onTriggerRef: triggerRef, onContentRef: contentRef });
    await screen.findByRole("dialog");
    await user.click(screen.getByRole("button", { name: "Count 0" }));
    await user.click(screen.getByRole("button", { name: "Count 1" }));

    expect(triggerRef.mock.calls).toEqual([[document.querySelector('[data-slot="trigger"]')]]);
    expect(contentRef.mock.calls).toEqual([[screen.getByRole("dialog")]]);
  });

  it("re-renders useDialog consumers when the dialog opens", async () => {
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
    expect(dialog()).not.toBeNull();
    await expectNoAxeViolations(document.body);
  });

  it("has no axe violations while closed", async () => {
    const { container } = render(Example);
    expect(dialog()).toBeNull();
    await expectNoAxeViolations(container);
  });

  describe("refs", () => {
    /** Records every node the machine stores for the trigger. */
    function recordTriggerRefs() {
      const writes: Array<HTMLElement | null> = [];
      let service: DialogService | undefined;
      const onService = (next: DialogService) => {
        service = next;
        let value: HTMLElement | null = null;
        Object.defineProperty(next.refs, "trigger", {
          configurable: true,
          enumerable: true,
          get: () => value,
          set: (node: HTMLElement | null) => {
            writes.push(node);
            value = node;
          },
        });
      };
      return { writes, onService, refs: () => service!.refs };
    }

    it("stores the part's node in service.refs on mount and clears it on unmount", async () => {
      const recorder = recordTriggerRefs();
      const view = render(RefExample, { onService: recorder.onService });
      expect(recorder.refs().trigger).toBe(trigger());

      await view.rerender({ showTrigger: false });
      // The kernel forgets a part a microtask after its node leaves the DOM.
      expect(recorder.refs().trigger ?? null).toBeNull();
    });

    it("does not re-run the ref attachment when unrelated props change", async () => {
      const user = userEvent.setup();
      const consumerRef = vi.fn();
      const recorder = recordTriggerRefs();
      const view = render(RefExample, {
        onService: recorder.onService,
        onTriggerRef: consumerRef,
        triggerClass: "a",
      });
      expect(recorder.writes).toEqual([trigger()]);
      expect(consumerRef).toHaveBeenCalledTimes(1);

      await view.rerender({ triggerClass: "b" });
      expect(trigger()).toHaveClass("b");
      await user.click(trigger());
      expect(trigger()).toHaveAttribute("aria-expanded", "true");

      expect(recorder.writes).toEqual([trigger()]);
      expect(consumerRef).toHaveBeenCalledTimes(1);
    });

    it("passes the node to a consumer ref next to the part's ref", async () => {
      const consumerRef = vi.fn();
      const recorder = recordTriggerRefs();
      const view = render(RefExample, { onService: recorder.onService, onTriggerRef: consumerRef });
      const node = trigger();
      expect(consumerRef).toHaveBeenLastCalledWith(node);
      expect(recorder.refs().trigger).toBe(node);

      await view.rerender({ showTrigger: false });
      expect(consumerRef).toHaveBeenLastCalledWith(null);
    });
  });
});

describe("Dialog variant", () => {
  const noteAnatomy = createAnatomy("note-dialog", [...dialogAnatomy.parts, "ok"] as const);
  const noteVariant: DialogVariant = {
    anatomy: noteAnatomy,
    role: "alertdialog",
    defaults: { closeOnInteractOutside: false },
  };

  it("emits the scope and the role of the variant on every part", async () => {
    const user = userEvent.setup();
    render(VariantExample, { variant: noteVariant });
    await user.click(trigger());

    const content = screen.getByRole("alertdialog", { name: "Profile" });
    expect(content).toHaveAttribute("aria-modal", "true");
    expect(content).toHaveAccessibleDescription("Change your name.");
    for (const slot of dialogAnatomy.parts) {
      const part = document.querySelector(`[data-slot="${slot}"]`);
      expect(part, slot).toHaveAttribute("data-scope", "note-dialog");
    }
    expect(document.querySelector('[data-scope="dialog"]')).toBeNull();
    expect(trigger()).toHaveAttribute("aria-controls", content.id);
  });

  it("applies the defaults of the variant and still lets a prop override them", async () => {
    const user = userEvent.setup();
    const { unmount } = render(VariantExample, { variant: noteVariant });
    await user.click(trigger());
    await user.click(overlay() as Element);
    expect(screen.queryByRole("alertdialog")).not.toBeNull();
    unmount();

    render(VariantExample, { variant: noteVariant, closeOnInteractOutside: true });
    await user.click(trigger());
    await user.click(overlay() as Element);
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("keeps the dialog effects running across re-renders of the content", async () => {
    const user = userEvent.setup();
    render(VariantCounterExample, { variant: noteVariant });
    await screen.findByRole("alertdialog");
    await user.click(screen.getByRole("button", { name: "Count 0" }));
    await user.click(screen.getByRole("button", { name: "Count 1" }));
    // Restarted effects would unlock and lock the scroll again; the lock must have held.
    expect(document.documentElement.style.overflow).toBe("hidden");
    await user.keyboard("{Escape}");
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("reads the variant through useDialogVariant, and the plain dialog elsewhere", () => {
    const { unmount } = render(VariantProbeExample, { variant: noteVariant });
    expect(screen.getByTestId("role")).toHaveTextContent("alertdialog");
    unmount();
    render(VariantProbeExample);
    expect(screen.getByTestId("role")).toHaveTextContent("dialog");
  });

  it("emits the dialog scope and role when no variant is given", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());
    expect(screen.getByRole("dialog", { name: "Profile" })).toHaveAttribute("data-scope", "dialog");
    expect(document.querySelector('[data-slot="close"]')).toHaveAttribute("data-scope", "dialog");
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("gives a nested dialog its own variant", async () => {
    const user = userEvent.setup();
    render(VariantNestedExample, { variant: noteVariant });
    await user.click(screen.getByRole("button", { name: "Open outer" }));
    await user.click(screen.getByRole("button", { name: "Open inner" }));
    // The outer content is inert behind the inner modal, so it is not in the accessibility tree.
    const outer = document.querySelector('[aria-label="Outer"]');
    expect(outer).toHaveAttribute("data-scope", "note-dialog");
    expect(outer).toHaveAttribute("role", "alertdialog");
    expect(screen.getByRole("dialog", { name: "Inner" })).toHaveAttribute("data-scope", "dialog");
  });
});
