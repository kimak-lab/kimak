import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { ToggleRoot as ToggleRootPart } from "@kimak/headless-vue/toggle";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { defineComponent, h, nextTick, ref, type Component } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Toggle, toggleAttrs, ToggleRoot } from "./index.js";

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

const toggle = () =>
  document.querySelector<HTMLElement>('[data-scope="toggle"][data-slot="root"]') as HTMLElement;

describe("Toggle sugar", () => {
  it("exposes the headless root as a flat export and a static member", () => {
    expect(Toggle.Root).toBe(ToggleRootPart);
    expect(ToggleRoot).toBe(ToggleRootPart);
    expect(ToggleRootPart).not.toHaveProperty("Root");
  });

  it("renders the toggle root and toggles on click", async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();
    renderTree(() => h(Toggle, { "aria-label": "Bold", onPressedChange }, () => "B"));
    expect(toggle().tagName).toBe("BUTTON");
    expect(toggle()).toHaveAccessibleName("Bold");
    expect(toggle()).toHaveAttribute("data-scope", "toggle");
    expect(toggle()).toHaveAttribute("data-slot", "root");
    await user.click(toggle());
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
    expect(onPressedChange).toHaveBeenCalledWith(true);
  });

  it("follows a controlled v-model:pressed", async () => {
    const user = userEvent.setup();
    const pressed = ref(false);
    renderTree(() =>
      h(Toggle, {
        "aria-label": "Bold",
        pressed: pressed.value,
        "onUpdate:pressed": (next: boolean) => {
          pressed.value = next;
        },
      }),
    );
    await user.click(toggle());
    expect(pressed.value).toBe(true);
    pressed.value = false;
    await nextTick();
    expect(toggle()).toHaveAttribute("aria-pressed", "false");
  });

  it("writes no look attributes by default", () => {
    renderTree(() => h(Toggle, { "aria-label": "Bold" }));
    expect(toggle()).not.toHaveAttribute("data-variant");
    expect(toggle()).not.toHaveAttribute("data-size");
  });

  it("maps variant and size props to data attributes", () => {
    renderTree(() => h(Toggle, { "aria-label": "Bold", variant: "outline", size: "lg" }));
    expect(toggle()).toHaveAttribute("data-variant", "outline");
    expect(toggle()).toHaveAttribute("data-size", "lg");
  });

  it("lets host data-* win over variant and size", () => {
    renderTree(() =>
      h(Toggle, {
        "aria-label": "Bold",
        variant: "outline",
        size: "lg",
        "data-variant": "default",
        "data-size": "sm",
      }),
    );
    expect(toggle()).toHaveAttribute("data-variant", "default");
    expect(toggle()).toHaveAttribute("data-size", "sm");
  });

  it("forwards host attributes and refs to the root", () => {
    // In Vue a consumer `ref` on a component receives the component instance; `$el` is the
    // button.
    const instance = ref<{ $el: Element } | null>(null);
    renderTree(() =>
      h(Toggle, { "aria-label": "Bold", ref: instance, class: "bold", "data-testid": "root" }),
    );
    expect(document.querySelector('[data-testid="root"]')).toBe(toggle());
    expect(toggle()).toHaveClass("bold");
    expect(instance.value?.$el).toBe(toggle());
  });

  it("emits anatomy selectors and look data attributes from toggleAttrs", () => {
    expect(toggleAttrs({ variant: "outline", size: "sm" })).toEqual({
      "data-scope": "toggle",
      "data-slot": "root",
      "data-variant": "outline",
      "data-size": "sm",
    });
  });

  it("has no axe violations", async () => {
    const wrapper = renderTree(() =>
      h("div", null, [
        h(Toggle, { "aria-label": "Bold", variant: "outline", defaultPressed: true }, () => "B"),
      ]),
    );
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });
});
