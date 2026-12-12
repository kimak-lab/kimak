import { expectNoAxeViolations } from "@kimak/test-utils";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge, badgeAttrs, badgeVariants } from "./index.js";

describe("Badge", () => {
  it("renders a span with the badge anatomy", () => {
    render(<Badge>New</Badge>);
    const badge = screen.getByText("New");
    expect(badge.tagName).toBe("SPAN");
    expect(badge).toHaveAttribute("data-scope", "badge");
    expect(badge).toHaveAttribute("data-slot", "root");
    expect(badge).not.toHaveAttribute("data-variant");
  });

  it.each(badgeVariants)("writes the %s variant as data-variant", (variant) => {
    render(<Badge variant={variant}>New</Badge>);
    expect(screen.getByText("New")).toHaveAttribute("data-variant", variant);
  });

  it("forwards host attributes and class", () => {
    render(
      <Badge id="status" title="Build status" className="status">
        Passing
      </Badge>,
    );
    const badge = screen.getByText("Passing");
    expect(badge).toHaveAttribute("id", "status");
    expect(badge).toHaveAttribute("title", "Build status");
    expect(badge).toHaveClass("status");
  });

  it("lets a consumer data-* attribute win", () => {
    render(
      <Badge variant="secondary" data-variant="outline">
        New
      </Badge>,
    );
    expect(screen.getByText("New")).toHaveAttribute("data-variant", "outline");
  });

  it("renders as a link", () => {
    render(
      <Badge variant="outline" render={<a href="/inbox" />}>
        3 unread
      </Badge>,
    );
    const link = screen.getByRole("link", { name: "3 unread" });
    expect(link).toHaveAttribute("href", "/inbox");
    expect(link).toHaveAttribute("data-scope", "badge");
    expect(link).toHaveAttribute("data-slot", "root");
    expect(link).toHaveAttribute("data-variant", "outline");
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <p>
        Build <Badge variant="destructive">Failed</Badge>{" "}
        <Badge render={<a href="/inbox" />}>3 unread</Badge>
      </p>,
    );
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
