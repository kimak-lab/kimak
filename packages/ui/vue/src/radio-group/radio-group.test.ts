import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import {
  RadioGroupIndicator as RadioGroupIndicatorPart,
  RadioGroupRoot as RadioGroupRootPart,
} from "@kimak/headless-vue/radio-group";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { defineComponent, h, nextTick, ref, type Component } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Field, FieldDescription, FieldError, FieldLabel } from "../field/index.js";
import { Label } from "../label/index.js";
import {
  RadioGroup,
  RadioGroupIndicator,
  RadioGroupItem,
  RadioGroupRoot,
  useRadioGroup,
} from "./index.js";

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

const group = () => document.querySelector<HTMLElement>('[role="radiogroup"]') as HTMLElement;
const item = (name: string) =>
  document.querySelector<HTMLElement>(`[role="radio"][aria-label="${name}"]`) as HTMLElement;
const radio = (value: string) =>
  document.querySelector<HTMLElement>(`[role="radio"][data-value="${value}"]`) as HTMLElement;
const indicators = () =>
  document.querySelectorAll('[data-scope="radio-group"][data-slot="indicator"]');
const hiddenInput = (value: string) =>
  document.querySelector<HTMLInputElement>(
    `[data-scope="radio-group"][data-slot="hiddenInput"][value="${value}"]`,
  );

function byText(text: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("body *")).find(
    (node) => node.children.length === 0 && node.textContent?.trim() === text,
  );
  if (!match) throw new Error(`No element with text ${text}`);
  return match;
}

describe("RadioGroup sugar", () => {
  it("exposes the headless parts as flat exports and static members", () => {
    expect(RadioGroup.Root).toBe(RadioGroupRootPart);
    expect(RadioGroup.Item).toBe(RadioGroupItem);
    expect(RadioGroup.Indicator).toBe(RadioGroupIndicatorPart);
    expect(RadioGroupRoot).toBe(RadioGroupRootPart);
    expect(RadioGroupIndicator).toBe(RadioGroupIndicatorPart);
    expect(RadioGroupRootPart).not.toHaveProperty("Item");
  });

  it("renders each item with its indicator inside and its hidden input after it", async () => {
    const user = userEvent.setup();
    renderTree(() =>
      h(RadioGroup, { "aria-label": "Density", name: "density", defaultValue: "default" }, () => [
        h(RadioGroupItem, { value: "default", "aria-label": "Default" }),
        h(RadioGroupItem, { value: "compact", "aria-label": "Compact" }),
      ]),
    );
    expect(indicators()).toHaveLength(1);
    expect(item("Default").contains(indicators()[0]!)).toBe(true);
    expect(indicators()[0]).toBeEmptyDOMElement();
    expect(item("Compact").nextElementSibling).toBe(hiddenInput("compact"));
    await user.click(item("Compact"));
    expect(item("Compact")).toBeChecked();
    expect(item("Compact").contains(indicators()[0]!)).toBe(true);
    expect(hiddenInput("compact")?.checked).toBe(true);
  });

  it("works with a label pointing at the item's id, as in shadcn", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderTree(() =>
      h(RadioGroup, { "aria-label": "Density", defaultValue: "default", onValueChange }, () => [
        h(RadioGroupItem, { value: "default", id: "r1" }),
        h(Label, { for: "r1" }, () => "Default"),
        h(RadioGroupItem, { value: "compact", id: "r2" }),
        h(Label, { for: "r2" }, () => "Compact"),
      ]),
    );
    expect(radio("default")).toBeChecked();
    expect(radio("compact")).toHaveAccessibleName("Compact");
    await user.click(byText("Compact"));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("compact");
    expect(radio("compact")).toBeChecked();
  });

  it("renders the default slot as the indicator content", () => {
    const Mark = defineComponent({
      setup() {
        const getGroup = useRadioGroup();
        return () => h("svg", { "data-testid": "mark", "data-value": getGroup().value });
      },
    });
    renderTree(() =>
      h(RadioGroup, { "aria-label": "Density", defaultValue: "default" }, () =>
        h(RadioGroupItem, { value: "default", "aria-label": "Default" }, () => h(Mark)),
      ),
    );
    expect(indicators()[0]?.firstElementChild).toBe(document.querySelector('[data-testid="mark"]'));
    expect(document.querySelector('[data-testid="mark"]')).toHaveAttribute("data-value", "default");
  });

  it("forwards host attributes to the group and the item, and indicatorProps to the indicator", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    renderTree(() =>
      h(
        RadioGroup,
        { "aria-label": "Density", class: "group", "data-testid": "group", as: "section" },
        () =>
          h(RadioGroupItem, {
            value: "default",
            "aria-label": "Default",
            class: "item",
            onClick,
            indicatorProps: { class: "dot", forceMount: true },
          }),
      ),
    );
    expect(document.querySelector('[data-testid="group"]')).toBe(group());
    expect(group().tagName).toBe("SECTION");
    expect(group()).toHaveClass("group");
    expect(item("Default")).toHaveClass("item");
    expect(indicators()[0]).toHaveClass("dot");
    await user.click(item("Default"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("writes no look attributes of its own", () => {
    renderTree(() =>
      h(RadioGroup, { "aria-label": "Density" }, () =>
        h(RadioGroupItem, { value: "default", "aria-label": "Default" }),
      ),
    );
    expect(group()).not.toHaveAttribute("data-variant");
    expect(item("Default")).not.toHaveAttribute("data-size");
  });

  it("supports v-model:value", async () => {
    const user = userEvent.setup();
    const value = ref("default");
    renderTree(() =>
      h(
        RadioGroup,
        {
          "aria-label": "Density",
          value: value.value,
          "onUpdate:value": (next: string) => {
            value.value = next;
          },
        },
        () => [
          h(RadioGroupItem, { value: "default", "aria-label": "Default" }),
          h(RadioGroupItem, { value: "compact", "aria-label": "Compact" }),
        ],
      ),
    );
    await user.click(item("Compact"));
    expect(value.value).toBe("compact");
    await nextTick();
    expect(item("Compact")).toBeChecked();
    value.value = "default";
    await nextTick();
    expect(item("Default")).toBeChecked();
  });

  it("joins a Field as its control", async () => {
    const user = userEvent.setup();
    renderTree(() =>
      h(Field, { invalid: true, required: true }, () => [
        h(FieldLabel, null, () => "Density"),
        h(RadioGroup, { name: "density" }, () => [
          h(RadioGroupItem, { value: "default", id: "d1" }),
          h(Label, { for: "d1" }, () => "Default"),
        ]),
        h(FieldDescription, null, () => "Applies to every table."),
        h(FieldError, null, () => "Choose a density."),
      ]),
    );
    await nextTick();
    expect(group()).toHaveAccessibleName("Density");
    expect(group()).toHaveAttribute("aria-invalid", "true");
    expect(group()).toHaveAttribute("aria-required", "true");
    expect(group()).toHaveAccessibleDescription("Applies to every table. Choose a density.");
    await user.click(byText("Default"));
    expect(radio("default")).toBeChecked();
  });

  it("has no axe violations in a field", async () => {
    const wrapper = renderTree(() =>
      h(Field, null, () => [
        h(FieldLabel, null, () => "Density"),
        h(RadioGroup, { name: "density", defaultValue: "default" }, () => [
          h(RadioGroupItem, { value: "default", id: "d1" }),
          h(Label, { for: "d1" }, () => "Default"),
          h(RadioGroupItem, { value: "compact", id: "d2" }),
          h(Label, { for: "d2" }, () => "Compact"),
        ]),
      ]),
    );
    await nextTick();
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });
});
