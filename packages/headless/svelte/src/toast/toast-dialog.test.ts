import { render, screen, within } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import DialogExample from "./__fixtures__/dialog-example.svelte";
import {
  act,
  focus,
  region,
  settle,
  staying,
  toastElements,
  toastTitles,
} from "./__fixtures__/helpers.js";

// Not `getByRole`: while a modal dialog is open the page is hidden from the accessibility tree.
const trigger = () => screen.getByText("Edit profile");
const dialog = () => screen.queryByRole("dialog");
const page = () => document.querySelector<HTMLElement>('[data-testid="page"]') as HTMLElement;

async function openDialog(user: ReturnType<typeof userEvent.setup>) {
  await user.click(trigger());
  await settle();
  expect(dialog()).not.toBeNull();
}

async function mount(toaster: ReturnType<typeof staying>) {
  render(DialogExample, { props: { toaster } });
  await settle();
}

describe("Toast next to a modal Dialog", () => {
  it("keeps the region usable and visible to assistive technology while the dialog is open", async () => {
    const user = userEvent.setup();
    const toaster = staying();
    toaster.success("Saved");
    await mount(toaster);
    await openDialog(user);

    // The page is inert, so the region staying out of it is the toaster's doing.
    expect(page().closest("[inert]")).not.toBeNull();
    expect(region()).not.toHaveAttribute("inert");
    expect(region()).not.toHaveAttribute("aria-hidden");
    expect(region().closest("[inert], [aria-hidden]")).toBeNull();
    expect(within(region()).getByRole("status")).toHaveTextContent("Saved");
  });

  it("shows a toast created while the dialog is open, usable and not hidden", async () => {
    const user = userEvent.setup();
    const toaster = staying();
    await mount(toaster);
    await openDialog(user);
    await act(() => {
      toaster.error("Could not save");
    });
    expect(within(region()).getByRole("alert")).toHaveTextContent("Could not save");
    expect(region()).not.toHaveAttribute("inert");
    await user.click(within(region()).getByRole("button", { name: "Close" }));
    await settle();
    expect(toastElements()).toHaveLength(0);
  });

  it("does not close the dialog when a toast's close button is pressed", async () => {
    const user = userEvent.setup();
    const toaster = staying();
    toaster.info("Heads up");
    await mount(toaster);
    await openDialog(user);

    await user.click(within(region()).getByRole("button", { name: "Close" }));
    await settle();
    expect(toastElements()).toHaveLength(0);
    expect(dialog()).not.toBeNull();
  });

  it("does not close the dialog when a press lands on a toast", async () => {
    const user = userEvent.setup();
    const toaster = staying();
    toaster.info("Heads up");
    await mount(toaster);
    await openDialog(user);

    await user.click(within(region()).getByText("Heads up"));
    await settle();
    expect(dialog()).not.toBeNull();
    expect(toastTitles()).toEqual(["Heads up"]);
  });

  it("dismisses a focused toast with Escape and leaves the dialog open", async () => {
    const user = userEvent.setup();
    const toaster = staying();
    toaster.info("Heads up");
    await mount(toaster);
    await openDialog(user);

    await focus(toastElements()[0] as HTMLElement);
    await user.keyboard("{Escape}");
    await settle();
    expect(toastElements()).toHaveLength(0);
    expect(dialog()).not.toBeNull();
    expect(screen.getByRole("textbox", { name: "Name" })).toBeInTheDocument();
  });

  it("closes the dialog with Escape from the dialog, not from the toast", async () => {
    const user = userEvent.setup();
    const toaster = staying();
    toaster.info("Heads up");
    await mount(toaster);
    await openDialog(user);

    await user.keyboard("{Escape}");
    await settle();
    expect(dialog()).toBeNull();
    expect(toastTitles()).toEqual(["Heads up"]);
  });

  it("moves focus to the region with the shortcut while the dialog traps focus, and back", async () => {
    const user = userEvent.setup();
    const toaster = staying();
    toaster.info("Heads up");
    await mount(toaster);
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
