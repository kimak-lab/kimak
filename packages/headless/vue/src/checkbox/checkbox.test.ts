import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { machinePropKeys } from "@kimak/core";
import { checkboxSpec, type CheckboxCheckedState } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { defineComponent, h, nextTick, ref, type Component, type PropType } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "../field/index.js";
import {
  Checkbox,
  CheckboxIndicator,
  CheckboxRoot,
  useCheckbox,
  type CheckboxIndicatorProps,
} from "./index.js";

/** A checkbox with an indicator. Attributes go to the root. */
const Example = defineComponent({
  name: "CheckboxExample",
  inheritAttrs: false,
  props: {
    indicatorProps: Object as PropType<CheckboxIndicatorProps>,
  },
  setup(props, { attrs }) {
    return () =>
      h(CheckboxRoot, { "aria-label": "Accept terms", ...attrs }, () =>
        h(CheckboxIndicator, props.indicatorProps ?? null),
      );
  },
});

/** A form that records what it would submit. Attributes go to the root. */
const FormExample = defineComponent({
  name: "CheckboxFormExample",
  inheritAttrs: false,
  setup(_props, { attrs }) {
    return () =>
      h("form", { "aria-label": "Signup" }, [
        h(CheckboxRoot, { "aria-label": "Accept terms", name: "terms", ...attrs }, () =>
          h(CheckboxIndicator),
        ),
        h("button", { type: "reset" }, "Reset"),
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
  vi.restoreAllMocks();
});

const checkbox = () => document.querySelector<HTMLElement>('[role="checkbox"]') as HTMLElement;
const indicator = () => document.querySelector('[data-scope="checkbox"][data-slot="indicator"]');
const hiddenInput = () =>
  document.querySelector<HTMLInputElement>('[data-scope="checkbox"][data-slot="hiddenInput"]')!;
const form = () => document.querySelector("form") as HTMLFormElement;
const submitted = () => new FormData(form()).getAll("terms");

function byText(text: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("body *")).find(
    (node) => node.children.length === 0 && node.textContent?.trim() === text,
  );
  if (!match) throw new Error(`No element with text ${text}`);
  return match;
}

function button(name: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("button")).find(
    (node) => node.textContent?.trim() === name,
  );
  if (!match) throw new Error(`No button named ${name}`);
  return match;
}

/** What each spec keyboard row does to an unchecked checkbox. */
const keyboardOutcome: Record<string, boolean> = { Space: true, Enter: false };

describe("Checkbox", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Checkbox).toEqual({ Root: CheckboxRoot, Indicator: CheckboxIndicator });
  });

  it("declares every machine prop from the spec", () => {
    expect(Object.keys(CheckboxRoot.props)).toEqual(
      expect.arrayContaining([...machinePropKeys(checkboxSpec)]),
    );
  });

  it("throws when a part is used outside its root", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => mount(CheckboxIndicator)).toThrow(
      "[kimak] Checkbox parts must be wrapped in CheckboxRoot",
    );
  });

  it("renders the root, the indicator, and the hidden input with the checkbox anatomy", () => {
    render(Example, { defaultChecked: true });
    const parts = document.querySelectorAll('[data-scope="checkbox"]');
    expect([...parts].map((part) => [part.tagName, part.getAttribute("data-slot")])).toEqual([
      ["BUTTON", "root"],
      ["SPAN", "indicator"],
      ["INPUT", "hiddenInput"],
    ]);
    expect(checkbox()).toHaveAttribute("type", "button");
  });

  it("renders the hidden input right after the root, outside it", () => {
    render(Example);
    expect(checkbox().nextElementSibling).toBe(hiddenInput());
    expect(checkbox().contains(hiddenInput())).toBe(false);
    expect(hiddenInput()).toHaveAttribute("type", "checkbox");
    expect(hiddenInput()).toHaveAttribute("aria-hidden", "true");
    expect(hiddenInput()).toHaveAttribute("tabindex", "-1");
    expect(hiddenInput()).not.toHaveAttribute("id");
  });

  it("hides the hidden input visually and seeds its initial state", () => {
    render(FormExample, { defaultChecked: true });
    // `defaultChecked` is the initial state a native reset restores; the live `checked` is
    // owned by `trackCheckbox`.
    expect(hiddenInput().defaultChecked).toBe(true);
    expect(hiddenInput()).toHaveAttribute("checked");
    expect(hiddenInput().checked).toBe(true);
    expect(hiddenInput().style.position).toBe("absolute");
    expect(hiddenInput().style.width).toBe("1px");
    expect(hiddenInput().style.whiteSpace).toBe("nowrap");
  });

  it.each(checkboxSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(Example, { onCheckedChange });
    checkbox().focus();
    await press(user, binding);
    const toggles = keyboardOutcome[binding.code];
    expect(checkbox()).toHaveAttribute("aria-checked", String(Boolean(toggles)));
    expect(onCheckedChange).toHaveBeenCalledTimes(toggles ? 1 : 0);
  });

  it("does not submit the form on Enter", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
    render(FormExample);
    form().addEventListener("submit", onSubmit);
    checkbox().focus();
    await user.keyboard("{Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("toggles on click", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(checkbox());
    expect(checkbox()).toBeChecked();
    await user.click(checkbox());
    expect(checkbox()).not.toBeChecked();
  });

  it.each([
    { checked: true, aria: "true", state: "checked" },
    { checked: false, aria: "false", state: "unchecked" },
    { checked: "indeterminate", aria: "mixed", state: "indeterminate" },
  ] as const)(
    "marks the $state state with aria-checked=$aria and data-state=$state",
    ({ checked, aria, state }) => {
      render(Example, { checked, indicatorProps: { forceMount: true } });
      expect(checkbox()).toHaveAttribute("aria-checked", aria);
      expect(checkbox()).toHaveAttribute("data-state", state);
      expect(indicator()).toHaveAttribute("data-state", state);
    },
  );

  it("mirrors each state onto the hidden input", async () => {
    const wrapper = render(Example, { checked: true });
    expect(hiddenInput().checked).toBe(true);
    // A controlled change reaches the hidden input when the root pushes its props to the
    // machine, in the pre-flush before the next render.
    await wrapper.setProps({ checked: "indeterminate" });
    expect(hiddenInput().indeterminate).toBe(true);
    expect(hiddenInput().checked).toBe(false);
    await wrapper.setProps({ checked: false });
    expect(hiddenInput().indeterminate).toBe(false);
    expect(hiddenInput().checked).toBe(false);
  });

  it("renders the indicator only while checked or indeterminate", async () => {
    const user = userEvent.setup();
    const wrapper = render(Example);
    expect(indicator()).toBeNull();
    await user.click(checkbox());
    expect(indicator()).toHaveAttribute("aria-hidden", "true");
    await wrapper.setProps({ checked: "indeterminate" });
    expect(indicator()).not.toBeNull();
  });

  it("keeps the indicator mounted with forceMount", () => {
    render(Example, { indicatorProps: { forceMount: true } });
    expect(indicator()).toHaveAttribute("data-state", "unchecked");
  });

  it("checks an indeterminate checkbox when activated", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(Example, { defaultChecked: "indeterminate", onCheckedChange });
    await user.click(checkbox());
    expect(checkbox()).toHaveAttribute("aria-checked", "true");
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("toggles uncontrolled from defaultChecked and reports onCheckedChange", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(Example, { defaultChecked: true, onCheckedChange });
    expect(checkbox()).toBeChecked();
    await user.click(checkbox());
    expect(checkbox()).not.toBeChecked();
    expect(onCheckedChange).toHaveBeenCalledWith(false);
  });

  it("follows the controlled checked prop", async () => {
    const user = userEvent.setup();
    const checked = ref<CheckboxCheckedState>("indeterminate");
    renderTree(() => [
      h(Example, {
        checked: checked.value,
        onCheckedChange: (next: CheckboxCheckedState) => {
          checked.value = next;
        },
      }),
      h("output", null, String(checked.value)),
    ]);
    expect(checkbox()).toHaveAttribute("aria-checked", "mixed");
    await user.click(checkbox());
    await nextTick();
    expect(checkbox()).toBeChecked();
    expect(document.querySelector("output")).toHaveTextContent("true");
    await user.click(checkbox());
    await nextTick();
    expect(checkbox()).not.toBeChecked();
  });

  it("follows a controlled v-model:checked", async () => {
    const user = userEvent.setup();
    const checked = ref<CheckboxCheckedState>("indeterminate");
    renderTree(() => [
      h(Example, {
        checked: checked.value,
        "onUpdate:checked": (next: CheckboxCheckedState) => {
          checked.value = next;
        },
      }),
      h("output", null, String(checked.value)),
    ]);
    expect(checkbox()).toHaveAttribute("aria-checked", "mixed");
    await user.click(checkbox());
    await nextTick();
    expect(document.querySelector("output")).toHaveTextContent("true");
    expect(checkbox()).toBeChecked();
    expect(hiddenInput().checked).toBe(true);
    await user.click(checkbox());
    await nextTick();
    expect(document.querySelector("output")).toHaveTextContent("false");
    expect(checkbox()).not.toBeChecked();
    checked.value = "indeterminate";
    await nextTick();
    expect(checkbox()).toHaveAttribute("aria-checked", "mixed");
    expect(hiddenInput().indeterminate).toBe(true);
  });

  it("emits update:checked and onCheckedChange once per toggle", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const onUpdate = vi.fn();
    render(Example, { onCheckedChange, "onUpdate:checked": onUpdate });
    await user.click(checkbox());
    expect(onUpdate.mock.calls).toEqual([[true]]);
    expect(onCheckedChange.mock.calls).toEqual([[true]]);
  });

  it("casts checked written as a template attribute", () => {
    // `<CheckboxRoot checked>` compiles to `{ checked: "" }`.
    render(Example, { checked: "" });
    expect(checkbox()).toHaveAttribute("aria-checked", "true");
  });

  it("stays unchanged when the controlled parent keeps its state", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(FormExample, { checked: false, onCheckedChange });
    await user.click(checkbox());
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(checkbox()).not.toBeChecked();
    expect(hiddenInput().checked).toBe(false);
    expect(submitted()).toEqual([]);
  });

  it("re-renders useCheckbox consumers when the state changes", async () => {
    const user = userEvent.setup();
    const Mark = defineComponent({
      setup() {
        const getCheckbox = useCheckbox();
        return () => {
          const { checked } = getCheckbox();
          return h(
            "span",
            { "data-testid": "mark" },
            checked === "indeterminate" ? "-" : String(checked),
          );
        };
      },
    });
    renderTree(() =>
      h(CheckboxRoot, { "aria-label": "Accept terms", defaultChecked: "indeterminate" }, () =>
        h(CheckboxIndicator, null, () => h(Mark)),
      ),
    );
    const mark = () => document.querySelector('[data-testid="mark"]');
    expect(mark()).toHaveTextContent("-");
    await user.click(checkbox());
    expect(mark()).toHaveTextContent("true");
  });

  describe("labelling", () => {
    it("toggles once when a label pointing at the root is clicked", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      renderTree(() => [
        h(CheckboxRoot, { id: "terms", onCheckedChange }, () => h(CheckboxIndicator)),
        h("label", { for: "terms" }, "Accept terms"),
      ]);
      expect(checkbox()).toHaveAccessibleName("Accept terms");
      await user.click(byText("Accept terms"));
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
      expect(checkbox()).toBeChecked();
    });

    it("toggles once when a wrapping label is clicked", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      renderTree(() =>
        h("label", null, [
          h(CheckboxRoot, { name: "terms", onCheckedChange }, () => h(CheckboxIndicator)),
          "Accept terms",
        ]),
      );
      expect(checkbox()).toHaveAccessibleName("Accept terms");
      await user.click(document.querySelector("label") as HTMLElement);
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
      expect(checkbox()).toBeChecked();
      expect(hiddenInput().checked).toBe(true);
    });

    it("toggles once when the root inside a wrapping label is clicked", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      renderTree(() => h("label", null, [h(CheckboxRoot, { onCheckedChange }), "Accept terms"]));
      await user.click(checkbox());
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
      expect(checkbox()).toBeChecked();
    });
  });

  describe("form participation", () => {
    it("submits the value under its name while checked", async () => {
      const user = userEvent.setup();
      render(FormExample, { value: "yes" });
      expect(submitted()).toEqual([]);
      await user.click(checkbox());
      expect(submitted()).toEqual(["yes"]);
    });

    it("submits on by default and nothing while unchecked or indeterminate", async () => {
      const user = userEvent.setup();
      const wrapper = render(FormExample, { defaultChecked: true });
      expect(submitted()).toEqual(["on"]);
      await user.click(checkbox());
      expect(submitted()).toEqual([]);
      await wrapper.setProps({ checked: "indeterminate" });
      expect(submitted()).toEqual([]);
    });

    it("joins a form by id through the form prop", async () => {
      const user = userEvent.setup();
      renderTree(() => [
        h("form", { id: "signup", "aria-label": "Signup" }),
        h(CheckboxRoot, { "aria-label": "Accept terms", name: "terms", form: "signup" }, () =>
          h(CheckboxIndicator),
        ),
      ]);
      await user.click(checkbox());
      expect(submitted()).toEqual(["on"]);
    });

    it("follows a form prop that changes after mount", async () => {
      const user = userEvent.setup();
      const formId = ref("first");
      renderTree(() => [
        h("form", { id: "first", "aria-label": "First" }, h("button", { type: "reset" }, "1")),
        h("form", { id: "second", "aria-label": "Second" }, h("button", { type: "reset" }, "2")),
        h(CheckboxRoot, {
          "aria-label": "Accept terms",
          name: "terms",
          form: formId.value,
          defaultChecked: true,
        }),
      ]);
      formId.value = "second";
      await nextTick();
      expect(hiddenInput().form?.id).toBe("second");
      await user.click(checkbox());
      expect(checkbox()).not.toBeChecked();
      // The reset of the old form no longer reaches the checkbox; the new one does.
      await user.click(button("1"));
      await nextTick();
      expect(checkbox()).not.toBeChecked();
      await user.click(button("2"));
      await vi.waitFor(() => expect(checkbox()).toBeChecked());
    });

    it("restores the initial state when the form resets", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(FormExample, { defaultChecked: "indeterminate", onCheckedChange });
      await user.click(checkbox());
      expect(checkbox()).toBeChecked();
      await user.click(button("Reset"));
      await vi.waitFor(() => expect(checkbox()).toHaveAttribute("aria-checked", "mixed"));
      expect(hiddenInput().indeterminate).toBe(true);
      expect(onCheckedChange).toHaveBeenLastCalledWith("indeterminate");
    });

    it("fires a native change event on the form when the user toggles", async () => {
      const user = userEvent.setup();
      render(FormExample);
      const changes: boolean[] = [];
      form().addEventListener("change", (event) => {
        changes.push((event.target as HTMLInputElement).checked);
      });
      await user.click(checkbox());
      await user.click(checkbox());
      expect(changes).toEqual([true, false]);
    });

    it("does not fire change events for controlled or reset changes", async () => {
      const user = userEvent.setup();
      const wrapper = render(FormExample, { checked: false });
      const onChange = vi.fn();
      form().addEventListener("change", onChange);
      await wrapper.setProps({ checked: true });
      await wrapper.setProps({ checked: "indeterminate" });
      await user.click(button("Reset"));
      await vi.waitFor(() => expect(hiddenInput().checked).toBe(false));
      expect(onChange).not.toHaveBeenCalled();
    });

    it("reports user toggles to the hidden input's onChange", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn((event: Event) => (event.target as HTMLInputElement).checked);
      render(FormExample, { hiddenInputProps: { onChange } });
      await user.click(checkbox());
      await user.click(checkbox());
      expect(onChange.mock.results.map((result) => result.value)).toEqual([true, false]);
    });

    it("bubbles one click per toggle to ancestors", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      renderTree(() => h("div", { onClick }, h(FormExample)));
      await user.click(checkbox());
      expect(onClick).toHaveBeenCalledTimes(1);
      expect((onClick.mock.calls[0]?.[0] as Event).target).toBe(checkbox());
    });

    it("fails native validation while required and unchecked", async () => {
      const user = userEvent.setup();
      render(FormExample, { required: true });
      expect(checkbox()).toHaveAttribute("aria-required", "true");
      expect(form().checkValidity()).toBe(false);
      expect(hiddenInput().validity.valueMissing).toBe(true);
      await user.click(checkbox());
      expect(form().checkValidity()).toBe(true);
    });

    it("moves focus to the root when validation focuses the hidden input", () => {
      render(FormExample, { required: true });
      hiddenInput().focus();
      expect(checkbox()).toHaveFocus();
    });
  });

  describe("disabled and read-only", () => {
    it("ignores the pointer and the keyboard while disabled and leaves the value out", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(FormExample, { disabled: true, defaultChecked: true, onCheckedChange });
      expect(checkbox()).toBeDisabled();
      expect(checkbox()).toHaveAttribute("data-disabled", "");
      await user.click(checkbox());
      await user.tab();
      expect(checkbox()).not.toHaveFocus();
      expect(onCheckedChange).not.toHaveBeenCalled();
      expect(hiddenInput()).toBeDisabled();
      expect(submitted()).toEqual([]);
    });

    it("stays focusable but ignores clicks, Space, and label clicks while read-only", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      renderTree(() => [
        h("label", { for: "terms" }, "Accept terms"),
        h(CheckboxRoot, { ids: { root: "terms" }, readOnly: true, onCheckedChange }, () =>
          h(CheckboxIndicator),
        ),
      ]);
      expect(checkbox()).toHaveAttribute("aria-readonly", "true");
      expect(checkbox()).toHaveAttribute("data-readonly", "");
      await user.click(checkbox());
      await user.click(byText("Accept terms"));
      checkbox().focus();
      expect(checkbox()).toHaveFocus();
      expect(checkbox()).toBeEnabled();
      await press(user, "Space");
      expect(onCheckedChange).not.toHaveBeenCalled();
      expect(checkbox()).not.toBeChecked();
    });

    it("submits the value while read-only", () => {
      render(FormExample, { readOnly: true, defaultChecked: true });
      expect(submitted()).toEqual(["on"]);
    });

    it("marks an invalid checkbox with aria-invalid and data-invalid", () => {
      render(Example, { invalid: true });
      expect(checkbox()).toHaveAttribute("aria-invalid", "true");
      expect(checkbox()).toHaveAttribute("data-invalid", "");
    });
  });

  describe("inside a field", () => {
    const FieldExample = defineComponent({
      name: "CheckboxFieldExample",
      inheritAttrs: false,
      props: {
        checkbox: Object as PropType<Record<string, unknown>>,
      },
      setup(props, { attrs }) {
        return () =>
          h("form", { "aria-label": "Signup" }, [
            h(FieldRoot, attrs, () => [
              h(CheckboxRoot, { name: "terms", ...props.checkbox }, () => h(CheckboxIndicator)),
              h(FieldLabel, null, () => "Accept terms"),
              h(FieldDescription, null, () => "You can withdraw at any time."),
              h(FieldError, null, () => "You must accept the terms."),
            ]),
          ]);
      },
    });

    it("takes the field's label and toggles once when it is clicked", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(FieldExample, { checkbox: { onCheckedChange } });
      await nextTick();
      expect(checkbox()).toHaveAccessibleName("Accept terms");
      expect(byText("Accept terms")).toHaveAttribute("for", checkbox().id);
      await user.click(byText("Accept terms"));
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
      expect(checkbox()).toBeChecked();
    });

    it("is described by the field's description and, while invalid, its error", async () => {
      const wrapper = render(FieldExample);
      await nextTick();
      expect(checkbox()).toHaveAccessibleDescription("You can withdraw at any time.");
      await wrapper.setProps({ invalid: true });
      await nextTick();
      expect(checkbox()).toHaveAccessibleDescription(
        "You can withdraw at any time. You must accept the terms.",
      );
    });

    it("inherits disabled, invalid, required, and readOnly from the field", () => {
      render(FieldExample, { disabled: true, invalid: true, required: true, readOnly: true });
      expect(checkbox()).toBeDisabled();
      expect(checkbox()).toHaveAttribute("aria-invalid", "true");
      expect(checkbox()).toHaveAttribute("aria-required", "true");
      expect(checkbox()).toHaveAttribute("aria-readonly", "true");
      for (const attr of ["data-disabled", "data-invalid", "data-required", "data-readonly"]) {
        expect(checkbox()).toHaveAttribute(attr, "");
      }
      expect(hiddenInput()).toBeRequired();
      expect(hiddenInput()).toBeDisabled();
    });

    it("lets its own props win over the field's", () => {
      render(FieldExample, {
        disabled: true,
        invalid: true,
        required: true,
        checkbox: {
          disabled: false,
          invalid: false,
          required: false,
          "aria-describedby": "own-help",
        },
      });
      expect(checkbox()).toBeEnabled();
      expect(checkbox()).not.toHaveAttribute("aria-invalid");
      expect(checkbox()).not.toHaveAttribute("aria-required");
      expect(checkbox()).toHaveAttribute("aria-describedby", "own-help");
      expect(hiddenInput()).not.toBeRequired();
    });

    it("the label follows an explicit id on Checkbox", async () => {
      const user = userEvent.setup();
      render(FieldExample, { checkbox: { id: "terms" } });
      expect(checkbox()).toHaveAttribute("id", "terms");
      await vi.waitFor(() => expect(byText("Accept terms")).toHaveAttribute("for", "terms"));
      expect(checkbox()).toHaveAccessibleName("Accept terms");
      await user.click(byText("Accept terms"));
      expect(checkbox()).toBeChecked();
    });

    it("the label follows an explicit ids.root on Checkbox", async () => {
      render(FieldExample, { checkbox: { ids: { root: "terms-root" } } });
      expect(checkbox()).toHaveAttribute("id", "terms-root");
      await vi.waitFor(() => expect(byText("Accept terms")).toHaveAttribute("for", "terms-root"));
    });

    it("has no axe violations inside an invalid field", async () => {
      const wrapper = render(FieldExample, { invalid: true, required: true });
      await nextTick();
      await expectNoAxeViolations(wrapper.element as HTMLElement);
    });
  });

  it("composes the root onto another element with as", async () => {
    // A tag other than `button` drops the native button attributes, so it brings its own focus.
    const user = userEvent.setup();
    renderTree(() =>
      h(
        CheckboxRoot,
        { as: "span", tabindex: 0, "aria-label": "Accept terms", "data-testid": "custom" },
        () => h(CheckboxIndicator),
      ),
    );
    const root = document.querySelector<HTMLElement>('[data-testid="custom"]') as HTMLElement;
    expect(root).toBe(checkbox());
    expect(root.tagName).toBe("SPAN");
    expect(root).toHaveAttribute("data-slot", "root");
    expect(root).not.toHaveAttribute("type");
    await user.click(root);
    expect(root).toHaveAttribute("aria-checked", "true");
    expect(root.nextElementSibling).toBe(hiddenInput());
  });

  it("forwards host attributes and className to the root and the indicator", () => {
    renderTree(() =>
      h(
        CheckboxRoot,
        { "aria-label": "Accept terms", class: "box", "data-testid": "root", defaultChecked: true },
        () => h(CheckboxIndicator, { class: "mark" }),
      ),
    );
    expect(document.querySelector('[data-testid="root"]')).toHaveClass("box");
    expect(indicator()).toHaveClass("mark");
  });

  it("does not re-attach a consumer ref when the checkbox re-renders", async () => {
    // In Vue a consumer `ref` on the root receives the component instance; the root renders two
    // elements, and its own element ref is `service.ref("root")`, created once. So the check is
    // that the ref is never detached (`null`) or handed another instance, and the button is
    // never replaced, while the checkbox re-renders.
    const user = userEvent.setup();
    const consumerRef = vi.fn();
    renderTree(() =>
      h(CheckboxRoot, { ref: consumerRef, "aria-label": "Accept terms" }, () =>
        h(CheckboxIndicator),
      ),
    );
    const root = checkbox();
    await user.click(checkbox());
    await user.click(checkbox());
    expect(checkbox()).toBe(root);
    expect(consumerRef).toHaveBeenCalled();
    const instances = new Set(consumerRef.mock.calls.map(([instance]) => instance as unknown));
    expect(instances.size).toBe(1);
    expect([...instances][0]).not.toBeNull();
  });

  it.each([
    { state: "unchecked", checked: false },
    { state: "checked", checked: true },
    { state: "indeterminate", checked: "indeterminate" },
  ] as const)("has no axe violations when $state", async ({ checked }) => {
    const wrapper = render(FormExample, { checked, required: true });
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });
});
