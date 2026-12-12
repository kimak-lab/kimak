import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import type { PopoverService } from "@kimak/core";
import { popoverSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import AsExample from "./__fixtures__/as-example.svelte";
import ControlledExample from "./__fixtures__/controlled-example.svelte";
import Example from "./__fixtures__/example.svelte";
import RefExample from "./__fixtures__/ref-example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";
import UnboundExample from "./__fixtures__/unbound-example.svelte";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverPositioner,
  PopoverRoot,
  PopoverTitle,
  PopoverTrigger,
} from "./index.js";

type User = ReturnType<typeof userEvent.setup>;

const trigger = () => screen.getByRole("button", { name: "Settings" });
const dialog = () => screen.queryByRole("dialog");

/**
 * Gives every element an exit animation that runs until `finish()` is
 * called. jsdom has no `getAnimations`, so presence parts unmount at once
 * unless a test installs this.
 */
function stubExitAnimation() {
  let resolve!: () => void;
  const animation = {
    playState: "running" as AnimationPlayState,
    effect: {
      getTiming: () => ({ iterations: 1 }),
      getComputedTiming: () => ({ endTime: 150 }),
    },
    finished: new Promise<void>((done) => (resolve = done)),
  };
  Object.defineProperty(Element.prototype, "getAnimations", {
    configurable: true,
    value: () => (animation.playState === "running" ? [animation] : []),
  });
  return {
    finish: () => {
      animation.playState = "finished";
      resolve();
    },
  };
}

const settle = () => new Promise((done) => setTimeout(done, 50));

afterEach(() => {
  delete (Element.prototype as { getAnimations?: unknown }).getAnimations;
});

/** `trackPopover` starts a tick after the content mounts. */
async function opened(user: User) {
  await user.click(trigger());
  await waitFor(() => expect(screen.getByRole("button", { name: "Compact" })).toHaveFocus());
}

describe("Popover", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Popover).toEqual({
      Root: PopoverRoot,
      Trigger: PopoverTrigger,
      Positioner: PopoverPositioner,
      Content: PopoverContent,
      Title: PopoverTitle,
      Description: PopoverDescription,
      Close: PopoverClose,
    });
  });

  it("does not mount content while closed", () => {
    render(Example);
    expect(trigger()).toHaveAttribute("data-scope", "popover");
    expect(trigger()).toHaveAttribute("data-slot", "trigger");
    expect(trigger()).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(trigger()).not.toHaveAttribute("aria-controls");
    expect(dialog()).toBeNull();
  });

  it("opens on click, wires aria, and moves focus into content", async () => {
    const user = userEvent.setup();
    render(Example);
    await opened(user);

    const content = await screen.findByRole("dialog", { name: "Display" });
    expect(content).toHaveAttribute("data-state", "open");
    expect(content).toHaveAttribute("data-side", "bottom");
    expect(content).toHaveAccessibleDescription("Pick a density.");
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(trigger()).toHaveAttribute("aria-controls", content.id);
    expect(trigger()).toHaveAttribute("data-state", "open");

    const positioner = content.parentElement;
    expect(positioner).toHaveAttribute("data-slot", "positioner");
    expect(positioner?.style.position).toBe("fixed");
  });

  it("omits aria-labelledby when no title is rendered", async () => {
    const user = userEvent.setup();
    render(Example, { withTitle: false });
    await opened(user);
    expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-labelledby");
  });

  it.each(popoverSpec.keyboard)("$code on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    render(Example);

    switch (binding.code) {
      case "Enter":
      case "Space": {
        trigger().focus();
        await press(user, binding);
        expect(dialog()).not.toBeNull();
        trigger().focus();
        await press(user, binding);
        expect(dialog()).toBeNull();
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
        screen.getByRole("button", { name: "Done" }).focus();
        await press(user, binding);
        expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
        expect(dialog()).toBeNull();
        return;
      }
      default: {
        const exhaustive: never = binding;
        throw new Error(`Unhandled binding ${String(exhaustive)}`);
      }
    }
  });

  it("closes on pointer down outside without stealing focus back", async () => {
    const user = userEvent.setup();
    render(Example);
    await opened(user);
    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(dialog()).toBeNull();
    expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
  });

  it("stays open on outside interaction when closeOnInteractOutside is false", async () => {
    const user = userEvent.setup();
    render(Example, { closeOnInteractOutside: false });
    await opened(user);
    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(dialog()).not.toBeNull();
  });

  it("closes from Popover.Close and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(Example, { onOpenChange });
    await opened(user);
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(dialog()).toBeNull();
    expect(trigger()).toHaveFocus();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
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

  it("renders the trigger as another tag through as", () => {
    render(AsExample);
    const custom = screen.getByTestId("custom");
    expect(custom.tagName).toBe("SPAN");
    expect(custom).toHaveAttribute("data-slot", "trigger");
    expect(custom).toHaveAttribute("aria-haspopup", "dialog");
  });

  it("gives each root its own id from $props.id()", () => {
    render(TwinExample);
    const first = screen.getByRole("button", { name: "First" });
    const second = screen.getByRole("button", { name: "Second" });
    expect(first.id).toMatch(/^kimak-.+:trigger$/);
    expect(first.id).not.toBe(second.id);
  });

  it("has no axe violations", async () => {
    const user = userEvent.setup();
    const { container } = render(Example);
    await opened(user);
    expect(dialog()).not.toBeNull();
    await expectNoAxeViolations(container);
  });

  describe("presence", () => {
    it("keeps content mounted until its exit animation finishes", async () => {
      const user = userEvent.setup();
      render(Example);
      await opened(user);
      const animation = stubExitAnimation();

      await user.keyboard("{Escape}");
      const content = screen.getByRole("dialog");
      expect(content).toHaveAttribute("data-state", "closed");
      expect(content.parentElement).toHaveAttribute("data-state", "closed");
      expect(trigger()).toHaveAttribute("aria-expanded", "false");
      await settle();
      expect(screen.getByRole("dialog")).toBe(content);

      animation.finish();
      await waitFor(() => expect(dialog()).toBeNull());
      expect(document.querySelector('[data-slot="positioner"]')).toBeNull();
    });

    it("stays mounted when reopened during the exit animation", async () => {
      const user = userEvent.setup();
      render(Example);
      await opened(user);
      const animation = stubExitAnimation();

      await user.keyboard("{Escape}");
      const content = screen.getByRole("dialog");
      expect(content).toHaveAttribute("data-state", "closed");

      await user.click(trigger());
      expect(screen.getByRole("dialog")).toBe(content);
      expect(content).toHaveAttribute("data-state", "open");

      animation.finish();
      await settle();
      expect(screen.getByRole("dialog")).toBe(content);
      expect(content).toHaveAttribute("data-state", "open");
    });

    it("keeps content mounted while closed with forceMount", async () => {
      const user = userEvent.setup();
      render(Example, { forceMount: true });
      const content = screen.getByRole("dialog");
      expect(content).toHaveAttribute("data-state", "closed");
      expect(trigger()).not.toHaveAttribute("aria-controls");

      await opened(user);
      expect(content).toHaveAttribute("data-state", "open");
      await user.keyboard("{Escape}");
      expect(screen.getByRole("dialog")).toBe(content);
      expect(content).toHaveAttribute("data-state", "closed");
    });
  });

  describe("refs", () => {
    /** Records every node the machine stores for the trigger. */
    function recordTriggerRefs() {
      const writes: Array<HTMLElement | null> = [];
      let service: PopoverService | undefined;
      const onService = (next: PopoverService) => {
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
