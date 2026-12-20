import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import {
  AlertDialogDescription as AlertDialogDescriptionPart,
  AlertDialogFooter as AlertDialogFooterPart,
  AlertDialogHeader as AlertDialogHeaderPart,
  AlertDialogRoot,
  AlertDialogTitle as AlertDialogTitlePart,
  AlertDialogTrigger as AlertDialogTriggerPart,
} from "@kimak/headless-svelte/alert-dialog";
import { describe, expect, it, vi } from "vitest";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  alertDialogActionAttrs,
  alertDialogCancelAttrs,
  alertDialogContentAttrs,
} from "./index.js";
import Controlled from "./__fixtures__/controlled.svelte";
import EmptyButtons from "./__fixtures__/empty-buttons.svelte";
import Fixture from "./__fixtures__/example.svelte";
import OverlayProps from "./__fixtures__/overlay-props.svelte";
import UseAlertDialog from "./__fixtures__/use-alert-dialog.svelte";

type User = ReturnType<typeof userEvent.setup>;

async function open(user: User) {
  await user.click(screen.getByText("Delete account"));
}

/** `trackDialog` starts a tick after the content mounts, so focus arrives a moment after the click. */
async function cancelFocused() {
  await waitFor(() => expect(screen.getByRole("button", { name: "Keep" })).toHaveFocus());
}

