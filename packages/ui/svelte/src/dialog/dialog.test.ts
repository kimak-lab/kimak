import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import {
  DialogRoot,
  DialogClose as HeadlessClose,
  DialogDescription as HeadlessDescription,
  DialogFooter as HeadlessFooter,
  DialogHeader as HeadlessHeader,
  DialogTitle as HeadlessTitle,
  DialogTrigger as HeadlessTrigger,
} from "@kimak/headless-svelte";
import { describe, expect, it, vi } from "vitest";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  dialogContentAttrs,
} from "./index.js";
import Controlled from "./__fixtures__/controlled.svelte";
import Fixture from "./__fixtures__/dialog.svelte";
import NonModal from "./__fixtures__/non-modal.svelte";
import OverlayProps from "./__fixtures__/overlay-props.svelte";
import UseDialog from "./__fixtures__/use-dialog.svelte";

type User = ReturnType<typeof userEvent.setup>;

/** The effects start a tick after the content mounts, so focus arrives a moment after the click. */
async function open(user: User) {
  await user.click(screen.getByText("Edit profile"));
  await waitFor(() =>
    expect(screen.getByRole("dialog")).toContainElement(document.activeElement as HTMLElement),
  );
}

describe("Dialog sugar", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Dialog.Root).toBe(DialogRoot);
    expect(Dialog.Trigger).toBe(DialogTrigger);
    expect(Dialog.Content).toBe(DialogContent);
    expect(Dialog.Header).toBe(DialogHeader);
    expect(Dialog.Footer).toBe(DialogFooter);
    expect(Dialog.Title).toBe(DialogTitle);
    expect(Dialog.Description).toBe(DialogDescription);
    expect(Dialog.Close).toBe(DialogClose);
    expect(DialogTrigger).toBe(HeadlessTrigger);
    expect(DialogHeader).toBe(HeadlessHeader);
    expect(DialogFooter).toBe(HeadlessFooter);
    expect(DialogTitle).toBe(HeadlessTitle);
    expect(DialogDescription).toBe(HeadlessDescription);
    expect(DialogClose).toBe(HeadlessClose);
  });

  it("bundles the portal, the overlay, and the content", async () => {
    const user = userEvent.setup();
    const { container } = render(Fixture);
    await open(user);

    const content = screen.getByRole("dialog", { name: "Profile" });
    expect(content).toHaveAccessibleDescription("Change your name.");
    expect(content).toHaveClass("panel");
    expect(container.contains(content)).toBe(false);
    // The Svelte portal host is a `display: contents` wrapper appended to body.
    expect(content.parentElement?.parentElement).toBe(document.body);
    const overlay = document.querySelector('[data-slot="overlay"]');
    expect(overlay?.parentElement).toBe(content.parentElement);
    expect(overlay).toHaveAttribute("data-state", "open");
  });

  it("renders no overlay while the dialog is not modal", async () => {
    const user = userEvent.setup();
    render(NonModal);
    const onOutsideClick = vi.fn();
    const outside = screen.getByRole("button", { name: "Outside" });
    outside.addEventListener("click", onOutsideClick);

    await open(user);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(document.querySelector('[data-slot="overlay"]')).toBeNull();

    // The page behind is usable: the press closes the dialog and reaches the element.
    await user.click(outside);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onOutsideClick).toHaveBeenCalledTimes(1);
  });

  it("renders an empty close button after the children, named by closeLabel", async () => {
    const user = userEvent.setup();
    render(Fixture);
    await open(user);

    const content = screen.getByRole("dialog");
    const corner = screen.getByRole("button", { name: "Close" });
    expect(corner).toHaveAttribute("data-slot", "close");
    // Svelte leaves a zero-length text node in an element without children. CSS `:empty`, which
    // the recipe keys the drawn cross on, ignores it (jsdom's does not).
    expect(corner.childElementCount).toBe(0);
    expect(corner.textContent).toBe("");
    expect(content.lastElementChild).toBe(corner);

    await user.click(corner);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByText("Edit profile")).toHaveFocus();
  });

  it("names the close button with closeLabel", async () => {
    const user = userEvent.setup();
    render(Fixture, { closeLabel: "Dismiss" });
    await open(user);
    expect(screen.getByRole("button", { name: "Dismiss" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
  });

  it("omits the close button with showCloseButton={false}", async () => {
    const user = userEvent.setup();
    render(Fixture, { showCloseButton: false });
    await open(user);
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
  });

  it("renders the header and the footer as layout parts around the content's body", async () => {
    const user = userEvent.setup();
    render(Fixture);
    await open(user);
    const content = screen.getByRole("dialog");
    const header = content.querySelector('[data-slot="header"]');
    const footer = content.querySelector('[data-slot="footer"]');
    expect(header).toContainElement(screen.getByRole("heading", { name: "Profile" }));
    expect(footer).toContainElement(screen.getByRole("button", { name: "Cancel" }));
    expect(header).toHaveAttribute("data-scope", "dialog");
  });

  it("closes through useDialog", async () => {
    const user = userEvent.setup();
    render(UseDialog);
    await open(user);
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("forwards attributes to the overlay through overlayProps", async () => {
    const user = userEvent.setup();
    render(OverlayProps);
    await open(user);
    expect(document.querySelector('[data-slot="overlay"]')).toHaveClass("backdrop");
  });

  it("exposes look-only content attrs", () => {
    expect(dialogContentAttrs()).toEqual({ "data-scope": "dialog", "data-slot": "content" });
  });

  it("follows bind:open through the sugar root and forwards content attributes", async () => {
    const user = userEvent.setup();
    render(Controlled);
    await open(user);
    expect(screen.getByTestId("state")).toHaveTextContent("open");
    expect(screen.getByRole("dialog")).toHaveAttribute("data-testid", "content");
    await user.keyboard("{Escape}");
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Open from outside" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
