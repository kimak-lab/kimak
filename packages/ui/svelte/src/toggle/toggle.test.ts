import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { ToggleRoot as ToggleRootPart } from "@kimak/headless-svelte/toggle";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { describe, expect, it, vi } from "vitest";
import BoundToggle from "./__fixtures__/bound-toggle.svelte";
import Fixture from "./__fixtures__/toggle.svelte";
import { Toggle, toggleAttrs, ToggleRoot } from "./index.js";

const toggle = () => screen.getByRole("button", { name: "Bold" });

describe("Toggle sugar", () => {
  it("exposes the headless root as a flat export and a static member", () => {
    expect(Toggle.Root).toBe(ToggleRootPart);
    expect(ToggleRoot).toBe(ToggleRootPart);
  });

  it("renders the toggle root and toggles on click", async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();
    render(Fixture, { onPressedChange });
    expect(toggle()).toHaveAttribute("data-scope", "toggle");
    expect(toggle()).toHaveAttribute("data-slot", "root");
    await user.click(toggle());
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
    expect(onPressedChange).toHaveBeenCalledWith(true);
  });

  it("writes no look attributes by default", () => {
    render(Fixture);
    expect(toggle()).not.toHaveAttribute("data-variant");
    expect(toggle()).not.toHaveAttribute("data-size");
  });

  it("maps variant and size props to data attributes", () => {
    render(Fixture, { variant: "outline", size: "lg" });
    expect(toggle()).toHaveAttribute("data-variant", "outline");
    expect(toggle()).toHaveAttribute("data-size", "lg");
  });

  it("lets host data-* win over variant and size", () => {
    render(Fixture, {
      variant: "outline",
      size: "lg",
      "data-variant": "default",
      "data-size": "sm",
    });
    expect(toggle()).toHaveAttribute("data-variant", "default");
    expect(toggle()).toHaveAttribute("data-size", "sm");
  });

  it("forwards host attributes and refs to the root", () => {
    const ref = vi.fn();
    render(Fixture, { ref, class: "bold", "data-testid": "root" });
    expect(screen.getByTestId("root")).toBe(toggle());
    expect(toggle()).toHaveClass("bold");
    expect(ref).toHaveBeenCalledWith(toggle());
  });

  it("follows bind:pressed through the sugar root", async () => {
    const user = userEvent.setup();
    render(BoundToggle);
    // The bound variable starts undefined: the toggle starts off and a click still writes back.
    expect(screen.getByRole("status")).toHaveTextContent("undefined");
    await user.click(toggle());
    expect(screen.getByRole("status")).toHaveTextContent("true");
    await user.click(screen.getByRole("button", { name: "Release" }));
    expect(toggle()).toHaveAttribute("aria-pressed", "false");
    await user.click(toggle());
    expect(screen.getByRole("status")).toHaveTextContent("true");
  });

  it("emits anatomy selectors and look data attributes from toggleAttrs", () => {
    expect(toggleAttrs({ variant: "outline", size: "sm" })).toEqual({
      "data-scope": "toggle",
      "data-slot": "root",
      "data-variant": "outline",
      "data-size": "sm",
    });
  });

  it("has no axe violations", async () => {
    const { container } = render(Fixture, { variant: "outline", defaultPressed: true });
    await expectNoAxeViolations(container);
  });
});
