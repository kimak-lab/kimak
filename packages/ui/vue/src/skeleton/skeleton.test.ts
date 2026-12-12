import { expectNoAxeViolations } from "@kimak/test-utils";
import { mount } from "@vue/test-utils";
import { defineComponent, h } from "vue";
import { describe, expect, it } from "vitest";
import { Skeleton, skeletonAttrs } from "./index.js";

function mountRender(render: () => ReturnType<typeof h>) {
  return mount(defineComponent({ setup: () => render }), { attachTo: document.body });
}

describe("Skeleton", () => {
  it("renders a div with the skeleton anatomy", () => {
    const wrapper = mountRender(() => h(Skeleton));
    const skeleton = wrapper.get("[data-scope='skeleton']").element;
    expect(skeleton.tagName).toBe("DIV");
    expect(skeleton).toHaveAttribute("data-slot", "root");
    wrapper.unmount();
  });

  it("is hidden from assistive technology", () => {
    const wrapper = mountRender(() => h(Skeleton));
    const skeleton = wrapper.get("[data-scope='skeleton']").element;
    expect(skeleton).toHaveAttribute("aria-hidden", "true");
    expect(skeleton).not.toHaveAttribute("role");
    wrapper.unmount();
  });

  it("forwards host attributes and class", () => {
    const wrapper = mountRender(() =>
      h(Skeleton, { id: "avatar", title: "Avatar", class: "size-10" }),
    );
    const skeleton = wrapper.get("[data-scope='skeleton']").element;
    expect(skeleton).toHaveAttribute("id", "avatar");
    expect(skeleton).toHaveAttribute("title", "Avatar");
    expect(skeleton).toHaveClass("size-10");
    wrapper.unmount();
  });

  it("lets a consumer data-* attribute win", () => {
    const wrapper = mountRender(() => h(Skeleton, { "data-slot": "avatar" }));
    expect(wrapper.get("[data-scope='skeleton']").element).toHaveAttribute("data-slot", "avatar");
    wrapper.unmount();
  });

  it("renders as another element", () => {
    const wrapper = mountRender(() => h(Skeleton, { as: "span" }));
    const skeleton = wrapper.get("[data-scope='skeleton']").element;
    expect(skeleton.tagName).toBe("SPAN");
    expect(skeleton).toHaveAttribute("aria-hidden", "true");
    wrapper.unmount();
  });

  it("has no axe violations", async () => {
    const wrapper = mountRender(() =>
      h("section", { "aria-label": "Profile", "aria-busy": "true" }, [
        h("p", "Loading profile…"),
        h(Skeleton, { class: "size-10" }),
        h(Skeleton, { class: "h-4 w-40" }),
      ]),
    );
    await expectNoAxeViolations(wrapper.element);
    wrapper.unmount();
  });
});

describe("skeleton helpers", () => {
  it("re-exports the spec anatomy helper", () => {
    expect(skeletonAttrs()).toEqual({ "data-scope": "skeleton", "data-slot": "root" });
  });
});
