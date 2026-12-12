import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import {
  CheckboxIndicator as CheckboxIndicatorPart,
  CheckboxRoot as CheckboxRootPart,
} from "@kimak/headless-vue/checkbox";
import type { CheckboxCheckedState } from "@kimak/spec";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { defineComponent, h, nextTick, ref, type Component } from "vue";
import { afterEach, describe, expect, it } from "vitest";
import { Field, FieldDescription, FieldError, FieldLabel } from "../field/index.js";
import { Checkbox, CheckboxIndicator, CheckboxRoot, useCheckbox } from "./index.js";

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

const checkbox = () => document.querySelector<HTMLElement>('[role="checkbox"]') as HTMLElement;
const indicator = () => document.querySelector('[data-scope="checkbox"][data-slot="indicator"]');
const hiddenInput = () =>
  document.querySelector<HTMLInputElement>('[data-scope="checkbox"][data-slot="hiddenInput"]');

function byText(text: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("body *")).find(
    (node) => node.children.length === 0 && node.textContent?.trim() === text,
  );
  if (!match) throw new Error(`No element with text ${text}`);
  return match;
}

describe("Checkbox sugar", () => {
  it("exposes the headless parts as flat exports and static members", () => {
    expect(Checkbox.Root).toBe(CheckboxRootPart);
    expect(Checkbox.Indicator).toBe(CheckboxIndicatorPart);
    expect(CheckboxRoot).toBe(CheckboxRootPart);
    expect(CheckboxIndicator).toBe(CheckboxIndicatorPart);
    expect(CheckboxRootPart).not.toHaveProperty("Indicator");
  });

  it("renders the root with the indicator inside, and the hidden input", async () => {
    const user = userEvent.setup();
    render(Checkbox, { "aria-label": "Accept terms", name: "terms" });
    expect(indicator()).toBeNull();
    expect(checkbox().nextElementSibling).toBe(hiddenInput());
    await user.click(checkbox());
    expect(checkbox()).toBeChecked();
    expect(checkbox().contains(indicator())).toBe(true);
    expect(indicator()).toBeEmptyDOMElement();
    expect(hiddenInput()?.checked).toBe(true);
  });

  it("renders children as the indicator content", () => {
    const Mark = defineComponent({
      setup() {
        const getCheckbox = useCheckbox();
        return () =>
          h("svg", { "data-testid": "mark", "data-state": String(getCheckbox().checked) });
      },
    });
    renderTree(() =>
      h(Checkbox, { "aria-label": "Accept terms", defaultChecked: "indeterminate" }, () => h(Mark)),
    );
    const mark = document.querySelector('[data-testid="mark"]');
    expect(indicator()?.firstElementChild).toBe(mark);
    expect(mark).toHaveAttribute("data-state", "indeterminate");
  });

  it("forwards host attributes to the root and indicatorProps to the indicator", () => {
    renderTree(() =>
      h(Checkbox, {
        "aria-label": "Accept terms",
        class: "terms",
        "data-testid": "root",
        defaultChecked: true,
        indicatorProps: { class: "mark" },
      }),
    );
    expect(document.querySelector('[data-testid="root"]')).toBe(checkbox());
    expect(checkbox()).toHaveClass("terms");
    expect(indicator()).toHaveClass("mark");
  });

  it("supports v-model:checked", async () => {
    const user = userEvent.setup();
    const checked = ref<CheckboxCheckedState>(false);
    renderTree(() =>
      h(Checkbox, {
        "aria-label": "Accept terms",
        checked: checked.value,
        "onUpdate:checked": (next: CheckboxCheckedState) => {
          checked.value = next;
        },
      }),
    );
    await user.click(checkbox());
    expect(checked.value).toBe(true);
    await nextTick();
    expect(checkbox()).toBeChecked();
    checked.value = "indeterminate";
    await nextTick();
    expect(checkbox()).toHaveAttribute("aria-checked", "mixed");
  });

  it("joins a Field as its control", async () => {
    const user = userEvent.setup();
    renderTree(() =>
      h(Field, { orientation: "horizontal", invalid: true, required: true }, () => [
        h(Checkbox, { name: "terms" }),
        h(FieldLabel, null, () => "Accept terms"),
        h(FieldDescription, null, () => "You can withdraw at any time."),
        h(FieldError, null, () => "You must accept the terms."),
      ]),
    );
    await nextTick();
    const box = checkbox();
    expect(box).toHaveAccessibleName("Accept terms");
    expect(box).toHaveAttribute("aria-invalid", "true");
    expect(box).toHaveAttribute("aria-required", "true");
    expect(box).toHaveAccessibleDescription(
      "You can withdraw at any time. You must accept the terms.",
    );
    await user.click(byText("Accept terms"));
    expect(box).toBeChecked();
  });

  it("has no axe violations in a field", async () => {
    const wrapper = renderTree(() =>
      h(Field, { orientation: "horizontal" }, () => [
        h(Checkbox, { name: "terms", defaultChecked: true }),
        h(FieldLabel, null, () => "Accept terms"),
      ]),
    );
    await nextTick();
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });
});
