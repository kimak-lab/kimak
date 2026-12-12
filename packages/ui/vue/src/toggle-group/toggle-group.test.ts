import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { ToggleGroupRoot as ToggleGroupRootPart } from "@kimak/headless-vue/toggle-group";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { defineComponent, h, nextTick, ref, type Component } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ToggleGroup,
  ToggleGroupItem,
  ToggleGroupRoot,
  toggleGroupAttrs,
  toggleGroupItemAttrs,
} from "./index.js";

/** The group with three items; the last one sets its own look. Attributes go to the group. */
const Example = defineComponent({
  name: "ToggleGroupSugarExample",
  inheritAttrs: false,
  setup(_props, { attrs }) {
    return () =>
      h(ToggleGroup, { "aria-label": "Text alignment", ...attrs }, () => [
        h(ToggleGroupItem, { value: "left" }, () => "left"),
        h(ToggleGroupItem, { value: "center" }, () => "center"),
        h(ToggleGroupItem, { value: "right", variant: "default", size: "sm" }, () => "right"),
      ]);
  },
});

let unmount: (() => void) | undefined;

function render(component: Component, props: Record<string, unknown> = {}) {
  const wrapper = mount(component, { props, attachTo: document.body });
  unmount = () => wrapper.unmount();
  return wrapper;
}

/** Mounts a render function, like a template, and returns the wrapper. */
function renderTree(tree: () => ReturnType<typeof h> | ReturnType<typeof h>[]) {
  return render(defineComponent({ setup: () => tree }));
}

afterEach(() => {
  unmount?.();
  unmount = undefined;
});

const group = () =>
  document.querySelector<HTMLElement>('[role="group"][aria-label="Text alignment"]') as HTMLElement;

function item(name: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("button")).find(
    (node) => node.textContent?.trim() === name,
  );
  if (!match) throw new Error(`No button named ${name}`);
  return match;
}

describe("ToggleGroup sugar", () => {
  it("exposes the headless root and the sugar item as flat exports and static members", () => {
    expect(ToggleGroup.Root).toBe(ToggleGroupRootPart);
    expect(ToggleGroupRoot).toBe(ToggleGroupRootPart);
    expect(ToggleGroup.Item).toBe(ToggleGroupItem);
    expect(ToggleGroupRootPart).not.toHaveProperty("Item");
  });

  it("writes no look attributes by default", () => {
    render(Example);
    expect(group()).not.toHaveAttribute("data-variant");
    expect(item("left")).not.toHaveAttribute("data-variant");
    expect(item("left")).not.toHaveAttribute("data-size");
  });

  it("writes variant and size on the group and passes them down to every item", () => {
    render(Example, { variant: "outline", size: "lg" });
    expect(group()).toHaveAttribute("data-variant", "outline");
    expect(group()).toHaveAttribute("data-size", "lg");
    for (const name of ["left", "center"]) {
      expect(item(name)).toHaveAttribute("data-variant", "outline");
      expect(item(name)).toHaveAttribute("data-size", "lg");
    }
  });

  it("lets an item override the group's variant and size", () => {
    render(Example, { variant: "outline", size: "lg" });
    expect(item("right")).toHaveAttribute("data-variant", "default");
    expect(item("right")).toHaveAttribute("data-size", "sm");
  });

  it("passes a changed variant and size down to the items", async () => {
    const wrapper = render(Example, { variant: "outline", size: "lg" });
    await wrapper.setProps({ variant: "default", size: "sm" });
    await nextTick();
    expect(group()).toHaveAttribute("data-variant", "default");
    expect(item("left")).toHaveAttribute("data-variant", "default");
    expect(item("left")).toHaveAttribute("data-size", "sm");
  });

  it("behaves as a toggle group", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(Example, { multiple: true, onValueChange });
    await user.click(item("left"));
    await user.keyboard("{ArrowRight} ");
    expect(item("center")).toHaveFocus();
    expect(onValueChange).toHaveBeenLastCalledWith(["left", "center"]);
    expect(item("left")).toHaveAttribute("data-state", "on");
  });

  it("keeps the item subscriptions: pressing an item re-renders only the items involved", async () => {
    // The default slot of an item runs once per render of that item, so it is the item's render
    // counter. The sugar wrappers must not re-render every item when the group changes.
    const user = userEvent.setup();
    const renders: string[] = [];
    renderTree(() =>
      h(ToggleGroup, { "aria-label": "Text alignment", variant: "outline" }, () =>
        ["left", "center", "right"].map((value) =>
          h(ToggleGroupItem, { key: value, value }, () => {
            renders.push(value);
            return value;
          }),
        ),
      ),
    );
    renders.length = 0;
    await user.click(item("center"));
    await nextTick();
    expect([...new Set(renders)].sort()).toEqual(["center"]);
  });

  it("follows a controlled v-model:value", async () => {
    const user = userEvent.setup();
    const value = ref<string[]>([]);
    renderTree(() =>
      h(Example, {
        value: value.value,
        "onUpdate:value": (next: string[]) => {
          value.value = next;
        },
      }),
    );
    await user.click(item("center"));
    expect(value.value).toEqual(["center"]);
    value.value = ["left"];
    await nextTick();
    expect(item("left")).toHaveAttribute("aria-pressed", "true");
    expect(item("center")).toHaveAttribute("aria-pressed", "false");
  });

  it("forwards host attributes and refs to the group and the items", () => {
    // In Vue a consumer `ref` on a component receives the component instance; `$el` is its
    // element.
    const groupInstance = ref<{ $el: Element } | null>(null);
    const itemInstance = ref<{ $el: Element } | null>(null);
    renderTree(() =>
      h(
        ToggleGroup,
        {
          "aria-label": "Text alignment",
          ref: groupInstance,
          class: "group",
          "data-variant": "x",
        },
        () => h(ToggleGroupItem, { value: "left", ref: itemInstance, class: "item" }, () => "left"),
      ),
    );
    expect(group()).toHaveClass("group");
    expect(group()).toHaveAttribute("data-variant", "x");
    expect(groupInstance.value?.$el).toBe(group());
    expect(item("left")).toHaveClass("item");
    expect(itemInstance.value?.$el).toBe(item("left"));
  });

  it("emits anatomy selectors and look data attributes from the attrs helpers", () => {
    expect(toggleGroupAttrs({ variant: "outline" })).toEqual({
      "data-scope": "toggle-group",
      "data-slot": "root",
      "data-variant": "outline",
    });
    expect(toggleGroupItemAttrs({ size: "sm" })).toEqual({
      "data-scope": "toggle-group",
      "data-slot": "item",
      "data-size": "sm",
    });
  });

  it("has no axe violations", async () => {
    const wrapper = render(
      defineComponent({
        setup: () => () =>
          h("div", null, [h(Example, { variant: "outline", defaultValue: ["center"] })]),
      }),
    );
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });
});
