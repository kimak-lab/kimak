import { expectNoAxeViolations } from "@kimak/test-utils";
import { mount } from "@vue/test-utils";
import { defineComponent, h } from "vue";
import { describe, expect, it } from "vitest";
import { Separator, separatorAriaAttrs, separatorAttrs, separatorOrientations } from "./index.js";

function mountRender(render: () => ReturnType<typeof h>) {
  return mount(defineComponent({ setup: () => render }), { attachTo: document.body });
}

describe("Separator", () => {
  it("renders a div with the separator anatomy", () => {
    const wrapper = mountRender(() => h(Separator));
    const separator = wrapper.get("[data-scope='separator']").element;
    expect(separator.tagName).toBe("DIV");
    expect(separator).toHaveAttribute("data-slot", "root");
    expect(separator).toHaveAttribute("data-orientation", "horizontal");
    wrapper.unmount();
  });

  it.each(separatorOrientations)("writes the %s orientation as data-orientation", (orientation) => {
    const wrapper = mountRender(() => h(Separator, { orientation }));
    expect(wrapper.get("[data-scope='separator']").element).toHaveAttribute(
      "data-orientation",
      orientation,
    );
    wrapper.unmount();
  });

  it("is decorative by default", () => {
    const wrapper = mountRender(() => h(Separator, { orientation: "vertical" }));
    const separator = wrapper.get("[data-scope='separator']").element;
    expect(separator).toHaveAttribute("role", "none");
    expect(separator).not.toHaveAttribute("aria-orientation");
    wrapper.unmount();
  });

  it("is a horizontal separator without aria-orientation when not decorative", () => {
    const wrapper = mountRender(() => h(Separator, { decorative: false }));
    const separator = wrapper.get("[data-scope='separator']").element;
    expect(separator).toHaveAttribute("role", "separator");
    expect(separator).toHaveAttribute("data-orientation", "horizontal");
    expect(separator).not.toHaveAttribute("aria-orientation");
    wrapper.unmount();
  });

  it("sets aria-orientation when vertical and not decorative", () => {
    const wrapper = mountRender(() => h(Separator, { decorative: false, orientation: "vertical" }));
    const separator = wrapper.get("[data-scope='separator']").element;
    expect(separator).toHaveAttribute("role", "separator");
    expect(separator).toHaveAttribute("aria-orientation", "vertical");
    expect(separator).toHaveAttribute("data-orientation", "vertical");
    wrapper.unmount();
  });

  it("forwards host attributes and class", () => {
    const wrapper = mountRender(() =>
      h(Separator, { id: "divider", title: "Divider", class: "my-4" }),
    );
    const separator = wrapper.get("[data-scope='separator']").element;
    expect(separator).toHaveAttribute("id", "divider");
    expect(separator).toHaveAttribute("title", "Divider");
    expect(separator).toHaveClass("my-4");
    wrapper.unmount();
  });

  it("lets a consumer data-* attribute win", () => {
    const wrapper = mountRender(() => h(Separator, { "data-orientation": "vertical" }));
    expect(wrapper.get("[data-scope='separator']").element).toHaveAttribute(
      "data-orientation",
      "vertical",
    );
    wrapper.unmount();
  });

  it("renders as another element", () => {
    const wrapper = mountRender(() => h(Separator, { as: "hr", decorative: false }));
    const separator = wrapper.get("[data-scope='separator']").element;
    expect(separator.tagName).toBe("HR");
    expect(separator).toHaveAttribute("role", "separator");
    expect(separator).toHaveAttribute("data-slot", "root");
    wrapper.unmount();
  });

  it("has no axe violations", async () => {
    const wrapper = mountRender(() =>
      h("div", [
        h("p", "Above"),
        h(Separator),
        h("p", "Below"),
        h(Separator, { decorative: false }),
        h(Separator, { decorative: false, orientation: "vertical" }),
      ]),
    );
    await expectNoAxeViolations(wrapper.element);
    wrapper.unmount();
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
