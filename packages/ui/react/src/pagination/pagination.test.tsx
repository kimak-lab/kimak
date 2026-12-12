import { expectNoAxeViolations } from "@kimak/test-utils";
import { render, screen, within } from "@testing-library/react";
import type { ComponentProps } from "react";
import { describe, expect, it } from "vitest";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  getPaginationRange,
  paginationLinkAriaAttrs,
  paginationLinkAttrs,
} from "./index.js";

/** Page 5 of 10, built from `getPaginationRange()` as an app would. */
function Pages({ page = 5, pageCount = 10 }: { page?: number; pageCount?: number }) {
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href={`?page=${page - 1}`} disabled={page === 1} />
        </PaginationItem>
        {getPaginationRange({ page, pageCount }).map((item) => (
          <PaginationItem key={item}>
            {typeof item === "number" ? (
              <PaginationLink href={`?page=${item}`} active={item === page}>
                {item}
              </PaginationLink>
            ) : (
              <PaginationEllipsis data-testid={item} />
            )}
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext href={`?page=${page + 1}`} disabled={page === pageCount} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

describe("Pagination", () => {
  it("renders a nav named Pagination around a list", () => {
    render(<Pages />);
    const nav = screen.getByRole("navigation", { name: "Pagination" });
    expect(nav).toHaveAttribute("data-scope", "pagination");
    expect(nav).toHaveAttribute("data-slot", "root");
    const list = within(nav).getByRole("list");
    expect(list.tagName).toBe("UL");
    expect(list).toHaveAttribute("data-slot", "content");
    expect(within(list).getAllByRole("listitem")[0]).toHaveAttribute("data-slot", "item");
  });

  it('marks the active link with aria-current="page" and data-active', () => {
    render(<Pages />);
    const current = screen.getByRole("link", { name: "5" });
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current).toHaveAttribute("data-active", "");
    expect(current).toHaveAttribute("data-slot", "link");
    const other = screen.getByRole("link", { name: "4" });
    expect(other).not.toHaveAttribute("aria-current");
    expect(other).not.toHaveAttribute("data-active");
  });

  it("renders previous and next with default text", () => {
    render(<Pages />);
    const previous = screen.getByRole("link", { name: "Previous" });
    expect(previous).toHaveAttribute("href", "?page=4");
    expect(previous).toHaveAttribute("data-slot", "previous");
    const next = screen.getByRole("link", { name: "Next" });
    expect(next).toHaveAttribute("href", "?page=6");
    expect(next).toHaveAttribute("data-slot", "next");
  });

  it("renders a disabled link without href, as an unavailable link", () => {
    render(<Pages page={1} />);
    const previous = screen.getByRole("link", { name: "Previous" });
    expect(previous).not.toHaveAttribute("href");
    expect(previous).toHaveAttribute("aria-disabled", "true");
    expect(previous).toHaveAttribute("data-disabled", "");
    expect(screen.getByRole("link", { name: "Next" })).not.toHaveAttribute("aria-disabled");
  });

  it("drops composition while disabled", () => {
    render(
      <PaginationNext disabled render={<a href="/page/3" data-router="" />}>
        Next
      </PaginationNext>,
    );
    const next = screen.getByRole("link", { name: "Next" });
    expect(next).not.toHaveAttribute("href");
    expect(next).not.toHaveAttribute("data-router");
    expect(next).toHaveAttribute("aria-disabled", "true");
  });

  it("hides the ellipsis from assistive technology", () => {
    render(<Pages />);
    const ellipsis = screen.getByTestId("start-ellipsis");
    expect(ellipsis.tagName).toBe("SPAN");
    expect(ellipsis).toHaveAttribute("aria-hidden", "true");
    expect(ellipsis).toHaveAttribute("data-slot", "ellipsis");
    // No content, so the recipe draws its glyph.
    expect(ellipsis.textContent).toBe("");
    expect(ellipsis.childElementCount).toBe(0);
  });

  it("forwards host attributes and class", () => {
    render(
      <PaginationLink href="?page=2" className="tabular-nums" title="Page 2" target="_self">
        2
      </PaginationLink>,
    );
    const link = screen.getByRole("link", { name: "2" });
    expect(link).toHaveClass("tabular-nums");
    expect(link).toHaveAttribute("title", "Page 2");
    expect(link).toHaveAttribute("target", "_self");
  });

  it("lets a consumer data-* attribute win", () => {
    render(
      <PaginationLink href="?page=2" active data-active="custom">
        2
      </PaginationLink>,
    );
    expect(screen.getByRole("link", { name: "2" })).toHaveAttribute("data-active", "custom");
  });

  it("renders a link as another element", () => {
    function RouterLink({ to, ...props }: ComponentProps<"a"> & { to: string }) {
      return <a href={to} data-router="" {...props} />;
    }
    render(
      <PaginationLink active render={<RouterLink to="/page/2" />}>
        2
      </PaginationLink>,
    );
    const link = screen.getByRole("link", { name: "2" });
    expect(link).toHaveAttribute("href", "/page/2");
    expect(link).toHaveAttribute("data-router");
    expect(link).toHaveAttribute("aria-current", "page");
    expect(link).toHaveAttribute("data-slot", "link");
  });

  it("renders the pages of getPaginationRange", () => {
    render(<Pages page={5} pageCount={10} />);
    const names = screen
      .getAllByRole("link")
      .map((link) => link.textContent)
      .filter((name) => name !== "Previous" && name !== "Next");
    expect(names).toEqual(["1", "4", "5", "6", "10"]);
    expect(screen.getByTestId("start-ellipsis")).toBeInTheDocument();
    expect(screen.getByTestId("end-ellipsis")).toBeInTheDocument();
  });

  it("has no axe violations", async () => {
    const { container } = render(<Pages page={1} />);
    await expectNoAxeViolations(container);
  });
});

describe("pagination helpers", () => {
  it("re-exports the spec look, ARIA, and range helpers", () => {
    expect(paginationLinkAttrs({ active: true })).toEqual({
      "data-scope": "pagination",
      "data-slot": "link",
      "data-active": "",
    });
    expect(paginationLinkAriaAttrs({ disabled: true })).toEqual({
      role: "link",
      "aria-disabled": "true",
    });
    expect(getPaginationRange({ page: 1, pageCount: 3 })).toEqual([1, 2, 3]);
  });
});
