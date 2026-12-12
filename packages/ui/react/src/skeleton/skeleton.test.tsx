import { expectNoAxeViolations } from "@kimak/test-utils";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Skeleton, skeletonAttrs } from "./index.js";

describe("Skeleton", () => {
  it("renders a div with the skeleton anatomy", () => {
    render(<Skeleton data-testid="skeleton" />);
    const skeleton = screen.getByTestId("skeleton");
    expect(skeleton.tagName).toBe("DIV");
    expect(skeleton).toHaveAttribute("data-scope", "skeleton");
    expect(skeleton).toHaveAttribute("data-slot", "root");
  });

  it("is hidden from assistive technology", () => {
    render(<Skeleton data-testid="skeleton" />);
    const skeleton = screen.getByTestId("skeleton");
    expect(skeleton).toHaveAttribute("aria-hidden", "true");
    expect(skeleton).not.toHaveAttribute("role");
  });

  it("forwards host attributes and class", () => {
    render(<Skeleton data-testid="skeleton" id="avatar" title="Avatar" className="size-10" />);
    const skeleton = screen.getByTestId("skeleton");
    expect(skeleton).toHaveAttribute("id", "avatar");
    expect(skeleton).toHaveAttribute("title", "Avatar");
    expect(skeleton).toHaveClass("size-10");
  });

  it("lets a consumer data-* attribute win", () => {
    render(<Skeleton data-testid="skeleton" data-slot="avatar" />);
    expect(screen.getByTestId("skeleton")).toHaveAttribute("data-slot", "avatar");
  });

  it("renders as another element", () => {
    render(<Skeleton data-testid="skeleton" render={<span />} />);
    const skeleton = screen.getByTestId("skeleton");
    expect(skeleton.tagName).toBe("SPAN");
    expect(skeleton).toHaveAttribute("data-scope", "skeleton");
    expect(skeleton).toHaveAttribute("aria-hidden", "true");
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <section aria-label="Profile" aria-busy="true">
        <p>Loading profile…</p>
        <Skeleton className="size-10" />
        <Skeleton className="h-4 w-40" />
      </section>,
    );
    await expectNoAxeViolations(container);
  });
});

describe("skeleton helpers", () => {
  it("re-exports the spec anatomy helper", () => {
    expect(skeletonAttrs()).toEqual({ "data-scope": "skeleton", "data-slot": "root" });
  });
});
