import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { alertDialogAnatomy, alertDialogSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { DialogContent, DialogPortal, DialogRoot, DialogTrigger } from "../dialog/index.js";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogRoot,
  AlertDialogTitle,
  AlertDialogTrigger,
  useAlertDialog,
  type AlertDialogRootProps,
} from "./index.js";

function Example(
  props: Omit<AlertDialogRootProps, "children"> & {
    withTitle?: boolean;
    forceMount?: boolean;
    onAction?: () => void;
  },
) {
  const { withTitle = true, forceMount, onAction, ...rootProps } = props;
  return (
    <>
      <AlertDialogRoot {...rootProps}>
        <AlertDialogTrigger>Delete account</AlertDialogTrigger>
        <AlertDialogPortal>
          <AlertDialogOverlay forceMount={forceMount} />
          <AlertDialogContent forceMount={forceMount}>
            <AlertDialogHeader>
              {withTitle ? <AlertDialogTitle>Are you sure?</AlertDialogTitle> : null}
              <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep</AlertDialogCancel>
              <AlertDialogAction onClick={onAction}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogPortal>
      </AlertDialogRoot>
      <button type="button">Outside</button>
    </>
  );
}

// Not `getByRole`: while a modal dialog is open the trigger is hidden from the accessibility tree.
const trigger = () => screen.getByText("Delete account");
const alertDialog = () => screen.queryByRole("alertdialog");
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

