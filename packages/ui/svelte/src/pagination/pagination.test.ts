import { expectNoAxeViolations } from "@kimak/test-utils";
import { render, screen, within } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import Link from "./__fixtures__/link.svelte";
import Pages from "./__fixtures__/pages.svelte";
import {
  PaginationNext,
  getPaginationRange,
  paginationLinkAriaAttrs,
  paginationLinkAttrs,
} from "./index.js";

describe("Pagination", () => {
  it("renders a nav named Pagination around a list", () => {
    render(Pages);
    const nav = screen.getByRole("navigation", { name: "Pagination" });
    expect(nav).toHaveAttribute("data-scope", "pagination");
    expect(nav).toHaveAttribute("data-slot", "root");
    const list = within(nav).getByRole("list");
    expect(list.tagName).toBe("UL");
    expect(list).toHaveAttribute("data-slot", "content");
    expect(within(list).getAllByRole("listitem")[0]).toHaveAttribute("data-slot", "item");
  });

  it('marks the active link with aria-current="page" and data-active', () => {
    render(Pages);
    const current = screen.getByRole("link", { name: "5" });
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current).toHaveAttribute("data-active", "");
    expect(current).toHaveAttribute("data-slot", "link");
    const other = screen.getByRole("link", { name: "4" });
    expect(other).not.toHaveAttribute("aria-current");
    expect(other).not.toHaveAttribute("data-active");
  });

  it("renders previous and next with default text", () => {
    render(Pages);
    const previous = screen.getByRole("link", { name: "Previous" });
    expect(previous).toHaveAttribute("href", "?page=4");
    expect(previous).toHaveAttribute("data-slot", "previous");
    const next = screen.getByRole("link", { name: "Next" });
    expect(next).toHaveAttribute("href", "?page=6");
    expect(next).toHaveAttribute("data-slot", "next");
  });

  it("renders a disabled link without href, as an unavailable link", () => {
    render(Pages, { page: 1 });
    const previous = screen.getByRole("link", { name: "Previous" });
    expect(previous).not.toHaveAttribute("href");
    expect(previous).toHaveAttribute("aria-disabled", "true");
    expect(previous).toHaveAttribute("data-disabled", "");
    expect(screen.getByRole("link", { name: "Next" })).not.toHaveAttribute("aria-disabled");
  });

  it("drops composition while disabled", () => {
    render(PaginationNext, { as: "button", href: "/page/3", disabled: true });
    const next = screen.getByRole("link", { name: "Next" });
    expect(next.tagName).toBe("A");
    expect(next).not.toHaveAttribute("href");
    expect(next).toHaveAttribute("aria-disabled", "true");
  });

  it("hides the ellipsis from assistive technology", () => {
    render(Pages);
    const ellipsis = screen.getByTestId("start-ellipsis");
    expect(ellipsis.tagName).toBe("SPAN");
    expect(ellipsis).toHaveAttribute("aria-hidden", "true");
    expect(ellipsis).toHaveAttribute("data-slot", "ellipsis");
    // No content, so the recipe draws its glyph.
    expect(ellipsis.textContent).toBe("");
    expect(ellipsis.childElementCount).toBe(0);
  });

  it("forwards host attributes and class", () => {
    render(Link, {
      props: { href: "?page=2", class: "tabular-nums", title: "Page 2", target: "_self" },
    });
    const link = screen.getByRole("link", { name: "2" });
    expect(link).toHaveClass("tabular-nums");
    expect(link).toHaveAttribute("title", "Page 2");
    expect(link).toHaveAttribute("target", "_self");
  });

  it("lets a consumer data-* attribute win", () => {
    render(Link, { href: "?page=2", active: true, "data-active": "custom" });
    expect(screen.getByRole("link", { name: "2" })).toHaveAttribute("data-active", "custom");
  });

  it("renders a link as another element", () => {
    render(Link, { as: "button", type: "button", active: true });
    const button = screen.getByRole("button", { name: "2" });
    expect(button).toHaveAttribute("aria-current", "page");
    expect(button).toHaveAttribute("data-slot", "link");
  });

  it("renders the pages of getPaginationRange", () => {
    render(Pages, { page: 5, pageCount: 10 });
    const names = screen
      .getAllByRole("link")
      .map((link) => link.textContent)
      .filter((name) => name !== "Previous" && name !== "Next");
    expect(names).toEqual(["1", "4", "5", "6", "10"]);
    expect(screen.getByTestId("start-ellipsis")).toBeInTheDocument();
    expect(screen.getByTestId("end-ellipsis")).toBeInTheDocument();
  });

  it("has no axe violations", async () => {
    const { container } = render(Pages, { page: 1 });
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
