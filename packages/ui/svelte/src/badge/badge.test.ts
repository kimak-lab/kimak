import { expectNoAxeViolations } from "@kimak/test-utils";
import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import A11yFixture from "./__fixtures__/badge-a11y.svelte";
import Fixture from "./__fixtures__/badge.svelte";
import { badgeAttrs, badgeVariants } from "./index.js";

describe("Badge", () => {
  it("renders a span with the badge anatomy", () => {
    render(Fixture);
    const badge = screen.getByText("New");
    expect(badge.tagName).toBe("SPAN");
    expect(badge).toHaveAttribute("data-scope", "badge");
    expect(badge).toHaveAttribute("data-slot", "root");
    expect(badge).not.toHaveAttribute("data-variant");
  });

  it.each(badgeVariants)("writes the %s variant as data-variant", (variant) => {
    render(Fixture, { variant });
    expect(screen.getByText("New")).toHaveAttribute("data-variant", variant);
  });

  it("forwards host attributes and class", () => {
    render(Fixture, { label: "Passing", id: "status", title: "Build status", class: "status" });
    const badge = screen.getByText("Passing");
    expect(badge).toHaveAttribute("id", "status");
    expect(badge).toHaveAttribute("title", "Build status");
    expect(badge).toHaveClass("status");
  });

  it("lets a consumer data-* attribute win", () => {
    render(Fixture, { variant: "secondary", "data-variant": "outline" });
    expect(screen.getByText("New")).toHaveAttribute("data-variant", "outline");
  });

  it("renders as a link", () => {
    render(Fixture, { label: "3 unread", as: "a", href: "/inbox", variant: "outline" });
    const link = screen.getByRole("link", { name: "3 unread" });
    expect(link).toHaveAttribute("href", "/inbox");
    expect(link).toHaveAttribute("data-scope", "badge");
    expect(link).toHaveAttribute("data-slot", "root");
    expect(link).toHaveAttribute("data-variant", "outline");
  });

  it("has no axe violations", async () => {
    const { container } = render(A11yFixture);
    await expectNoAxeViolations(container);
  });
});

describe("badgeAttrs", () => {
  it("re-exports the spec look helper", () => {
    expect(badgeAttrs({ variant: "secondary" })).toEqual({
      "data-scope": "badge",
      "data-slot": "root",
      "data-variant": "secondary",
    });
  });
});
