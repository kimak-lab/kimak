import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { machinePropKeys } from "@kimak/core";
import { toggleGroupSpec } from "@kimak/spec";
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
import { ToggleGroup, ToggleGroupItem, ToggleGroupRoot, useToggleGroup } from "./index.js";

/**
 * Three alignment items between two plain buttons, so Tab has somewhere to come from and go.
 * Attributes go to the root.
 */
const Example = defineComponent({
  name: "ToggleGroupExample",
  inheritAttrs: false,
  props: {
    disabledItems: { type: Array as PropType<string[]>, default: () => [] },
  },
  setup(props, { attrs }) {
    return () => [
      h("button", { type: "button" }, "Before"),
      h(ToggleGroupRoot, { "aria-label": "Text alignment", ...attrs }, () =>
        ["left", "center", "right"].map((value) =>
          h(
            ToggleGroupItem,
            { key: value, value, disabled: props.disabledItems.includes(value) },
            () => value,
          ),
        ),
      ),
      h("button", { type: "button" }, "After"),
    ];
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

const group = (name = "Text alignment") =>
  document.querySelector<HTMLElement>(`[role="group"][aria-label="${name}"]`) as HTMLElement;

function item(name: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("button, [role='button']")).find(
    (node) => node.textContent?.trim() === name,
  );
  if (!match) throw new Error(`No button named ${name}`);
  return match;
}

const pressed = () =>
  Array.from(document.querySelectorAll("button"))
    .filter((button) => button.getAttribute("aria-pressed") === "true")
    .map((button) => button.textContent);

/** Focuses an element and lets the machine's change reach the DOM. */
async function focus(element: HTMLElement) {
  element.focus();
  await nextTick();
}

/**
 * What each spec keyboard row does, keyed by `<key>:<slot>`: the props of the group, the element
 * that has focus before the key, and the one that has focus after it. Rows that press an item
 * also give the pressed items afterwards.
 */
const keyboardOutcome: Record<
  string,
  { props?: Record<string, unknown>; from: string; to: string; pressed?: string[] }
> = {
  "Tab:root": { from: "Before", to: "center" },
  "Tab:item": { from: "center", to: "After" },
  "Shift + Tab:item": { from: "center", to: "Before" },
  "Arrow Right:item": { from: "center", to: "right" },
  "Arrow Left:item": { from: "center", to: "left" },
  "Arrow Down:item": { props: { orientation: "vertical" }, from: "center", to: "right" },
  "Arrow Up:item": { props: { orientation: "vertical" }, from: "center", to: "left" },
  "Home:item": { from: "center", to: "left" },
  "End:item": { from: "center", to: "right" },
  "Space:item": { from: "left", to: "left", pressed: ["left"] },
  "Enter:item": { from: "left", to: "left", pressed: ["left"] },
};

describe("ToggleGroup", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(ToggleGroup).toEqual({ Root: ToggleGroupRoot, Item: ToggleGroupItem });
  });

  it("declares every machine prop from the spec", () => {
    expect(Object.keys(ToggleGroupRoot.props)).toEqual(
      expect.arrayContaining([...machinePropKeys(toggleGroupSpec)]),
    );
  });

  it("throws when an item is used outside its root", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => mount(ToggleGroupItem, { props: { value: "left" } })).toThrow(
      "[kimak] ToggleGroup parts must be wrapped in ToggleGroupRoot",
    );
  });

  it("renders the group and its items with the toggle group anatomy", () => {
    render(Example);
    expect(group()).toHaveAttribute("data-scope", "toggle-group");
    expect(group()).toHaveAttribute("data-slot", "root");
    expect(group()).toHaveAttribute("data-orientation", "horizontal");
    expect(item("left")).toHaveAttribute("data-slot", "item");
    expect(item("left")).toHaveAttribute("data-value", "left");
    expect(item("left")).toHaveAttribute("type", "button");
    expect(item("left")).not.toHaveAttribute("role");
  });

  it.each(toggleGroupSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    const outcome = keyboardOutcome[`${binding.key}:${binding.slot}`]!;
    render(Example, { defaultValue: ["center"], ...outcome.props });
    await focus(item(outcome.from));
    await press(user, binding);
    expect(item(outcome.to)).toHaveFocus();
    if (outcome.pressed) expect(pressed()).toEqual(outcome.pressed);
  });

  describe("ARIA and data-state", () => {
    it("marks pressed items with aria-pressed=true and data-state=on, the others off", () => {
      render(Example, { multiple: true, defaultValue: ["left", "right"] });
      for (const name of ["left", "right"]) {
        expect(item(name)).toHaveAttribute("aria-pressed", "true");
        expect(item(name)).toHaveAttribute("data-state", "on");
      }
      expect(item("center")).toHaveAttribute("aria-pressed", "false");
      expect(item("center")).toHaveAttribute("data-state", "off");
    });

    it("uses aria-pressed, not radio roles, in single mode", () => {
      render(Example, { defaultValue: ["left"] });
      expect(document.querySelector('[role="radiogroup"]')).toBeNull();
      expect(document.querySelectorAll('[role="radio"]')).toHaveLength(0);
      expect(item("left")).toHaveAttribute("aria-pressed", "true");
    });
  });

  describe("single mode", () => {
    it("presses one item at a time", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(item("left"));
      expect(pressed()).toEqual(["left"]);
      await user.click(item("right"));
      expect(pressed()).toEqual(["right"]);
    });

    it("turns the pressed item off when it is pressed again", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { defaultValue: ["left"], onValueChange });
      await user.click(item("left"));
      expect(pressed()).toEqual([]);
      expect(onValueChange).toHaveBeenCalledWith([]);
    });

    it("casts multiple written as a template attribute", async () => {
      // `<ToggleGroupRoot multiple>` compiles to `{ multiple: "" }`.
      const user = userEvent.setup();
      render(Example, { multiple: "" });
      await user.click(item("left"));
      await user.click(item("right"));
      expect(pressed()).toEqual(["left", "right"]);
    });
  });

  describe("multiple mode", () => {
    it("presses several items and releases them independently", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { multiple: true, onValueChange });
      await user.click(item("left"));
      await user.click(item("right"));
      expect(pressed()).toEqual(["left", "right"]);
      await user.click(item("left"));
      expect(pressed()).toEqual(["right"]);
      expect(onValueChange).toHaveBeenLastCalledWith(["right"]);
    });
  });

  describe("controlled and uncontrolled", () => {
    it("presses uncontrolled from defaultValue and reports onValueChange", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { defaultValue: ["center"], onValueChange });
      expect(pressed()).toEqual(["center"]);
      await user.click(item("left"));
      expect(pressed()).toEqual(["left"]);
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["left"]);
    });

    it("follows the controlled value", async () => {
      const user = userEvent.setup();
      const value = ref(["center"]);
      renderTree(() => [
        h(Example, {
          value: value.value,
          onValueChange: (next: string[]) => {
            value.value = next;
          },
        }),
        h("output", null, value.value.join(",")),
      ]);
      await user.click(item("right"));
      await nextTick();
      expect(pressed()).toEqual(["right"]);
      expect(document.querySelector("output")).toHaveTextContent("right");
    });

    it("follows a controlled v-model:value", async () => {
      const user = userEvent.setup();
      const value = ref(["center"]);
      renderTree(() => [
        h(Example, {
          value: value.value,
          "onUpdate:value": (next: string[]) => {
            value.value = next;
          },
        }),
        h("output", null, value.value.join(",")),
      ]);
      await user.click(item("right"));
      await nextTick();
      expect(document.querySelector("output")).toHaveTextContent("right");
      expect(pressed()).toEqual(["right"]);
      value.value = ["left"];
      await nextTick();
      expect(pressed()).toEqual(["left"]);
    });

    it("emits update:value and onValueChange once per press", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const onUpdate = vi.fn();
      render(Example, { onValueChange, "onUpdate:value": onUpdate });
      await user.click(item("left"));
      expect(onUpdate.mock.calls).toEqual([[["left"]]]);
      expect(onValueChange.mock.calls).toEqual([[["left"]]]);
    });

    it("stays unchanged when the controlled parent keeps its value", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { value: ["center"], onValueChange });
      await user.click(item("left"));
      expect(onValueChange).toHaveBeenCalledWith(["left"]);
      expect(pressed()).toEqual(["center"]);
    });
  });

  describe("roving tabindex", () => {
    it("is one tab stop: the root while focus is outside, the focused item while inside", async () => {
      const user = userEvent.setup();
      render(Example);
      expect(group()).toHaveAttribute("tabindex", "0");
      for (const name of ["left", "center", "right"]) {
        expect(item(name)).toHaveAttribute("tabindex", "-1");
      }
      await focus(item("center"));
      expect(group()).toHaveAttribute("tabindex", "-1");
      expect(item("center")).toHaveAttribute("tabindex", "0");
      await user.keyboard("{ArrowRight}");
      expect(item("center")).toHaveAttribute("tabindex", "-1");
      expect(item("right")).toHaveAttribute("tabindex", "0");
      await user.tab();
      expect(item("After")).toHaveFocus();
      expect(group()).toHaveAttribute("tabindex", "0");
      expect(item("right")).toHaveAttribute("tabindex", "-1");
    });

    it("lands Tab on the first pressed item", async () => {
      const user = userEvent.setup();
      render(Example, { multiple: true, defaultValue: ["right", "center"] });
      await focus(item("Before"));
      await user.tab();
      expect(item("center")).toHaveFocus();
    });

    it("lands Tab on the first enabled item when none is pressed", async () => {
      const user = userEvent.setup();
      render(Example, { disabledItems: ["left"] });
      await focus(item("Before"));
      await user.tab();
      expect(item("center")).toHaveFocus();
    });

    it("lands Shift+Tab from after the group on the pressed item", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: ["right"] });
      await focus(item("After"));
      await user.tab({ shift: true });
      expect(item("right")).toHaveFocus();
    });

    it("forgets the focused item when focus leaves, so Tab lands on the pressed item again", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: ["center"] });
      await focus(item("center"));
      await user.keyboard("{ArrowLeft}");
      expect(item("left")).toHaveFocus();
      await user.tab();
      await user.tab({ shift: true });
      expect(item("center")).toHaveFocus();
    });

    it("makes the clicked item the tab stop", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(item("right"));
      expect(item("right")).toHaveFocus();
      expect(item("right")).toHaveAttribute("tabindex", "0");
    });

    it("returns the tab stop to the root when the focused item is removed", async () => {
      const user = userEvent.setup();
      const items = ref(["left", "center"]);
      renderTree(() =>
        h(ToggleGroupRoot, { "aria-label": "Text alignment" }, () =>
          items.value.map((value) =>
            h(
              ToggleGroupItem,
              {
                key: value,
                value,
                onKeydown: (event: KeyboardEvent) => {
                  if (event.key === "Delete") {
                    items.value = items.value.filter((entry) => entry !== value);
                  }
                },
              },
              () => value,
            ),
          ),
        ),
      );
      await focus(item("center"));
      expect(group()).toHaveAttribute("tabindex", "-1");
      await user.keyboard("{Delete}");
      // The ref reports the removal a microtask later.
      await vi.waitFor(() => expect(group()).toHaveAttribute("tabindex", "0"));
    });
  });

  describe("keyboard", () => {
    it("mirrors ArrowLeft and ArrowRight in rtl", async () => {
      const user = userEvent.setup();
      render(Example, { dir: "rtl" });
      await focus(item("center"));
      await user.keyboard("{ArrowLeft}");
      expect(item("right")).toHaveFocus();
      await user.keyboard("{ArrowRight}{ArrowRight}");
      expect(item("left")).toHaveFocus();
    });

    it("takes dir from a DirectionProvider", async () => {
      const user = userEvent.setup();
      renderTree(() => h(DirectionProvider, { dir: "rtl" }, () => h(Example)));
      expect(group()).toHaveAttribute("dir", "rtl");
      await focus(item("center"));
      await user.keyboard("{ArrowLeft}");
      expect(item("right")).toHaveFocus();
    });

    it("ignores ArrowLeft and ArrowRight when vertical", async () => {
      const user = userEvent.setup();
      render(Example, { orientation: "vertical" });
      expect(group()).toHaveAttribute("data-orientation", "vertical");
      expect(item("left")).toHaveAttribute("data-orientation", "vertical");
      await focus(item("center"));
      await user.keyboard("{ArrowLeft}{ArrowRight}");
      expect(item("center")).toHaveFocus();
    });

    it("ignores ArrowUp and ArrowDown when horizontal", async () => {
      const user = userEvent.setup();
      render(Example);
      await focus(item("center"));
      await user.keyboard("{ArrowUp}{ArrowDown}");
      expect(item("center")).toHaveFocus();
    });

    it("wraps around at the ends while loop is true", async () => {
      const user = userEvent.setup();
      render(Example);
      await focus(item("right"));
      await user.keyboard("{ArrowRight}");
      expect(item("left")).toHaveFocus();
      await user.keyboard("{ArrowLeft}");
      expect(item("right")).toHaveFocus();
    });

    it("stops at the ends when loop is false", async () => {
      const user = userEvent.setup();
      render(Example, { loop: false });
      await focus(item("right"));
      await user.keyboard("{ArrowRight}");
      expect(item("right")).toHaveFocus();
      await user.keyboard("{Home}{ArrowLeft}");
      expect(item("left")).toHaveFocus();
    });

    it("skips disabled items", async () => {
      const user = userEvent.setup();
      render(Example, { disabledItems: ["center"] });
      await focus(item("left"));
      await user.keyboard("{ArrowRight}");
      expect(item("right")).toHaveFocus();
      await user.keyboard("{Home}");
      expect(item("left")).toHaveFocus();
    });

    it("moves between its own items only, not those of a nested group", async () => {
      const user = userEvent.setup();
      renderTree(() =>
        h(ToggleGroupRoot, { "aria-label": "Outer" }, () => [
          h(ToggleGroupItem, { value: "a" }, () => "a"),
          h(ToggleGroupRoot, { "aria-label": "Inner" }, () =>
            h(ToggleGroupItem, { value: "x" }, () => "x"),
          ),
          h(ToggleGroupItem, { value: "b" }, () => "b"),
        ]),
      );
      await focus(item("a"));
      await user.keyboard("{ArrowRight}");
      expect(item("b")).toHaveFocus();
      await user.keyboard("{ArrowRight}");
      expect(item("a")).toHaveFocus();
    });
  });

  describe("disabled", () => {
    it("disables every item and leaves the tab order when the group is disabled", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { disabled: true, onValueChange });
      expect(group()).toHaveAttribute("data-disabled", "");
      for (const name of ["left", "center", "right"]) {
        expect(item(name)).toBeDisabled();
        expect(item(name)).toHaveAttribute("data-disabled", "");
      }
      await focus(item("Before"));
      await user.tab();
      expect(item("After")).toHaveFocus();
      await user.click(item("left"));
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("ignores clicks on a disabled item", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { disabledItems: ["left"], onValueChange });
      expect(item("left")).toBeDisabled();
      expect(item("left")).toHaveAttribute("data-disabled", "");
      await user.click(item("left"));
      expect(onValueChange).not.toHaveBeenCalled();
      expect(item("center")).toBeEnabled();
    });
  });

  it("re-renders only the items involved when an item is pressed or focus moves", async () => {
    // The default slot of an item runs once per render of that item, so it is the item's render
    // counter (Vue has no `<Profiler>`).
    const user = userEvent.setup();
    const renders: string[] = [];
    renderTree(() =>
      h(ToggleGroupRoot, { "aria-label": "Letters", defaultValue: ["a"] }, () =>
        ["a", "b", "c", "d"].map((value) =>
          h(ToggleGroupItem, { key: value, value }, () => {
            renders.push(value);
            return value;
          }),
        ),
      ),
    );
    const rendered = () => [...new Set(renders)].sort();
    expect(rendered()).toEqual(["a", "b", "c", "d"]);

    renders.length = 0;
    await focus(item("b"));
    expect(item("b")).toHaveAttribute("tabindex", "0");
    expect(rendered()).toEqual(["b"]);

    renders.length = 0;
    await user.keyboard("{ArrowRight}");
    await nextTick();
    expect(item("c")).toHaveFocus();
    expect(rendered()).toEqual(["b", "c"]);

    // In single mode pressing c turns a off: a and c change, b and d do not.
    renders.length = 0;
    await user.keyboard(" ");
    await nextTick();
    expect(pressed()).toEqual(["c"]);
    expect(rendered()).toEqual(["a", "c"]);
  });

  it("re-renders an item when its own props change", async () => {
    const disabled = ref(false);
    renderTree(() =>
      h(ToggleGroupRoot, { "aria-label": "Text alignment" }, () =>
        h(ToggleGroupItem, { value: "left", disabled: disabled.value }, () => "left"),
      ),
    );
    expect(item("left")).toBeEnabled();
    disabled.value = true;
    await nextTick();
    expect(item("left")).toBeDisabled();
  });

  it("re-renders useToggleGroup consumers when the value changes", async () => {
    const user = userEvent.setup();
    const Summary = defineComponent({
      setup() {
        const getGroup = useToggleGroup();
        return () => h("output", null, getGroup().value.join(",") || "none");
      },
    });
    renderTree(() =>
      h(ToggleGroupRoot, { "aria-label": "Text alignment", multiple: true }, () => [
        h(ToggleGroupItem, { value: "left" }, () => "left"),
        h(ToggleGroupItem, { value: "right" }, () => "right"),
        h(Summary),
      ]),
    );
    const output = () => document.querySelector("output");
    expect(output()).toHaveTextContent("none");
    await user.click(item("left"));
    await user.click(item("right"));
    expect(output()).toHaveTextContent("left,right");
  });

  it("composes the root and the items onto other elements with as", async () => {
    // A tag other than `button` drops the native button attributes, so the item brings its own
    // role; its tabindex still comes from the roving tab stop.
    const user = userEvent.setup();
    renderTree(() =>
      h(ToggleGroupRoot, { "aria-label": "Text alignment", as: "section" }, () =>
        h(
          ToggleGroupItem,
          { value: "left", as: "span", role: "button", "data-custom": "" },
          () => "left",
        ),
      ),
    );
    expect(group().tagName).toBe("SECTION");
    expect(group()).toHaveAttribute("data-slot", "root");
    expect(item("left").tagName).toBe("SPAN");
    expect(item("left")).toHaveAttribute("data-custom", "");
    expect(item("left")).not.toHaveAttribute("type");
    await user.click(item("left"));
    expect(item("left")).toHaveAttribute("aria-pressed", "true");
    expect(item("left")).toHaveFocus();
  });

  it("forwards host attributes, refs, and handlers to the root and the items", async () => {
    // In Vue a consumer `ref` on a component receives the component instance; `$el` is its
    // element.
    const user = userEvent.setup();
    const rootInstance = ref<{ $el: Element } | null>(null);
    const itemInstance = ref<{ $el: Element } | null>(null);
    const onClick = vi.fn();
    renderTree(() =>
      h(
        ToggleGroupRoot,
        { "aria-label": "Text alignment", ref: rootInstance, class: "toolbar" },
        () =>
          h(
            ToggleGroupItem,
            { value: "left", ref: itemInstance, class: "item", onClick },
            () => "left",
          ),
      ),
    );
    expect(group()).toHaveClass("toolbar");
    expect(rootInstance.value?.$el).toBe(group());
    expect(item("left")).toHaveClass("item");
    expect(itemInstance.value?.$el).toBe(item("left"));
    await user.click(item("left"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders on the server with the root as the tab stop", async () => {
    const html = await renderToString(
      createSSRApp(Example, { id: "align", defaultValue: ["center"] }),
    );
    expect(html).toContain('id="align"');
    expect(html).toMatch(/role="group"[^>]*tabindex="0"/);
    expect(html).toMatch(/aria-pressed="true"[^>]*data-value="center"/);
    expect(html).not.toMatch(/data-slot="item"[^>]*tabindex="0"/);
  });

  it("hydrates server markup without mismatch warnings and keeps working", async () => {
    const user = userEvent.setup();
    const container = document.createElement("div");
    container.innerHTML = await renderToString(createSSRApp(Example, { defaultValue: ["center"] }));
    document.body.append(container);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const app = createSSRApp(Example, { defaultValue: ["center"] });
    app.mount(container);
    unmount = () => app.unmount();
    await nextTick();
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    await focus(item("Before"));
    await user.tab();
    expect(item("center")).toHaveFocus();
    await user.keyboard("{ArrowRight} ");
    expect(pressed()).toEqual(["right"]);
  });

  it("has no axe violations in single and multiple mode", async () => {
    const wrapper = renderTree(() =>
      h("div", null, [
        h(Example, { defaultValue: ["center"] }),
        h(
          ToggleGroupRoot,
          { "aria-label": "Formatting", multiple: true, defaultValue: ["bold"] },
          () => [
            h(ToggleGroupItem, { value: "bold" }, () => "Bold"),
            h(ToggleGroupItem, { value: "italic", disabled: true }, () => "Italic"),
          ],
        ),
      ]),
    );
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });
});
