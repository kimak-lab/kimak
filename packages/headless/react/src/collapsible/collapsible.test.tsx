import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { collapsibleSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { DirectionProvider } from "../direction.js";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
  useCollapsible,
  type CollapsibleRootProps,
} from "./index.js";

const HEIGHT = "--kimak-collapsible-content-height";
const WIDTH = "--kimak-collapsible-content-width";

function Example(props: Omit<CollapsibleRootProps, "children"> & { forceMount?: boolean }) {
  const { forceMount, ...rootProps } = props;
  return (
    <CollapsibleRoot {...rootProps}>
      <CollapsibleTrigger>Details</CollapsibleTrigger>
      <CollapsibleContent forceMount={forceMount}>
        <p>More about the details.</p>
      </CollapsibleContent>
    </CollapsibleRoot>
  );
}

const trigger = () => screen.getByRole("button", { name: "Details" });
const root = () =>
  document.querySelector<HTMLElement>('[data-scope="collapsible"][data-slot="root"]')!;
const content = () =>
  document.querySelector<HTMLElement>('[data-scope="collapsible"][data-slot="content"]');

/**
 * Simulates a CSS exit animation: while it runs, `getAnimations` on a closing content reports
 * it, the way a `[data-state="closed"]` keyframe would.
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
      const closing =
        this.matches('[data-slot="content"][data-state="closed"]') ||
        this.querySelector('[data-slot="content"][data-state="closed"]') !== null;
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
  });

  it("exposes each part as a flat export and a namespace member", () => {
    expect(Collapsible).toEqual({
      Root: CollapsibleRoot,
      Trigger: CollapsibleTrigger,
      Content: CollapsibleContent,
    });
  });

  it("throws when a part is used outside its root", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<CollapsibleTrigger>Details</CollapsibleTrigger>)).toThrow(
      "[kimak] Collapsible parts must be wrapped in CollapsibleRoot",
    );
  });

  it("renders the root and the trigger with the collapsible anatomy, and no content while closed", () => {
    render(<Example />);
    expect(root().tagName).toBe("DIV");
    expect(trigger()).toHaveAttribute("data-scope", "collapsible");
    expect(trigger()).toHaveAttribute("data-slot", "trigger");
    expect(trigger()).toHaveAttribute("type", "button");
    expect(content()).toBeNull();
  });

  it("uses id as the root id and derives the other ids from it", async () => {
    const user = userEvent.setup();
    render(<Example id="details" />);
    await user.click(trigger());
    expect(root()).toHaveAttribute("id", "details");
    expect(trigger()).toHaveAttribute("id", "details:trigger");
    expect(content()).toHaveAttribute("id", "details:content");
  });

  it("opens on click and wires aria-expanded and aria-controls", async () => {
    const user = userEvent.setup();
    render(<Example />);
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
    render(<Example />);
    trigger().focus();
    await press(user, binding);
    expect(content()).not.toBeNull();
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    await press(user, binding);
    expect(content()).toBeNull();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
  });

  it("writes data-state on every part", async () => {
    const user = userEvent.setup();
    render(<Example />);
    expect(root()).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveAttribute("data-state", "closed");

    await user.click(trigger());
    expect(root()).toHaveAttribute("data-state", "open");
    expect(trigger()).toHaveAttribute("data-state", "open");
    expect(content()).toHaveAttribute("data-state", "open");
  });

  it("starts open with defaultOpen", () => {
    render(<Example defaultOpen />);
    expect(content()).toHaveAttribute("data-state", "open");
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
  });

  it("toggles uncontrolled and reports onOpenChange", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Example onOpenChange={onOpenChange} />);
    await user.click(trigger());
    await user.click(trigger());
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    expect(content()).toBeNull();
  });

  it("follows a controlled open prop", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <span data-testid="state">{open ? "open" : "closed"}</span>
          <button type="button" onClick={() => setOpen(true)}>
            External
          </button>
          <Example open={open} onOpenChange={setOpen} />
        </>
      );
    }
    render(<Controlled />);
    await user.click(trigger());
    expect(screen.getByTestId("state")).toHaveTextContent("open");
    expect(content()).not.toBeNull();
    await user.click(trigger());
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    expect(content()).toBeNull();

    await user.click(screen.getByRole("button", { name: "External" }));
    expect(content()).not.toBeNull();
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
  });

  it("stays unchanged when the controlled parent keeps its state", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Example open={false} onOpenChange={onOpenChange} />);
    await user.click(trigger());
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
    expect(content()).toBeNull();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
  });

  describe("disabled", () => {
    it("makes the trigger natively disabled and marks every part with data-disabled", () => {
      render(<Example disabled defaultOpen />);
      expect(trigger()).toBeDisabled();
      expect(root()).toHaveAttribute("data-disabled");
      expect(trigger()).toHaveAttribute("data-disabled");
      expect(content()).toHaveAttribute("data-disabled");
    });

    it("ignores the pointer and the keyboard", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(<Example disabled onOpenChange={onOpenChange} />);
      await user.click(trigger());
      trigger().focus();
      await user.keyboard("{Enter}");
      await user.keyboard(" ");
      expect(content()).toBeNull();
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it("still follows the open prop", () => {
      const { rerender } = render(<Example disabled open={false} />);
      expect(content()).toBeNull();
      rerender(<Example disabled open />);
      expect(content()).not.toBeNull();
      expect(trigger()).toHaveAttribute("aria-expanded", "true");
    });

    it("still opens through setOpen", async () => {
      const user = userEvent.setup();
      function Opener() {
        const collapsible = useCollapsible();
        return (
          <button type="button" onClick={() => collapsible.setOpen(true)}>
            Programmatic
          </button>
        );
      }
      render(
        <CollapsibleRoot disabled>
          <CollapsibleTrigger>Details</CollapsibleTrigger>
          <Opener />
          <CollapsibleContent>Panel</CollapsibleContent>
        </CollapsibleRoot>,
      );
      await user.click(screen.getByRole("button", { name: "Programmatic" }));
      expect(screen.getByText("Panel")).toBeInTheDocument();
    });
  });

  describe("presence", () => {
    it("keeps the content mounted until its exit animation finishes", async () => {
      const user = userEvent.setup();
      const exit = stubExitAnimation();
      render(<Example />);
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
      render(<Example />);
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
      render(<Example forceMount />);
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
      render(<Example />);
      await user.click(trigger());
      await user.click(trigger());
      expect(content()).not.toHaveAttribute("hidden");
    });
  });

  describe("content size", () => {
    it("writes the natural size as CSS variables while the content is mounted", async () => {
      const user = userEvent.setup();
      stubSize({ height: 120, width: 300 });
      render(<Example />);
      await user.click(trigger());
      expect(content()!.style.getPropertyValue(HEIGHT)).toBe("120px");
      expect(content()!.style.getPropertyValue(WIDTH)).toBe("300px");
    });

    it("writes the variables to content that starts open", () => {
      stubSize({ height: 120, width: 300 });
      render(<Example defaultOpen />);
      expect(content()!.style.getPropertyValue(HEIGHT)).toBe("120px");
    });

    it("keeps the variables while the content animates out", async () => {
      const user = userEvent.setup();
      stubSize({ height: 120, width: 300 });
      const exit = stubExitAnimation();
      render(<Example />);
      await user.click(trigger());
      await user.click(trigger());
      expect(content()).toHaveAttribute("data-state", "closed");
      expect(content()!.style.getPropertyValue(HEIGHT)).toBe("120px");
      exit.finish();
      await waitFor(() => expect(content()).toBeNull());
    });

    it("measures the content that forceMount keeps in the DOM", async () => {
      const user = userEvent.setup();
      stubSize({ height: 90, width: 200 });
      render(<Example forceMount />);
      expect(content()!.style.getPropertyValue(HEIGHT)).toBe("90px");
      await user.click(trigger());
      expect(content()!.style.getPropertyValue(HEIGHT)).toBe("90px");
    });

    it("does not play the opening animation of content that starts open", () => {
      render(<Example defaultOpen />);
      expect(content()!.style.getPropertyValue("animation-name")).toBe("none");
    });

    it("keeps suppressing the opening animation under StrictMode", () => {
      render(
        <StrictMode>
          <Example defaultOpen />
        </StrictMode>,
      );
      expect(content()!.style.getPropertyValue("animation-name")).toBe("none");
    });

    it("plays the opening animation of content opened later", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await user.click(trigger());
      expect(content()!.style.getPropertyValue("animation-name")).toBe("");
    });

    it("lets the first close of content that started open animate", async () => {
      const user = userEvent.setup();
      stubExitAnimation();
      render(<Example defaultOpen />);
      await user.click(trigger());
      await waitFor(() => expect(content()!.style.getPropertyValue("animation-name")).toBe(""));
    });

    it("plays the opening animation when content that started open opens again", async () => {
      const user = userEvent.setup();
      render(<Example defaultOpen />);
      await user.click(trigger());
      expect(content()).toBeNull();
      await user.click(trigger());
      expect(content()!.style.getPropertyValue("animation-name")).toBe("");
    });

    it("removes the variables when the content unmounts", async () => {
      const user = userEvent.setup();
      stubSize({ height: 120, width: 300 });
      render(<Example />);
      await user.click(trigger());
      const open = content()!;
      await user.click(trigger());
      expect(open.style.getPropertyValue(HEIGHT)).toBe("");
    });
  });

  it("keeps nested collapsibles independent", async () => {
    const user = userEvent.setup();
    render(
      <CollapsibleRoot>
        <CollapsibleTrigger>Outer</CollapsibleTrigger>
        <CollapsibleContent>
          <CollapsibleRoot>
            <CollapsibleTrigger>Inner</CollapsibleTrigger>
            <CollapsibleContent>Inner panel</CollapsibleContent>
          </CollapsibleRoot>
        </CollapsibleContent>
      </CollapsibleRoot>,
    );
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
    function State() {
      return <span data-testid="state">{useCollapsible().open ? "open" : "closed"}</span>;
    }
    render(
      <CollapsibleRoot>
        <CollapsibleTrigger>Details</CollapsibleTrigger>
        <State />
      </CollapsibleRoot>,
    );
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    await user.click(trigger());
    expect(screen.getByTestId("state")).toHaveTextContent("open");
  });

  describe("direction", () => {
    it("writes ltr on the root by default and the dir prop when set", () => {
      const { rerender } = render(<Example />);
      expect(root()).toHaveAttribute("dir", "ltr");
      rerender(<Example dir="rtl" />);
      expect(root()).toHaveAttribute("dir", "rtl");
    });

    it("takes the direction from a DirectionProvider", () => {
      render(
        <DirectionProvider dir="rtl">
          <Example />
        </DirectionProvider>,
      );
      expect(root()).toHaveAttribute("dir", "rtl");
    });
  });

  it("composes the root, the trigger, and the content onto other elements with render", async () => {
    const user = userEvent.setup();
    render(
      <CollapsibleRoot defaultOpen render={<section data-testid="root" />}>
        <CollapsibleTrigger render={<a href="#details" data-testid="trigger" />}>
          Details
        </CollapsibleTrigger>
        <CollapsibleContent render={<aside data-testid="content" />}>Panel</CollapsibleContent>
      </CollapsibleRoot>,
    );
    expect(screen.getByTestId("root").tagName).toBe("SECTION");
    expect(screen.getByTestId("root")).toHaveAttribute("data-slot", "root");
    expect(screen.getByTestId("trigger")).toHaveAttribute("data-slot", "trigger");
    expect(screen.getByTestId("trigger")).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByTestId("content").tagName).toBe("ASIDE");
    expect(screen.getByTestId("content")).toHaveAttribute("data-state", "open");

    await user.click(screen.getByTestId("trigger"));
    expect(screen.queryByTestId("content")).toBeNull();
  });

  it("forwards host attributes and className to every part", () => {
    render(
      <CollapsibleRoot defaultOpen className="root" data-testid="root">
        <CollapsibleTrigger className="trigger" data-testid="trigger">
          Details
        </CollapsibleTrigger>
        <CollapsibleContent className="content" data-testid="content">
          Panel
        </CollapsibleContent>
      </CollapsibleRoot>,
    );
    expect(screen.getByTestId("root")).toHaveClass("root");
    expect(screen.getByTestId("trigger")).toHaveClass("trigger");
    expect(screen.getByTestId("content")).toHaveClass("content");
  });

  it("does not re-attach part refs when the collapsible re-renders", async () => {
    const user = userEvent.setup();
    const triggerRef = vi.fn();
    const contentRef = vi.fn();
    function Counter() {
      const [count, setCount] = useState(0);
      return (
        <CollapsibleRoot defaultOpen>
          <CollapsibleTrigger ref={triggerRef}>Details</CollapsibleTrigger>
          <CollapsibleContent ref={contentRef}>
            <button type="button" onClick={() => setCount((current) => current + 1)}>
              Count {count}
            </button>
          </CollapsibleContent>
        </CollapsibleRoot>
      );
    }
    render(<Counter />);
    await user.click(screen.getByRole("button", { name: "Count 0" }));
    await user.click(screen.getByRole("button", { name: "Count 1" }));
    expect(triggerRef.mock.calls).toEqual([[trigger()]]);
    expect(contentRef.mock.calls).toEqual([[content()]]);
  });

  it("has no axe violations open and closed", async () => {
    const user = userEvent.setup();
    const { container } = render(<Example />);
    await expectNoAxeViolations(container);
    await user.click(trigger());
    await waitFor(() => expect(trigger()).toHaveAttribute("aria-controls"));
    await expectNoAxeViolations(container);
  });

  it("has no axe violations with forceMount while closed", async () => {
    const { container } = render(<Example forceMount />);
    await expectNoAxeViolations(container);
  });
});