describe("AlertDialog sugar", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(AlertDialog.Root).toBe(AlertDialogRoot);
    expect(AlertDialog.Trigger).toBe(AlertDialogTrigger);
    expect(AlertDialog.Content).toBe(AlertDialogContent);
    expect(AlertDialog.Header).toBe(AlertDialogHeader);
    expect(AlertDialog.Footer).toBe(AlertDialogFooter);
    expect(AlertDialog.Title).toBe(AlertDialogTitle);
    expect(AlertDialog.Description).toBe(AlertDialogDescription);
    expect(AlertDialog.Action).toBe(AlertDialogAction);
    expect(AlertDialog.Cancel).toBe(AlertDialogCancel);
    expect(AlertDialogTrigger).toBe(AlertDialogTriggerPart);
    expect(AlertDialogHeader).toBe(AlertDialogHeaderPart);
    expect(AlertDialogFooter).toBe(AlertDialogFooterPart);
    expect(AlertDialogTitle).toBe(AlertDialogTitlePart);
    expect(AlertDialogDescription).toBe(AlertDialogDescriptionPart);
  });

  it("bundles the portal, the overlay, and the content", async () => {
    const user = userEvent.setup();
    const { container } = render(Fixture);
    await open(user);

    const content = screen.getByRole("alertdialog", { name: "Are you sure?" });
    expect(content).toHaveAccessibleDescription("This cannot be undone.");
    expect(content).toHaveClass("panel");
    expect(container.contains(content)).toBe(false);
    // The Svelte portal host is a `display: contents` wrapper appended to body.
    expect(content.parentElement?.parentElement).toBe(document.body);
    const overlay = document.querySelector('[data-slot="overlay"]');
    expect(overlay?.parentElement).toBe(content.parentElement);
    expect(overlay).toHaveAttribute("data-state", "open");
  });

  it("renders no close button: the dialog is left through the action or the cancel button", async () => {
    const user = userEvent.setup();
    render(Fixture);
    await open(user);
    expect(screen.getAllByRole("button")).toHaveLength(2);
    expect(document.querySelector('[data-slot="close"]')).toBeNull();
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
  });

  it("starts with focus on the cancel button", async () => {
    const user = userEvent.setup();
    render(Fixture);
    await open(user);
    await cancelFocused();
  });

  it("keeps the alert-dialog scope and slot on the action and the cancel button", async () => {
    const user = userEvent.setup();
    render(Fixture);
    await open(user);

    const action = screen.getByRole("button", { name: "Delete" });
    expect(action).toHaveAttribute("data-scope", "alert-dialog");
    expect(action).toHaveAttribute("data-slot", "action");
    const cancel = screen.getByRole("button", { name: "Keep" });
    expect(cancel).toHaveAttribute("data-scope", "alert-dialog");
    expect(cancel).toHaveAttribute("data-slot", "cancel");
  });

  it("writes no look attribute when variant and size are omitted", async () => {
    const user = userEvent.setup();
    render(Fixture);
    await open(user);

    for (const name of ["Delete", "Keep"]) {
      const button = screen.getByRole("button", { name });
      expect(button).not.toHaveAttribute("data-variant");
      expect(button).not.toHaveAttribute("data-size");
    }
  });

  it("accepts variant and size on the action and on the cancel button", async () => {
    const user = userEvent.setup();
    render(Fixture, {
      actionProps: { variant: "destructive", size: "lg" },
      cancelProps: { variant: "ghost", size: "sm" },
    });
    await open(user);

    const action = screen.getByRole("button", { name: "Delete" });
    expect(action).toHaveAttribute("data-variant", "destructive");
    expect(action).toHaveAttribute("data-size", "lg");
    expect(action).toHaveAttribute("data-slot", "action");
    const cancel = screen.getByRole("button", { name: "Keep" });
    expect(cancel).toHaveAttribute("data-variant", "ghost");
    expect(cancel).toHaveAttribute("data-size", "sm");
    expect(cancel).toHaveAttribute("data-slot", "cancel");
  });

  it("lets a data attribute passed directly win over the look props", async () => {
    const user = userEvent.setup();
    render(Fixture, {
      actionProps: { variant: "destructive", "data-variant": "link" } as never,
      cancelProps: { size: "sm", "data-size": "lg" } as never,
    });
    await open(user);
    expect(screen.getByRole("button", { name: "Delete" })).toHaveAttribute("data-variant", "link");
    expect(screen.getByRole("button", { name: "Keep" })).toHaveAttribute("data-size", "lg");
  });

  it("keeps the behavior of the parts: the action closes and runs onClick, the cancel button closes", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(Fixture, { onAction });

    await open(user);
    await user.click(screen.getByRole("button", { name: "Keep" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(onAction).not.toHaveBeenCalled();
    expect(screen.getByText("Delete account")).toHaveFocus();

    await open(user);
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Delete account")).toHaveFocus();
  });

  it("does not close on a press on the overlay", async () => {
    const user = userEvent.setup();
    render(Fixture);
    await open(user);
    await user.click(document.querySelector('[data-slot="overlay"]') as Element);
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  });

  it("forwards host attributes to the buttons", async () => {
    const user = userEvent.setup();
    render(Fixture, {
      actionProps: { "aria-describedby": "note", class: "danger" },
      cancelProps: { title: "Keep my account" },
    });
    await open(user);
    const action = screen.getByRole("button", { name: "Delete" });
    expect(action).toHaveClass("danger");
    expect(action).toHaveAttribute("aria-describedby", "note");
    expect(screen.getByRole("button", { name: "Keep" })).toHaveAttribute(
      "title",
      "Keep my account",
    );
  });

  it("renders the header and the footer as layout parts", async () => {
    const user = userEvent.setup();
    render(Fixture);
    await open(user);
    const content = screen.getByRole("alertdialog");
    const header = content.querySelector('[data-slot="header"]');
    const footer = content.querySelector('[data-slot="footer"]');
    expect(header).toContainElement(screen.getByRole("heading", { name: "Are you sure?" }));
    expect(footer).toContainElement(screen.getByRole("button", { name: "Delete" }));
    expect(header).toHaveAttribute("data-scope", "alert-dialog");
  });

  it("closes through useAlertDialog", async () => {
    const user = userEvent.setup();
    render(UseAlertDialog);
    await open(user);
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("forwards attributes to the overlay through overlayProps", async () => {
    const user = userEvent.setup();
    render(OverlayProps);
    await open(user);
    expect(document.querySelector('[data-slot="overlay"]')).toHaveClass("backdrop");
  });

  it("exposes look-only content, action, and cancel attrs", () => {
    expect(alertDialogContentAttrs()).toEqual({
      "data-scope": "alert-dialog",
      "data-slot": "content",
    });
    expect(alertDialogActionAttrs({ variant: "destructive" })).toEqual({
      "data-scope": "alert-dialog",
      "data-slot": "action",
      "data-variant": "destructive",
    });
    expect(alertDialogCancelAttrs({ size: "sm" })).toEqual({
      "data-scope": "alert-dialog",
      "data-slot": "cancel",
      "data-size": "sm",
    });
  });

  it("follows bind:open through the sugar root and forwards content attributes", async () => {
    const user = userEvent.setup();
    render(Controlled);
    await open(user);
    expect(screen.getByTestId("state")).toHaveTextContent("open");
    expect(screen.getByRole("alertdialog")).toHaveAttribute("data-testid", "content");
    await user.keyboard("{Escape}");
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    expect(screen.queryByRole("alertdialog")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Open from outside" }));
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  });

  it("renders an empty action and cancel button without a render anchor", async () => {
    render(EmptyButtons);
    for (const name of ["Keep", "Delete"]) {
      const button = await screen.findByRole("button", { name });
      expect(button.childElementCount).toBe(0);
      expect(button.textContent).toBe("");
    }
  });
});
