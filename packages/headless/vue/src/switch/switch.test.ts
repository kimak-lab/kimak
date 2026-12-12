import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { machinePropKeys } from "@kimak/core";
import { switchSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import {
  createSSRApp,
  defineComponent,
  h,
  nextTick,
  ref,
  type Component,
  type PropType,
} from "vue";
import { renderToString } from "vue/server-renderer";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DirectionProvider } from "../direction.js";
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "../field/index.js";
import { Switch, SwitchRoot, SwitchThumb, useSwitch, type SwitchThumbProps } from "./index.js";

/** A switch with a thumb. Attributes go to the root. */
const Example = defineComponent({
  name: "SwitchExample",
  inheritAttrs: false,
  props: {
    thumbProps: Object as PropType<SwitchThumbProps & Record<string, unknown>>,
  },
  setup(props, { attrs }) {
    return () =>
      h(SwitchRoot, { "aria-label": "Wi-Fi", ...attrs }, () =>
        h(SwitchThumb, props.thumbProps ?? null),
      );
  },
});

/** A form that records what it would submit. Attributes go to the root. */
const FormExample = defineComponent({
  name: "SwitchFormExample",
  inheritAttrs: false,
  setup(_props, { attrs }) {
    return () =>
      h("form", { "aria-label": "Settings" }, [
        h(SwitchRoot, { "aria-label": "Wi-Fi", name: "wifi", ...attrs }, () => h(SwitchThumb)),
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

/**
 * Props the way a template compiles attributes (`<SwitchRoot checked>` is `{ checked: "" }`),
 * which the typed props of `h()` reject.
 */
const templateProps = (props: Record<string, unknown>): Record<string, unknown> => props;

afterEach(() => {
  unmount?.();
  unmount = undefined;
  vi.restoreAllMocks();
});

const switchRoot = () => document.querySelector<HTMLElement>('[role="switch"]') as HTMLElement;
const thumb = () => document.querySelector('[data-scope="switch"][data-slot="thumb"]');
const hiddenInput = () =>
  document.querySelector<HTMLInputElement>('[data-scope="switch"][data-slot="hiddenInput"]')!;
const form = () => document.querySelector("form") as HTMLFormElement;
const submitted = () => new FormData(form()).getAll("wifi");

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

/** What each spec keyboard row does to a switch that is off. */
const keyboardOutcome: Record<string, boolean> = { Space: true, Enter: true };

describe("Switch", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Switch).toEqual({ Root: SwitchRoot, Thumb: SwitchThumb });
  });

  it("declares every machine prop from the spec", () => {
    expect(Object.keys(SwitchRoot.props)).toEqual(
      expect.arrayContaining([...machinePropKeys(switchSpec)]),
    );
  });

  it("throws when a part is used outside its root", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => mount(SwitchThumb)).toThrow("[kimak] Switch parts must be wrapped in SwitchRoot");
  });

  it("renders the root, the thumb, and the hidden input with the switch anatomy", () => {
    render(Example);
    const parts = document.querySelectorAll('[data-scope="switch"]');
    expect([...parts].map((part) => [part.tagName, part.getAttribute("data-slot")])).toEqual([
      ["BUTTON", "root"],
      ["SPAN", "thumb"],
      ["INPUT", "hiddenInput"],
    ]);
    expect(switchRoot()).toHaveAttribute("type", "button");
  });

  it("renders the hidden input right after the root, outside it", () => {
    render(Example);
    expect(switchRoot().nextElementSibling).toBe(hiddenInput());
    expect(switchRoot().contains(hiddenInput())).toBe(false);
    expect(hiddenInput()).toHaveAttribute("type", "checkbox");
    expect(hiddenInput()).toHaveAttribute("aria-hidden", "true");
    expect(hiddenInput()).toHaveAttribute("tabindex", "-1");
    expect(hiddenInput()).not.toHaveAttribute("id");
  });

  it("hides the hidden input visually and seeds its initial state", () => {
    render(FormExample, { defaultChecked: true });
    // `defaultChecked` is the initial state a native reset restores; the live `checked` is
    // owned by `trackSwitch`.
    expect(hiddenInput().defaultChecked).toBe(true);
    expect(hiddenInput()).toHaveAttribute("checked");
    expect(hiddenInput().checked).toBe(true);
    expect(hiddenInput().style.position).toBe("absolute");
    expect(hiddenInput().style.width).toBe("1px");
    expect(hiddenInput().style.whiteSpace).toBe("nowrap");
  });

  it("keeps the hidden input's visually hidden style when hiddenInputProps sets a style string", () => {
    render(FormExample, {
      hiddenInputProps: { style: "outline: none", class: ["a", { b: true }] },
    });
    expect(hiddenInput().style.position).toBe("absolute");
    expect(hiddenInput().style.outline).toBe("none");
    expect(hiddenInput()).toHaveClass("a", "b");
  });

  it.each(switchSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(Example, { onCheckedChange });
    switchRoot().focus();
    await press(user, binding);
    const toggles = keyboardOutcome[binding.code];
    expect(switchRoot()).toHaveAttribute("aria-checked", String(Boolean(toggles)));
    expect(onCheckedChange).toHaveBeenCalledTimes(toggles ? 1 : 0);
  });

  it("does not submit the form on Enter", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
    render(FormExample);
    form().addEventListener("submit", onSubmit);
    switchRoot().focus();
    await user.keyboard("{Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("toggles on click", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(switchRoot());
    expect(switchRoot()).toBeChecked();
    await user.click(switchRoot());
    expect(switchRoot()).not.toBeChecked();
  });

  it.each([
    { checked: true, aria: "true", state: "checked" },
    { checked: false, aria: "false", state: "unchecked" },
  ] as const)(
    "marks the $state state with aria-checked=$aria and data-state=$state",
    ({ checked, aria, state }) => {
      render(Example, { checked });
      expect(switchRoot()).toHaveAttribute("aria-checked", aria);
      expect(switchRoot()).toHaveAttribute("data-state", state);
      expect(thumb()).toHaveAttribute("data-state", state);
    },
  );

  it("mirrors each state onto the hidden input", async () => {
    const wrapper = render(Example, { checked: true });
    expect(hiddenInput().checked).toBe(true);
    // A controlled change reaches the hidden input when the root pushes its props to the
    // machine, in the pre-flush before the next render.
    await wrapper.setProps({ checked: false });
    expect(hiddenInput().checked).toBe(false);
    await wrapper.setProps({ checked: true });
    expect(hiddenInput().checked).toBe(true);
  });

  it("renders the thumb in both states, hidden from assistive technology", async () => {
    const user = userEvent.setup();
    render(Example);
    expect(thumb()).toHaveAttribute("data-state", "unchecked");
    expect(thumb()).toHaveAttribute("aria-hidden", "true");
    expect(switchRoot().contains(thumb())).toBe(true);
    await user.click(switchRoot());
    expect(thumb()).toHaveAttribute("data-state", "checked");
  });

  it("keeps an icon in the thumb out of the accessible name", () => {
    renderTree(() =>
      h(SwitchRoot, { "aria-label": "Dark mode" }, () => h(SwitchThumb, null, () => "Moon")),
    );
    expect(switchRoot()).toHaveAccessibleName("Dark mode");
  });

  it("toggles uncontrolled from defaultChecked and reports onCheckedChange", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(Example, { defaultChecked: true, onCheckedChange });
    expect(switchRoot()).toBeChecked();
    await user.click(switchRoot());
    expect(switchRoot()).not.toBeChecked();
    expect(onCheckedChange).toHaveBeenCalledWith(false);
  });

  it("follows the controlled checked prop", async () => {
    const user = userEvent.setup();
    const checked = ref(false);
    renderTree(() => [
      h(Example, {
        checked: checked.value,
        onCheckedChange: (next: boolean) => {
          checked.value = next;
        },
      }),
      h("output", null, String(checked.value)),
    ]);
    expect(switchRoot()).toHaveAttribute("aria-checked", "false");
    await user.click(switchRoot());
    await nextTick();
    expect(switchRoot()).toBeChecked();
    expect(document.querySelector("output")).toHaveTextContent("true");
    await user.click(switchRoot());
    await nextTick();
    expect(switchRoot()).not.toBeChecked();
  });

  it("follows a controlled v-model:checked", async () => {
    const user = userEvent.setup();
    const checked = ref(false);
    renderTree(() => [
      h(Example, {
        checked: checked.value,
        "onUpdate:checked": (next: boolean) => {
          checked.value = next;
        },
      }),
      h("output", null, String(checked.value)),
    ]);
    expect(switchRoot()).toHaveAttribute("aria-checked", "false");
    await user.click(switchRoot());
    await nextTick();
    expect(document.querySelector("output")).toHaveTextContent("true");
    expect(switchRoot()).toBeChecked();
    expect(hiddenInput().checked).toBe(true);
    await user.click(switchRoot());
    await nextTick();
    expect(document.querySelector("output")).toHaveTextContent("false");
    expect(switchRoot()).not.toBeChecked();
    checked.value = true;
    await nextTick();
    expect(switchRoot()).toBeChecked();
    expect(hiddenInput().checked).toBe(true);
  });

  it("emits update:checked and onCheckedChange once per toggle", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const onUpdate = vi.fn();
    render(Example, { onCheckedChange, "onUpdate:checked": onUpdate });
    await user.click(switchRoot());
    expect(onUpdate.mock.calls).toEqual([[true]]);
    expect(onCheckedChange.mock.calls).toEqual([[true]]);
  });

  it.each([
    ["checked", { checked: "" }],
    ["default-checked", { "default-checked": "" }],
  ])("casts %s written as a template attribute", (_name, props) => {
    // `<SwitchRoot checked>` compiles to `{ checked: "" }`.
    renderTree(() => h(SwitchRoot, templateProps({ "aria-label": "Wi-Fi", ...props })));
    expect(switchRoot()).toHaveAttribute("aria-checked", "true");
  });

  it("stays unchanged when the controlled parent keeps its state", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(FormExample, { checked: false, onCheckedChange });
    await user.click(switchRoot());
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(switchRoot()).not.toBeChecked();
    expect(hiddenInput().checked).toBe(false);
    expect(submitted()).toEqual([]);
  });

  it("re-renders useSwitch consumers when the state changes", async () => {
    const user = userEvent.setup();
    const Mark = defineComponent({
      setup() {
        const getSwitch = useSwitch();
        return () => h("span", { "data-testid": "mark" }, String(getSwitch().checked));
      },
    });
    renderTree(() =>
      h(SwitchRoot, { "aria-label": "Wi-Fi" }, () => h(SwitchThumb, null, () => h(Mark))),
    );
    const mark = () => document.querySelector('[data-testid="mark"]');
    expect(mark()).toHaveTextContent("false");
    await user.click(switchRoot());
    expect(mark()).toHaveTextContent("true");
  });

  describe("direction", () => {
    it("writes ltr on the root by default and the dir prop when set", async () => {
      const wrapper = render(Example);
      expect(switchRoot()).toHaveAttribute("dir", "ltr");
      await wrapper.setProps({ dir: "rtl" });
      expect(switchRoot()).toHaveAttribute("dir", "rtl");
    });

    it("takes the direction from a DirectionProvider", async () => {
      const dir = ref<"ltr" | "rtl">("rtl");
      renderTree(() => h(DirectionProvider, { dir: dir.value }, () => h(Example)));
      expect(switchRoot()).toHaveAttribute("dir", "rtl");
      dir.value = "ltr";
      await nextTick();
      expect(switchRoot()).toHaveAttribute("dir", "ltr");
    });
  });

  describe("labelling", () => {
    it("toggles once when a label pointing at the root is clicked", async () => {
      // The root's id is the `id` prop itself, so `<label for>` reaches it without `ids`.
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      renderTree(() => [
        h(SwitchRoot, { id: "wifi", onCheckedChange }, () => h(SwitchThumb)),
        h("label", { for: "wifi" }, "Wi-Fi"),
      ]);
      expect(switchRoot()).toHaveAttribute("id", "wifi");
      expect(switchRoot()).toHaveAccessibleName("Wi-Fi");
      await user.click(byText("Wi-Fi"));
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
      expect(switchRoot()).toBeChecked();
    });

    it("toggles once when a wrapping label is clicked", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      renderTree(() =>
        h("label", null, [
          h(SwitchRoot, { name: "wifi", onCheckedChange }, () => h(SwitchThumb)),
          "Wi-Fi",
        ]),
      );
      expect(switchRoot()).toHaveAccessibleName("Wi-Fi");
      await user.click(document.querySelector("label") as HTMLElement);
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
      expect(switchRoot()).toBeChecked();
      expect(hiddenInput().checked).toBe(true);
    });

    it("toggles once when the root inside a wrapping label is clicked", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      renderTree(() => h("label", null, [h(SwitchRoot, { onCheckedChange }), "Wi-Fi"]));
      await user.click(switchRoot());
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
      expect(switchRoot()).toBeChecked();
    });
  });

  describe("form participation", () => {
    it("submits the value under its name while checked", async () => {
      const user = userEvent.setup();
      render(FormExample, { value: "yes" });
      expect(submitted()).toEqual([]);
      await user.click(switchRoot());
      expect(submitted()).toEqual(["yes"]);
    });

    it("submits on by default and nothing while unchecked", async () => {
      const user = userEvent.setup();
      render(FormExample, { defaultChecked: true });
      expect(submitted()).toEqual(["on"]);
      await user.click(switchRoot());
      expect(submitted()).toEqual([]);
    });

    it("joins a form by id through the form prop", async () => {
      const user = userEvent.setup();
      renderTree(() => [
        h("form", { id: "settings", "aria-label": "Settings" }),
        h(SwitchRoot, { "aria-label": "Wi-Fi", name: "wifi", form: "settings" }, () =>
          h(SwitchThumb),
        ),
      ]);
      await user.click(switchRoot());
      expect(submitted()).toEqual(["on"]);
    });

    it("follows a form prop that changes after mount", async () => {
      const user = userEvent.setup();
      const formId = ref("first");
      renderTree(() => [
        h("form", { id: "first", "aria-label": "First" }, h("button", { type: "reset" }, "1")),
        h("form", { id: "second", "aria-label": "Second" }, h("button", { type: "reset" }, "2")),
        h(SwitchRoot, {
          "aria-label": "Wi-Fi",
          name: "wifi",
          form: formId.value,
          defaultChecked: true,
        }),
      ]);
      formId.value = "second";
      await nextTick();
      expect(hiddenInput().form?.id).toBe("second");
      await user.click(switchRoot());
      expect(switchRoot()).not.toBeChecked();
      // The reset of the old form no longer reaches the switch; the new one does.
      await user.click(button("1"));
      await nextTick();
      expect(switchRoot()).not.toBeChecked();
      await user.click(button("2"));
      await vi.waitFor(() => expect(switchRoot()).toBeChecked());
    });

    it("restores the initial state when the form resets", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(FormExample, { defaultChecked: true, onCheckedChange });
      await user.click(switchRoot());
      expect(switchRoot()).not.toBeChecked();
      await user.click(button("Reset"));
      await vi.waitFor(() => expect(switchRoot()).toBeChecked());
      expect(hiddenInput().checked).toBe(true);
      expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    });

    it("fires a native change event on the form when the user toggles", async () => {
      const user = userEvent.setup();
      render(FormExample);
      const changes: boolean[] = [];
      form().addEventListener("change", (event) => {
        changes.push((event.target as HTMLInputElement).checked);
      });
      await user.click(switchRoot());
      await user.click(switchRoot());
      expect(changes).toEqual([true, false]);
    });

    it("does not fire change events for controlled or reset changes", async () => {
      const user = userEvent.setup();
      const wrapper = render(FormExample, { checked: false });
      const onChange = vi.fn();
      form().addEventListener("change", onChange);
      await wrapper.setProps({ checked: true });
      expect(hiddenInput().checked).toBe(true);
      await user.click(button("Reset"));
      await vi.waitFor(() => expect(hiddenInput().checked).toBe(true));
      expect(onChange).not.toHaveBeenCalled();
    });

    it("keeps the controlled state on the hidden input when the parent ignores a form reset", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      const wrapper = render(FormExample, { checked: false });
      await wrapper.setProps({ checked: true, onCheckedChange });
      expect(hiddenInput().checked).toBe(true);
      await user.click(button("Reset"));
      await vi.waitFor(() => expect(onCheckedChange).toHaveBeenCalledWith(false));
      expect(switchRoot()).toBeChecked();
      expect(hiddenInput().checked).toBe(true);
      expect(submitted()).toEqual(["on"]);
    });

    it("reports user toggles to the hidden input's onChange", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn((event: Event) => (event.target as HTMLInputElement).checked);
      render(FormExample, { hiddenInputProps: { onChange } });
      await user.click(switchRoot());
      await user.click(switchRoot());
      expect(onChange.mock.results.map((result) => result.value)).toEqual([true, false]);
    });

    it("bubbles one click per toggle to ancestors", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      renderTree(() => h("div", { onClick }, h(FormExample)));
      await user.click(switchRoot());
      expect(onClick).toHaveBeenCalledTimes(1);
      expect((onClick.mock.calls[0]?.[0] as Event).target).toBe(switchRoot());
    });

    it("fails native validation while required and unchecked", async () => {
      const user = userEvent.setup();
      render(FormExample, { required: true });
      expect(switchRoot()).toHaveAttribute("aria-required", "true");
      expect(form().checkValidity()).toBe(false);
      expect(hiddenInput().validity.valueMissing).toBe(true);
      await user.click(switchRoot());
      expect(form().checkValidity()).toBe(true);
    });

    it("moves focus to the root when validation focuses the hidden input", () => {
      render(FormExample, { required: true });
      hiddenInput().focus();
      expect(switchRoot()).toHaveFocus();
    });
  });

  describe("disabled and read-only", () => {
    it("ignores the pointer and the keyboard while disabled and leaves the value out", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(FormExample, { disabled: true, defaultChecked: true, onCheckedChange });
      expect(switchRoot()).toBeDisabled();
      expect(switchRoot()).toHaveAttribute("data-disabled", "");
      await user.click(switchRoot());
      await user.tab();
      expect(switchRoot()).not.toHaveFocus();
      expect(onCheckedChange).not.toHaveBeenCalled();
      expect(hiddenInput()).toBeDisabled();
      expect(submitted()).toEqual([]);
    });

    it("stays focusable but ignores clicks, Space, Enter, and label clicks while read-only", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      renderTree(() => [
        h("label", { for: "wifi" }, "Wi-Fi"),
        h(SwitchRoot, { ids: { root: "wifi" }, readOnly: true, onCheckedChange }, () =>
          h(SwitchThumb),
        ),
      ]);
      expect(switchRoot()).toHaveAttribute("aria-readonly", "true");
      expect(switchRoot()).toHaveAttribute("data-readonly", "");
      await user.click(switchRoot());
      await user.click(byText("Wi-Fi"));
      switchRoot().focus();
      expect(switchRoot()).toHaveFocus();
      expect(switchRoot()).toBeEnabled();
      await press(user, "Space");
      await press(user, "Enter");
      expect(onCheckedChange).not.toHaveBeenCalled();
      expect(switchRoot()).not.toBeChecked();
    });

    it("makes the switch read-only from the read-only template spelling", () => {
      // `<SwitchRoot read-only>` compiles to `{ "read-only": "" }`, which Vue camelizes.
      renderTree(() => h(SwitchRoot, templateProps({ "aria-label": "Wi-Fi", "read-only": "" })));
      expect(switchRoot()).toHaveAttribute("aria-readonly", "true");
      expect(switchRoot()).toHaveAttribute("data-readonly", "");
    });

    it("submits the value while read-only", () => {
      render(FormExample, { readOnly: true, defaultChecked: true });
      expect(submitted()).toEqual(["on"]);
    });

    it("marks an invalid switch with aria-invalid and data-invalid", () => {
      render(Example, { invalid: true });
      expect(switchRoot()).toHaveAttribute("aria-invalid", "true");
      expect(switchRoot()).toHaveAttribute("data-invalid", "");
      expect(thumb()).toHaveAttribute("data-invalid", "");
    });
  });

  describe("inside a field", () => {
    const FieldExample = defineComponent({
      name: "SwitchFieldExample",
      inheritAttrs: false,
      props: {
        switchProps: Object as PropType<Record<string, unknown>>,
      },
      setup(props, { attrs }) {
        return () =>
          h("form", { "aria-label": "Settings" }, [
            h(FieldRoot, attrs, () => [
              h(SwitchRoot, { name: "wifi", ...props.switchProps }, () => h(SwitchThumb)),
              h(FieldLabel, null, () => "Wi-Fi"),
              h(FieldDescription, null, () => "Connect to known networks."),
              h(FieldError, null, () => "Wi-Fi must stay on."),
            ]),
          ]);
      },
    });

    it("takes the field's label and toggles once when it is clicked", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(FieldExample, { switchProps: { onCheckedChange } });
      await nextTick();
      expect(switchRoot()).toHaveAccessibleName("Wi-Fi");
      expect(byText("Wi-Fi")).toHaveAttribute("for", switchRoot().id);
      await user.click(byText("Wi-Fi"));
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
      expect(switchRoot()).toBeChecked();
    });

    it("is described by the field's description and, while invalid, its error", async () => {
      const wrapper = render(FieldExample);
      await nextTick();
      expect(switchRoot()).toHaveAccessibleDescription("Connect to known networks.");
      await wrapper.setProps({ invalid: true });
      await nextTick();
      expect(switchRoot()).toHaveAccessibleDescription(
        "Connect to known networks. Wi-Fi must stay on.",
      );
    });

    it("inherits disabled, invalid, required, and readOnly from the field", () => {
      render(FieldExample, { disabled: true, invalid: true, required: true, readOnly: true });
      expect(switchRoot()).toBeDisabled();
      expect(switchRoot()).toHaveAttribute("aria-invalid", "true");
      expect(switchRoot()).toHaveAttribute("aria-required", "true");
      expect(switchRoot()).toHaveAttribute("aria-readonly", "true");
      for (const attr of ["data-disabled", "data-invalid", "data-required", "data-readonly"]) {
        expect(switchRoot()).toHaveAttribute(attr, "");
      }
      expect(hiddenInput()).toBeRequired();
      expect(hiddenInput()).toBeDisabled();
    });

    it("lets its own props win over the field's", () => {
      render(FieldExample, {
        disabled: true,
        invalid: true,
        required: true,
        switchProps: {
          disabled: false,
          invalid: false,
          required: false,
          "aria-describedby": "own-help",
        },
      });
      expect(switchRoot()).toBeEnabled();
      expect(switchRoot()).not.toHaveAttribute("aria-invalid");
      expect(switchRoot()).not.toHaveAttribute("aria-required");
      expect(switchRoot()).toHaveAttribute("aria-describedby", "own-help");
      expect(hiddenInput()).not.toBeRequired();
    });

    it("the label follows an explicit id on Switch", async () => {
      const user = userEvent.setup();
      render(FieldExample, { switchProps: { id: "wifi" } });
      expect(switchRoot()).toHaveAttribute("id", "wifi");
      await vi.waitFor(() => expect(byText("Wi-Fi")).toHaveAttribute("for", "wifi"));
      expect(switchRoot()).toHaveAccessibleName("Wi-Fi");
      await user.click(byText("Wi-Fi"));
      expect(switchRoot()).toBeChecked();
    });

    it("the label follows an explicit ids.root on Switch", async () => {
      render(FieldExample, { switchProps: { ids: { root: "wifi-root" } } });
      expect(switchRoot()).toHaveAttribute("id", "wifi-root");
      await vi.waitFor(() => expect(byText("Wi-Fi")).toHaveAttribute("for", "wifi-root"));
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
        SwitchRoot,
        { as: "span", tabindex: 0, "aria-label": "Wi-Fi", "data-testid": "custom" },
        () => h(SwitchThumb),
      ),
    );
    const root = document.querySelector<HTMLElement>('[data-testid="custom"]') as HTMLElement;
    expect(root).toBe(switchRoot());
    expect(root.tagName).toBe("SPAN");
    expect(root).toHaveAttribute("data-slot", "root");
    expect(root).not.toHaveAttribute("type");
    await user.click(root);
    expect(root).toHaveAttribute("aria-checked", "true");
    expect(root.nextElementSibling).toBe(hiddenInput());
  });

  it("composes the thumb onto another element with as", () => {
    renderTree(() =>
      h(SwitchRoot, { "aria-label": "Wi-Fi", defaultChecked: true }, () =>
        h(SwitchThumb, { as: "i", "data-testid": "custom-thumb" }),
      ),
    );
    const custom = document.querySelector('[data-testid="custom-thumb"]') as HTMLElement;
    expect(custom).toBe(thumb());
    expect(custom.tagName).toBe("I");
    expect(custom).toHaveAttribute("data-state", "checked");
  });

  it("forwards host attributes and className to the root and the thumb", () => {
    renderTree(() =>
      h(
        SwitchRoot,
        { "aria-label": "Wi-Fi", class: "track", "data-testid": "root", defaultChecked: true },
        () => h(SwitchThumb, { class: "knob" }),
      ),
    );
    expect(document.querySelector('[data-testid="root"]')).toHaveClass("track");
    expect(thumb()).toHaveClass("knob");
  });

  it("does not re-attach a consumer ref when the switch re-renders", async () => {
    // In Vue a consumer `ref` on the root receives the component instance; the root renders two
    // elements, and its own element ref is `service.ref("root")`, created once. So the check is
    // that the ref is never detached (`null`) or handed another instance, and the button is
    // never replaced, while the switch re-renders.
    const user = userEvent.setup();
    const consumerRef = vi.fn();
    renderTree(() =>
      h(SwitchRoot, { ref: consumerRef, "aria-label": "Wi-Fi" }, () => h(SwitchThumb)),
    );
    const root = switchRoot();
    await user.click(switchRoot());
    await user.click(switchRoot());
    expect(switchRoot()).toBe(root);
    expect(consumerRef).toHaveBeenCalled();
    const instances = new Set(consumerRef.mock.calls.map(([instance]) => instance as unknown));
    expect(instances.size).toBe(1);
    expect([...instances][0]).not.toBeNull();
  });

  it("starts its effects after mount", async () => {
    // `trackSwitch` needs the hidden input's element, which does not exist while `setup()`
    // runs. Focus forwarding and the native change report only work once it has started.
    const user = userEvent.setup();
    render(FormExample, { required: true });
    await nextTick();
    hiddenInput().focus();
    expect(switchRoot()).toHaveFocus();
    const onChange = vi.fn();
    form().addEventListener("change", onChange);
    await user.click(switchRoot());
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("renders on the server without touching the document", async () => {
    const html = await renderToString(
      createSSRApp(FormExample, { id: "wifi", defaultChecked: true, required: true }),
    );
    expect(html).toContain('role="switch"');
    expect(html).toContain('id="wifi"');
    expect(html).toContain('aria-checked="true"');
    expect(html).toContain('data-state="checked"');
    expect(html).toMatch(/<\/button><input[^>]*data-slot="hiddenInput"/);
  });

  it.each([true, false])(
    "writes the initial state into the server-rendered hidden input (defaultChecked=%s)",
    async (defaultChecked) => {
      // Before hydration (or without JavaScript) the form submits from the static markup.
      const container = document.createElement("div");
      container.innerHTML = await renderToString(createSSRApp(FormExample, { defaultChecked }));
      document.body.append(container);
      expect(new FormData(form()).getAll("wifi")).toEqual(defaultChecked ? ["on"] : []);
    },
  );

  it("hydrates server markup without mismatch warnings and keeps working", async () => {
    const user = userEvent.setup();
    const container = document.createElement("div");
    container.innerHTML = await renderToString(
      createSSRApp(FormExample, { id: "wifi", defaultChecked: true }),
    );
    document.body.append(container);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const app = createSSRApp(FormExample, { id: "wifi", defaultChecked: true });
    app.mount(container);
    unmount = () => app.unmount();
    await nextTick();
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    expect(submitted()).toEqual(["on"]);
    await user.click(switchRoot());
    expect(switchRoot()).not.toBeChecked();
    expect(submitted()).toEqual([]);
    await user.click(button("Reset"));
    await vi.waitFor(() => expect(switchRoot()).toBeChecked());
    expect(submitted()).toEqual(["on"]);
  });

  it.each([
    { state: "unchecked", checked: false },
    { state: "checked", checked: true },
  ] as const)("has no axe violations when $state", async ({ checked }) => {
    const wrapper = render(FormExample, { checked, required: true });
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });

  it("has no axe violations while read-only and invalid", async () => {
    const wrapper = render(FormExample, { readOnly: true, invalid: true, defaultChecked: true });
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });
});
