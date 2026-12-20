import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { sheetAnatomy, sheetSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { DialogContent, DialogPortal, DialogRoot, DialogTrigger } from "../dialog/index.js";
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
  useSheet,
  type SheetRootProps,
} from "./index.js";

function Example(
  props: Omit<SheetRootProps, "children"> & { withTitle?: boolean; forceMount?: boolean },
) {
  const { withTitle = true, forceMount, ...rootProps } = props;
  return (
    <>
      <SheetRoot {...rootProps}>
        <SheetTrigger>Open filters</SheetTrigger>
        <SheetPortal>
          <SheetOverlay forceMount={forceMount} />
          <SheetContent forceMount={forceMount}>
            <SheetHeader>
              {withTitle ? <SheetTitle>Filters</SheetTitle> : null}
              <SheetDescription>Narrow the results.</SheetDescription>
            </SheetHeader>
            <input aria-label="Query" />
            <SheetFooter>
              <SheetClose>Cancel</SheetClose>
              <button type="button">Apply</button>
            </SheetFooter>
          </SheetContent>
        </SheetPortal>
      </SheetRoot>
      <button type="button">Outside</button>
    </>
  );
}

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
    expect(() => render(<SheetTrigger>Open filters</SheetTrigger>)).toThrow(
      "[kimak] Dialog parts must be wrapped in DialogRoot",
    );
    vi.restoreAllMocks();
  });

  it("does not mount overlay or content while closed", () => {
    render(<Example />);
    expect(trigger()).toHaveAttribute("data-scope", "sheet");
    expect(trigger()).toHaveAttribute("data-slot", "trigger");
    expect(trigger()).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(sheet()).toBeNull();
    expect(overlay()).toBeNull();
  });

  it("emits the sheet scope on every part, with the slot of the part", async () => {
    const user = userEvent.setup();
    render(<Example />);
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
    render(<Example />);
    await user.click(trigger());
    expect(document.querySelector("[data-side]")).toBeNull();
  });

  it("opens on click, wires aria, and moves focus into the content", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(trigger());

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
    render(<Example withTitle={false} />);
    await user.click(trigger());
    expect(sheet()).not.toHaveAttribute("aria-labelledby");
  });

  it("omits aria-modal when modal is false", async () => {
    const user = userEvent.setup();
    render(<Example modal={false} />);
    await user.click(trigger());
    expect(sheet()).not.toHaveAttribute("aria-modal");
  });

  it.each(sheetSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    render(<Example />);

    switch (binding.code) {
      case "Enter":
      case "Space": {
        trigger().focus();
        await press(user, binding);
        expect(sheet()).not.toBeNull();
        return;
      }
      case "Escape": {
        await user.click(trigger());
        expect(sheet()).not.toBeNull();
        await press(user, binding);
        expect(sheet()).toBeNull();
        expect(trigger()).toHaveFocus();
        return;
      }
      case "Tab": {
        await user.click(trigger());
        const first = screen.getByRole("textbox", { name: "Query" });
        const last = screen.getByRole("button", { name: "Apply" });
        if ("shift" in binding && binding.shift) {
          first.focus();
          await press(user, binding);
          expect(last).toHaveFocus();
        } else {
          last.focus();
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
    render(<Example />);
    await user.click(trigger());
    await user.click(overlay() as Element);
    expect(sheet()).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it("stays open on a press outside when closeOnInteractOutside is false", async () => {
    const user = userEvent.setup();
    render(<Example closeOnInteractOutside={false} />);
    await user.click(trigger());
    await user.click(overlay() as Element);
    expect(sheet()).not.toBeNull();
  });

  it("closes from SheetClose and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Example onOpenChange={onOpenChange} />);
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(sheet()).toBeNull();
    expect(trigger()).toHaveFocus();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("starts open with defaultOpen", () => {
    render(<Example defaultOpen />);
    expect(screen.getByRole("dialog", { name: "Filters" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Query" })).toHaveFocus();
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
    expect(sheet()).not.toBeNull();
    await user.keyboard("{Escape}");
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    expect(sheet()).toBeNull();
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

  it("merges render onto the content", async () => {
    const user = userEvent.setup();
    render(
      <SheetRoot>
        <SheetTrigger>Open</SheetTrigger>
        <SheetPortal>
          <SheetContent render={<aside data-testid="custom" />} aria-label="Custom" />
        </SheetPortal>
      </SheetRoot>,
    );
    await user.click(screen.getByRole("button", { name: "Open" }));
    const custom = screen.getByTestId("custom");
    expect(custom.tagName).toBe("ASIDE");
    expect(custom).toHaveAttribute("role", "dialog");
    expect(custom).toHaveAttribute("data-scope", "sheet");
  });

  it("keeps content mounted until its exit animation finishes", async () => {
    const user = userEvent.setup();
    const exit = stubExitAnimation();
    render(<Example />);
    await user.click(trigger());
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
    render(<Example forceMount />);
    const content = screen.getByRole("dialog");
    expect(content).toHaveAttribute("data-state", "closed");
    expect(overlay()).toHaveAttribute("data-state", "closed");

    await user.click(trigger());
    expect(content).toHaveAttribute("data-state", "open");
    await user.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toBe(content);
    expect(content).toHaveAttribute("data-state", "closed");
  });

  it("opens a plain dialog from inside a sheet, and the sheet from inside a plain dialog", async () => {
    const user = userEvent.setup();
    render(
      <SheetRoot>
        <SheetTrigger>Open sheet</SheetTrigger>
        <SheetPortal>
          <SheetContent aria-label="Outer sheet">
            <DialogRoot>
              <DialogTrigger>Open dialog</DialogTrigger>
              <DialogPortal>
                <DialogContent aria-label="Inner dialog">
                  <SheetRoot>
                    <SheetTrigger>Open nested sheet</SheetTrigger>
                    <SheetPortal>
                      <SheetContent aria-label="Nested sheet" />
                    </SheetPortal>
                  </SheetRoot>
                </DialogContent>
              </DialogPortal>
            </DialogRoot>
          </SheetContent>
        </SheetPortal>
      </SheetRoot>,
    );
    await user.click(screen.getByRole("button", { name: "Open sheet" }));
    await user.click(screen.getByRole("button", { name: "Open dialog" }));
    await user.click(screen.getByRole("button", { name: "Open nested sheet" }));

    expect(document.querySelector('[aria-label="Outer sheet"]')).toHaveAttribute(
      "data-scope",
      "sheet",
    );
    expect(document.querySelector('[aria-label="Inner dialog"]')).toHaveAttribute(
      "data-scope",
      "dialog",
    );
    expect(screen.getByRole("dialog", { name: "Nested sheet" })).toHaveAttribute(
      "data-scope",
      "sheet",
    );

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "Nested sheet" })).toBeNull();
    expect(screen.getByRole("dialog", { name: "Inner dialog" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open nested sheet" })).toHaveFocus();
  });

  it("re-renders useSheet consumers when the sheet opens", async () => {
    const user = userEvent.setup();
    function State() {
      return <span data-testid="state">{useSheet().open ? "open" : "closed"}</span>;
    }
    render(
      <SheetRoot>
        <SheetTrigger>Open filters</SheetTrigger>
        <State />
      </SheetRoot>,
    );
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    await user.click(trigger());
    expect(screen.getByTestId("state")).toHaveTextContent("open");
  });

  it("has no axe violations while open", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(trigger());
    expect(sheet()).not.toBeNull();
    await expectNoAxeViolations(document.body);
  });

  it("has no axe violations while closed", async () => {
    const { container } = render(<Example />);
    expect(sheet()).toBeNull();
    await expectNoAxeViolations(container);
  });
});
