import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import {
  SheetClose as SheetClosePart,
  SheetDescription as SheetDescriptionPart,
  SheetFooter as SheetFooterPart,
  SheetHeader as SheetHeaderPart,
  SheetRoot,
  SheetTitle as SheetTitlePart,
  SheetTrigger as SheetTriggerPart,
} from "@kimak/headless-svelte/sheet";
import { describe, expect, it, vi } from "vitest";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  sheetContentAttrs,
  sheetSides,
} from "./index.js";
import Controlled from "./__fixtures__/controlled.svelte";
import DirectSide from "./__fixtures__/direct-side.svelte";
import Fixture from "./__fixtures__/example.svelte";
import NonModal from "./__fixtures__/non-modal.svelte";
import OverlayProps from "./__fixtures__/overlay-props.svelte";
import UseSheet from "./__fixtures__/use-sheet.svelte";

type User = ReturnType<typeof userEvent.setup>;

async function open(user: User) {
  await user.click(screen.getByText("Open filters"));
}

describe("Sheet sugar", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Sheet.Root).toBe(SheetRoot);
    expect(Sheet.Trigger).toBe(SheetTrigger);
    expect(Sheet.Content).toBe(SheetContent);
    expect(Sheet.Header).toBe(SheetHeader);
    expect(Sheet.Footer).toBe(SheetFooter);
    expect(Sheet.Title).toBe(SheetTitle);
    expect(Sheet.Description).toBe(SheetDescription);
    expect(Sheet.Close).toBe(SheetClose);
    expect(SheetTrigger).toBe(SheetTriggerPart);
    expect(SheetHeader).toBe(SheetHeaderPart);
    expect(SheetFooter).toBe(SheetFooterPart);
    expect(SheetTitle).toBe(SheetTitlePart);
    expect(SheetDescription).toBe(SheetDescriptionPart);
    expect(SheetClose).toBe(SheetClosePart);
  });

  it("bundles the portal, the overlay, and the content", async () => {
    const user = userEvent.setup();
    const { container } = render(Fixture);
    await open(user);

    const content = screen.getByRole("dialog", { name: "Filters" });
    expect(content).toHaveAccessibleDescription("Narrow the results.");
    expect(content).toHaveClass("panel");
    expect(content).toHaveAttribute("data-scope", "sheet");
    expect(container.contains(content)).toBe(false);
    // The Svelte portal host is a `display: contents` wrapper appended to body.
    expect(content.parentElement?.parentElement).toBe(document.body);
    const overlay = document.querySelector('[data-slot="overlay"]');
    expect(overlay?.parentElement).toBe(content.parentElement);
    expect(overlay).toHaveAttribute("data-state", "open");
  });

  it("writes data-side on the content and defaults it to right", async () => {
    const user = userEvent.setup();
    render(Fixture);
    await open(user);
    expect(screen.getByRole("dialog")).toHaveAttribute("data-side", "right");
  });

  it.each(sheetSides)("writes data-side=%s on the content", async (side) => {
    const user = userEvent.setup();
    render(Fixture, { side });
    await open(user);
    expect(screen.getByRole("dialog")).toHaveAttribute("data-side", side);
  });

  it("lets a data-side attribute passed directly win over side", async () => {
    const user = userEvent.setup();
    render(DirectSide);
    await open(user);
    expect(screen.getByRole("dialog")).toHaveAttribute("data-side", "top");
  });

  it("renders no overlay while the sheet is not modal", async () => {
    const user = userEvent.setup();
    render(NonModal);
    const onOutsideClick = vi.fn();
    const outside = screen.getByRole("button", { name: "Outside" });
    outside.addEventListener("click", onOutsideClick);

    await open(user);
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(document.querySelector('[data-slot="overlay"]')).toBeNull();

    // The page behind is usable: the press closes the sheet and reaches the element.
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
    expect(screen.getByText("Open filters")).toHaveFocus();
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
    expect(screen.getByRole("button", { name: "Done" })).toBeInTheDocument();
  });

  it("renders the header and the footer as layout parts around the content's body", async () => {
    const user = userEvent.setup();
    render(Fixture);
    await open(user);
    const content = screen.getByRole("dialog");
    const header = content.querySelector('[data-slot="header"]');
    const footer = content.querySelector('[data-slot="footer"]');
    expect(header).toContainElement(screen.getByRole("heading", { name: "Filters" }));
    expect(footer).toContainElement(screen.getByRole("button", { name: "Done" }));
    expect(header).toHaveAttribute("data-scope", "sheet");
  });

  it("closes through useSheet", async () => {
    const user = userEvent.setup();
    render(UseSheet);
    await open(user);
    await user.click(screen.getByRole("button", { name: "Apply" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("forwards attributes to the overlay through overlayProps", async () => {
    const user = userEvent.setup();
    render(OverlayProps);
    await open(user);
    expect(document.querySelector('[data-slot="overlay"]')).toHaveClass("backdrop");
  });

  it("exposes look-only content attrs", () => {
    expect(sheetContentAttrs()).toEqual({
      "data-scope": "sheet",
      "data-slot": "content",
      "data-side": "right",
    });
    expect(sheetContentAttrs({ side: "bottom" })["data-side"]).toBe("bottom");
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
