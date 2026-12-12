import { expectNoAxeViolations } from "@kimak/test-utils";
import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import A11yFixture from "./__fixtures__/alert-a11y.svelte";
import Fixture from "./__fixtures__/alert.svelte";
import { AlertIcon, alertAttrs, alertRoles, alertVariants } from "./index.js";

describe("Alert", () => {
  it("renders every part as a div with the alert anatomy", () => {
    render(Fixture);
    for (const slot of ["root", "icon", "title", "description"]) {
      const part = screen.getByTestId(slot);
      expect(part.tagName).toBe("DIV");
      expect(part).toHaveAttribute("data-scope", "alert");
      expect(part).toHaveAttribute("data-slot", slot);
    }
    expect(screen.getByTestId("root")).not.toHaveAttribute("data-variant");
  });

  it("has no role by default", () => {
    render(Fixture);
    expect(screen.getByTestId("root")).not.toHaveAttribute("role");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it.each(alertRoles)("takes the %s role", (role) => {
    render(Fixture, { role });
    expect(screen.getByRole(role)).toHaveAttribute("data-scope", "alert");
  });

  it.each(alertVariants)("writes the %s variant as data-variant", (variant) => {
    render(Fixture, { variant });
    expect(screen.getByTestId("root")).toHaveAttribute("data-variant", variant);
  });

  it("hides the icon from assistive technology", () => {
    render(AlertIcon, { "data-testid": "icon" });
    expect(screen.getByTestId("icon")).toHaveAttribute("aria-hidden", "true");
  });

  it("forwards host attributes and class", () => {
    render(Fixture, {
      id: "notice",
      title: "Notice",
      class: "mb-4",
      titleProps: { class: "uppercase" },
    });
    const root = screen.getByTestId("root");
    expect(root).toHaveAttribute("id", "notice");
    expect(root).toHaveAttribute("title", "Notice");
    expect(root).toHaveClass("mb-4");
    expect(screen.getByTestId("title")).toHaveClass("uppercase");
  });

  it("lets a consumer data-* attribute win", () => {
    render(Fixture, { variant: "default", "data-variant": "destructive" });
    expect(screen.getByTestId("root")).toHaveAttribute("data-variant", "destructive");
  });

  it("renders as another element", () => {
    render(Fixture, {
      as: "section",
      "aria-labelledby": "notice-title",
      titleProps: { as: "h2", id: "notice-title" },
    });
    const region = screen.getByRole("region", { name: "Heads up" });
    expect(region).toHaveAttribute("data-slot", "root");
    expect(screen.getByRole("heading", { level: 2 })).toHaveAttribute("data-slot", "title");
  });

  it("has no axe violations", async () => {
    const { container } = render(A11yFixture);
    await expectNoAxeViolations(container);
  });
});

describe("alert helpers", () => {
  it("re-exports the spec look helpers", () => {
    expect(alertAttrs({ variant: "destructive" })).toEqual({
      "data-scope": "alert",
      "data-slot": "root",
      "data-variant": "destructive",
    });
    expect(alertRoles).toEqual(["alert", "status"]);
  });
});
