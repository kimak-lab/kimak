import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { machinePropKeys } from "@kimak/core";
import { toggleSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { createSSRApp, defineComponent, h, nextTick, ref, type Component } from "vue";
import { renderToString } from "vue/server-renderer";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DirectionProvider } from "../direction.js";
import { Toggle, ToggleRoot, useToggle } from "./index.js";

/** A toggle named Bold. Attributes go to the root. */
const Example = defineComponent({
  name: "ToggleExample",
  inheritAttrs: false,
  setup(_props, { attrs }) {
    return () => h(ToggleRoot, { "aria-label": "Bold", ...attrs }, () => "B");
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
 * Props the way a template compiles attributes (`<ToggleRoot pressed>` is `{ pressed: "" }`),
 * which the typed props of `h()` reject.
 */
const templateProps = (props: Record<string, unknown>): Record<string, unknown> => props;

afterEach(() => {
  unmount?.();
  unmount = undefined;
  vi.restoreAllMocks();
});

const toggle = () =>
  document.querySelector<HTMLElement>('[data-scope="toggle"][data-slot="root"]') as HTMLElement;

describe("Toggle", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Toggle).toEqual({ Root: ToggleRoot });
  });

  it("declares every machine prop from the spec", () => {
    expect(Object.keys(ToggleRoot.props)).toEqual(
      expect.arrayContaining([...machinePropKeys(toggleSpec)]),
    );
  });

  it("throws when useToggle is used outside its root", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const Orphan = defineComponent({
      setup() {
        useToggle();
        return () => null;
      },
    });
    expect(() => mount(Orphan)).toThrow("[kimak] Toggle parts must be wrapped in ToggleRoot");
  });

  it("renders a native button with the toggle anatomy", () => {
    render(Example);
    expect(toggle().tagName).toBe("BUTTON");
    expect(toggle()).toHaveAccessibleName("Bold");
    expect(toggle()).toHaveAttribute("data-scope", "toggle");
    expect(toggle()).toHaveAttribute("data-slot", "root");
    expect(toggle()).toHaveAttribute("type", "button");
    expect(toggle()).not.toHaveAttribute("role");
  });

  it.each(toggleSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();
    render(Example, { onPressedChange });
    toggle().focus();
    await press(user, binding);
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
    expect(onPressedChange).toHaveBeenCalledExactlyOnceWith(true);
  });

  it("toggles on click", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(toggle());
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
    await user.click(toggle());
    expect(toggle()).toHaveAttribute("aria-pressed", "false");
  });

  it.each([
    { pressed: true, aria: "true", state: "on" },
    { pressed: false, aria: "false", state: "off" },
  ])("marks pressed=$pressed with aria-pressed=$aria and data-state=$state", (row) => {
    render(Example, { pressed: row.pressed });
    expect(toggle()).toHaveAttribute("aria-pressed", row.aria);
    expect(toggle()).toHaveAttribute("data-state", row.state);
  });

  it("toggles uncontrolled from defaultPressed and reports onPressedChange", async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();
    render(Example, { defaultPressed: true, onPressedChange });
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
    await user.click(toggle());
    expect(toggle()).toHaveAttribute("aria-pressed", "false");
    expect(onPressedChange).toHaveBeenCalledWith(false);
  });

  it("follows the controlled pressed prop", async () => {
    const user = userEvent.setup();
    const pressed = ref(false);
    renderTree(() => [
      h(Example, {
        pressed: pressed.value,
        onPressedChange: (next: boolean) => {
          pressed.value = next;
        },
      }),
      h("output", null, String(pressed.value)),
    ]);
    await user.click(toggle());
    await nextTick();
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
    expect(document.querySelector("output")).toHaveTextContent("true");
    await user.click(toggle());
    await nextTick();
    expect(toggle()).toHaveAttribute("aria-pressed", "false");
  });

  it("follows a controlled v-model:pressed", async () => {
    const user = userEvent.setup();
    const pressed = ref(false);
    renderTree(() => [
      h(Example, {
        pressed: pressed.value,
        "onUpdate:pressed": (next: boolean) => {
          pressed.value = next;
        },
      }),
      h("output", null, String(pressed.value)),
    ]);
    await user.click(toggle());
    await nextTick();
    expect(document.querySelector("output")).toHaveTextContent("true");
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
    await user.click(toggle());
    await nextTick();
    expect(document.querySelector("output")).toHaveTextContent("false");
    expect(toggle()).toHaveAttribute("aria-pressed", "false");
    pressed.value = true;
    await nextTick();
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
  });

  it("emits update:pressed and onPressedChange once per toggle", async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();
    const onUpdate = vi.fn();
    render(Example, { onPressedChange, "onUpdate:pressed": onUpdate });
    await user.click(toggle());
    expect(onUpdate.mock.calls).toEqual([[true]]);
    expect(onPressedChange.mock.calls).toEqual([[true]]);
  });

  it.each([
    ["pressed", { pressed: "" }],
    ["default-pressed", { "default-pressed": "" }],
  ])("casts %s written as a template attribute", (_name, props) => {
    // `<ToggleRoot pressed>` compiles to `{ pressed: "" }`.
    renderTree(() => h(ToggleRoot, templateProps({ "aria-label": "Bold", ...props })));
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
  });

  it("stays unchanged when the controlled parent keeps its state", async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();
    render(Example, { pressed: false, onPressedChange });
    await user.click(toggle());
    expect(onPressedChange).toHaveBeenCalledWith(true);
    expect(toggle()).toHaveAttribute("aria-pressed", "false");
  });

  it("ignores the pointer and the keyboard while disabled", async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();
    render(Example, { disabled: true, onPressedChange });
    expect(toggle()).toBeDisabled();
    expect(toggle()).toHaveAttribute("data-disabled", "");
    await user.click(toggle());
    await user.tab();
    expect(toggle()).not.toHaveFocus();
    expect(onPressedChange).not.toHaveBeenCalled();
  });

  it("re-renders useToggle consumers when the state changes", async () => {
    const user = userEvent.setup();
    const Icon = defineComponent({
      setup() {
        const getToggle = useToggle();
        return () => h("span", { "data-testid": "icon" }, getToggle().pressed ? "on" : "off");
      },
    });
    renderTree(() => h(ToggleRoot, { "aria-label": "Bold" }, () => h(Icon)));
    const icon = () => document.querySelector('[data-testid="icon"]');
    expect(icon()).toHaveTextContent("off");
    await user.click(toggle());
    expect(icon()).toHaveTextContent("on");
  });

  it("forwards host attributes, refs, and handlers to the root", async () => {
    // In Vue a consumer `ref` on a component receives the component instance; `$el` is the
    // button.
    const user = userEvent.setup();
    const instance = ref<{ $el: Element } | null>(null);
    const onClick = vi.fn();
    renderTree(() => h(Example, { ref: instance, class: "bold", "data-testid": "root", onClick }));
    expect(document.querySelector('[data-testid="root"]')).toBe(toggle());
    expect(toggle()).toHaveClass("bold");
    expect(instance.value?.$el).toBe(toggle());
    await user.click(toggle());
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
  });

  it("composes onto another element with as", async () => {
    // A tag other than `button` drops the native button attributes, so it brings its own focus.
    const user = userEvent.setup();
    renderTree(() =>
      h(ToggleRoot, { as: "span", role: "button", tabindex: 0, "aria-label": "Bold" }, () => "B"),
    );
    expect(toggle().tagName).toBe("SPAN");
    expect(toggle()).toHaveAttribute("data-slot", "root");
    expect(toggle()).not.toHaveAttribute("type");
    await user.click(toggle());
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
  });

  it("takes dir from a DirectionProvider", async () => {
    const dir = ref<"ltr" | "rtl">("rtl");
    renderTree(() => h(DirectionProvider, { dir: dir.value }, () => h(Example)));
    expect(toggle()).toHaveAttribute("dir", "rtl");
    dir.value = "ltr";
    await nextTick();
    expect(toggle()).toHaveAttribute("dir", "ltr");
  });

  it("renders on the server without touching the document", async () => {
    const html = await renderToString(createSSRApp(Example, { id: "bold", defaultPressed: true }));
    expect(html).toContain('id="bold"');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('data-state="on"');
  });

  it("hydrates server markup without mismatch warnings and keeps working", async () => {
    const user = userEvent.setup();
    const container = document.createElement("div");
    container.innerHTML = await renderToString(createSSRApp(Example, { defaultPressed: true }));
    document.body.append(container);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const app = createSSRApp(Example, { defaultPressed: true });
    app.mount(container);
    unmount = () => app.unmount();
    await nextTick();
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    await user.click(toggle());
    expect(toggle()).toHaveAttribute("aria-pressed", "false");
  });

  it("has no axe violations", async () => {
    const wrapper = renderTree(() =>
      h("div", null, [
        h(Example, { defaultPressed: true }),
        h(ToggleRoot, { "aria-label": "Italic" }, () => "I"),
      ]),
    );
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });
});
