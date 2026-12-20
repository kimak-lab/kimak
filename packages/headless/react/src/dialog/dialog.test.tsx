import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { memo, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createAnatomy, dialogAnatomy, dialogSpec } from "@kimak/spec";
import type { DialogVariant } from "@kimak/core";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { Portal } from "../portal.js";
import {
  PopoverContent,
  PopoverPositioner,
  PopoverRoot,
  PopoverTrigger,
} from "../popover/index.js";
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
  useDialog,
  useDialogVariant,
  type DialogRootProps,
} from "./index.js";

function Example(
  props: Omit<DialogRootProps, "children"> & { withTitle?: boolean; forceMount?: boolean },
) {
  const { withTitle = true, forceMount, ...rootProps } = props;
  return (
    <>
      <DialogRoot {...rootProps}>
        <DialogTrigger>Edit profile</DialogTrigger>
        <DialogPortal>
          <DialogOverlay forceMount={forceMount} />
          <DialogContent forceMount={forceMount}>
            <DialogHeader>
              {withTitle ? <DialogTitle>Profile</DialogTitle> : null}
              <DialogDescription>Change your name.</DialogDescription>
            </DialogHeader>
            <input aria-label="Name" />
            <DialogFooter>
              <DialogClose>Cancel</DialogClose>
              <button type="button">Save</button>
            </DialogFooter>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>
      <button type="button">Outside</button>
    </>
  );
}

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
    expect(() => render(<DialogTrigger>Edit profile</DialogTrigger>)).toThrow(
      "[kimak] Dialog parts must be wrapped in DialogRoot",
    );
    vi.restoreAllMocks();
  });

  it("does not mount overlay or content while closed", () => {
    render(<Example />);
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
    render(<Example />);
    await user.click(trigger());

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
    render(<Example withTitle={false} />);
    await user.click(trigger());
    expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-labelledby");
  });

  it("omits aria-modal when modal is false", async () => {
    const user = userEvent.setup();
    render(<Example modal={false} />);
    await user.click(trigger());
    expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-modal");
  });

  it.each(dialogSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    render(<Example />);

    switch (binding.code) {
      case "Enter":
      case "Space": {
        trigger().focus();
        await press(user, binding);
        expect(dialog()).not.toBeNull();
        return;
      }
      case "Escape": {
        await user.click(trigger());
        expect(dialog()).not.toBeNull();
        await press(user, binding);
        expect(dialog()).toBeNull();
        expect(trigger()).toHaveFocus();
        return;
      }
      case "Tab": {
        await user.click(trigger());
        const first = screen.getByRole("textbox", { name: "Name" });
        const last = screen.getByRole("button", { name: "Save" });
        if ("shift" in binding && binding.shift) {
          first.focus();
          await press(user, binding);
          expect(last).toHaveFocus();
        } else {
          last.focus();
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
    render(<Example />);
    await user.click(trigger());
    await user.click(overlay() as Element);
    expect(dialog()).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it("stays open on a press outside when closeOnInteractOutside is false", async () => {
    const user = userEvent.setup();
    render(<Example closeOnInteractOutside={false} />);
    await user.click(trigger());
    await user.click(overlay() as Element);
    expect(dialog()).not.toBeNull();
  });

  it("stays open on Escape when closeOnEscape is false", async () => {
    const user = userEvent.setup();
    render(<Example closeOnEscape={false} />);
    await user.click(trigger());
    await user.keyboard("{Escape}");
    expect(dialog()).not.toBeNull();
  });

  it("closes from DialogClose and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Example onOpenChange={onOpenChange} />);
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(dialog()).toBeNull();
    expect(trigger()).toHaveFocus();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("starts open with defaultOpen", () => {
    render(<Example defaultOpen />);
    expect(screen.getByRole("dialog", { name: "Profile" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveFocus();
  });

  it("follows a controlled open prop", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <span data-testid="state">{open ? "open" : "closed"}</span>
          <Example open={open} onOpenChange={setOpen} />
        </>
      );
    }
    render(<Controlled />);
    await user.click(trigger());
    expect(screen.getByTestId("state")).toHaveTextContent("open");
    expect(dialog()).not.toBeNull();
    await user.keyboard("{Escape}");
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    expect(dialog()).toBeNull();
  });

  it("only requests a change while controlled", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Example open={false} onOpenChange={onOpenChange} />);
    await user.click(trigger());
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(dialog()).toBeNull();
  });

  it("moves focus to initialFocus and returns it to finalFocus", async () => {
    const user = userEvent.setup();
    render(
      <Example
        initialFocus={() => screen.getByRole("button", { name: "Save" })}
        finalFocus={() => screen.getByRole("button", { name: "Outside" })}
      />,
    );
    await user.click(trigger());
    expect(screen.getByRole("button", { name: "Save" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
  });

  it("locks the page scroll and makes the page inert while open, and restores both on close", async () => {
    const user = userEvent.setup();
    const { container } = render(<Example />);
    await user.click(trigger());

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
    const { rerender } = render(<Example modal={false} />);
    await user.click(trigger());
    expect(dialog()).not.toBeNull();
    expect(overlay()).toBeNull();

    // The overlay follows the live prop, so it appears once the dialog turns modal.
    rerender(<Example modal />);
    expect(overlay()).not.toBeNull();
  });

  it("renders no overlay for a non-modal dialog even with forceMount", () => {
    render(<Example modal={false} forceMount />);
    expect(dialog()).not.toBeNull();
    expect(overlay()).toBeNull();
  });

  it("closes on a press on the page behind a non-modal dialog and the press reaches the element", async () => {
    const user = userEvent.setup();
    render(<Example modal={false} />);
    const onOutsideClick = vi.fn();
    const outside = screen.getByRole("button", { name: "Outside" });
    outside.addEventListener("click", onOutsideClick);

    await user.click(trigger());
    expect(dialog()).not.toBeNull();
    await user.click(outside);

    expect(dialog()).toBeNull();
    expect(onOutsideClick).toHaveBeenCalledTimes(1);
  });

  it("does not lock, hide, or trap anything while not modal", async () => {
    const user = userEvent.setup();
    const { container } = render(<Example modal={false} />);
    await user.click(trigger());

    expect(document.documentElement.style.overflow).toBe("");
    expect(container).not.toHaveAttribute("inert");
    screen.getByRole("button", { name: "Save" }).focus();
    await user.tab();
    expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(false);
  });

  it("merges render onto the trigger", () => {
    render(
      <DialogRoot>
        <DialogTrigger render={<button type="button" data-testid="custom" />}>Open</DialogTrigger>
      </DialogRoot>,
    );
    const custom = screen.getByTestId("custom");
    expect(custom).toHaveAttribute("data-slot", "trigger");
    expect(custom).toHaveAttribute("aria-haspopup", "dialog");
  });

  it("omits native button attributes when the trigger is rendered as another element", async () => {
    const user = userEvent.setup();
    render(
      <DialogRoot>
        <DialogTrigger render={<span tabIndex={0} data-testid="custom" />}>Open</DialogTrigger>
        <DialogPortal>
          <DialogContent aria-label="Profile">
            <DialogClose render={<span tabIndex={0} data-testid="close" />}>Close</DialogClose>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>,
    );
    const custom = screen.getByTestId("custom");
    expect(custom.tagName).toBe("SPAN");
    expect(custom).not.toHaveAttribute("type");
    expect(custom).toHaveAttribute("aria-haspopup", "dialog");

    await user.click(custom);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByTestId("close")).not.toHaveAttribute("type");
  });

  it("merges render onto the content", async () => {
    const user = userEvent.setup();
    render(
      <DialogRoot>
        <DialogTrigger>Open</DialogTrigger>
        <DialogPortal>
          <DialogContent render={<section data-testid="custom" />} aria-label="Custom" />
        </DialogPortal>
      </DialogRoot>,
    );
    await user.click(screen.getByRole("button", { name: "Open" }));
    const custom = screen.getByTestId("custom");
    expect(custom.tagName).toBe("SECTION");
    expect(custom).toHaveAttribute("role", "dialog");
    expect(custom).toHaveAttribute("data-slot", "content");
  });

  it("keeps content mounted until its exit animation finishes", async () => {
    const user = userEvent.setup();
    const exit = stubExitAnimation();
    const { container } = render(<Example />);
    await user.click(trigger());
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
    render(<Example />);
    await user.click(trigger());
    const content = screen.getByRole("dialog");

    await user.keyboard("{Escape}");
    expect(content).toHaveAttribute("data-state", "closed");
    await user.click(trigger());
    expect(screen.getByRole("dialog")).toBe(content);
    expect(content).toHaveAttribute("data-state", "open");

    exit.finish();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(screen.getByRole("dialog")).toBe(content);
    expect(content).toHaveAttribute("data-state", "open");
  });

  it("keeps overlay and content mounted while closed with forceMount", async () => {
    const user = userEvent.setup();
    render(<Example forceMount />);
    const content = screen.getByRole("dialog");
    expect(content).toHaveAttribute("data-state", "closed");
    expect(overlay()).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger());
    expect(content).toHaveAttribute("data-state", "open");
    await user.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
  });

  it("renders overlay and content into a portal on document.body", async () => {
    const user = userEvent.setup();
    const { container } = render(<Example />);
    await user.click(trigger());
    const content = screen.getByRole("dialog");
    expect(container.contains(content)).toBe(false);
    expect(content.parentElement).toBe(document.body);
    expect(overlay()?.parentElement).toBe(document.body);
  });

  it("closes only the inner dialog of a nested dialog and returns focus level by level", async () => {
    const user = userEvent.setup();
    render(
      <DialogRoot>
        <DialogTrigger>Open outer</DialogTrigger>
        <DialogPortal>
          <DialogOverlay />
          <DialogContent aria-label="Outer">
            <DialogRoot>
              <DialogTrigger>Open inner</DialogTrigger>
              <DialogPortal>
                <DialogOverlay />
                <DialogContent aria-label="Inner">
                  <button type="button">Inner action</button>
                </DialogContent>
              </DialogPortal>
            </DialogRoot>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>,
    );
    await user.click(screen.getByRole("button", { name: "Open outer" }));
    await user.click(screen.getByRole("button", { name: "Open inner" }));
    expect(document.querySelectorAll('[role="dialog"]')).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Inner action" })).toHaveFocus();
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
    render(
      <DialogRoot>
        <DialogTrigger>Open dialog</DialogTrigger>
        <DialogPortal>
          <DialogContent aria-label="Settings">
            <PopoverRoot>
              <PopoverTrigger>Density</PopoverTrigger>
              <Portal>
                <PopoverPositioner>
                  <PopoverContent aria-label="Density options">
                    <button type="button">Compact</button>
                  </PopoverContent>
                </PopoverPositioner>
              </Portal>
            </PopoverRoot>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>,
    );
    await user.click(screen.getByRole("button", { name: "Open dialog" }));
    await user.click(screen.getByRole("button", { name: "Density" }));
    const compact = screen.getByRole("button", { name: "Compact" });
    expect(compact).toHaveFocus();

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

  it("updates a part behind React.memo when a controlled prop changes", async () => {
    const user = userEvent.setup();
    const MemoTrigger = memo(function MemoTrigger() {
      return <DialogTrigger>Edit profile</DialogTrigger>;
    });
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen((current) => !current)}>
            External
          </button>
          <DialogRoot open={open} onOpenChange={setOpen}>
            <MemoTrigger />
          </DialogRoot>
        </>
      );
    }
    render(<Controlled />);
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    await user.click(screen.getByRole("button", { name: "External" }));
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(trigger()).toHaveAttribute("data-state", "open");
  });

  it("does not re-attach part refs when the dialog re-renders", async () => {
    const user = userEvent.setup();
    const triggerRef = vi.fn();
    const contentRef = vi.fn();
    function Counter() {
      const [count, setCount] = useState(0);
      return (
        <DialogRoot defaultOpen>
          <DialogTrigger ref={triggerRef}>Edit profile</DialogTrigger>
          <DialogPortal>
            <DialogContent ref={contentRef} aria-label="Counter">
              <button type="button" onClick={() => setCount((current) => current + 1)}>
                Count {count}
              </button>
            </DialogContent>
          </DialogPortal>
        </DialogRoot>
      );
    }
    render(<Counter />);
    await screen.findByRole("dialog");
    await user.click(screen.getByRole("button", { name: "Count 0" }));
    await user.click(screen.getByRole("button", { name: "Count 1" }));

    expect(triggerRef.mock.calls).toEqual([[document.querySelector('[data-slot="trigger"]')]]);
    expect(contentRef.mock.calls).toEqual([[screen.getByRole("dialog")]]);
  });

  it("re-renders useDialog consumers when the dialog opens", async () => {
    const user = userEvent.setup();
    function State() {
      return <span data-testid="state">{useDialog().open ? "open" : "closed"}</span>;
    }
    render(
      <DialogRoot>
        <DialogTrigger>Edit profile</DialogTrigger>
        <State />
      </DialogRoot>,
    );
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    await user.click(trigger());
    expect(screen.getByTestId("state")).toHaveTextContent("open");
  });

  it("has no axe violations while open", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(trigger());
    expect(dialog()).not.toBeNull();
    await expectNoAxeViolations(document.body);
  });

  it("has no axe violations while closed", async () => {
    const { container } = render(<Example />);
    expect(dialog()).toBeNull();
    await expectNoAxeViolations(container);
  });
});

