import { act, configure, getConfig, render, screen } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { memo, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hoverCardSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import {
  DialogClose,
  DialogContent,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from "../dialog/index.js";
import {
  HoverCard,
  HoverCardArrow,
  HoverCardContent,
  HoverCardPortal,
  HoverCardPositioner,
  HoverCardRoot,
  HoverCardTrigger,
  useHoverCard,
  type HoverCardRootProps,
} from "./index.js";

function Example(
  props: Omit<HoverCardRootProps, "children"> & {
    label?: string;
    forceMount?: boolean;
    withArrow?: boolean;
    onLinkClick?: () => void;
  },
) {
  const { label = "Profile", forceMount, withArrow, onLinkClick, ...rootProps } = props;
  return (
    <>
      <HoverCardRoot {...rootProps}>
        <HoverCardTrigger href="#profile">{label}</HoverCardTrigger>
        <HoverCardPortal>
          <HoverCardPositioner forceMount={forceMount}>
            <HoverCardContent forceMount={forceMount}>
              <p>Ada Lovelace, mathematician</p>
              <a
                href="#ada"
                onClick={(event) => {
                  event.preventDefault();
                  onLinkClick?.();
                }}
              >
                Full profile
              </a>
              {withArrow ? <HoverCardArrow /> : null}
            </HoverCardContent>
          </HoverCardPositioner>
        </HoverCardPortal>
      </HoverCardRoot>
      <button type="button">Outside</button>
    </>
  );
}

const trigger = (name = "Profile") => screen.getByRole("link", { name });
const card = () =>
  document.querySelector<HTMLElement>('[data-scope="hover-card"][data-slot="content"]');
const outside = () => screen.getByRole("button", { name: "Outside" });

/** Focuses an element the way a keyboard user arrives on it, inside `act`. */
function focus(element: HTMLElement) {
  act(() => element.focus());
}

/** Runs fake timers inside `act`, so the state updates they cause are flushed. */
function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

/**
 * Moves the pointer off whatever it rests on and away from the page's cards, in two steps like
 * a real pointer: `pointerleave` carries the first position outside, and the move that follows
 * leaves the safe area the card keeps for a pointer on its way to the content.
 */
async function moveAway(user: UserEvent) {
  await user.pointer({ target: document.body, coords: { clientX: 300, clientY: 300 } });
  await user.pointer({ target: document.body, coords: { clientX: 900, clientY: 900 } });
}

function setup() {
  return userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
}

/**
 * Simulates a CSS exit animation: while it runs, `getAnimations` on a closing presence node
 * (or an ancestor of one) reports it, the way a `[data-state="closed"]` keyframe would.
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
        this.matches('[data-state="closed"]') ||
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

describe("HoverCard", () => {
  const { asyncWrapper } = getConfig();

  beforeEach(() => {
    vi.useFakeTimers();
    // Testing Library waits one `setTimeout(0)` after every user-event call and only advances
    // fake timers for Jest, so with Vitest's fake timers it would wait forever.
    configure({ asyncWrapper: async (callback) => await callback() });
  });

  afterEach(() => {
    delete (Element.prototype as Partial<Element>).getAnimations;
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
    configure({ asyncWrapper });
  });

  it("exposes each part as a flat export and a namespace member", () => {
    expect(HoverCard).toEqual({
      Root: HoverCardRoot,
      Trigger: HoverCardTrigger,
      Portal: HoverCardPortal,
      Positioner: HoverCardPositioner,
      Content: HoverCardContent,
      Arrow: HoverCardArrow,
    });
  });

  it("throws when a part is used outside its root", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<HoverCardTrigger href="#profile">Profile</HoverCardTrigger>)).toThrow(
      "[kimak] HoverCard parts must be wrapped in HoverCardRoot",
    );
  });

  it("does not mount content while closed", () => {
    render(<Example />);
    expect(trigger()).toHaveAttribute("data-scope", "hover-card");
    expect(trigger()).toHaveAttribute("data-slot", "trigger");
    expect(trigger()).toHaveAttribute("data-state", "closed");
    expect(card()).toBeNull();
  });

  it.each(hoverCardSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = setup();
    render(<Example />);

    focus(trigger());
    advance(700);
    expect(card()).not.toBeNull();

    await press(user, binding);
    switch (binding.code) {
      case "Escape": {
        expect(card()).toBeNull();
        expect(trigger()).toHaveFocus();
        return;
      }
      case "Tab": {
        // The card closes once focus is in neither the trigger nor the card, after the close delay.
        advance(300);
        expect(card()).toBeNull();
        expect(trigger()).not.toHaveFocus();
        expect(document.activeElement).toBe(
          "shift" in binding && binding.shift ? document.body : outside(),
        );
        return;
      }
      default: {
        const exhaustive: never = binding;
        throw new Error(`Unhandled binding ${String(exhaustive)}`);
      }
    }
  });

  it("opens after the open delay on hover and adds no aria to the trigger or the content", async () => {
    const user = setup();
    render(<Example />);
    await user.hover(trigger());
    expect(card()).toBeNull();
    advance(699);
    expect(card()).toBeNull();
    advance(1);

    const content = card() as HTMLElement;
    expect(content).toHaveTextContent("Ada Lovelace, mathematician");
    expect(content).toHaveAttribute("data-state", "open");
    expect(content).not.toHaveAttribute("role");
    expect(content).not.toHaveAttribute("tabindex");
    expect(trigger()).toHaveAttribute("data-state", "open");
    expect(
      trigger()
        .getAttributeNames()
        .filter((name) => name.startsWith("aria-")),
    ).toEqual([]);
    expect(trigger()).toHaveAccessibleName("Profile");
    expect(trigger()).toHaveAccessibleDescription("");
    expect(content.parentElement).toHaveAttribute("data-slot", "positioner");
    expect(content.parentElement?.style.position).toBe("fixed");
    expect(content.parentElement?.parentElement).toBe(document.body);
  });

  it("cancels the open when the pointer leaves before the delay", async () => {
    const user = setup();
    render(<Example />);
    await user.hover(trigger());
    advance(400);
    await moveAway(user);
    advance(2000);
    expect(card()).toBeNull();
  });

  it("closes after the close delay", async () => {
    const user = setup();
    render(<Example openDelay={0} closeDelay={200} />);
    await user.hover(trigger());
    expect(card()).not.toBeNull();
    await moveAway(user);
    advance(199);
    expect(card()).not.toBeNull();
    advance(1);
    expect(card()).toBeNull();
  });

  it("closes after 300 ms when closeDelay is not set", async () => {
    const user = setup();
    render(<Example openDelay={0} />);
    await user.hover(trigger());
    await moveAway(user);
    advance(299);
    expect(card()).not.toBeNull();
    advance(1);
    expect(card()).toBeNull();
  });

  it("opens on keyboard focus after the open delay", async () => {
    const user = setup();
    render(<Example />);
    await user.tab();
    expect(trigger()).toHaveFocus();
    expect(card()).toBeNull();
    advance(699);
    expect(card()).toBeNull();
    advance(1);
    expect(card()).toHaveAttribute("data-state", "open");
    expect(trigger()).toHaveAttribute("data-state", "open");
    expect(trigger()).toHaveFocus();
  });

  it("does not open on focus that follows a pointer press", async () => {
    const user = setup();
    render(<Example />);
    await user.click(trigger());
    expect(trigger()).toHaveFocus();
    advance(2000);
    expect(card()).toBeNull();
  });

  it("does not open on hover for a touch pointer", async () => {
    const user = setup();
    render(<Example openDelay={0} />);
    await user.pointer({ keys: "[TouchA]", target: trigger() });
    advance(2000);
    expect(card()).toBeNull();
  });

  it("stays open when the trigger is pressed", async () => {
    const user = setup();
    render(<Example openDelay={0} />);
    await user.hover(trigger());
    expect(card()).not.toBeNull();
    await user.click(trigger());
    advance(2000);
    expect(card()).not.toBeNull();
  });

  it("closes on Escape without moving focus", async () => {
    const user = setup();
    render(<Example openDelay={0} />);
    focus(trigger());
    expect(card()).not.toBeNull();
    await user.keyboard("{Escape}");
    expect(card()).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it("stays open on Escape when closeOnEscape is false", async () => {
    const user = setup();
    render(<Example openDelay={0} closeOnEscape={false} />);
    focus(trigger());
    await user.keyboard("{Escape}");
    expect(card()).not.toBeNull();
  });

  it("closes on a press outside", async () => {
    const user = setup();
    render(<Example openDelay={0} />);
    await user.hover(trigger());
    expect(card()).not.toBeNull();
    await user.click(outside());
    expect(card()).toBeNull();
  });

  it("closes after the close delay once focus leaves the trigger and the pointer is away", async () => {
    const user = setup();
    render(<Example openDelay={0} />);
    focus(trigger());
    expect(card()).not.toBeNull();
    await user.tab();
    expect(outside()).toHaveFocus();
    advance(299);
    expect(card()).not.toBeNull();
    advance(1);
    expect(card()).toBeNull();
  });

  it("stays open while the pointer moves from the trigger onto the content", async () => {
    const user = setup();
    render(<Example openDelay={0} />);
    await user.hover(trigger());
    const content = card() as HTMLElement;
    await user.hover(content);
    advance(2000);
    expect(card()).toBe(content);
    await moveAway(user);
    advance(300);
    expect(card()).toBeNull();
  });

  it("stays open while focus is on the trigger after the pointer left", async () => {
    const user = setup();
    render(<Example openDelay={0} />);
    focus(trigger());
    await user.hover(trigger());
    await moveAway(user);
    advance(2000);
    expect(card()).not.toBeNull();
  });

  describe("with interactive content", () => {
    it("lets a link inside the content be focused and clicked without the card closing first", async () => {
      const user = setup();
      const onLinkClick = vi.fn();
      render(<Example openDelay={0} onLinkClick={onLinkClick} />);
      await user.hover(trigger());
      const link = screen.getByRole("link", { name: "Full profile" });
      await user.hover(link);
      await user.click(link);
      expect(onLinkClick).toHaveBeenCalledTimes(1);
      expect(link).toHaveFocus();
      expect(card()).not.toBeNull();

      // The pointer leaves, but focus is in the card: it stays until focus leaves too.
      await moveAway(user);
      advance(2000);
      expect(card()).not.toBeNull();
      focus(outside());
      advance(300);
      expect(card()).toBeNull();
    });

    it("stays open while focus moves from the trigger into the content", async () => {
      render(<Example openDelay={0} />);
      focus(trigger());
      focus(screen.getByRole("link", { name: "Full profile" }));
      advance(2000);
      expect(card()).not.toBeNull();
      expect(screen.getByRole("link", { name: "Full profile" })).toHaveFocus();
    });

    it("leaves the text of the content selectable and open while a selection is dragged out", async () => {
      const user = setup();
      render(<Example openDelay={0} />);
      await user.hover(trigger());
      const text = screen.getByText("Ada Lovelace, mathematician");
      await user.hover(text);
      await user.pointer({ keys: "[MouseLeft>]", target: text });
      await moveAway(user);
      advance(2000);
      expect(card()).not.toBeNull();
      await user.pointer({ keys: "[/MouseLeft]", target: document.body });
      advance(300);
      expect(card()).toBeNull();
    });
  });

  it("does not open while disabled and closes when it becomes disabled", async () => {
    const user = setup();
    const flush = () => act(async () => {});
    const { rerender } = render(<Example openDelay={0} disabled />);
    await user.hover(trigger());
    focus(trigger());
    advance(2000);
    expect(card()).toBeNull();

    rerender(<Example openDelay={0} />);
    act(() => trigger().blur());
    await moveAway(user);
    await user.hover(trigger());
    expect(card()).not.toBeNull();
    rerender(<Example openDelay={0} disabled />);
    await flush();
    expect(card()).toBeNull();
    rerender(<Example openDelay={0} />);
    await flush();
    expect(card()).toBeNull();
  });

  it("reports data-side and data-align on the positioner, content, and arrow", async () => {
    const user = setup();
    render(<Example openDelay={0} withArrow side="right" align="start" />);
    await user.hover(trigger());
    const content = card() as HTMLElement;
    const arrow = content.querySelector('[data-slot="arrow"]');
    for (const part of [content, content.parentElement, arrow]) {
      expect(part).toHaveAttribute("data-side", "right");
      expect(part).toHaveAttribute("data-align", "start");
    }
  });

  it("renders a decorative arrow inside the content", async () => {
    const user = setup();
    render(<Example openDelay={0} withArrow />);
    await user.hover(trigger());
    const arrow = (card() as HTMLElement).querySelector('[data-slot="arrow"]');
    expect(arrow).toHaveAttribute("aria-hidden", "true");
    expect(arrow).toHaveAttribute("data-scope", "hover-card");
  });

  it("follows a controlled open prop", async () => {
    const user = setup();
    const onOpenChange = vi.fn();
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen((current) => !current)}>
            Toggle
          </button>
          <Example
            open={open}
            onOpenChange={(next) => {
              onOpenChange(next);
              setOpen(next);
            }}
          />
        </>
      );
    }
    render(<Controlled />);
    await user.click(screen.getByRole("button", { name: "Toggle" }));
    expect(card()).not.toBeNull();
    focus(trigger());
    await user.keyboard("{Escape}");
    expect(card()).toBeNull();
    expect(onOpenChange.mock.calls).toEqual([[false]]);
  });

  it("requests an open from a controlled parent that keeps it closed", async () => {
    const user = setup();
    const onOpenChange = vi.fn();
    render(<Example open={false} openDelay={0} onOpenChange={onOpenChange} />);
    await user.hover(trigger());
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(card()).toBeNull();
  });

  it("keeps content mounted until its exit animation finishes", async () => {
    const user = setup();
    const exit = stubExitAnimation();
    render(<Example openDelay={0} />);
    focus(trigger());
    const content = card() as HTMLElement;

    await user.keyboard("{Escape}");
    expect(card()).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
    expect(content.parentElement).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveAttribute("data-state", "closed");

    exit.finish();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });
    expect(card()).toBeNull();
    expect(document.querySelector('[data-slot="positioner"]')).toBeNull();
  });

  it("keeps content mounted while closed with forceMount", async () => {
    const user = setup();
    render(<Example forceMount openDelay={0} />);
    const content = card() as HTMLElement;
    expect(content).toHaveAttribute("data-state", "closed");

    focus(trigger());
    expect(content).toHaveAttribute("data-state", "open");
    await user.keyboard("{Escape}");
    expect(card()).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
  });

  it("merges render onto the trigger", async () => {
    const user = setup();
    render(
      <HoverCardRoot openDelay={0}>
        <HoverCardTrigger render={<button type="button" data-testid="custom" />}>
          Profile
        </HoverCardTrigger>
        <HoverCardPortal>
          <HoverCardPositioner>
            <HoverCardContent>Ada Lovelace</HoverCardContent>
          </HoverCardPositioner>
        </HoverCardPortal>
      </HoverCardRoot>,
    );
    const custom = screen.getByTestId("custom");
    expect(custom.tagName).toBe("BUTTON");
    expect(custom).toHaveAttribute("data-slot", "trigger");
    await user.hover(custom);
    expect(card()).toHaveTextContent("Ada Lovelace");
    expect(custom).toHaveAttribute("data-state", "open");
  });

  it("does not re-attach part refs when the hover card re-renders", () => {
    const triggerRef = vi.fn();
    const contentRef = vi.fn();
    function Counter({ count }: { count: number }) {
      return (
        <HoverCardRoot defaultOpen>
          <HoverCardTrigger href="#profile" ref={triggerRef}>
            Profile {count}
          </HoverCardTrigger>
          <HoverCardPortal>
            <HoverCardPositioner>
              <HoverCardContent ref={contentRef}>Ada Lovelace</HoverCardContent>
            </HoverCardPositioner>
          </HoverCardPortal>
        </HoverCardRoot>
      );
    }
    const { rerender } = render(<Counter count={0} />);
    rerender(<Counter count={1} />);
    rerender(<Counter count={2} />);

    expect(trigger("Profile 2")).toBeInTheDocument();
    expect(triggerRef.mock.calls).toEqual([[trigger("Profile 2")]]);
    expect(contentRef.mock.calls).toEqual([[card()]]);
  });

  it("updates a part behind React.memo when a controlled prop changes", async () => {
    const user = setup();
    const MemoTrigger = memo(function MemoTrigger() {
      return <HoverCardTrigger href="#profile">Profile</HoverCardTrigger>;
    });
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen((current) => !current)}>
            External
          </button>
          <HoverCardRoot open={open} onOpenChange={setOpen}>
            <MemoTrigger />
          </HoverCardRoot>
        </>
      );
    }
    render(<Controlled />);
    expect(trigger()).toHaveAttribute("data-state", "closed");
    await user.click(screen.getByRole("button", { name: "External" }));
    expect(trigger()).toHaveAttribute("data-state", "open");
  });

  it("re-renders useHoverCard consumers when the card opens", async () => {
    const user = setup();
    function State() {
      return <span data-testid="state">{useHoverCard().open ? "open" : "closed"}</span>;
    }
    render(
      <HoverCardRoot openDelay={0}>
        <HoverCardTrigger href="#profile">Profile</HoverCardTrigger>
        <State />
      </HoverCardRoot>,
    );
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    await user.hover(trigger());
    expect(screen.getByTestId("state")).toHaveTextContent("open");
  });

  it("leaves no timers after the hover card unmounts", async () => {
    const user = setup();
    const { unmount } = render(<Example closeDelay={500} />);
    await user.hover(trigger());
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    unmount();
    await act(async () => {
      await Promise.resolve();
    });
    expect(vi.getTimerCount()).toBe(0);
  });

  describe("inside a dialog", () => {
    function InDialog() {
      return (
        <DialogRoot>
          <DialogTrigger>Open dialog</DialogTrigger>
          <DialogPortal>
            <DialogContent>
              <DialogTitle>Settings</DialogTitle>
              <Example label="Info" openDelay={0} />
              <DialogClose>Close</DialogClose>
            </DialogContent>
          </DialogPortal>
        </DialogRoot>
      );
    }

    it("closes the hover card on Escape before the dialog", async () => {
      const user = setup();
      render(<InDialog />);
      await user.click(screen.getByRole("button", { name: "Open dialog" }));
      expect(screen.getByRole("dialog")).toBeInTheDocument();

      focus(trigger("Info"));
      expect(card()).toHaveTextContent("Ada Lovelace, mathematician");

      await user.keyboard("{Escape}");
      expect(card()).toBeNull();
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(trigger("Info")).toHaveFocus();

      await user.keyboard("{Escape}");
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("still lets the dialog see a press outside while the hover card is open", async () => {
      const user = setup();
      render(<InDialog />);
      await user.click(screen.getByRole("button", { name: "Open dialog" }));
      focus(trigger("Info"));
      expect(card()).not.toBeNull();
      await user.click(document.body);
      expect(card()).toBeNull();
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });
});

describe("HoverCard accessibility", () => {
  // axe waits on timers, so this suite runs on the real clock.
  it("has no axe violations open and closed", async () => {
    const user = userEvent.setup();
    const { container } = render(<Example withArrow openDelay={0} />);
    await expectNoAxeViolations(container);
    await user.tab();
    expect(card()).not.toBeNull();
    await expectNoAxeViolations(document.body);
  });
});
