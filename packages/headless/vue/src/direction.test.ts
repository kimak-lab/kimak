import type { Direction } from "@kimak/core";
import { mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import { describe, expect, it } from "vitest";
import { ButtonRoot } from "./button/index.js";
import { DirectionProvider } from "./direction.js";
import { PopoverRoot, PopoverTrigger } from "./popover/index.js";

function mountTree(providerDir: () => Direction, buttonDir: () => Direction | undefined) {
  return mount(
    defineComponent({
      setup: () => () =>
        h(DirectionProvider, { dir: providerDir() }, () => [
          h(ButtonRoot, { dir: buttonDir() }, () => "Save"),
          h(PopoverRoot, null, () => h(PopoverTrigger, null, () => "Settings")),
        ]),
    }),
  );
}

describe("DirectionProvider", () => {
  it("updates a button and a popover trigger when the provider's dir changes", async () => {
    const dir = ref<Direction>("ltr");
    const wrapper = mountTree(
      () => dir.value,
      () => undefined,
    );
    const save = () => wrapper.get('[data-scope="button"]').element;
    const trigger = () => wrapper.get('[data-scope="popover"]').element;
    expect(save()).toHaveAttribute("dir", "ltr");
    expect(trigger()).toHaveAttribute("dir", "ltr");

    dir.value = "rtl";
    await nextTick();

    expect(save()).toHaveAttribute("dir", "rtl");
    expect(trigger()).toHaveAttribute("dir", "rtl");
    wrapper.unmount();
  });

  it("lets a component's own dir win and follows changes to it", async () => {
    const own = ref<Direction | undefined>("ltr");
    const wrapper = mountTree(
      () => "rtl",
      () => own.value,
    );
    const save = () => wrapper.get('[data-scope="button"]').element;
    expect(save()).toHaveAttribute("dir", "ltr");

    own.value = undefined;
    await nextTick();
    expect(save()).toHaveAttribute("dir", "rtl");
    wrapper.unmount();
  });

  it("defaults to ltr without a provider", () => {
    const wrapper = mount(
      defineComponent({ setup: () => () => h(ButtonRoot, null, () => "Save") }),
    );
    expect(wrapper.get("button").element).toHaveAttribute("dir", "ltr");
    wrapper.unmount();
  });
});
