import { expectNoAxeViolations } from "@kimak/test-utils";
import { mount } from "@vue/test-utils";
import { defineComponent, h } from "vue";
import { describe, expect, it } from "vitest";
import { Badge, badgeAttrs, badgeVariants } from "./index.js";

function mountRender(render: () => ReturnType<typeof h>) {
  return mount(defineComponent({ setup: () => render }), { attachTo: document.body });
}

describe("Badge", () => {
  it("renders a span with the badge anatomy", () => {
    const wrapper = mountRender(() => h(Badge, () => "New"));
    const badge = wrapper.get("[data-scope='badge']").element;
    expect(badge.tagName).toBe("SPAN");
    expect(badge).toHaveAttribute("data-slot", "root");
    expect(badge).not.toHaveAttribute("data-variant");
    expect(badge).toHaveTextContent("New");
    wrapper.unmount();
  });

  it.each(badgeVariants)("writes the %s variant as data-variant", (variant) => {
    const wrapper = mountRender(() => h(Badge, { variant }, () => "New"));
    expect(wrapper.get("[data-scope='badge']").element).toHaveAttribute("data-variant", variant);
    wrapper.unmount();
  });

  it("forwards host attributes and class", () => {
    const wrapper = mountRender(() =>
      h(Badge, { id: "status", title: "Build status", class: "status" }, () => "Passing"),
    );
    const badge = wrapper.get("[data-scope='badge']").element;
    expect(badge).toHaveAttribute("id", "status");
    expect(badge).toHaveAttribute("title", "Build status");
    expect(badge).toHaveClass("status");
    wrapper.unmount();
  });

  it("lets a consumer data-* attribute win", () => {
    const wrapper = mountRender(() =>
      h(Badge, { variant: "secondary", "data-variant": "outline" }, () => "New"),
    );
    expect(wrapper.get("[data-scope='badge']").element).toHaveAttribute("data-variant", "outline");
    wrapper.unmount();
  });

  it("renders as a link", () => {
    const wrapper = mountRender(() =>
      h(Badge, { as: "a", href: "/inbox", variant: "outline" }, () => "3 unread"),
    );
    const link = wrapper.get("[data-scope='badge']").element;
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", "/inbox");
    expect(link).toHaveAttribute("data-slot", "root");
    expect(link).toHaveAttribute("data-variant", "outline");
    expect(link).toHaveTextContent("3 unread");
    wrapper.unmount();
  });

  it("has no axe violations", async () => {
    const wrapper = mountRender(() =>
      h("p", [
        "Build ",
        h(Badge, { variant: "destructive" }, () => "Failed"),
        " ",
        h(Badge, { as: "a", href: "/inbox" }, () => "3 unread"),
      ]),
    );
    await expectNoAxeViolations(wrapper.element);
    wrapper.unmount();
  });
});

describe("badgeAttrs", () => {
  it("re-exports the spec look helper", () => {
    expect(badgeAttrs({ variant: "secondary" })).toEqual({
      "data-scope": "badge",
      "data-slot": "root",
      "data-variant": "secondary",
    });
  });
});
