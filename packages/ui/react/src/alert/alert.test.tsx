import { expectNoAxeViolations } from "@kimak/test-utils";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  Alert,
  AlertDescription,
  AlertIcon,
  AlertTitle,
  alertAttrs,
  alertRoles,
  alertVariants,
} from "./index.js";

describe("Alert", () => {
  it("renders every part as a div with the alert anatomy", () => {
    render(
      <Alert data-testid="root">
        <AlertIcon data-testid="icon">
          <svg />
        </AlertIcon>
        <AlertTitle data-testid="title">Heads up</AlertTitle>
        <AlertDescription data-testid="description">You can add people later.</AlertDescription>
      </Alert>,
    );
    for (const slot of ["root", "icon", "title", "description"]) {
      const part = screen.getByTestId(slot);
      expect(part.tagName).toBe("DIV");
      expect(part).toHaveAttribute("data-scope", "alert");
      expect(part).toHaveAttribute("data-slot", slot);
    }
    expect(screen.getByTestId("root")).not.toHaveAttribute("data-variant");
  });

  it("has no role by default", () => {
    render(<Alert data-testid="root">Saved drafts are kept for 30 days.</Alert>);
    expect(screen.getByTestId("root")).not.toHaveAttribute("role");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it.each(alertRoles)("takes the %s role", (role) => {
    render(<Alert role={role}>Changes saved.</Alert>);
    expect(screen.getByRole(role)).toHaveAttribute("data-scope", "alert");
  });

  it.each(alertVariants)("writes the %s variant as data-variant", (variant) => {
    render(<Alert data-testid="root" variant={variant} />);
    expect(screen.getByTestId("root")).toHaveAttribute("data-variant", variant);
  });

  it("hides the icon from assistive technology", () => {
    render(
      <AlertIcon data-testid="icon">
        <svg />
      </AlertIcon>,
    );
    expect(screen.getByTestId("icon")).toHaveAttribute("aria-hidden", "true");
  });

  it("forwards host attributes and class", () => {
    render(
      <Alert data-testid="root" id="notice" title="Notice" className="mb-4">
        <AlertTitle data-testid="title" className="uppercase">
          Heads up
        </AlertTitle>
      </Alert>,
    );
    const root = screen.getByTestId("root");
    expect(root).toHaveAttribute("id", "notice");
    expect(root).toHaveAttribute("title", "Notice");
    expect(root).toHaveClass("mb-4");
    expect(screen.getByTestId("title")).toHaveClass("uppercase");
  });

  it("lets a consumer data-* attribute win", () => {
    render(<Alert data-testid="root" variant="default" data-variant="destructive" />);
    expect(screen.getByTestId("root")).toHaveAttribute("data-variant", "destructive");
  });

  it("renders as another element", () => {
    render(
      <Alert render={<section aria-labelledby="notice-title" />}>
        <AlertTitle id="notice-title" render={<h2 />}>
          Heads up
        </AlertTitle>
      </Alert>,
    );
    const region = screen.getByRole("region", { name: "Heads up" });
    expect(region).toHaveAttribute("data-slot", "root");
    expect(screen.getByRole("heading", { level: 2 })).toHaveAttribute("data-slot", "title");
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <div>
        <Alert>
          <AlertIcon>
            <svg />
          </AlertIcon>
          <AlertTitle>Heads up</AlertTitle>
          <AlertDescription>You can add people later.</AlertDescription>
        </Alert>
        <Alert variant="destructive" role="alert">
          <AlertTitle>Payment failed</AlertTitle>
          <AlertDescription>
            Check your card details. <a href="/billing">Open billing</a>
          </AlertDescription>
        </Alert>
        <Alert role="status">Changes saved.</Alert>
      </div>,
    );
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
