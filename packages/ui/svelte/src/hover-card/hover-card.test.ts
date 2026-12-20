import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { HoverCardRoot, HoverCardTrigger as HoverCardTriggerPart } from "@kimak/headless-svelte";
import { tick } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Bound from "./__fixtures__/bound.svelte";
import Fixture from "./__fixtures__/hover-card.svelte";
import InPlace from "./__fixtures__/in-place.svelte";
import StatusExample from "./__fixtures__/status-example.svelte";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./index.js";

const content = () => document.querySelector<HTMLElement>('[data-slot="content"]');
const trigger = () => screen.getByRole("link", { name: "Ada Lovelace" });

/** Lets Svelte flush what a change caused. Microtasks only: it works under fake timers. */
async function settle() {
  for (let round = 0; round < 3; round += 1) {
    await tick();
    await Promise.resolve();
  }
}

/** A user whose waits advance the fake timers, so the delays run on a clock the test controls. */
const setup = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

describe("HoverCard sugar", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  it("exposes each part as a flat export and a namespace member", () => {
    expect(HoverCard.Root).toBe(HoverCardRoot);
    expect(HoverCard.Trigger).toBe(HoverCardTrigger);
    expect(HoverCard.Content).toBe(HoverCardContent);
    expect(HoverCardTrigger).toBe(HoverCardTriggerPart);
    expect(HoverCardRoot).not.toHaveProperty("Trigger");
  });

  it("bundles the portal, the positioner, and the content, without an arrow", async () => {
    const user = setup();
    render(Fixture);
    expect(content()).toBeNull();
    await user.hover(trigger());
    await settle();

    const card = content() as HTMLElement;
    expect(screen.getByTestId("host").contains(card)).toBe(false);
    expect(card).toHaveTextContent("Mathematician");
    expect(card).not.toHaveAttribute("role");
    expect(card.parentElement).toHaveAttribute("data-slot", "positioner");
    // Svelte portal host is a `display: contents` wrapper appended to body.
    expect(card.parentElement?.parentElement?.parentElement).toBe(document.body);
    expect(card.querySelector('[data-slot="arrow"]')).toBeNull();
  });

  it("renders the card in place with portalled false", async () => {
    const user = setup();
    render(InPlace);
    await user.hover(trigger());
    await settle();

    const card = content() as HTMLElement;
    expect(screen.getByTestId("host")).toContainElement(card);
    expect(card.parentElement).toHaveAttribute("data-slot", "positioner");
    expect(card.parentElement?.previousElementSibling).toBe(trigger());

    // The card follows the trigger in the document, so Tab goes into it and keeps it open.
    await user.tab();
    expect(trigger()).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("link", { name: "Notes" })).toHaveFocus();
    expect(content()).not.toBeNull();
  });

  it("renders an arrow with showArrow", async () => {
    const user = setup();
    render(Fixture, { contentProps: { showArrow: true } });
    await user.hover(trigger());
    await settle();
    expect((content() as HTMLElement).querySelector('[data-slot="arrow"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("renders into the container option", async () => {
    const user = setup();
    const target = document.createElement("div");
    document.body.append(target);
    render(Fixture, { contentProps: { container: target } });
    await user.hover(trigger());
    await settle();
    expect(target).toContainElement(content());
  });

  it("forwards host attributes to the content and to the trigger", async () => {
    const user = setup();
    render(Fixture, {
      triggerProps: { class: "trigger", "data-testid": "trigger" },
      contentProps: { class: "card", "data-testid": "card", "data-size": "sm" },
    });
    await user.hover(screen.getByTestId("trigger"));
    await settle();
    const card = screen.getByTestId("card");
    expect(card).toHaveClass("card");
    expect(card).toHaveAttribute("data-size", "sm");
    expect(card).toHaveAttribute("data-slot", "content");
    expect(card).toHaveAttribute("data-scope", "hover-card");
    expect(screen.getByTestId("trigger")).toHaveClass("trigger");
    expect(screen.getByTestId("trigger")).toHaveAttribute("href", "#ada");
  });

  it("keeps the content mounted while closed with forceMount", async () => {
    render(Fixture, { rootProps: { openDelay: 700 }, contentProps: { forceMount: true } });
    await settle();
    expect(content()).toHaveAttribute("data-state", "closed");
  });

  it("passes side, align, and sideOffset from the root to the content", async () => {
    render(Fixture, {
      rootProps: { defaultOpen: true, side: "right", align: "end", sideOffset: 12 },
    });
    await settle();
    expect(content()).toHaveAttribute("data-side", "right");
    expect(content()).toHaveAttribute("data-align", "end");
  });

  it("closes through useHoverCard state on Escape", async () => {
    const user = setup();
    render(StatusExample);
    await settle();
    expect(screen.getByTestId("status")).toHaveTextContent("open");
    await user.keyboard("{Escape}");
    await settle();
    expect(screen.getByTestId("status")).toHaveTextContent("closed");
    expect(content()).toBeNull();
  });

  it("follows bind:open through the sugar root", async () => {
    const user = setup();
    render(Bound);
    await user.hover(trigger());
    await settle();
    expect(screen.getByTestId("content")).toBeInTheDocument();
    expect(screen.getByTestId("state")).toHaveTextContent("open");
    await user.keyboard("{Escape}");
    await settle();
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    expect(content()).toBeNull();

    await user.click(screen.getByRole("button", { name: "Open from outside" }));
    await settle();
    expect(content()).not.toBeNull();
  });
});
