import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { collapsibleSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { flushSync, tick } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import AsExample from "./__fixtures__/as-example.svelte";
import AxeExample from "./__fixtures__/axe-example.svelte";
import BoundExample from "./__fixtures__/bound-example.svelte";
import DirectionExample from "./__fixtures__/direction-example.svelte";
import Example from "./__fixtures__/example.svelte";
import HostExample from "./__fixtures__/host-example.svelte";
import KeptExample from "./__fixtures__/kept-example.svelte";
import NestedExample from "./__fixtures__/nested-example.svelte";
import OpenerExample from "./__fixtures__/opener-example.svelte";
import SummaryExample from "./__fixtures__/summary-example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";
import UnsetBoundExample from "./__fixtures__/unset-bound-example.svelte";
import { Collapsible, CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from "./index.js";

const HEIGHT = "--kimak-collapsible-content-height";
const WIDTH = "--kimak-collapsible-content-width";

const trigger = () => screen.getByRole("button", { name: "Details" });
const root = () =>
  document.querySelector<HTMLElement>('[data-scope="collapsible"][data-slot="root"]')!;
const content = () =>
  document.querySelector<HTMLElement>('[data-scope="collapsible"][data-slot="content"]');

/**
 * Lets the content-size effect run: it starts one tick after the content mounts, because the
 * content's attachment may not have run when the effect does.
 */
const settle = async () => {
  await tick();
  await tick();
};

/**
 * Simulates a CSS exit animation: while it runs, `getAnimations` on a closing content reports
 * it, the way a `[data-state="closed"]` keyframe would.
 */
function stubExitAnimation() {
  let settleAnimation = () => {};
  const animation = {
    playState: "running" as AnimationPlayState,
    effect: {
      getTiming: () => ({ iterations: 1 }),
      getComputedTiming: () => ({ endTime: 150 }),
    },
    finished: new Promise<void>((resolve) => {
      settleAnimation = resolve;
    }),
  };
  Object.defineProperty(Element.prototype, "getAnimations", {
    configurable: true,
    value(this: Element) {
      const closing =
        this.matches('[data-slot="content"][data-state="closed"]') ||
        this.querySelector('[data-slot="content"][data-state="closed"]') !== null;
      return closing && animation.playState === "running" ? [animation] : [];
    },
  });
  return {
    finish() {
      animation.playState = "finished";
      settleAnimation();
    },
  };
}

/** jsdom has no layout: report a natural size for every element. */
function stubSize(size: { height: number; width: number }) {
  Object.defineProperty(HTMLElement.prototype, "scrollHeight", {
    configurable: true,
    get: () => size.height,
  });
  Object.defineProperty(HTMLElement.prototype, "scrollWidth", {
    configurable: true,
    get: () => size.width,
  });
}

describe("Collapsible", () => {
  afterEach(() => {
    delete (Element.prototype as Partial<Element>).getAnimations;
    Reflect.deleteProperty(HTMLElement.prototype, "scrollHeight");
    Reflect.deleteProperty(HTMLElement.prototype, "scrollWidth");
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("exposes each part as a flat export and a namespace member", () => {
    expect(Collapsible).toEqual({
      Root: CollapsibleRoot,
      Trigger: CollapsibleTrigger,
      Content: CollapsibleContent,
    });
  });

  it.each([
    ["CollapsibleTrigger", CollapsibleTrigger],
    ["CollapsibleContent", CollapsibleContent],
  ])("throws when %s is used outside its root", (_name, component) => {
    expect(() => render(component as typeof CollapsibleTrigger, {})).toThrow(
      "[kimak] Collapsible parts must be wrapped in CollapsibleRoot",
    );
  });

  it("renders the root and the trigger with the collapsible anatomy, and no content while closed", () => {
    render(Example);
    expect(root().tagName).toBe("DIV");
    expect(trigger()).toHaveAttribute("data-scope", "collapsible");
    expect(trigger()).toHaveAttribute("data-slot", "trigger");
    expect(trigger()).toHaveAttribute("type", "button");
    expect(content()).toBeNull();
  });

  it("uses id as the root id and derives the other ids from it", async () => {
    const user = userEvent.setup();
    render(Example, { id: "details" });
    await user.click(trigger());
    expect(root()).toHaveAttribute("id", "details");
    expect(trigger()).toHaveAttribute("id", "details:trigger");
    expect(content()).toHaveAttribute("id", "details:content");
  });

  it("opens on click and wires aria-expanded and aria-controls", async () => {
    const user = userEvent.setup();
    render(Example);
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(trigger()).not.toHaveAttribute("aria-controls");

    await user.click(trigger());
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("More about the details.")).toBeInTheDocument();
    expect(content()).not.toHaveAttribute("role");
    await waitFor(() => expect(trigger()).toHaveAttribute("aria-controls", content()!.id));
  });

  it.each(collapsibleSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    render(Example);
    flushSync(() => trigger().focus());
    await press(user, binding);
    expect(content()).not.toBeNull();
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    await press(user, binding);
    expect(content()).toBeNull();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
  });

  it("writes data-state on every part", async () => {
    const user = userEvent.setup();
    render(Example);
    expect(root()).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveAttribute("data-state", "closed");

    await user.click(trigger());
    expect(root()).toHaveAttribute("data-state", "open");
    expect(trigger()).toHaveAttribute("data-state", "open");
    expect(content()).toHaveAttribute("data-state", "open");
  });

  it("starts open with defaultOpen", () => {
    render(Example, { defaultOpen: true });
    expect(content()).toHaveAttribute("data-state", "open");
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
  });

  it("toggles uncontrolled and reports onOpenChange", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(Example, { onOpenChange });
    await user.click(trigger());
    await user.click(trigger());
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    expect(content()).toBeNull();
  });

  describe("controlled and uncontrolled", () => {
    it("follows a controlled open prop", async () => {
      const user = userEvent.setup();
      render(BoundExample);
      await user.click(trigger());
      expect(screen.getByRole("status")).toHaveTextContent("open");
      expect(content()).not.toBeNull();
      await user.click(trigger());
      expect(screen.getByRole("status")).toHaveTextContent("closed");
      expect(content()).toBeNull();

      await user.click(screen.getByRole("button", { name: "External" }));
      expect(content()).not.toBeNull();
      expect(trigger()).toHaveAttribute("aria-expanded", "true");
    });

    // The Svelte form of a parent that keeps its state is a function binding whose getter does
    // not change. A plain `open={false}` without a binding is a prop the root may override
    // locally, as with any Svelte bindable prop.
    it("stays unchanged when the controlled parent keeps its state", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(KeptExample, { onOpenChange });
      await user.click(trigger());
      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
      expect(content()).toBeNull();
      expect(trigger()).toHaveAttribute("aria-expanded", "false");
    });

    it("updates a bind:open variable that starts undefined", async () => {
      const user = userEvent.setup();
      render(UnsetBoundExample);
      expect(screen.getByRole("status")).toHaveTextContent("undefined");
      expect(content()).toBeNull();
      await user.click(trigger());
      expect(screen.getByRole("status")).toHaveTextContent("open");
      expect(content()).not.toBeNull();
      await user.click(trigger());
      expect(screen.getByRole("status")).toHaveTextContent("closed");
      expect(content()).toBeNull();
    });
  });

  describe("disabled", () => {
    it("makes the trigger natively disabled and marks every part with data-disabled", () => {
      render(Example, { disabled: true, defaultOpen: true });
      expect(trigger()).toBeDisabled();
      expect(root()).toHaveAttribute("data-disabled");
      expect(trigger()).toHaveAttribute("data-disabled");
      expect(content()).toHaveAttribute("data-disabled");
    });

    it("ignores the pointer and the keyboard", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(Example, { disabled: true, onOpenChange });
      await user.click(trigger());
      trigger().focus();
      await user.keyboard("{Enter}");
      await user.keyboard(" ");
      expect(content()).toBeNull();
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it("still follows the open prop", async () => {
      const { rerender } = render(Example, { disabled: true, open: false });
      expect(content()).toBeNull();
      await rerender({ disabled: true, open: true });
      expect(content()).not.toBeNull();
      expect(trigger()).toHaveAttribute("aria-expanded", "true");
    });

    it("still opens through setOpen", async () => {
      const user = userEvent.setup();
      render(OpenerExample);
      await user.click(screen.getByRole("button", { name: "Programmatic" }));
      expect(screen.getByText("Panel")).toBeInTheDocument();
    });
  });

  describe("presence", () => {
    it("keeps the content mounted until its exit animation finishes", async () => {
      const user = userEvent.setup();
      const exit = stubExitAnimation();
      render(Example);
      await user.click(trigger());
      const open = content();

      await user.click(trigger());
      expect(content()).toBe(open);
      expect(open).toHaveAttribute("data-state", "closed");
      expect(open).not.toHaveAttribute("hidden");
      expect(trigger()).toHaveAttribute("aria-expanded", "false");

      exit.finish();
      await waitFor(() => expect(content()).toBeNull());
    });

    it("stays mounted when reopened during the exit animation", async () => {
      const user = userEvent.setup();
      const exit = stubExitAnimation();
      render(Example);
      await user.click(trigger());
      const open = content();

      await user.click(trigger());
      await user.click(trigger());
      expect(content()).toBe(open);
      expect(open).toHaveAttribute("data-state", "open");

      exit.finish();
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(content()).toBe(open);
    });

    it("keeps the content mounted and hidden while closed with forceMount", async () => {
      const user = userEvent.setup();
      render(Example, { forceMount: true });
      expect(content()).toHaveAttribute("data-state", "closed");
      expect(content()).toHaveAttribute("hidden");
      expect(screen.queryByText("More about the details.")).not.toBeVisible();

      const same = content();
      await user.click(trigger());
      expect(content()).toBe(same);
      expect(content()).not.toHaveAttribute("hidden");
      expect(content()).toHaveAttribute("data-state", "open");

      await user.click(trigger());
      expect(content()).toBe(same);
      expect(content()).toHaveAttribute("hidden");
    });

    it("does not hide the content without forceMount while it exits", async () => {
      const user = userEvent.setup();
      stubExitAnimation();
      render(Example);
      await user.click(trigger());
      await user.click(trigger());
      expect(content()).not.toHaveAttribute("hidden");
    });
  });

  describe("content size", () => {
    it("writes the natural size as CSS variables while the content is mounted", async () => {
      const user = userEvent.setup();
      stubSize({ height: 120, width: 300 });
      render(Example);
      await user.click(trigger());
      await waitFor(() => expect(content()!.style.getPropertyValue(HEIGHT)).toBe("120px"));
      expect(content()!.style.getPropertyValue(WIDTH)).toBe("300px");
    });

    it("writes the variables to content that starts open", async () => {
      stubSize({ height: 120, width: 300 });
      render(Example, { defaultOpen: true });
      await waitFor(() => expect(content()!.style.getPropertyValue(HEIGHT)).toBe("120px"));
    });

    it("keeps the variables while the content animates out", async () => {
      const user = userEvent.setup();
      stubSize({ height: 120, width: 300 });
      const exit = stubExitAnimation();
      render(Example);
      await user.click(trigger());
      await waitFor(() => expect(content()!.style.getPropertyValue(HEIGHT)).toBe("120px"));
      await user.click(trigger());
      expect(content()).toHaveAttribute("data-state", "closed");
      expect(content()!.style.getPropertyValue(HEIGHT)).toBe("120px");
      exit.finish();
      await waitFor(() => expect(content()).toBeNull());
    });

    it("measures the content that forceMount keeps in the DOM", async () => {
      const user = userEvent.setup();
      stubSize({ height: 90, width: 200 });
      render(Example, { forceMount: true });
      await waitFor(() => expect(content()!.style.getPropertyValue(HEIGHT)).toBe("90px"));
      await user.click(trigger());
      expect(content()!.style.getPropertyValue(HEIGHT)).toBe("90px");
    });

    it("does not play the opening animation of content that starts open", async () => {
      render(Example, { defaultOpen: true });
      await waitFor(() => expect(content()!.style.getPropertyValue("animation-name")).toBe("none"));
    });

    it("plays the opening animation of content opened later", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(trigger());
      await settle();
      expect(content()!.style.getPropertyValue("animation-name")).toBe("");
    });

    it("lets the first close of content that started open animate", async () => {
      const user = userEvent.setup();
      stubExitAnimation();
      render(Example, { defaultOpen: true });
      await waitFor(() => expect(content()!.style.getPropertyValue("animation-name")).toBe("none"));
      await user.click(trigger());
      await waitFor(() => expect(content()!.style.getPropertyValue("animation-name")).toBe(""));
    });

    it("plays the opening animation when content that started open opens again", async () => {
      const user = userEvent.setup();
      render(Example, { defaultOpen: true });
      await settle();
      await user.click(trigger());
      expect(content()).toBeNull();
      await user.click(trigger());
      await settle();
      expect(content()!.style.getPropertyValue("animation-name")).toBe("");
    });

    it("does not restart the measuring when the open state changes", async () => {
      const user = userEvent.setup();
      const observers: { disconnect: ReturnType<typeof vi.fn> }[] = [];
      vi.stubGlobal(
        "ResizeObserver",
        class {
          observe = vi.fn();
          disconnect = vi.fn();
          constructor() {
            observers.push(this);
          }
        },
      );
      const exit = stubExitAnimation();
      render(Example);
      await user.click(trigger());
      await settle();
      expect(observers).toHaveLength(1);

      // Closing and reopening while the content stays mounted changes `data-state` only: the
      // effect that started the observers keeps running.
      await user.click(trigger());
      await user.click(trigger());
      await settle();
      expect(observers).toHaveLength(1);
      expect(observers[0]!.disconnect).not.toHaveBeenCalled();

      await user.click(trigger());
      exit.finish();
      await waitFor(() => expect(content()).toBeNull());
      expect(observers[0]!.disconnect).toHaveBeenCalledTimes(1);
    });

    it("removes the variables when the content unmounts", async () => {
      const user = userEvent.setup();
      stubSize({ height: 120, width: 300 });
      render(Example);
      await user.click(trigger());
      await waitFor(() => expect(content()!.style.getPropertyValue(HEIGHT)).toBe("120px"));
      const open = content()!;
      await user.click(trigger());
      expect(open.style.getPropertyValue(HEIGHT)).toBe("");
    });
  });

  it("keeps nested collapsibles independent", async () => {
    const user = userEvent.setup();
    render(NestedExample);
    await user.click(screen.getByRole("button", { name: "Outer" }));
    expect(screen.queryByText("Inner panel")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Inner" }));
    expect(screen.getByText("Inner panel")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Outer" })).toHaveAttribute("aria-expanded", "true");

    await user.click(screen.getByRole("button", { name: "Inner" }));
    expect(screen.queryByText("Inner panel")).toBeNull();
    expect(screen.getByRole("button", { name: "Outer" })).toHaveAttribute("aria-expanded", "true");
  });

  it("re-renders useCollapsible consumers when the state changes", async () => {
    const user = userEvent.setup();
    render(SummaryExample);
    expect(screen.getByRole("status")).toHaveTextContent("closed");
    await user.click(trigger());
    expect(screen.getByRole("status")).toHaveTextContent("open");
  });

  describe("direction", () => {
    it("writes ltr on the root by default and the dir prop when set", async () => {
      const { rerender } = render(Example);
      expect(root()).toHaveAttribute("dir", "ltr");
      await rerender({ dir: "rtl" });
      expect(root()).toHaveAttribute("dir", "rtl");
    });

    it("takes the direction from a DirectionProvider", () => {
      render(DirectionExample, { dir: "rtl" });
      expect(root()).toHaveAttribute("dir", "rtl");
    });
  });

  it("composes the root, the trigger, and the content onto other elements with as", async () => {
    const user = userEvent.setup();
    render(AsExample);
    expect(screen.getByTestId("root").tagName).toBe("SECTION");
    expect(screen.getByTestId("root")).toHaveAttribute("data-slot", "root");
    expect(screen.getByTestId("trigger").tagName).toBe("A");
    expect(screen.getByTestId("trigger")).toHaveAttribute("data-slot", "trigger");
    expect(screen.getByTestId("trigger")).toHaveAttribute("aria-expanded", "true");
    // Native button attributes do not belong on a link.
    expect(screen.getByTestId("trigger")).not.toHaveAttribute("type");
    expect(screen.getByTestId("content").tagName).toBe("ASIDE");
    expect(screen.getByTestId("content")).toHaveAttribute("data-state", "open");

    await user.click(screen.getByTestId("trigger"));
    expect(screen.queryByTestId("content")).toBeNull();
  });

  it("forwards host attributes, refs, and handlers to every part", async () => {
    const user = userEvent.setup();
    const rootRef = vi.fn();
    const triggerRef = vi.fn();
    const contentRef = vi.fn();
    const onclick = vi.fn();
    render(HostExample, { rootRef, triggerRef, contentRef, onclick });
    expect(screen.getByTestId("root")).toHaveClass("root");
    expect(rootRef).toHaveBeenCalledWith(screen.getByTestId("root"));
    expect(screen.getByTestId("trigger")).toHaveClass("trigger");
    expect(triggerRef).toHaveBeenCalledWith(screen.getByTestId("trigger"));
    expect(screen.getByTestId("content")).toHaveClass("content");
    expect(contentRef).toHaveBeenCalledWith(screen.getByTestId("content"));
    await user.click(screen.getByTestId("trigger"));
    expect(onclick).toHaveBeenCalledTimes(1);
  });

  it("does not re-attach part refs when the collapsible re-renders", async () => {
    const user = userEvent.setup();
    const rootRef = vi.fn();
    const triggerRef = vi.fn();
    const contentRef = vi.fn();
    render(HostExample, { rootRef, triggerRef, contentRef });
    await user.click(screen.getByRole("button", { name: "Count 0" }));
    await user.click(screen.getByRole("button", { name: "Count 1" }));
    expect(triggerRef.mock.calls).toEqual([[screen.getByTestId("trigger")]]);
    expect(contentRef.mock.calls).toEqual([[screen.getByTestId("content")]]);
    expect(rootRef.mock.calls).toEqual([[screen.getByTestId("root")]]);
  });

  it("does not re-attach the root and trigger refs when the open state changes", async () => {
    const user = userEvent.setup();
    const rootRef = vi.fn();
    const triggerRef = vi.fn();
    render(HostExample, { rootRef, triggerRef, contentRef: vi.fn() });
    await user.click(screen.getByTestId("trigger"));
    await user.click(screen.getByTestId("trigger"));
    expect(triggerRef.mock.calls).toEqual([[screen.getByTestId("trigger")]]);
    expect(rootRef.mock.calls).toEqual([[screen.getByTestId("root")]]);
  });

  it("gives each root its own id from $props.id()", () => {
    render(TwinExample);
    const [first, second] = [...document.querySelectorAll('[data-slot="root"]')];
    expect(first!.id).toMatch(/^kimak-.+/);
    expect(first!.id).not.toContain(":");
    expect(first!.id).not.toBe(second!.id);
    expect(screen.getByRole("button", { name: "First" }).id).not.toBe(
      screen.getByRole("button", { name: "Second" }).id,
    );
  });

  it("has no axe violations open and closed", async () => {
    const user = userEvent.setup();
    const { container } = render(Example);
    await expectNoAxeViolations(container);
    await user.click(trigger());
    await waitFor(() => expect(trigger()).toHaveAttribute("aria-controls"));
    await expectNoAxeViolations(container);
  });

  it("has no axe violations with forceMount while closed", async () => {
    const { container } = render(Example, { forceMount: true });
    await expectNoAxeViolations(container);
  });

  it("has no axe violations with several collapsibles on one page", async () => {
    const { container } = render(AxeExample);
    await tick();
    await expectNoAxeViolations(container);
  });
});
