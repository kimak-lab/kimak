import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { createToaster } from "@kimak/core";
import {
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from "../dialog/index.js";
import { Toaster } from "./index.js";
import { region, toastElements, toastTitles } from "./__fixtures__/example.js";

/** A modal dialog and a region on one page. */
function Page({ toaster }: { toaster: ReturnType<typeof createToaster> }) {
  return (
    <>
      <div>
        <DialogRoot>
          <DialogTrigger>Edit profile</DialogTrigger>
          <DialogPortal>
            <DialogOverlay />
            <DialogContent>
              <DialogTitle>Profile</DialogTitle>
              <input aria-label="Name" />
            </DialogContent>
          </DialogPortal>
        </DialogRoot>
      </div>
      <Toaster toaster={toaster} />
    </>
  );
}

const dialog = () => screen.queryByRole("dialog");

async function openDialog(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByText("Edit profile"));
  expect(dialog()).not.toBeNull();
}

describe("Toast next to a modal Dialog", () => {
  it("keeps the region usable and visible to assistive technology while the dialog is open", async () => {
    const user = userEvent.setup();
    const toaster = createToaster({ duration: Infinity });
    toaster.success("Saved");
    const { container } = render(<Page toaster={toaster} />);
    await openDialog(user);

    // The page is inert, so the region staying out of it is the toaster's doing.
    expect(container).toHaveAttribute("inert");
    expect(region()).not.toHaveAttribute("inert");
    expect(region()).not.toHaveAttribute("aria-hidden");
    expect(within(region()).getByRole("status")).toHaveTextContent("Saved");
  });

  it("shows a toast created while the dialog is open, usable and not hidden", async () => {
    const user = userEvent.setup();
    const toaster = createToaster({ duration: Infinity });
    render(<Page toaster={toaster} />);
    await openDialog(user);
    act(() => {
      toaster.error("Could not save");
    });
    expect(within(region()).getByRole("alert")).toHaveTextContent("Could not save");
    expect(region()).not.toHaveAttribute("inert");
    await user.click(within(region()).getByRole("button", { name: "Close" }));
    expect(toastElements()).toHaveLength(0);
  });

  it("does not close the dialog when a toast's close button is pressed", async () => {
    const user = userEvent.setup();
    const toaster = createToaster({ duration: Infinity });
    toaster.info("Heads up");
    render(<Page toaster={toaster} />);
    await openDialog(user);

    await user.click(within(region()).getByRole("button", { name: "Close" }));
    expect(toastElements()).toHaveLength(0);
    expect(dialog()).not.toBeNull();
  });

  it("does not close the dialog when a press lands on a toast", async () => {
    const user = userEvent.setup();
    const toaster = createToaster({ duration: Infinity });
    toaster.info("Heads up");
    render(<Page toaster={toaster} />);
    await openDialog(user);

    await user.click(within(region()).getByText("Heads up"));
    expect(dialog()).not.toBeNull();
    expect(toastTitles()).toEqual(["Heads up"]);
  });

  it("dismisses a focused toast with Escape and leaves the dialog open", async () => {
    const user = userEvent.setup();
    const toaster = createToaster({ duration: Infinity });
    toaster.info("Heads up");
    render(<Page toaster={toaster} />);
    await openDialog(user);

    act(() => toastElements()[0]?.focus());
    await user.keyboard("{Escape}");
    expect(toastElements()).toHaveLength(0);
    expect(dialog()).not.toBeNull();
    expect(screen.getByRole("textbox", { name: "Name" })).toBeInTheDocument();
  });

  it("closes the dialog with Escape from the dialog, not from the toast", async () => {
    const user = userEvent.setup();
    const toaster = createToaster({ duration: Infinity });
    toaster.info("Heads up");
    render(<Page toaster={toaster} />);
    await openDialog(user);

    await user.keyboard("{Escape}");
    expect(dialog()).toBeNull();
    expect(toastTitles()).toEqual(["Heads up"]);
  });

  it("moves focus to the region with the shortcut while the dialog traps focus, and back", async () => {
    const user = userEvent.setup();
    const toaster = createToaster({ duration: Infinity });
    toaster.info("Heads up");
    render(<Page toaster={toaster} />);
    await openDialog(user);
    const inDialog = document.activeElement;
    expect(dialog()).toContainElement(inDialog as HTMLElement);

    await user.keyboard("{F8}");
    expect(region()).toHaveFocus();
    await user.tab();
    expect(within(region()).getByRole("button", { name: "Close" })).toHaveFocus();

    await user.keyboard("{F8}");
    expect(inDialog).toHaveFocus();
    expect(dialog()).not.toBeNull();
  });
});
