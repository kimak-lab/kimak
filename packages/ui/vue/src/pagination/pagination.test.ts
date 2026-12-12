import { expectNoAxeViolations } from "@kimak/test-utils";
import { mount } from "@vue/test-utils";
import { defineComponent, h } from "vue";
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

function mountRender(render: () => ReturnType<typeof h>) {
  return mount(defineComponent({ setup: () => render }), { attachTo: document.body });
}

/** Page 5 of 10, built from `getPaginationRange()` as an app would. */
const pages = (page = 5, pageCount = 10) =>
  h(Pagination, null, () =>
    h(PaginationContent, null, () => [
      h(PaginationItem, null, () =>
        h(PaginationPrevious, { href: `?page=${page - 1}`, disabled: page === 1 }),
      ),
      ...getPaginationRange({ page, pageCount }).map((item) =>
        h(PaginationItem, { key: item }, () =>
          typeof item === "number"
            ? h(PaginationLink, { href: `?page=${item}`, active: item === page }, () => item)
            : h(PaginationEllipsis, { "data-testid": item }),
        ),
      ),
      h(PaginationItem, null, () =>
        h(PaginationNext, { href: `?page=${page + 1}`, disabled: page === pageCount }),
      ),
    ]),
  );

const bySlot = (slot: string) => document.querySelector(`[data-slot="${slot}"]`);
const linkNamed = (name: string) =>
  Array.from(document.querySelectorAll("a")).find((link) => link.textContent === name);

describe("Pagination", () => {
  it("renders a nav named Pagination around a list", () => {
    const wrapper = mountRender(() => pages());
    const nav = document.querySelector("nav");
    expect(nav).toHaveAccessibleName("Pagination");
    expect(nav).toHaveAttribute("data-scope", "pagination");
    expect(nav).toHaveAttribute("data-slot", "root");
    const list = nav?.firstElementChild;
    expect(list?.tagName).toBe("UL");
    expect(list).toHaveAttribute("data-slot", "content");
    expect(list?.firstElementChild).toHaveAttribute("data-slot", "item");
    wrapper.unmount();
  });

  it('marks the active link with aria-current="page" and data-active', () => {
    const wrapper = mountRender(() => pages());
    const current = linkNamed("5");
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current).toHaveAttribute("data-active", "");
    expect(current).toHaveAttribute("data-slot", "link");
    const other = linkNamed("4");
    expect(other).not.toHaveAttribute("aria-current");
    expect(other).not.toHaveAttribute("data-active");
    wrapper.unmount();
  });

  it("renders previous and next with default text", () => {
    const wrapper = mountRender(() => pages());
    const previous = bySlot("previous");
    expect(previous).toHaveTextContent("Previous");
    expect(previous).toHaveAttribute("href", "?page=4");
    const next = bySlot("next");
    expect(next).toHaveTextContent("Next");
    expect(next).toHaveAttribute("href", "?page=6");
    wrapper.unmount();
  });

  it("renders a disabled link without href, as an unavailable link", () => {
    const wrapper = mountRender(() => pages(1));
    const previous = bySlot("previous");
    expect(previous).not.toHaveAttribute("href");
    expect(previous).toHaveAttribute("role", "link");
    expect(previous).toHaveAttribute("aria-disabled", "true");
    expect(previous).toHaveAttribute("data-disabled", "");
    expect(bySlot("next")).not.toHaveAttribute("aria-disabled");
    wrapper.unmount();
  });

  it("drops composition while disabled", () => {
    const RouterLink = defineComponent({
      props: { to: { type: String, required: true } },
      setup(props, { slots }) {
        return () => h("a", { href: props.to, "data-router": "" }, slots.default?.());
      },
    });
    const wrapper = mountRender(() =>
      h(PaginationNext, { as: RouterLink, to: "/page/3", disabled: true }, () => "Next"),
    );
    const next = bySlot("next");
    expect(next?.tagName).toBe("A");
    expect(next).not.toHaveAttribute("href");
    expect(next).not.toHaveAttribute("to");
    expect(next).not.toHaveAttribute("data-router");
    expect(next).toHaveAttribute("aria-disabled", "true");
    wrapper.unmount();
  });

  it("hides the ellipsis from assistive technology", () => {
    const wrapper = mountRender(() => pages());
    const ellipsis = document.querySelector('[data-testid="start-ellipsis"]');
    expect(ellipsis?.tagName).toBe("SPAN");
    expect(ellipsis).toHaveAttribute("aria-hidden", "true");
    expect(ellipsis).toHaveAttribute("data-slot", "ellipsis");
    // No content, so the recipe draws its glyph.
    expect(ellipsis?.textContent).toBe("");
    expect(ellipsis?.childElementCount).toBe(0);
    wrapper.unmount();
  });

  it("forwards host attributes and class", () => {
    const wrapper = mountRender(() =>
      h(
        PaginationLink,
        { href: "?page=2", class: "tabular-nums", title: "Page 2", target: "_self" },
        () => "2",
      ),
    );
    const link = bySlot("link");
    expect(link).toHaveClass("tabular-nums");
    expect(link).toHaveAttribute("title", "Page 2");
    expect(link).toHaveAttribute("target", "_self");
    wrapper.unmount();
  });

  it("lets a consumer data-* attribute win", () => {
    const wrapper = mountRender(() =>
      h(PaginationLink, { href: "?page=2", active: true, "data-active": "custom" }, () => "2"),
    );
    expect(bySlot("link")).toHaveAttribute("data-active", "custom");
    wrapper.unmount();
  });

  it("renders a link as another element", () => {
    const RouterLink = defineComponent({
      props: { to: { type: String, required: true } },
      setup(props, { slots }) {
        return () => h("a", { href: props.to, "data-router": "" }, slots.default?.());
      },
    });
    const wrapper = mountRender(() =>
      h(PaginationLink, { as: RouterLink, to: "/page/2", active: true }, () => "2"),
    );
    const link = bySlot("link");
    expect(link).toHaveAttribute("href", "/page/2");
    expect(link).toHaveAttribute("data-router");
    expect(link).toHaveAttribute("aria-current", "page");
    wrapper.unmount();
  });

  it("renders the pages of getPaginationRange", () => {
    const wrapper = mountRender(() => pages(5, 10));
    const names = Array.from(document.querySelectorAll('[data-slot="link"]')).map(
      (link) => link.textContent,
    );
    expect(names).toEqual(["1", "4", "5", "6", "10"]);
    expect(document.querySelector('[data-testid="start-ellipsis"]')).not.toBeNull();
    expect(document.querySelector('[data-testid="end-ellipsis"]')).not.toBeNull();
    wrapper.unmount();
  });

  it("has no axe violations", async () => {
    const wrapper = mountRender(() => pages(1));
    await expectNoAxeViolations(wrapper.element.parentElement as HTMLElement);
    wrapper.unmount();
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
