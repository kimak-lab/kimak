import { expectNoAxeViolations } from "@kimak/test-utils";
import { mount } from "@vue/test-utils";
import { defineComponent, h } from "vue";
import { describe, expect, it } from "vitest";
import { Kbd, KbdGroup, kbdAttrs, kbdGroupAttrs } from "./index.js";

function mountRender(render: () => ReturnType<typeof h>) {
  return mount(defineComponent({ setup: () => render }), { attachTo: document.body });
}

describe("Kbd", () => {
  it("renders a kbd with the kbd anatomy", () => {
    const wrapper = mountRender(() => h(Kbd, () => "Esc"));
    const key = wrapper.get("[data-scope='kbd'][data-slot='root']").element;
    expect(key.tagName).toBe("KBD");
    expect(key).toHaveTextContent("Esc");
    wrapper.unmount();
  });

  it("renders a group of keys inside a kbd", () => {
    const wrapper = mountRender(() =>
      h(KbdGroup, () => [h(Kbd, () => "Ctrl"), "+", h(Kbd, () => "K")]),
    );
    const group = wrapper.get("[data-scope='kbd'][data-slot='group']").element;
    expect(group.tagName).toBe("KBD");
    expect(group).toHaveTextContent("Ctrl+K");
    expect(wrapper.get("[data-slot='root']").element.parentElement).toBe(group);
    wrapper.unmount();
  });

  it("forwards host attributes and class", () => {
    const wrapper = mountRender(() =>
      h(Kbd, { id: "close-key", title: "Escape", class: "ms-auto" }, () => "Esc"),
    );
    const key = wrapper.get("[data-scope='kbd']").element;
    expect(key).toHaveAttribute("id", "close-key");
    expect(key).toHaveAttribute("title", "Escape");
    expect(key).toHaveClass("ms-auto");
    wrapper.unmount();
  });

  it("lets a consumer data-* attribute win", () => {
    const wrapper = mountRender(() => h(Kbd, { "data-slot": "key" }, () => "Esc"));
    expect(wrapper.get("[data-scope='kbd']").element).toHaveAttribute("data-slot", "key");
    wrapper.unmount();
  });

  it("renders as another element", () => {
    const wrapper = mountRender(() => h(Kbd, { as: "abbr", title: "Command" }, () => "⌘"));
    const key = wrapper.get("[data-scope='kbd']").element;
    expect(key.tagName).toBe("ABBR");
    expect(key).toHaveAttribute("title", "Command");
    expect(key).toHaveAttribute("data-slot", "root");
    wrapper.unmount();
  });

  it("has no axe violations", async () => {
    const wrapper = mountRender(() =>
      h("p", [
        "Press ",
        h(Kbd, () => "Esc"),
        " to close, or ",
        h(KbdGroup, () => [h(Kbd, () => "Ctrl"), "+", h(Kbd, () => "K")]),
        " to search.",
      ]),
    );
    await expectNoAxeViolations(wrapper.element);
    wrapper.unmount();
  });
});

describe("kbd helpers", () => {
  it("re-exports the spec anatomy helpers", () => {
    expect(kbdAttrs()).toEqual({ "data-scope": "kbd", "data-slot": "root" });
    expect(kbdGroupAttrs()).toEqual({ "data-scope": "kbd", "data-slot": "group" });
  });
});
