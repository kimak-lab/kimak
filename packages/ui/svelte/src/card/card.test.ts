import { expectNoAxeViolations } from "@kimak/test-utils";
import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import A11yFixture from "./__fixtures__/card-a11y.svelte";
import Fixture from "./__fixtures__/card.svelte";
import { cardAttrs, cardFooterAttrs, cardSizes } from "./index.js";

describe("Card", () => {
  it("renders every part as a div with the card anatomy", () => {
    render(Fixture);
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
    render(Fixture, { size });
    expect(screen.getByTestId("root")).toHaveAttribute("data-size", size);
  });

  it("forwards host attributes and class", () => {
    render(Fixture, {
      id: "team",
      title: "Team card",
      class: "w-80",
      titleProps: { class: "text-lg" },
    });
    const root = screen.getByTestId("root");
    expect(root).toHaveAttribute("id", "team");
    expect(root).toHaveAttribute("title", "Team card");
    expect(root).toHaveClass("w-80");
    expect(screen.getByTestId("title")).toHaveClass("text-lg");
  });

  it("lets a consumer data-* attribute win", () => {
    render(Fixture, {
      size: "md",
      "data-size": "sm",
      contentProps: { "data-slot": "body" },
    });
    expect(screen.getByTestId("root")).toHaveAttribute("data-size", "sm");
    expect(screen.getByTestId("content")).toHaveAttribute("data-slot", "body");
  });

  it("renders the title as a heading of the chosen level", () => {
    render(Fixture, { titleProps: { as: "h3" } });
    const heading = screen.getByRole("heading", { level: 3, name: "Team" });
    expect(heading).toHaveAttribute("data-scope", "card");
    expect(heading).toHaveAttribute("data-slot", "title");
  });

  it("renders as another element", () => {
    render(Fixture, {
      as: "section",
      "aria-labelledby": "team-title",
      titleProps: { as: "h2", id: "team-title" },
    });
    const region = screen.getByRole("region", { name: "Team" });
    expect(region.tagName).toBe("SECTION");
    expect(region).toHaveAttribute("data-scope", "card");
    expect(region).toHaveAttribute("data-slot", "root");
  });

  it("has no axe violations", async () => {
    const { container } = render(A11yFixture);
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
