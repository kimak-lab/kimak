import { expectNoAxeViolations } from "@kimak/test-utils";
import { mount } from "@vue/test-utils";
import { defineComponent, h } from "vue";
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

function mountRender(render: () => ReturnType<typeof h>) {
  return mount(defineComponent({ setup: () => render }), { attachTo: document.body });
}

const trail = (attrs: Record<string, unknown> = {}) =>
  h(Breadcrumb, attrs, () =>
    h(BreadcrumbList, null, () => [
      h(BreadcrumbItem, null, () => h(BreadcrumbLink, { href: "/" }, () => "Home")),
      h(BreadcrumbSeparator, { "data-testid": "separator" }),
      h(BreadcrumbItem, null, () => h(BreadcrumbEllipsis, { "data-testid": "ellipsis" })),
      h(BreadcrumbSeparator),
      h(BreadcrumbItem, null, () =>
        h(BreadcrumbLink, { href: "/docs/components" }, () => "Components"),
      ),
      h(BreadcrumbSeparator),
      h(BreadcrumbItem, null, () => h(BreadcrumbPage, null, () => "Breadcrumb")),
    ]),
  );

const byTestId = (id: string) => document.querySelector(`[data-testid="${id}"]`);
const bySlot = (slot: string) => document.querySelector(`[data-slot="${slot}"]`);

describe("Breadcrumb", () => {
  it("renders a nav named Breadcrumb around an ordered list", () => {
    const wrapper = mountRender(() => trail());
    const nav = document.querySelector("nav");
    expect(nav).toHaveAccessibleName("Breadcrumb");
    expect(nav).toHaveAttribute("data-scope", "breadcrumb");
    expect(nav).toHaveAttribute("data-slot", "root");
    const list = nav?.firstElementChild;
    expect(list?.tagName).toBe("OL");
    expect(list).toHaveAttribute("data-slot", "list");
    // Separators are presentational, so only the four steps count as items.
    expect(list?.querySelectorAll('li:not([role="presentation"])')).toHaveLength(4);
    expect(document.querySelector('a[href="/"]')).toHaveAttribute("data-slot", "link");
    wrapper.unmount();
  });

  it("lets aria-label rename the landmark", () => {
    const wrapper = mountRender(() => trail({ "aria-label": "Fil d'Ariane" }));
    expect(document.querySelector("nav")).toHaveAccessibleName("Fil d'Ariane");
    wrapper.unmount();
  });

  it('marks the current page with aria-current="page"', () => {
    const wrapper = mountRender(() => trail());
    const page = bySlot("page");
    expect(page?.tagName).toBe("SPAN");
    expect(page).toHaveAttribute("aria-current", "page");
    expect(page).toHaveTextContent("Breadcrumb");
    wrapper.unmount();
  });

  it("hides separators and the ellipsis from assistive technology", () => {
    const wrapper = mountRender(() => trail());
    const separator = byTestId("separator");
    expect(separator?.tagName).toBe("LI");
    expect(separator).toHaveAttribute("role", "presentation");
    expect(separator).toHaveAttribute("aria-hidden", "true");
    // No content, so the recipe draws its glyph.
    expect(separator?.textContent).toBe("");
    expect(separator?.childElementCount).toBe(0);
    const ellipsis = byTestId("ellipsis");
    expect(ellipsis).toHaveAttribute("aria-hidden", "true");
    expect(ellipsis).toHaveAttribute("data-slot", "ellipsis");
    wrapper.unmount();
  });

  it("keeps custom separator content", () => {
    const wrapper = mountRender(() =>
      h(BreadcrumbList, null, () => h(BreadcrumbSeparator, null, () => "/")),
    );
    expect(bySlot("separator")).toHaveTextContent("/");
    wrapper.unmount();
  });

  it("forwards host attributes and class", () => {
    const wrapper = mountRender(() => trail({ class: "mb-4", id: "trail" }));
    const nav = document.querySelector("nav");
    expect(nav).toHaveClass("mb-4");
    expect(nav).toHaveAttribute("id", "trail");
    wrapper.unmount();
  });

  it("lets a consumer data-* attribute win", () => {
    const wrapper = mountRender(() =>
      h(BreadcrumbList, null, () => h(BreadcrumbItem, { "data-slot": "custom" }, () => "Home")),
    );
    expect(document.querySelector("li")).toHaveAttribute("data-slot", "custom");
    wrapper.unmount();
  });

  it("renders a link and the page as another element", () => {
    const RouterLink = defineComponent({
      props: { to: { type: String, required: true } },
      setup(props, { slots }) {
        return () => h("a", { href: props.to, "data-router": "" }, slots.default?.());
      },
    });
    const wrapper = mountRender(() =>
      h(BreadcrumbList, null, () => [
        h(BreadcrumbItem, null, () =>
          h(BreadcrumbLink, { as: RouterLink, to: "/docs" }, () => "Docs"),
        ),
        h(BreadcrumbItem, null, () =>
          h(BreadcrumbPage, { as: "a", href: "/docs/breadcrumb" }, () => "Breadcrumb"),
        ),
      ]),
    );
    const link = document.querySelector('a[href="/docs"]');
    expect(link).toHaveAttribute("data-router");
    expect(link).toHaveAttribute("data-slot", "link");
    expect(link).toHaveTextContent("Docs");
    const page = document.querySelector('a[href="/docs/breadcrumb"]');
    expect(page).toHaveAttribute("aria-current", "page");
    expect(page).toHaveAttribute("data-slot", "page");
    wrapper.unmount();
  });

  it("has no axe violations", async () => {
    const wrapper = mountRender(() => trail());
    await expectNoAxeViolations(wrapper.element.parentElement as HTMLElement);
    wrapper.unmount();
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
