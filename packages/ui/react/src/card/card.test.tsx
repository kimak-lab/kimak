import { expectNoAxeViolations } from "@kimak/test-utils";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  cardAttrs,
  cardFooterAttrs,
  cardSizes,
} from "./index.js";

function renderCard() {
  return render(
    <Card data-testid="root">
      <CardHeader data-testid="header">
        <CardTitle data-testid="title">Team</CardTitle>
        <CardDescription data-testid="description">Invite people.</CardDescription>
        <CardAction data-testid="action">
          <button type="button">Invite</button>
        </CardAction>
      </CardHeader>
      <CardContent data-testid="content">Three members</CardContent>
      <CardFooter data-testid="footer">Updated today</CardFooter>
    </Card>,
  );
}

describe("Card", () => {
  it("renders every part as a div with the card anatomy", () => {
    renderCard();
    for (const slot of ["root", "header", "title", "description", "action", "content", "footer"]) {
      const part = screen.getByTestId(slot);
      expect(part.tagName).toBe("DIV");
      expect(part).toHaveAttribute("data-scope", "card");
      expect(part).toHaveAttribute("data-slot", slot);
      expect(part).not.toHaveAttribute("role");
    }
    expect(screen.getByTestId("root")).not.toHaveAttribute("data-size");
    expect(screen.queryByRole("heading")).toBeNull();
  });

  it.each(cardSizes)("writes the %s size as data-size", (size) => {
    render(<Card data-testid="root" size={size} />);
    expect(screen.getByTestId("root")).toHaveAttribute("data-size", size);
  });

  it("forwards host attributes and class", () => {
    render(
      <Card data-testid="root" id="team" title="Team card" className="w-80">
        <CardTitle data-testid="title" className="text-lg">
          Team
        </CardTitle>
      </Card>,
    );
    const root = screen.getByTestId("root");
    expect(root).toHaveAttribute("id", "team");
    expect(root).toHaveAttribute("title", "Team card");
    expect(root).toHaveClass("w-80");
    expect(screen.getByTestId("title")).toHaveClass("text-lg");
  });

  it("lets a consumer data-* attribute win", () => {
    render(
      <Card data-testid="root" size="md" data-size="sm">
        <CardContent data-testid="content" data-slot="body" />
      </Card>,
    );
    expect(screen.getByTestId("root")).toHaveAttribute("data-size", "sm");
    expect(screen.getByTestId("content")).toHaveAttribute("data-slot", "body");
  });

  it("renders the title as a heading of the chosen level", () => {
    render(
      <Card>
        <CardTitle render={<h3 />}>Team</CardTitle>
      </Card>,
    );
    const heading = screen.getByRole("heading", { level: 3, name: "Team" });
    expect(heading).toHaveAttribute("data-scope", "card");
    expect(heading).toHaveAttribute("data-slot", "title");
  });

  it("renders as another element", () => {
    render(
      <Card render={<section aria-labelledby="team-title" />}>
        <CardHeader>
          <CardTitle id="team-title" render={<h2 />}>
            Team
          </CardTitle>
        </CardHeader>
      </Card>,
    );
    const region = screen.getByRole("region", { name: "Team" });
    expect(region.tagName).toBe("SECTION");
    expect(region).toHaveAttribute("data-scope", "card");
    expect(region).toHaveAttribute("data-slot", "root");
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <main>
        <h1>Settings</h1>
        <Card>
          <CardHeader>
            <CardTitle render={<h2 />}>Team</CardTitle>
            <CardDescription>Invite people.</CardDescription>
            <CardAction>
              <button type="button">Invite</button>
            </CardAction>
          </CardHeader>
          <CardContent>Three members</CardContent>
          <CardFooter>Updated today</CardFooter>
        </Card>
      </main>,
    );
    await expectNoAxeViolations(container);
  });
});

describe("card helpers", () => {
  it("re-exports the spec look helpers", () => {
    expect(cardAttrs({ size: "sm" })).toEqual({
      "data-scope": "card",
      "data-slot": "root",
      "data-size": "sm",
    });
    expect(cardFooterAttrs()).toEqual({ "data-scope": "card", "data-slot": "footer" });
  });
});
