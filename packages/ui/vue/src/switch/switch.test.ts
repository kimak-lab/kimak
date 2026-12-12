import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import {
  SwitchRoot as SwitchRootPart,
  SwitchThumb as SwitchThumbPart,
} from "@kimak/headless-vue/switch";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { defineComponent, h, nextTick, ref, type Component } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Field, FieldDescription, FieldError, FieldLabel } from "../field/index.js";
import { Switch, SwitchRoot, SwitchThumb, switchSizes, useSwitch } from "./index.js";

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

const switchRoot = () => document.querySelector<HTMLElement>('[role="switch"]') as HTMLElement;
const thumb = () => document.querySelector('[data-scope="switch"][data-slot="thumb"]');
const hiddenInput = () =>
  document.querySelector<HTMLInputElement>('[data-scope="switch"][data-slot="hiddenInput"]');

function byText(text: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("body *")).find(
    (node) => node.children.length === 0 && node.textContent?.trim() === text,
  );
  if (!match) throw new Error(`No element with text ${text}`);
  return match;
}

describe("Switch sugar", () => {
  it("exposes the headless parts as flat exports and static members", () => {
    expect(Switch.Root).toBe(SwitchRootPart);
    expect(Switch.Thumb).toBe(SwitchThumbPart);
    expect(SwitchRoot).toBe(SwitchRootPart);
    expect(SwitchThumb).toBe(SwitchThumbPart);
    expect(SwitchRootPart).not.toHaveProperty("Thumb");
  });

  it("renders the root with the thumb inside, and the hidden input", async () => {
    const user = userEvent.setup();
    render(Switch, { "aria-label": "Wi-Fi", name: "wifi" });
    expect(switchRoot().contains(thumb())).toBe(true);
    expect(thumb()).toBeEmptyDOMElement();
    expect(thumb()).toHaveAttribute("data-state", "unchecked");
    expect(switchRoot().nextElementSibling).toBe(hiddenInput());
    await user.click(switchRoot());
    expect(switchRoot()).toBeChecked();
    expect(thumb()).toHaveAttribute("data-state", "checked");
    expect(hiddenInput()?.checked).toBe(true);
  });

  it("writes no data-size by default, for the md look", () => {
    render(Switch, { "aria-label": "Wi-Fi" });
    expect(switchRoot()).not.toHaveAttribute("data-size");
    expect(switchRoot()).toHaveAttribute("data-scope", "switch");
    expect(switchRoot()).toHaveAttribute("data-slot", "root");
  });

  it.each(switchSizes)("writes size=%s as data-size on the root", (size) => {
    render(Switch, { "aria-label": "Wi-Fi", size });
    expect(switchRoot()).toHaveAttribute("data-size", size);
  });

  it("lets a data-size attribute passed directly win", () => {
    render(Switch, { "aria-label": "Wi-Fi", size: "sm", "data-size": "md" });
    expect(switchRoot()).toHaveAttribute("data-size", "md");
  });

  it("renders children as the thumb content", () => {
    const Icon = defineComponent({
      setup() {
        const getSwitch = useSwitch();
        return () => h("svg", { "data-testid": "icon", "data-state": String(getSwitch().checked) });
      },
    });
    renderTree(() => h(Switch, { "aria-label": "Dark mode", defaultChecked: true }, () => h(Icon)));
    const icon = document.querySelector('[data-testid="icon"]');
    expect(thumb()?.firstElementChild).toBe(icon);
    expect(icon).toHaveAttribute("data-state", "true");
  });

  it("forwards host attributes to the root and thumbProps to the thumb", () => {
    // In Vue a consumer `ref` receives the component instance: the switch renders two
    // elements, the button and the hidden input.
    const consumerRef = vi.fn();
    renderTree(() =>
      h(Switch, {
        "aria-label": "Wi-Fi",
        ref: consumerRef,
        class: "wifi",
        "data-testid": "root",
        defaultChecked: true,
        thumbProps: { class: "knob" },
      }),
    );
    expect(document.querySelector('[data-testid="root"]')).toBe(switchRoot());
    expect(switchRoot()).toHaveClass("wifi");
    expect(consumerRef).toHaveBeenCalled();
    expect(consumerRef.mock.calls[0]?.[0]).not.toBeNull();
    expect(thumb()).toHaveClass("knob");
  });

  it("supports v-model:checked", async () => {
    const user = userEvent.setup();
    const checked = ref(false);
    renderTree(() =>
      h(Switch, {
        "aria-label": "Wi-Fi",
        checked: checked.value,
        "onUpdate:checked": (next: boolean) => {
          checked.value = next;
        },
      }),
    );
    await user.click(switchRoot());
    expect(checked.value).toBe(true);
    await nextTick();
    expect(switchRoot()).toBeChecked();
    checked.value = false;
    await nextTick();
    expect(switchRoot()).not.toBeChecked();
  });

  it("joins a Field as its control", async () => {
    const user = userEvent.setup();
    renderTree(() =>
      h(Field, { orientation: "horizontal", invalid: true, required: true }, () => [
        h(Switch, { name: "wifi" }),
        h(FieldLabel, null, () => "Wi-Fi"),
        h(FieldDescription, null, () => "Connect to known networks."),
        h(FieldError, null, () => "Wi-Fi must stay on."),
      ]),
    );
    await nextTick();
    const control = switchRoot();
    expect(control).toHaveAccessibleName("Wi-Fi");
    expect(control).toHaveAttribute("aria-invalid", "true");
    expect(control).toHaveAttribute("aria-required", "true");
    expect(control).toHaveAccessibleDescription("Connect to known networks. Wi-Fi must stay on.");
    await user.click(byText("Wi-Fi"));
    expect(control).toBeChecked();
  });

  it("has no axe violations in a field", async () => {
    const wrapper = renderTree(() =>
      h(Field, { orientation: "horizontal" }, () => [
        h(Switch, { name: "wifi", size: "sm", defaultChecked: true }),
        h(FieldLabel, null, () => "Wi-Fi"),
      ]),
    );
    await nextTick();
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });
});
