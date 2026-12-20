import { act, configure, getConfig, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HoverCardRoot, HoverCardTrigger as HoverCardTriggerPart } from "@kimak/headless-react";
import { HoverCard, HoverCardContent, HoverCardTrigger, useHoverCard } from "./index.js";

function Status() {
  return <span data-testid="status">{useHoverCard().open ? "open" : "closed"}</span>;
}

const content = () => document.querySelector<HTMLElement>('[data-slot="content"]');

describe("HoverCard sugar", () => {
  const { asyncWrapper } = getConfig();

  beforeEach(() => {
    vi.useFakeTimers();
    configure({ asyncWrapper: async (callback) => await callback() });
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    configure({ asyncWrapper });
  });

  const setup = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

  it("exposes each part as a flat export and a namespace member", () => {
    expect(HoverCard.Root).toBe(HoverCardRoot);
    expect(HoverCard.Trigger).toBe(HoverCardTrigger);
    expect(HoverCard.Content).toBe(HoverCardContent);
    expect(HoverCardTrigger).toBe(HoverCardTriggerPart);
  });

  it("bundles the portal, the positioner, and the content, without an arrow", async () => {
    const user = setup();
    const { container } = render(
      <HoverCard openDelay={0}>
        <HoverCardTrigger href="#ada">Ada Lovelace</HoverCardTrigger>
        <HoverCardContent>Mathematician</HoverCardContent>
      </HoverCard>,
    );
    expect(content()).toBeNull();
    await user.hover(screen.getByRole("link", { name: "Ada Lovelace" }));

    const card = content() as HTMLElement;
    expect(container.contains(card)).toBe(false);
    expect(card).toHaveTextContent("Mathematician");
    expect(card).not.toHaveAttribute("role");
    expect(card.parentElement).toHaveAttribute("data-slot", "positioner");
    expect(card.parentElement?.parentElement).toBe(document.body);
    expect(card.querySelector('[data-slot="arrow"]')).toBeNull();
  });

  it("renders the card in place with portalled false", async () => {
    const user = setup();
    const { container } = render(
      <HoverCard openDelay={0}>
        <HoverCardTrigger href="#ada">Ada Lovelace</HoverCardTrigger>
        <HoverCardContent portalled={false}>
          <a href="#notes">Notes</a>
        </HoverCardContent>
      </HoverCard>,
    );
    await user.hover(screen.getByRole("link", { name: "Ada Lovelace" }));

    const card = content() as HTMLElement;
    expect(container).toContainElement(card);
    expect(card.parentElement).toHaveAttribute("data-slot", "positioner");
    expect(card.parentElement?.parentElement).toBe(container);
    expect(card.parentElement?.previousElementSibling).toBe(
      screen.getByRole("link", { name: "Ada Lovelace" }),
    );

    // The card follows the trigger in the document, so Tab goes into it and keeps it open.
    await user.tab();
    expect(screen.getByRole("link", { name: "Ada Lovelace" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("link", { name: "Notes" })).toHaveFocus();
    expect(content()).not.toBeNull();
  });

  it("renders an arrow with showArrow", async () => {
    const user = setup();
    render(
      <HoverCard openDelay={0}>
        <HoverCardTrigger href="#ada">Ada Lovelace</HoverCardTrigger>
        <HoverCardContent showArrow>Mathematician</HoverCardContent>
      </HoverCard>,
    );
    await user.hover(screen.getByRole("link", { name: "Ada Lovelace" }));
    expect((content() as HTMLElement).querySelector('[data-slot="arrow"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("renders into the container option", async () => {
    const user = setup();
    const target = document.createElement("div");
    document.body.append(target);
    render(
      <HoverCard openDelay={0}>
        <HoverCardTrigger href="#ada">Ada Lovelace</HoverCardTrigger>
        <HoverCardContent container={target}>Mathematician</HoverCardContent>
      </HoverCard>,
    );
    await user.hover(screen.getByRole("link", { name: "Ada Lovelace" }));
    expect(target).toContainElement(content());
  });

  it("forwards host attributes to the content and to the trigger", async () => {
    const user = setup();
    render(
      <HoverCard openDelay={0}>
        <HoverCardTrigger href="#ada" className="trigger" data-testid="trigger">
          Ada Lovelace
        </HoverCardTrigger>
        <HoverCardContent className="card" data-testid="card" data-size="sm">
          Mathematician
        </HoverCardContent>
      </HoverCard>,
    );
    await user.hover(screen.getByTestId("trigger"));
    const card = screen.getByTestId("card");
    expect(card).toHaveClass("card");
    expect(card).toHaveAttribute("data-size", "sm");
    expect(card).toHaveAttribute("data-slot", "content");
    expect(card).toHaveAttribute("data-scope", "hover-card");
    expect(screen.getByTestId("trigger")).toHaveClass("trigger");
    expect(screen.getByTestId("trigger")).toHaveAttribute("href", "#ada");
  });

  it("keeps the content mounted while closed with forceMount", () => {
    render(
      <HoverCard>
        <HoverCardTrigger href="#ada">Ada Lovelace</HoverCardTrigger>
        <HoverCardContent forceMount>Mathematician</HoverCardContent>
      </HoverCard>,
    );
    expect(content()).toHaveAttribute("data-state", "closed");
  });

  it("passes side, align, and sideOffset from the root to the content", () => {
    render(
      <HoverCard defaultOpen side="right" align="end" sideOffset={12}>
        <HoverCardTrigger href="#ada">Ada Lovelace</HoverCardTrigger>
        <HoverCardContent>Mathematician</HoverCardContent>
      </HoverCard>,
    );
    expect(content()).toHaveAttribute("data-side", "right");
    expect(content()).toHaveAttribute("data-align", "end");
  });

  it("closes through useHoverCard state on Escape", async () => {
    const user = setup();
    render(
      <HoverCard defaultOpen>
        <HoverCardTrigger href="#ada">Ada Lovelace</HoverCardTrigger>
        <HoverCardContent>Mathematician</HoverCardContent>
        <Status />
      </HoverCard>,
    );
    expect(screen.getByTestId("status")).toHaveTextContent("open");
    await act(async () => {
      await user.keyboard("{Escape}");
    });
    expect(screen.getByTestId("status")).toHaveTextContent("closed");
    expect(content()).toBeNull();
  });
});
