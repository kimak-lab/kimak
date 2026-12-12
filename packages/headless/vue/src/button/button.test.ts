import userEvent from "@testing-library/user-event";
import { mount } from "@vue/test-utils";
import { buttonSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import { machinePropKeys } from "@kimak/core";
import { describe, expect, it, vi } from "vitest";
import { Button, ButtonIndicator, ButtonRoot } from "./index.js";

function Example(props: {
  disabled?: boolean;
  loading?: boolean;
  focusableWhenDisabled?: boolean;
  type?: "button" | "submit" | "reset";
  onPress?: () => void;
  name?: string;
  value?: string;
}) {
  return defineComponent({
    setup() {
      return () => h(Button.Root, props, () => ["Save", h(Button.Indicator)]);
    },
  });
}

function getButton(wrapper: ReturnType<typeof mount>) {
  return wrapper.get("button").element as HTMLButtonElement;
}

describe("Button", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Button.Root).toBe(ButtonRoot);
    expect(Button.Indicator).toBe(ButtonIndicator);
  });

  it("declares every machine prop from the spec", () => {
    expect(Object.keys(ButtonRoot.props)).toEqual(
      expect.arrayContaining([...machinePropKeys(buttonSpec)]),
    );
  });

  it("throws when a part renders outside ButtonRoot", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => mount(ButtonIndicator)).toThrow(
      "[kimak] Button parts must be wrapped in ButtonRoot",
    );
    warn.mockRestore();
  });

  it("exposes root anatomy and fires onPress on click", async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    const wrapper = mount(Example({ onPress }), { attachTo: document.body });
    const root = getButton(wrapper);
    expect(root).toHaveAttribute("data-scope", "button");
    expect(root).toHaveAttribute("data-slot", "root");
    expect(root).toHaveAttribute("type", "button");
    expect(root.querySelector('[data-slot="indicator"]')).not.toBeNull();
    await user.click(root);
    expect(onPress).toHaveBeenCalledTimes(1);
    wrapper.unmount();
  });

  it("forwards data-size as a host attribute", () => {
    const wrapper = mount(
      defineComponent({
        setup() {
          return () => h(Button.Root, { "data-size": "sm" }, () => ["Save", h(Button.Indicator)]);
        },
      }),
      { attachTo: document.body },
    );
    expect(getButton(wrapper)).toHaveAttribute("data-size", "sm");
    wrapper.unmount();
  });

  it("forwards consumer class onto root and indicator", () => {
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(Button.Root, { class: "btn-save" }, () => [
              "Save",
              h(Button.Indicator, { class: "btn-spin" }),
            ]);
        },
      }),
      { attachTo: document.body },
    );
    const root = getButton(wrapper);
    expect(root).toHaveClass("btn-save");
    expect(root.querySelector('[data-slot="indicator"]')).toHaveClass("btn-spin");
    wrapper.unmount();
  });

  it("does not fire onPress when disabled", async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    const wrapper = mount(Example({ disabled: true, onPress }), { attachTo: document.body });
    const root = getButton(wrapper);
    expect(root).toBeDisabled();
    expect(root).toHaveAttribute("data-disabled");
    expect(root).toHaveAttribute("aria-disabled", "true");
    await user.click(root);
    expect(onPress).not.toHaveBeenCalled();
    wrapper.unmount();
  });

  it("does not fire onPress when loading", async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    const wrapper = mount(Example({ loading: true, onPress }), { attachTo: document.body });
    const root = getButton(wrapper);
    expect(root).not.toBeDisabled();
    expect(root).toHaveAttribute("data-loading");
    expect(root).toHaveAttribute("aria-disabled", "true");
    expect(root).toHaveAttribute("aria-busy", "true");
    expect(root.querySelector('[data-slot="indicator"]')).toHaveAttribute("data-loading");
    await user.click(root);
    expect(onPress).not.toHaveBeenCalled();
    wrapper.unmount();
  });

  it.each(buttonSpec.keyboard)("$code on $slot presses the button", async (binding) => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    const wrapper = mount(Example({ onPress }), { attachTo: document.body });
    getButton(wrapper).focus();
    await press(user, binding);
    expect(onPress).toHaveBeenCalledTimes(1);
    wrapper.unmount();
  });

  it("submits the form when type is submit", async () => {
    const user = userEvent.setup();
    let submitted: FormData | undefined;
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(
              "form",
              {
                onSubmit: (event: Event) => {
                  event.preventDefault();
                  submitted = new FormData(event.currentTarget as HTMLFormElement);
                },
              },
              [
                h("input", { name: "title", value: "hello" }),
                h(Button.Root, { type: "submit" }, () => ["Save", h(Button.Indicator)]),
              ],
            );
        },
      }),
      { attachTo: document.body },
    );
    await user.click(wrapper.get("button").element);
    expect(submitted?.get("title")).toBe("hello");
    wrapper.unmount();
  });

  it("forwards a controlled loading flag", async () => {
    const user = userEvent.setup();
    const wrapper = mount(
      defineComponent({
        setup() {
          const loading = ref(false);
          return () =>
            h(
              Button.Root,
              {
                loading: loading.value,
                onPress: () => {
                  loading.value = true;
                },
              },
              () => ["Save", h(Button.Indicator)],
            );
        },
      }),
      { attachTo: document.body },
    );
    const root = getButton(wrapper);
    expect(root).not.toHaveAttribute("data-loading");
    await user.click(root);
    await nextTick();
    const loaded = getButton(wrapper);
    expect(loaded).toHaveAttribute("data-loading");
    expect(loaded).not.toBeDisabled();
    expect(loaded).toHaveFocus();
    wrapper.unmount();
  });

  it("stays focusable when disabled with focusableWhenDisabled", async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    const wrapper = mount(Example({ disabled: true, focusableWhenDisabled: true, onPress }), {
      attachTo: document.body,
    });
    const root = getButton(wrapper);
    expect(root).not.toBeDisabled();
    expect(root).toHaveAttribute("data-disabled");
    expect(root).toHaveAttribute("aria-disabled", "true");
    root.focus();
    expect(root).toHaveFocus();
    await user.click(root);
    expect(onPress).not.toHaveBeenCalled();
    wrapper.unmount();
  });

  it("does not submit the form when loading", async () => {
    const user = userEvent.setup();
    let submitted = false;
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(
              "form",
              {
                onSubmit: (event: Event) => {
                  event.preventDefault();
                  submitted = true;
                },
              },
              [
                h("input", { name: "title", value: "hello" }),
                h(Button.Root, { type: "submit", loading: true }, () => [
                  "Save",
                  h(Button.Indicator),
                ]),
              ],
            );
        },
      }),
      { attachTo: document.body },
    );
    const root = getButton(wrapper);
    root.focus();
    await user.keyboard("{Enter}");
    expect(submitted).toBe(false);
    wrapper.unmount();
  });

  it("composes onto an anchor without native button attrs", () => {
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(Button.Root, { as: "a", href: "/docs" }, () => ["Docs", h(Button.Indicator)]);
        },
      }),
      { attachTo: document.body },
    );
    const root = wrapper.get("a").element;
    expect(root.tagName).toBe("A");
    expect(root).toHaveAttribute("href", "/docs");
    expect(root).toHaveAttribute("data-scope", "button");
    expect(root).toHaveAttribute("data-slot", "root");
    expect(root).not.toHaveAttribute("type");
    expect(root).not.toHaveAttribute("disabled");
    expect(wrapper.find("button").exists()).toBe(false);
    wrapper.unmount();
  });

  it("has no axe violations", async () => {
    const wrapper = mount(Example({}), { attachTo: document.body });
    await expectNoAxeViolations(document.body);
    wrapper.unmount();
  });
});
