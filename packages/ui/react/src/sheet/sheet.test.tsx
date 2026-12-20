import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  SheetClose as SheetClosePart,
  SheetDescription as SheetDescriptionPart,
  SheetFooter as SheetFooterPart,
  SheetHeader as SheetHeaderPart,
  SheetRoot,
  SheetTitle as SheetTitlePart,
  SheetTrigger as SheetTriggerPart,
} from "@kimak/headless-react";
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
  useSheet,
  type SheetContentProps,
} from "./index.js";

function Example(
  props: Pick<SheetContentProps, "side" | "showCloseButton" | "closeLabel"> & {
    defaultOpen?: boolean;
  },
) {
  const { defaultOpen, ...contentProps } = props;
  return (
    <Sheet defaultOpen={defaultOpen}>
      <SheetTrigger>Open filters</SheetTrigger>
      <SheetContent className="panel" {...contentProps}>
        <SheetHeader>
          <SheetTitle>Filters</SheetTitle>
          <SheetDescription>Narrow the results.</SheetDescription>
        </SheetHeader>
        <input aria-label="Query" />
        <SheetFooter>
          <SheetClose>Done</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

const open = async (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByText("Open filters"));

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
    const { container } = render(<Example />);
    await open(user);

    const content = screen.getByRole("dialog", { name: "Filters" });
    expect(content).toHaveAccessibleDescription("Narrow the results.");
    expect(content).toHaveClass("panel");
    expect(content).toHaveAttribute("data-scope", "sheet");
    expect(container.contains(content)).toBe(false);
    expect(content.parentElement).toBe(document.body);
    const overlay = document.querySelector('[data-slot="overlay"]');
    expect(overlay?.parentElement).toBe(document.body);
    expect(overlay).toHaveAttribute("data-state", "open");
  });

  it("writes data-side on the content and defaults it to right", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await open(user);
    expect(screen.getByRole("dialog")).toHaveAttribute("data-side", "right");
  });

  it.each(sheetSides)("writes data-side=%s on the content", async (side) => {
    const user = userEvent.setup();
    render(<Example side={side} />);
    await open(user);
    expect(screen.getByRole("dialog")).toHaveAttribute("data-side", side);
  });

  it("lets a data-side attribute passed directly win over side", async () => {
    const user = userEvent.setup();
    render(
      <Sheet>
        <SheetTrigger>Open filters</SheetTrigger>
        <SheetContent side="left" data-side="top" aria-label="Filters" />
      </Sheet>,
    );
    await open(user);
    expect(screen.getByRole("dialog")).toHaveAttribute("data-side", "top");
  });

  it("renders no overlay while the sheet is not modal", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Sheet modal={false}>
          <SheetTrigger>Open filters</SheetTrigger>
          <SheetContent aria-label="Filters" />
        </Sheet>
        <button type="button">Outside</button>
      </>,
    );
    const onOutsideClick = vi.fn();
    const outside = screen.getByRole("button", { name: "Outside" });
    outside.addEventListener("click", onOutsideClick);

    await open(user);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(document.querySelector('[data-slot="overlay"]')).toBeNull();

    // The page behind is usable: the press closes the sheet and reaches the element.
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
    expect(screen.getByText("Open filters")).toHaveFocus();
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
    expect(screen.getByRole("button", { name: "Done" })).toBeInTheDocument();
  });

  it("renders the header and the footer as layout parts around the content's body", async () => {
    const user = userEvent.setup();
    render(<Example />);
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
    function Apply() {
      const sheet = useSheet();
      return (
        <button type="button" onClick={() => sheet.setOpen(false)}>
          Apply
        </button>
      );
    }
    render(
      <Sheet>
        <Sheet.Trigger>Open filters</Sheet.Trigger>
        <Sheet.Content showCloseButton={false} aria-label="Apply">
          <Apply />
        </Sheet.Content>
      </Sheet>,
    );
    await open(user);
    await user.click(screen.getByRole("button", { name: "Apply" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("forwards attributes to the overlay through overlayProps", async () => {
    const user = userEvent.setup();
    render(
      <Sheet>
        <SheetTrigger>Open filters</SheetTrigger>
        <SheetContent aria-label="Overlay" overlayProps={{ className: "backdrop" }} />
      </Sheet>,
    );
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
});