describe("Dialog variant", () => {
  const noteAnatomy = createAnatomy("note-dialog", [...dialogAnatomy.parts, "ok"] as const);
  const noteVariant: DialogVariant = {
    anatomy: noteAnatomy,
    role: "alertdialog",
    defaults: { closeOnInteractOutside: false },
  };

  function VariantExample(props: Partial<DialogRootProps>) {
    return (
      <DialogRoot variant={noteVariant} {...props}>
        <DialogTrigger>Edit profile</DialogTrigger>
        <DialogPortal>
          <DialogOverlay />
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Profile</DialogTitle>
              <DialogDescription>Change your name.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose>Cancel</DialogClose>
            </DialogFooter>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>
    );
  }

  it("emits the scope and the role of the variant on every part", async () => {
    const user = userEvent.setup();
    render(<VariantExample />);
    await user.click(screen.getByText("Edit profile"));

    const content = screen.getByRole("alertdialog", { name: "Profile" });
    expect(content).toHaveAttribute("aria-modal", "true");
    expect(content).toHaveAccessibleDescription("Change your name.");
    for (const slot of dialogAnatomy.parts) {
      const part = document.querySelector(`[data-slot="${slot}"]`);
      expect(part, slot).toHaveAttribute("data-scope", "note-dialog");
    }
    expect(document.querySelector('[data-scope="dialog"]')).toBeNull();
    expect(screen.getByText("Edit profile")).toHaveAttribute("aria-controls", content.id);
  });

  it("applies the defaults of the variant and still lets a prop override them", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<VariantExample />);
    await user.click(screen.getByText("Edit profile"));
    await user.click(overlay() as Element);
    expect(screen.queryByRole("alertdialog")).not.toBeNull();
    unmount();

    render(<VariantExample closeOnInteractOutside />);
    await user.click(screen.getByText("Edit profile"));
    await user.click(overlay() as Element);
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("keeps the dialog effects running across re-renders of the content", async () => {
    const user = userEvent.setup();
    function Counter() {
      const [count, setCount] = useState(0);
      return (
        <DialogRoot variant={noteVariant} defaultOpen>
          <DialogPortal>
            <DialogContent aria-label="Counter">
              <button type="button" onClick={() => setCount((current) => current + 1)}>
                Count {count}
              </button>
            </DialogContent>
          </DialogPortal>
        </DialogRoot>
      );
    }
    render(<Counter />);
    await screen.findByRole("alertdialog");
    await user.click(screen.getByRole("button", { name: "Count 0" }));
    await user.click(screen.getByRole("button", { name: "Count 1" }));
    // Restarted effects would unlock and lock the scroll again; the lock must have held.
    expect(document.documentElement.style.overflow).toBe("hidden");
    await user.keyboard("{Escape}");
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("reads the variant through useDialogVariant, and the plain dialog elsewhere", () => {
    function Probe() {
      return <span data-testid="role">{useDialogVariant().role}</span>;
    }
    const { unmount } = render(
      <DialogRoot variant={noteVariant}>
        <Probe />
      </DialogRoot>,
    );
    expect(screen.getByTestId("role")).toHaveTextContent("alertdialog");
    unmount();
    render(
      <DialogRoot>
        <Probe />
      </DialogRoot>,
    );
    expect(screen.getByTestId("role")).toHaveTextContent("dialog");
  });

  it("emits the dialog scope and role when no variant is given", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(trigger());
    expect(screen.getByRole("dialog", { name: "Profile" })).toHaveAttribute("data-scope", "dialog");
    expect(document.querySelector('[data-slot="close"]')).toHaveAttribute("data-scope", "dialog");
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("gives a nested dialog its own variant", async () => {
    const user = userEvent.setup();
    render(
      <DialogRoot variant={noteVariant}>
        <DialogTrigger>Open outer</DialogTrigger>
        <DialogPortal>
          <DialogContent aria-label="Outer">
            <DialogRoot>
              <DialogTrigger>Open inner</DialogTrigger>
              <DialogPortal>
                <DialogContent aria-label="Inner" />
              </DialogPortal>
            </DialogRoot>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>,
    );
    await user.click(screen.getByRole("button", { name: "Open outer" }));
    await user.click(screen.getByRole("button", { name: "Open inner" }));
    // The outer content is inert behind the inner modal, so it is not in the accessibility tree.
    const outer = document.querySelector('[aria-label="Outer"]');
    expect(outer).toHaveAttribute("data-scope", "note-dialog");
    expect(outer).toHaveAttribute("role", "alertdialog");
    expect(screen.getByRole("dialog", { name: "Inner" })).toHaveAttribute("data-scope", "dialog");
  });
});
