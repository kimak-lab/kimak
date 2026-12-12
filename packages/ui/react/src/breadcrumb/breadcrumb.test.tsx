import { expectNoAxeViolations } from "@kimak/test-utils";
import { render, screen, within } from "@testing-library/react";
import type { ComponentProps } from "react";
import { describe, expect, it } from "vitest";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  breadcrumbAttrs,
  breadcrumbSeparatorAttrs,
} from "./index.js";

function Trail(props: ComponentProps<typeof Breadcrumb>) {
  return (
    <Breadcrumb {...props}>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator data-testid="separator" />
        <BreadcrumbItem>
          <BreadcrumbEllipsis data-testid="ellipsis" />
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/docs/components">Components</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

describe("Breadcrumb", () => {
  it("renders a nav named Breadcrumb around an ordered list", () => {
    render(<Trail />);
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(nav).toHaveAttribute("data-scope", "breadcrumb");
    expect(nav).toHaveAttribute("data-slot", "root");
    const list = within(nav).getByRole("list");
    expect(list.tagName).toBe("OL");
    expect(list).toHaveAttribute("data-slot", "list");
    // Separators are presentational, so only the four steps count as items.
    expect(within(list).getAllByRole("listitem")).toHaveLength(4);
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("data-slot", "link");
  });

  it("lets aria-label rename the landmark", () => {
    render(<Trail aria-label="Fil d'Ariane" />);
    expect(screen.getByRole("navigation", { name: "Fil d'Ariane" })).toBeInTheDocument();
  });

  it('marks the current page with aria-current="page"', () => {
    render(<Trail />);
    const page = screen.getByText("Breadcrumb");
    expect(page.tagName).toBe("SPAN");
    expect(page).toHaveAttribute("aria-current", "page");
    expect(page).toHaveAttribute("data-slot", "page");
  });

  it("hides separators and the ellipsis from assistive technology", () => {
    render(<Trail />);
    const separator = screen.getByTestId("separator");
    expect(separator.tagName).toBe("LI");
    expect(separator).toHaveAttribute("role", "presentation");
    expect(separator).toHaveAttribute("aria-hidden", "true");
    // No content, so the recipe draws its glyph.
    expect(separator.textContent).toBe("");
    expect(separator.childElementCount).toBe(0);
    const ellipsis = screen.getByTestId("ellipsis");
    expect(ellipsis).toHaveAttribute("aria-hidden", "true");
    expect(ellipsis).toHaveAttribute("data-slot", "ellipsis");
  });

  it("keeps custom separator content", () => {
    render(
      <BreadcrumbList>
        <BreadcrumbSeparator data-testid="separator">/</BreadcrumbSeparator>
      </BreadcrumbList>,
    );
    expect(screen.getByTestId("separator")).toHaveTextContent("/");
  });

  it("forwards host attributes and class", () => {
    render(<Trail className="mb-4" id="trail" />);
    const nav = screen.getByRole("navigation");
    expect(nav).toHaveClass("mb-4");
    expect(nav).toHaveAttribute("id", "trail");
  });

  it("lets a consumer data-* attribute win", () => {
    render(
      <BreadcrumbList>
        <BreadcrumbItem data-slot="custom">Home</BreadcrumbItem>
      </BreadcrumbList>,
    );
    expect(screen.getByRole("listitem")).toHaveAttribute("data-slot", "custom");
  });

  it("renders a link and the page as another element", () => {
    function RouterLink({ to, ...props }: ComponentProps<"a"> & { to: string }) {
      return <a href={to} data-router="" {...props} />;
    }
    render(
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink render={<RouterLink to="/docs" />}>Docs</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbPage render={<a href="/docs/breadcrumb" />}>Breadcrumb</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>,
    );
    const link = screen.getByRole("link", { name: "Docs" });
    expect(link).toHaveAttribute("href", "/docs");
    expect(link).toHaveAttribute("data-router");
    expect(link).toHaveAttribute("data-slot", "link");
    const page = screen.getByRole("link", { name: "Breadcrumb" });
    expect(page).toHaveAttribute("aria-current", "page");
    expect(page).toHaveAttribute("data-slot", "page");
  });

  it("has no axe violations", async () => {
    const { container } = render(<Trail />);
    await expectNoAxeViolations(container);
  });
});

describe("breadcrumb helpers", () => {
  it("re-exports the spec look helpers", () => {
    expect(breadcrumbAttrs()).toEqual({ "data-scope": "breadcrumb", "data-slot": "root" });
    expect(breadcrumbSeparatorAttrs()).toEqual({
      "data-scope": "breadcrumb",
      "data-slot": "separator",
    });
  });
});
