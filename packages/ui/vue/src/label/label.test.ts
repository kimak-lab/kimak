import { mount } from "@vue/test-utils";
import { defineComponent, h } from "vue";
import { describe, expect, it } from "vitest";
import { Label, labelAttrs } from "./index.js";

function mountRender(render: () => ReturnType<typeof h> | ReturnType<typeof h>[]) {
  return mount(defineComponent({ setup: () => render }), { attachTo: document.body });
}

describe("Label", () => {
  it("renders a native label with the label anatomy", () => {
    const wrapper = mountRender(() => [
      h(Label, { for: "newsletter", class: "caption" }, () => "Subscribe"),
      h("input", { id: "newsletter", type: "checkbox" }),
    ]);
    const label = document.querySelector("[data-scope='label']") as HTMLElement;
    expect(label.tagName).toBe("LABEL");
    expect(label).toHaveTextContent("Subscribe");
    expect(label).toHaveAttribute("data-slot", "root");
    expect(label).toHaveClass("caption");
    expect(document.getElementById("newsletter")).toHaveAccessibleName("Subscribe");
    wrapper.unmount();
  });

  it("composes onto another element with as", () => {
    const wrapper = mountRender(() => h(Label, { as: "span" }, () => "Caption"));
    const caption = document.querySelector("[data-scope='label']") as HTMLElement;
    expect(caption.tagName).toBe("SPAN");
    expect(caption).toHaveTextContent("Caption");
    wrapper.unmount();
  });
});

describe("labelAttrs", () => {
  it("emits anatomy selectors", () => {
    expect(labelAttrs()).toEqual({ "data-scope": "label", "data-slot": "root" });
  });
});
