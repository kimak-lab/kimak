import { expectNoAxeViolations } from "@kimak/test-utils";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Separator, separatorAriaAttrs, separatorAttrs, separatorOrientations } from "./index.js";

describe("Separator", () => {
  it("renders a div with the separator anatomy", () => {
    render(<Separator data-testid="separator" />);
    const separator = screen.getByTestId("separator");
    expect(separator.tagName).toBe("DIV");
    expect(separator).toHaveAttribute("data-scope", "separator");
    expect(separator).toHaveAttribute("data-slot", "root");
    expect(separator).toHaveAttribute("data-orientation", "horizontal");
  });

  it.each(separatorOrientations)("writes the %s orientation as data-orientation", (orientation) => {
    render(<Separator data-testid="separator" orientation={orientation} />);
    expect(screen.getByTestId("separator")).toHaveAttribute("data-orientation", orientation);
  });

  it("is decorative by default", () => {
    render(<Separator data-testid="separator" orientation="vertical" />);
    const separator = screen.getByTestId("separator");
    expect(separator).toHaveAttribute("role", "none");
    expect(separator).not.toHaveAttribute("aria-orientation");
    expect(screen.queryByRole("separator")).toBeNull();
  });

  it("is a horizontal separator without aria-orientation when not decorative", () => {
    render(<Separator decorative={false} />);
    const separator = screen.getByRole("separator");
    expect(separator).toHaveAttribute("data-orientation", "horizontal");
    expect(separator).not.toHaveAttribute("aria-orientation");
  });

  it("sets aria-orientation when vertical and not decorative", () => {
    render(<Separator decorative={false} orientation="vertical" />);
    const separator = screen.getByRole("separator");
    expect(separator).toHaveAttribute("aria-orientation", "vertical");
    expect(separator).toHaveAttribute("data-orientation", "vertical");
  });

  it("forwards host attributes and class", () => {
    render(<Separator data-testid="separator" id="divider" title="Divider" className="my-4" />);
    const separator = screen.getByTestId("separator");
    expect(separator).toHaveAttribute("id", "divider");
    expect(separator).toHaveAttribute("title", "Divider");
    expect(separator).toHaveClass("my-4");
  });

  it("lets a consumer data-* attribute win", () => {
    render(<Separator data-testid="separator" data-orientation="vertical" />);
    expect(screen.getByTestId("separator")).toHaveAttribute("data-orientation", "vertical");
  });

  it("renders as another element", () => {
    render(<Separator data-testid="separator" decorative={false} render={<hr />} />);
    const separator = screen.getByTestId("separator");
    expect(separator.tagName).toBe("HR");
    expect(separator).toHaveAttribute("role", "separator");
    expect(separator).toHaveAttribute("data-scope", "separator");
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <div>
        <p>Above</p>
        <Separator />
        <p>Below</p>
        <Separator decorative={false} />
        <Separator decorative={false} orientation="vertical" />
      </div>,
    );
    await expectNoAxeViolations(container);
  });
});

describe("separator helpers", () => {
  it("re-exports the spec look and ARIA helpers", () => {
    expect(separatorAttrs()).toEqual({
      "data-scope": "separator",
      "data-slot": "root",
      "data-orientation": "horizontal",
    });
    expect(separatorAriaAttrs({ decorative: false, orientation: "vertical" })).toEqual({
      role: "separator",
      "aria-orientation": "vertical",
    });
  });
});
