import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  ButtonIndicator,
  ButtonRoot,
  PopoverClose as PopoverClosePart,
  PopoverDescription as PopoverDescriptionPart,
  PopoverRoot,
  PopoverTitle as PopoverTitlePart,
  PopoverTrigger as PopoverTriggerPart,
} from "@kimak/headless-react";
import { Button } from "../button/index.js";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  popoverContentAttrs,
  usePopover,
} from "./index.js";

function Choice({ label }: { label: string }) {
  const popover = usePopover();
  return (
    <button type="button" onClick={() => popover.setOpen(false)}>
      {label}
    </button>
  );
}

describe("Popover sugar", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Popover.Root).toBe(PopoverRoot);
    expect(Popover.Trigger).toBe(PopoverTrigger);
    expect(Popover.Content).toBe(PopoverContent);
    expect(Popover.Title).toBe(PopoverTitle);
    expect(Popover.Description).toBe(PopoverDescription);
    expect(Popover.Close).toBe(PopoverClose);
    expect(PopoverTrigger).toBe(PopoverTriggerPart);
    expect(PopoverTitle).toBe(PopoverTitlePart);
    expect(PopoverDescription).toBe(PopoverDescriptionPart);
    expect(PopoverClose).toBe(PopoverClosePart);
    expect(Button.Root).toBe(ButtonRoot);
    expect(Button.Indicator).toBe(ButtonIndicator);
  });

  it("assembles a popover from the flat parts", async () => {
    const user = userEvent.setup();
    render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent positionerProps={{ className: "layer" }}>
          <PopoverTitle>Library</PopoverTitle>
          <PopoverDescription>Pick an icon set.</PopoverDescription>
          <PopoverClose>Done</PopoverClose>
        </PopoverContent>
      </Popover>,
    );
    await user.click(screen.getByRole("button", { name: "Open" }));
    const content = screen.getByRole("dialog", { name: "Library" });
    expect(content).toHaveAccessibleDescription("Pick an icon set.");
    expect(content.parentElement).toHaveClass("layer");
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("portals positioner and content to document.body", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Popover>
        <Popover.Trigger>Open</Popover.Trigger>
        <Popover.Content>
          <Popover.Title>Library</Popover.Title>
          <Choice label="Tabler" />
        </Popover.Content>
      </Popover>,
    );
    await user.click(screen.getByRole("button", { name: "Open" }));
    const content = screen.getByRole("dialog", { name: "Library" });
    expect(container.contains(content)).toBe(false);
    expect(content.parentElement).toHaveAttribute("data-slot", "positioner");
    expect(content.parentElement?.parentElement).toBe(document.body);
  });

  it("renders inline when portalled is false and closes through usePopover", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Popover>
        <Popover.Trigger>Open</Popover.Trigger>
        <Popover.Content portalled={false}>
          <Choice label="Tabler" />
        </Popover.Content>
      </Popover>,
    );
    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(container.contains(screen.getByRole("dialog"))).toBe(true);
    await user.click(screen.getByRole("button", { name: "Tabler" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "Open" })).toHaveFocus();
  });

  it("exposes look-only content attrs", () => {
    expect(popoverContentAttrs()).toEqual({ "data-scope": "popover", "data-slot": "content" });
  });
});