describe("AlertDialog", () => {
  afterEach(() => {
    delete (Element.prototype as Partial<Element>).getAnimations;
  });

  it("exposes each part as a flat export and a namespace member", () => {
    expect(AlertDialog).toEqual({
      Root: AlertDialogRoot,
      Trigger: AlertDialogTrigger,
      Portal: AlertDialogPortal,
      Overlay: AlertDialogOverlay,
      Content: AlertDialogContent,
      Header: AlertDialogHeader,
      Title: AlertDialogTitle,
      Description: AlertDialogDescription,
      Footer: AlertDialogFooter,
      Action: AlertDialogAction,
      Cancel: AlertDialogCancel,
    });
  });

  it("throws when a part is used outside its root", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<AlertDialogTrigger>Delete account</AlertDialogTrigger>)).toThrow(
      "[kimak] Dialog parts must be wrapped in DialogRoot",
    );
    vi.restoreAllMocks();
  });

  it("does not mount overlay or content while closed", () => {
    render(<Example />);
    expect(trigger()).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(trigger()).not.toHaveAttribute("aria-controls");
    expect(alertDialog()).toBeNull();
    expect(overlay()).toBeNull();
  });

  it("emits the alert-dialog scope on every part, with the slot of the part", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(trigger());

    for (const slot of alertDialogAnatomy.parts) {
      const part = document.querySelector(`[data-slot="${slot}"]`);
      expect(part, slot).not.toBeNull();
      expect(part, slot).toHaveAttribute("data-scope", "alert-dialog");
    }
    expect(document.querySelector('[data-slot="close"]')).toBeNull();
    expect(document.querySelector('[data-scope="dialog"]')).toBeNull();
  });

  it("opens on click, wires aria, and gives the content the alertdialog role", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(trigger());

    const content = screen.getByRole("alertdialog", { name: "Are you sure?" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(content).toHaveAttribute("data-state", "open");
    expect(content).toHaveAttribute("aria-modal", "true");
    expect(content).toHaveAccessibleDescription("This cannot be undone.");
    expect(overlay()).toHaveAttribute("data-state", "open");
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(trigger()).toHaveAttribute("aria-controls", content.id);
  });

  it("moves focus to the cancel button, the least destructive action", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(trigger());
    expect(screen.getByRole("button", { name: "Keep" })).toHaveFocus();
  });

  it("names the cancel and the action buttons after their parts", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(trigger());
    const cancel = screen.getByRole("button", { name: "Keep" });
    const action = screen.getByRole("button", { name: "Delete" });
    expect(cancel).toHaveAttribute("data-slot", "cancel");
    expect(cancel).toHaveAttribute("type", "button");
    expect(action).toHaveAttribute("data-slot", "action");
    expect(action).toHaveAttribute("type", "button");
    expect(cancel.id).toMatch(/:cancel$/);
    expect(action.id).toMatch(/:action$/);
  });

  it("omits aria-labelledby when no title is rendered", async () => {
    const user = userEvent.setup();
    render(<Example withTitle={false} />);
    await user.click(trigger());
    expect(alertDialog()).not.toHaveAttribute("aria-labelledby");
  });

  it("has no modal prop: a modal passed from untyped code is ignored", async () => {
    const user = userEvent.setup();
    const untyped = { modal: false } as AlertDialogRootProps;
    const { container } = render(<Example {...untyped} />);
    await user.click(trigger());
    expect(alertDialog()).toHaveAttribute("aria-modal", "true");
    expect(container).toHaveAttribute("inert");
    expect(document.documentElement.style.overflow).toBe("hidden");
  });

  it.each(alertDialogSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    render(<Example />);

    switch (binding.code) {
      case "Enter":
      case "Space": {
        trigger().focus();
        await press(user, binding);
        expect(alertDialog()).not.toBeNull();
        expect(screen.getByRole("button", { name: "Keep" })).toHaveFocus();
        return;
      }
      case "Escape": {
        await user.click(trigger());
        expect(alertDialog()).not.toBeNull();
        await press(user, binding);
        expect(alertDialog()).toBeNull();
        expect(trigger()).toHaveFocus();
        return;
      }
      case "Tab": {
        await user.click(trigger());
        const first = screen.getByRole("button", { name: "Keep" });
        const last = screen.getByRole("button", { name: "Delete" });
        if ("shift" in binding && binding.shift) {
          first.focus();
          await press(user, binding);
          expect(last).toHaveFocus();
        } else {
          last.focus();
          await press(user, binding);
          expect(first).toHaveFocus();
        }
        expect(alertDialog()).not.toBeNull();
        return;
      }
      default: {
        const exhaustive: never = binding;
        throw new Error(`Unhandled binding ${String(exhaustive)}`);
      }
    }
  });

  it("stays open on a press on the overlay", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(trigger());
    await user.click(overlay() as Element);
    expect(alertDialog()).not.toBeNull();
  });

  it("closes on a press outside when closeOnInteractOutside is true", async () => {
    const user = userEvent.setup();
    render(<Example closeOnInteractOutside />);
    await user.click(trigger());
    await user.click(overlay() as Element);
    expect(alertDialog()).toBeNull();
  });

  it("stays open on Escape when closeOnEscape is false", async () => {
    const user = userEvent.setup();
    render(<Example closeOnEscape={false} />);
    await user.click(trigger());
    await user.keyboard("{Escape}");
    expect(alertDialog()).not.toBeNull();
  });

  it("closes from AlertDialogCancel and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const onAction = vi.fn();
    render(<Example onOpenChange={onOpenChange} onAction={onAction} />);
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Keep" }));
    expect(alertDialog()).toBeNull();
    expect(trigger()).toHaveFocus();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    expect(onAction).not.toHaveBeenCalled();
  });

  it("closes from AlertDialogAction, runs its onClick, and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const onAction = vi.fn();
    render(<Example onOpenChange={onOpenChange} onAction={onAction} />);
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(alertDialog()).toBeNull();
    expect(trigger()).toHaveFocus();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("starts open with defaultOpen", () => {
    render(<Example defaultOpen />);
    expect(screen.getByRole("alertdialog", { name: "Are you sure?" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Keep" })).toHaveFocus();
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
    expect(alertDialog()).not.toBeNull();
    await user.keyboard("{Escape}");
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    expect(alertDialog()).toBeNull();
  });

  it("stays open after the action while the controlled parent keeps open", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Example open onOpenChange={onOpenChange} />);
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(alertDialog()).not.toBeNull();
  });

  it("moves focus to initialFocus instead of the cancel button", async () => {
    const user = userEvent.setup();
    render(<Example initialFocus={() => screen.getByRole("button", { name: "Delete" })} />);
    await user.click(trigger());
    expect(screen.getByRole("button", { name: "Delete" })).toHaveFocus();
  });

  it("merges render onto the action", async () => {
    const user = userEvent.setup();
    render(
      <AlertDialogRoot defaultOpen>
        <AlertDialogPortal>
          <AlertDialogContent aria-label="Confirm">
            <AlertDialogCancel>Keep</AlertDialogCancel>
            <AlertDialogAction render={<a href="#delete" data-testid="custom" />}>
              Delete
            </AlertDialogAction>
          </AlertDialogContent>
        </AlertDialogPortal>
      </AlertDialogRoot>,
    );
    const custom = await screen.findByTestId("custom");
    expect(custom.tagName).toBe("A");
    expect(custom).toHaveAttribute("data-slot", "action");
    await user.click(custom);
    expect(alertDialog()).toBeNull();
  });

  it("merges render onto the content", async () => {
    const user = userEvent.setup();
    render(
      <AlertDialogRoot>
        <AlertDialogTrigger>Open</AlertDialogTrigger>
        <AlertDialogPortal>
          <AlertDialogContent render={<section data-testid="custom" />} aria-label="Custom" />
        </AlertDialogPortal>
      </AlertDialogRoot>,
    );
    await user.click(screen.getByRole("button", { name: "Open" }));
    const custom = screen.getByTestId("custom");
    expect(custom.tagName).toBe("SECTION");
    expect(custom).toHaveAttribute("role", "alertdialog");
    expect(custom).toHaveAttribute("data-slot", "content");
  });

  it("keeps content mounted until its exit animation finishes", async () => {
    const user = userEvent.setup();
    const exit = stubExitAnimation();
    const { container } = render(<Example />);
    await user.click(trigger());
    const content = screen.getByRole("alertdialog");

    await user.keyboard("{Escape}");
    expect(screen.getByRole("alertdialog")).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
    expect(overlay()).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveFocus();
    expect(container).not.toHaveAttribute("inert");
    expect(document.documentElement.style.overflow).toBe("");

    exit.finish();
    await waitFor(() => expect(alertDialog()).toBeNull());
    expect(overlay()).toBeNull();
  });

  it("keeps overlay and content mounted while closed with forceMount", async () => {
    const user = userEvent.setup();
    render(<Example forceMount />);
    const content = screen.getByRole("alertdialog");
    expect(content).toHaveAttribute("data-state", "closed");
    expect(overlay()).toHaveAttribute("data-state", "closed");

    await user.click(trigger());
    expect(content).toHaveAttribute("data-state", "open");
    await user.keyboard("{Escape}");
    expect(screen.getByRole("alertdialog")).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
  });

  it("locks the page scroll and makes the page inert while open, and restores both on close", async () => {
    const user = userEvent.setup();
    const { container } = render(<Example />);
    await user.click(trigger());
    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(container).toHaveAttribute("inert");
    await user.keyboard("{Escape}");
    expect(document.documentElement.style.overflow).toBe("");
    expect(container).not.toHaveAttribute("inert");
  });

  it("opens an alert dialog from inside a plain dialog and closes it first", async () => {
    const user = userEvent.setup();
    render(
      <DialogRoot>
        <DialogTrigger>Open settings</DialogTrigger>
        <DialogPortal>
          <DialogContent aria-label="Settings">
            <AlertDialogRoot>
              <AlertDialogTrigger>Reset</AlertDialogTrigger>
              <AlertDialogPortal>
                <AlertDialogContent aria-label="Confirm reset">
                  <AlertDialogCancel>Keep</AlertDialogCancel>
                  <AlertDialogAction>Reset now</AlertDialogAction>
                </AlertDialogContent>
              </AlertDialogPortal>
            </AlertDialogRoot>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>,
    );
    await user.click(screen.getByRole("button", { name: "Open settings" }));
    await user.click(screen.getByRole("button", { name: "Reset" }));

    const inner = screen.getByRole("alertdialog", { name: "Confirm reset" });
    expect(inner).toHaveAttribute("data-scope", "alert-dialog");
    expect(document.querySelector('[aria-label="Settings"]')).toHaveAttribute(
      "data-scope",
      "dialog",
    );
    expect(screen.getByRole("button", { name: "Keep" })).toHaveFocus();

    // A press on the outer dialog's content is outside the alert dialog, which stays open.
    await user.click(document.querySelector('[aria-label="Settings"]') as Element);
    expect(screen.queryByRole("alertdialog")).not.toBeNull();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.getByRole("dialog", { name: "Settings" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reset" })).toHaveFocus();
  });

  it("re-renders useAlertDialog consumers when the alert dialog opens", async () => {
    const user = userEvent.setup();
    function State() {
      return <span data-testid="state">{useAlertDialog().open ? "open" : "closed"}</span>;
    }
    render(
      <AlertDialogRoot>
        <AlertDialogTrigger>Delete account</AlertDialogTrigger>
        <State />
      </AlertDialogRoot>,
    );
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    await user.click(trigger());
    expect(screen.getByTestId("state")).toHaveTextContent("open");
  });

  it("has no axe violations while open", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(trigger());
    expect(alertDialog()).not.toBeNull();
    await expectNoAxeViolations(document.body);
  });

  it("has no axe violations while closed", async () => {
    const { container } = render(<Example />);
    expect(alertDialog()).toBeNull();
    await expectNoAxeViolations(container);
  });
});
