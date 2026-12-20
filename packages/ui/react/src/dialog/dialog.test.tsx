import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  DialogClose as DialogClosePart,
  DialogDescription as DialogDescriptionPart,
  DialogFooter as DialogFooterPart,
  DialogHeader as DialogHeaderPart,
  DialogRoot,
  DialogTitle as DialogTitlePart,
  DialogTrigger as DialogTriggerPart,
} from "@kimak/headless-react";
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
  useDialog,
} from "./index.js";

function Example(props: { showCloseButton?: boolean; closeLabel?: string; defaultOpen?: boolean }) {
  const { showCloseButton, closeLabel, defaultOpen } = props;
  return (
    <Dialog defaultOpen={defaultOpen}>
      <DialogTrigger>Edit profile</DialogTrigger>
      <DialogContent showCloseButton={showCloseButton} closeLabel={closeLabel} className="panel">
        <DialogHeader>
          <DialogTitle>Profile</DialogTitle>
          <DialogDescription>Change your name.</DialogDescription>
        </DialogHeader>
        <input aria-label="Name" />
        <DialogFooter>
          <DialogClose>Cancel</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const open = async (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByText("Edit profile"));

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
    expect(DialogTrigger).toBe(DialogTriggerPart);
    expect(DialogHeader).toBe(DialogHeaderPart);
    expect(DialogFooter).toBe(DialogFooterPart);
    expect(DialogTitle).toBe(DialogTitlePart);
    expect(DialogDescription).toBe(DialogDescriptionPart);
    expect(DialogClose).toBe(DialogClosePart);
  });

  it("bundles the portal, the overlay, and the content", async () => {
    const user = userEvent.setup();
    const { container } = render(<Example />);
    await open(user);

    const content = screen.getByRole("dialog", { name: "Profile" });
    expect(content).toHaveAccessibleDescription("Change your name.");
    expect(content).toHaveClass("panel");
    expect(container.contains(content)).toBe(false);
    expect(content.parentElement).toBe(document.body);
    const overlay = document.querySelector('[data-slot="overlay"]');
    expect(overlay?.parentElement).toBe(document.body);
    expect(overlay).toHaveAttribute("data-state", "open");
  });

  it("renders no overlay while the dialog is not modal", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Dialog modal={false}>
          <DialogTrigger>Edit profile</DialogTrigger>
          <DialogContent aria-label="Profile" />
        </Dialog>
        <button type="button">Outside</button>
      </>,
    );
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
    render(<Example />);
    await open(user);

    const content = screen.getByRole("dialog");
    const corner = screen.getByRole("button", { name: "Close" });
    expect(corner).toHaveAttribute("data-slot", "close");
    expect(corner).toBeEmptyDOMElement();
    expect(content.lastElementChild).toBe(corner);

    await user.click(corner);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByText("Edit profile")).toHaveFocus();
  });

  it("names the close button with closeLabel", async () => {
    const user = userEvent.setup();
    render(<Example closeLabel="Dismiss" />);
    await open(user);
    expect(screen.getByRole("button", { name: "Dismiss" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
  });

  it("omits the close button with showCloseButton={false}", async () => {
    const user = userEvent.setup();
    render(<Example showCloseButton={false} />);
    await open(user);
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
  });

  it("renders the header and the footer as layout parts around the content's body", async () => {
    const user = userEvent.setup();
    render(<Example />);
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
    function Confirm() {
      const dialog = useDialog();
      return (
        <button type="button" onClick={() => dialog.setOpen(false)}>
          Confirm
        </button>
      );
    }
    render(
      <Dialog>
        <Dialog.Trigger>Edit profile</Dialog.Trigger>
        <Dialog.Content showCloseButton={false} aria-label="Confirm">
          <Confirm />
        </Dialog.Content>
      </Dialog>,
    );
    await open(user);
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("forwards attributes to the overlay through overlayProps", async () => {
    const user = userEvent.setup();
    render(
      <Dialog>
        <DialogTrigger>Edit profile</DialogTrigger>
        <DialogContent aria-label="Overlay" overlayProps={{ className: "backdrop" }} />
      </Dialog>,
    );
    await open(user);
    expect(document.querySelector('[data-slot="overlay"]')).toHaveClass("backdrop");
  });

  it("exposes look-only content attrs", () => {
    expect(dialogContentAttrs()).toEqual({ "data-scope": "dialog", "data-slot": "content" });
  });
});
