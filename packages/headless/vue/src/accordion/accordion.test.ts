import { flushPromises, mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { machinePropKeys } from "@kimak/core";
import { accordionSpec } from "@kimak/spec";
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
import {
  Accordion,
  AccordionBody,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionRoot,
  AccordionTrigger,
  useAccordion,
} from "./index.js";

const HEIGHT = "--kimak-accordion-content-height";
const WIDTH = "--kimak-accordion-content-width";

const labels = { shipping: "Shipping", returns: "Returns", support: "Support" } as const;

/**
 * Three items between two plain buttons, so Tab has somewhere to come from and go. Attributes go
 * to the root.
 */
const Example = defineComponent({
  name: "AccordionExample",
  inheritAttrs: false,
  props: {
    disabledItems: { type: Array as PropType<string[]>, default: () => [] },
    forceMountContent: { type: Boolean as PropType<boolean | undefined>, default: undefined },
  },
  setup(props, { attrs }) {
    return () => [
      h("button", { type: "button" }, "Before"),
      h(AccordionRoot, attrs, () =>
        Object.entries(labels).map(([value, label]) =>
          h(
            AccordionItem,
            { key: value, value, disabled: props.disabledItems.includes(value) },
            () => [
              h(AccordionHeader, null, () => h(AccordionTrigger, null, () => label)),
              h(AccordionContent, { forceMount: props.forceMountContent }, () =>
                h(AccordionBody, null, () => `${label} content`),
              ),
            ],
          ),
        ),
      ),
      h("button", { type: "button" }, "After"),
    ];
  },
});

let unmount: (() => void) | undefined;

/** Mounts a component and lets the parts report their elements to the machine. */
async function render(component: Component, props: Record<string, unknown> = {}) {
  const wrapper = mount(component, { props, attachTo: document.body });
  unmount = () => wrapper.unmount();
  await flushPromises();
  return wrapper;
}

/** Mounts a render function, like a template, and returns the wrapper. */
function renderTree(tree: () => ReturnType<typeof h> | ReturnType<typeof h>[]) {
  return render(defineComponent({ setup: () => tree }));
}

afterEach(() => {
  unmount?.();
  unmount = undefined;
  delete (Element.prototype as Partial<Element>).getAnimations;
  Reflect.deleteProperty(HTMLElement.prototype, "scrollHeight");
  Reflect.deleteProperty(HTMLElement.prototype, "scrollWidth");
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const root = () =>
  document.querySelector<HTMLElement>('[data-scope="accordion"][data-slot="root"]') as HTMLElement;
const part = (slot: string, index = 0) =>
  document.querySelectorAll<HTMLElement>(`[data-scope="accordion"][data-slot="${slot}"]`)[
    index
  ] as HTMLElement;
const regions = () => Array.from(document.querySelectorAll<HTMLElement>('[role="region"]'));

/** Any `<button>` by its text, the plain ones around the accordion included. */
function button(name: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("button")).find(
    (node) => node.textContent?.trim() === name,
  );
  if (!match) throw new Error(`No button named ${name}`);
  return match;
}

function trigger(name: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>('[data-slot="trigger"]')).find(
    (node) => node.textContent?.trim() === name,
  );
  if (!match) throw new Error(`No trigger named ${name}`);
  return match;
}

/** The content of the item whose trigger is named `name`, found through the item, not ARIA. */
function region(name: string): HTMLElement {
  const item = trigger(name).closest('[data-slot="item"]');
  const match = Array.from(item?.children ?? []).find(
    (node) => node.getAttribute("data-slot") === "content",
  );
  if (!match) throw new Error(`No content for ${name}`);
  return match as HTMLElement;
}

const expanded = () =>
  Array.from(document.querySelectorAll('[data-slot="trigger"][aria-expanded="true"]')).map(
    (node) => node.textContent,
  );

/** Focuses an element and lets the machine's change reach the DOM. */
async function focus(element: HTMLElement) {
  element.focus();
  await nextTick();
}

/**
 * Simulates a CSS exit animation: while it runs, `getAnimations` on a closing content reports
 * it, the way a `[data-state="closed"]` keyframe would.
 */
function stubExitAnimation() {
  let settle = () => {};
  const animation = {
    playState: "running" as AnimationPlayState,
    effect: {
      getTiming: () => ({ iterations: 1 }),
      getComputedTiming: () => ({ endTime: 150 }),
    },
    finished: new Promise<void>((resolve) => {
      settle = resolve;
    }),
  };
  Object.defineProperty(Element.prototype, "getAnimations", {
    configurable: true,
    value(this: Element) {
      const closing =
        this.matches('[data-slot="content"][data-state="closed"]') ||
        this.querySelector('[data-slot="content"][data-state="closed"]') !== null;
      return closing && animation.playState === "running" ? [animation] : [];
    },
  });
  return {
    finish() {
      animation.playState = "finished";
      settle();
    },
  };
}

/** jsdom has no layout: report a natural size for every element. */
function stubSize(size: { height: number; width: number }) {
  Object.defineProperty(HTMLElement.prototype, "scrollHeight", {
    configurable: true,
    get: () => size.height,
  });
  Object.defineProperty(HTMLElement.prototype, "scrollWidth", {
    configurable: true,
    get: () => size.width,
  });
}

/**
 * What each spec keyboard row does, keyed by `<key>:<slot>`: the props of the accordion, the
 * trigger that has focus before the key, the one that has focus after it, and the open items
 * afterwards.
 */
const keyboardOutcome: Record<
  string,
  { props?: Record<string, unknown>; from: string; to: string; expanded: string[] }
> = {
  "Enter:trigger": { from: "Shipping", to: "Shipping", expanded: ["Shipping"] },
  "Space:trigger": { from: "Shipping", to: "Shipping", expanded: ["Shipping"] },
  "Arrow Down:trigger": { from: "Shipping", to: "Returns", expanded: [] },
  "Arrow Up:trigger": { from: "Returns", to: "Shipping", expanded: [] },
  "Arrow Right:trigger": {
    props: { orientation: "horizontal" },
    from: "Shipping",
    to: "Returns",
    expanded: [],
  },
  "Arrow Left:trigger": {
    props: { orientation: "horizontal" },
    from: "Returns",
    to: "Shipping",
    expanded: [],
  },
  "Home:trigger": { from: "Support", to: "Shipping", expanded: [] },
  "End:trigger": { from: "Shipping", to: "Support", expanded: [] },
};

describe("Accordion", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Accordion).toEqual({
      Root: AccordionRoot,
      Item: AccordionItem,
      Header: AccordionHeader,
      Trigger: AccordionTrigger,
      Content: AccordionContent,
      Body: AccordionBody,
    });
  });

  it("declares every machine prop from the spec", () => {
    expect(Object.keys(AccordionRoot.props)).toEqual(
      expect.arrayContaining([...machinePropKeys(accordionSpec)]),
    );
  });

  it.each([
    ["AccordionItem", AccordionItem, { value: "a" }],
    ["AccordionHeader", AccordionHeader, {}],
    ["AccordionTrigger", AccordionTrigger, {}],
    ["AccordionContent", AccordionContent, {}],
    ["AccordionBody", AccordionBody, {}],
  ])("throws when %s is used outside its root", (_name, part, props) => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => mount(part, { props })).toThrow(
      "[kimak] Accordion parts must be wrapped in AccordionRoot",
    );
  });

  it.each([
    ["AccordionHeader", AccordionHeader],
    ["AccordionTrigger", AccordionTrigger],
    ["AccordionContent", AccordionContent],
    ["AccordionBody", AccordionBody],
  ])("throws when %s is used outside an item", (_name, part) => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const Outside = defineComponent({
      setup: () => () => h(AccordionRoot, null, () => h(part)),
    });
    expect(() => mount(Outside)).toThrow(
      "[kimak] Accordion item parts must be wrapped in AccordionItem",
    );
  });

  it("renders the parts with the accordion anatomy", async () => {
    await render(Example, { defaultValue: ["shipping"] });
    expect(root().tagName).toBe("DIV");
    expect(root()).toHaveAttribute("data-orientation", "vertical");
    expect(root()).not.toHaveAttribute("role");
    expect(part("item").tagName).toBe("DIV");
    expect(part("header").tagName).toBe("H3");
    expect(trigger("Shipping")).toHaveAttribute("data-scope", "accordion");
    expect(trigger("Shipping")).toHaveAttribute("data-value", "shipping");
    expect(trigger("Shipping")).toHaveAttribute("type", "button");
    expect(region("Shipping")).toHaveAttribute("role", "region");
    expect(region("Shipping")).toHaveAttribute("data-orientation", "vertical");
    expect(part("body").tagName).toBe("DIV");
    expect(region("Shipping")).toContainElement(part("body"));
  });

  it.each(accordionSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    const outcome = keyboardOutcome[`${binding.key}:${binding.slot}`]!;
    await render(Example, outcome.props);
    await focus(trigger(outcome.from));
    await press(user, binding);
    expect(trigger(outcome.to)).toHaveFocus();
    expect(expanded()).toEqual(outcome.expanded);
  });

  describe("ARIA and data-state", () => {
    it("wires the trigger and the content together", async () => {
      await render(Example, { defaultValue: ["shipping"] });
      expect(trigger("Shipping")).toHaveAttribute("aria-expanded", "true");
      expect(trigger("Shipping")).toHaveAttribute("aria-controls", region("Shipping").id);
      expect(region("Shipping")).toHaveAttribute("aria-labelledby", trigger("Shipping").id);
      expect(region("Shipping")).toHaveAccessibleName("Shipping");
      expect(trigger("Returns")).toHaveAttribute("aria-expanded", "false");
      expect(trigger("Returns")).not.toHaveAttribute("aria-controls");
    });

    it("puts the trigger in a heading", async () => {
      await render(Example);
      expect(document.querySelectorAll("h3")).toHaveLength(3);
      const heading = Array.from(document.querySelectorAll("h3")).find(
        (node) => node.textContent === "Shipping",
      );
      expect(heading).toContainElement(trigger("Shipping"));
    });

    it("writes data-state on every part of an item, open and closed", async () => {
      const user = userEvent.setup();
      await render(Example, { forceMountContent: true });
      const slots = ["item", "header", "trigger", "content"];
      for (const slot of slots) expect(part(slot)).toHaveAttribute("data-state", "closed");
      expect(root()).not.toHaveAttribute("data-state");

      await user.click(trigger("Shipping"));
      for (const slot of slots) expect(part(slot)).toHaveAttribute("data-state", "open");
      for (const slot of slots) expect(part(slot, 1)).toHaveAttribute("data-state", "closed");
    });

    it("references a content from its trigger only while the content is rendered", async () => {
      const user = userEvent.setup();
      await render(Example);
      expect(trigger("Shipping")).not.toHaveAttribute("aria-controls");
      await user.click(trigger("Shipping"));
      await flushPromises();
      expect(trigger("Shipping")).toHaveAttribute("aria-controls", region("Shipping").id);
      await user.click(trigger("Shipping"));
      // The unmounted content reports its removal a microtask later.
      await vi.waitFor(() => expect(trigger("Shipping")).not.toHaveAttribute("aria-controls"));
    });

    it("gives ids without white space to values with spaces and other characters", async () => {
      await renderTree(() =>
        h(AccordionRoot, { defaultValue: ["my question / 1"] }, () =>
          h(AccordionItem, { value: "my question / 1" }, () => [
            h(AccordionHeader, null, () => h(AccordionTrigger, null, () => "My question")),
            h(AccordionContent, null, () => "Answer"),
          ]),
        ),
      );
      expect(trigger("My question").id).not.toMatch(/\s/);
      expect(trigger("My question")).toHaveAttribute("aria-controls", region("My question").id);
      expect(document.getElementById(region("My question").id)).toBe(region("My question"));
      expect(region("My question")).toHaveAttribute("aria-labelledby", trigger("My question").id);
    });

    it("takes the root id from the id prop and derives the trigger and content ids from it", async () => {
      await render(Example, { id: "faq", defaultValue: ["shipping"] });
      expect(root()).toHaveAttribute("id", "faq");
      expect(trigger("Shipping").id.startsWith("faq:trigger:")).toBe(true);
      expect(region("Shipping").id.startsWith("faq:content:")).toBe(true);
    });
  });

  describe("single mode", () => {
    it("opens one item at a time", async () => {
      const user = userEvent.setup();
      await render(Example);
      await user.click(trigger("Shipping"));
      expect(expanded()).toEqual(["Shipping"]);
      await user.click(trigger("Returns"));
      expect(expanded()).toEqual(["Returns"]);
      expect(regions()).toHaveLength(1);
      expect(document.body).not.toHaveTextContent("Shipping content");
    });

    it("closes the open item when its trigger is pressed, so every item can be closed", async () => {
      const user = userEvent.setup();
      await render(Example, { defaultValue: ["returns"] });
      await user.click(trigger("Returns"));
      expect(expanded()).toEqual([]);
      expect(regions()).toHaveLength(0);
    });
  });

  describe("multiple mode", () => {
    it("opens several items and closes them independently", async () => {
      const user = userEvent.setup();
      await render(Example, { multiple: true });
      await user.click(trigger("Shipping"));
      await user.click(trigger("Support"));
      expect(expanded()).toEqual(["Shipping", "Support"]);
      await user.click(trigger("Shipping"));
      expect(expanded()).toEqual(["Support"]);
    });

    it("starts with every item in defaultValue open", async () => {
      await render(Example, { multiple: true, defaultValue: ["shipping", "returns"] });
      expect(expanded()).toEqual(["Shipping", "Returns"]);
      expect(regions()).toHaveLength(2);
    });
  });

  describe("controlled and uncontrolled", () => {
    it("opens uncontrolled from defaultValue and reports onValueChange with arrays", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      await render(Example, { defaultValue: ["shipping"], onValueChange });
      expect(expanded()).toEqual(["Shipping"]);
      await user.click(trigger("Returns"));
      await user.click(trigger("Returns"));
      expect(onValueChange.mock.calls).toEqual([[["returns"]], [[]]]);
    });

    it("reports the whole value in multiple mode", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      await render(Example, { multiple: true, onValueChange });
      await user.click(trigger("Shipping"));
      await user.click(trigger("Returns"));
      expect(onValueChange.mock.calls).toEqual([[["shipping"]], [["shipping", "returns"]]]);
    });

    it("follows the controlled value", async () => {
      const user = userEvent.setup();
      const value = ref<string[]>([]);
      await renderTree(() => [
        h(Example, {
          value: value.value,
          onValueChange: (next: string[]) => {
            value.value = next;
          },
        }),
        h("output", null, value.value.join(",")),
        h("button", { type: "button", onClick: () => (value.value = ["support"]) }, "External"),
      ]);
      await user.click(trigger("Returns"));
      expect(expanded()).toEqual(["Returns"]);
      expect(document.querySelector("output")).toHaveTextContent("returns");
      await user.click(trigger("Returns"));
      expect(expanded()).toEqual([]);
      await user.click(button("External"));
      expect(expanded()).toEqual(["Support"]);
    });

    it("follows a controlled v-model:value", async () => {
      const user = userEvent.setup();
      const value = ref<string[]>(["shipping"]);
      await renderTree(() => [
        h(Example, {
          value: value.value,
          "onUpdate:value": (next: string[]) => {
            value.value = next;
          },
        }),
        h("output", null, value.value.join(",")),
      ]);
      expect(expanded()).toEqual(["Shipping"]);
      await user.click(trigger("Returns"));
      await nextTick();
      expect(document.querySelector("output")).toHaveTextContent("returns");
      expect(expanded()).toEqual(["Returns"]);
      value.value = ["support"];
      await nextTick();
      expect(expanded()).toEqual(["Support"]);
      expect(region("Support")).toHaveTextContent("Support content");
    });

    it("emits update:value and onValueChange once per change", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const onUpdate = vi.fn();
      await render(Example, { multiple: true, onValueChange, "onUpdate:value": onUpdate });
      await user.click(trigger("Shipping"));
      expect(onUpdate.mock.calls).toEqual([[["shipping"]]]);
      expect(onValueChange.mock.calls).toEqual([[["shipping"]]]);
      await user.click(trigger("Returns"));
      await user.click(trigger("Shipping"));
      expect(onUpdate.mock.calls).toEqual([
        [["shipping"]],
        [["shipping", "returns"]],
        [["returns"]],
      ]);
      expect(onValueChange.mock.calls).toEqual(onUpdate.mock.calls);
    });

    it("stays unchanged when the controlled parent keeps its value", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      await render(Example, { value: ["shipping"], onValueChange });
      await user.click(trigger("Returns"));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["returns"]);
      expect(expanded()).toEqual(["Shipping"]);
      expect(regions()).toHaveLength(1);
    });
  });

  describe("disabled", () => {
    it("makes every trigger natively disabled and marks the parts with data-disabled", async () => {
      await render(Example, { disabled: true, defaultValue: ["shipping"] });
      for (const label of Object.values(labels)) expect(trigger(label)).toBeDisabled();
      expect(root()).toHaveAttribute("data-disabled", "");
      expect(part("item")).toHaveAttribute("data-disabled", "");
      expect(trigger("Shipping")).toHaveAttribute("data-disabled", "");
      expect(region("Shipping")).toHaveAttribute("data-disabled", "");
    });

    it("ignores the pointer and the keyboard while the accordion is disabled", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      await render(Example, { disabled: true, onValueChange });
      await user.click(trigger("Shipping"));
      await focus(trigger("Shipping"));
      await user.keyboard("{Enter} ");
      expect(regions()).toHaveLength(0);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("disables only the trigger and parts of a disabled item", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      await render(Example, {
        disabledItems: ["returns"],
        defaultValue: ["returns"],
        onValueChange,
      });
      expect(trigger("Returns")).toBeDisabled();
      expect(trigger("Returns")).toHaveAttribute("data-disabled", "");
      expect(part("item", 1)).toHaveAttribute("data-disabled", "");
      expect(region("Returns")).toHaveAttribute("data-disabled", "");
      expect(trigger("Shipping")).toBeEnabled();
      expect(trigger("Shipping")).not.toHaveAttribute("data-disabled");
      expect(root()).not.toHaveAttribute("data-disabled");
      await user.click(trigger("Returns"));
      expect(onValueChange).not.toHaveBeenCalled();
      expect(expanded()).toEqual(["Returns"]);
    });

    it("still follows the value prop while disabled", async () => {
      const value = ref<string[]>([]);
      await renderTree(() => h(Example, { disabled: true, value: value.value }));
      expect(regions()).toHaveLength(0);
      value.value = ["returns"];
      await nextTick();
      expect(expanded()).toEqual(["Returns"]);
    });

    it("still opens through setValue", async () => {
      const user = userEvent.setup();
      const Opener = defineComponent({
        setup() {
          const getAccordion = useAccordion();
          return () =>
            h(
              "button",
              { type: "button", onClick: () => getAccordion().setValue(["a"]) },
              "Programmatic",
            );
        },
      });
      await renderTree(() =>
        h(AccordionRoot, { disabled: true }, () => [
          h(AccordionItem, { value: "a" }, () => [
            h(AccordionHeader, null, () => h(AccordionTrigger, null, () => "A")),
            h(AccordionContent, null, () => "Panel"),
          ]),
          h(Opener),
        ]),
      );
      await user.click(button("Programmatic"));
      expect(document.body).toHaveTextContent("Panel");
    });
  });

  describe("tab order", () => {
    it("makes every trigger a tab stop: there is no roving tabindex", async () => {
      const user = userEvent.setup();
      await render(Example);
      for (const label of Object.values(labels)) {
        expect(trigger(label)).not.toHaveAttribute("tabindex");
      }
      await focus(button("Before"));
      await user.tab();
      expect(trigger("Shipping")).toHaveFocus();
      await user.tab();
      expect(trigger("Returns")).toHaveFocus();
      await user.tab();
      expect(trigger("Support")).toHaveFocus();
      await user.tab();
      expect(button("After")).toHaveFocus();
      await user.tab({ shift: true });
      expect(trigger("Support")).toHaveFocus();
    });

    it("moves through the triggers and the open contents in document order", async () => {
      const user = userEvent.setup();
      await renderTree(() =>
        h(AccordionRoot, { multiple: true, defaultValue: ["a", "b"] }, () =>
          ["a", "b"].map((value) =>
            h(AccordionItem, { key: value, value }, () => [
              h(AccordionHeader, null, () => h(AccordionTrigger, null, () => `Trigger ${value}`)),
              h(AccordionContent, null, () =>
                h(AccordionBody, null, () => h("button", { type: "button" }, `Inside ${value}`)),
              ),
            ]),
          ),
        ),
      );
      await focus(trigger("Trigger a"));
      await user.tab();
      expect(button("Inside a")).toHaveFocus();
      await user.tab();
      expect(trigger("Trigger b")).toHaveFocus();
      await user.tab();
      expect(button("Inside b")).toHaveFocus();
    });

    it("skips the disabled triggers", async () => {
      const user = userEvent.setup();
      await render(Example, { disabledItems: ["returns"] });
      await focus(trigger("Shipping"));
      await user.tab();
      expect(trigger("Support")).toHaveFocus();
    });

    it("keeps focus on the trigger after it toggles", async () => {
      const user = userEvent.setup();
      await render(Example);
      await user.click(trigger("Returns"));
      expect(trigger("Returns")).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(trigger("Returns")).toHaveFocus();
      expect(regions()).toHaveLength(0);
    });
  });

  describe("keyboard", () => {
    it("wraps around at the ends while loop is true", async () => {
      const user = userEvent.setup();
      await render(Example);
      await focus(trigger("Support"));
      await user.keyboard("{ArrowDown}");
      expect(trigger("Shipping")).toHaveFocus();
      await user.keyboard("{ArrowUp}");
      expect(trigger("Support")).toHaveFocus();
    });

    it("stops at the ends when loop is false", async () => {
      const user = userEvent.setup();
      await render(Example, { loop: false });
      await focus(trigger("Support"));
      await user.keyboard("{ArrowDown}");
      expect(trigger("Support")).toHaveFocus();
      await user.keyboard("{Home}{ArrowUp}");
      expect(trigger("Shipping")).toHaveFocus();
    });

    it("moves focus without toggling any item", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      await render(Example, { onValueChange });
      await focus(trigger("Shipping"));
      await user.keyboard("{ArrowDown}{ArrowDown}{Home}{End}");
      expect(onValueChange).not.toHaveBeenCalled();
      expect(regions()).toHaveLength(0);
    });

    it("ignores ArrowLeft and ArrowRight while vertical", async () => {
      const user = userEvent.setup();
      await render(Example);
      await focus(trigger("Shipping"));
      await user.keyboard("{ArrowRight}{ArrowLeft}");
      expect(trigger("Shipping")).toHaveFocus();
    });

    it("lays out horizontally: writes the orientation and swaps the arrow keys", async () => {
      const user = userEvent.setup();
      await render(Example, { orientation: "horizontal", defaultValue: ["shipping"] });
      expect(root()).toHaveAttribute("data-orientation", "horizontal");
      expect(part("item")).toHaveAttribute("data-orientation", "horizontal");
      expect(trigger("Shipping")).toHaveAttribute("data-orientation", "horizontal");
      expect(region("Shipping")).toHaveAttribute("data-orientation", "horizontal");
      await focus(trigger("Shipping"));
      await user.keyboard("{ArrowDown}{ArrowUp}");
      expect(trigger("Shipping")).toHaveFocus();
      await user.keyboard("{ArrowRight}");
      expect(trigger("Returns")).toHaveFocus();
    });

    it("mirrors ArrowLeft and ArrowRight in rtl when horizontal", async () => {
      const user = userEvent.setup();
      await render(Example, { orientation: "horizontal", dir: "rtl" });
      await focus(trigger("Returns"));
      await user.keyboard("{ArrowLeft}");
      expect(trigger("Support")).toHaveFocus();
      await user.keyboard("{ArrowRight}{ArrowRight}");
      expect(trigger("Shipping")).toHaveFocus();
    });

    it("does not mirror ArrowUp and ArrowDown in rtl when vertical", async () => {
      const user = userEvent.setup();
      await render(Example, { dir: "rtl" });
      await focus(trigger("Shipping"));
      await user.keyboard("{ArrowDown}");
      expect(trigger("Returns")).toHaveFocus();
    });

    it("takes dir from a DirectionProvider", async () => {
      const user = userEvent.setup();
      await renderTree(() =>
        h(DirectionProvider, { dir: "rtl" }, () => h(Example, { orientation: "horizontal" })),
      );
      expect(root()).toHaveAttribute("dir", "rtl");
      await focus(trigger("Returns"));
      await user.keyboard("{ArrowLeft}");
      expect(trigger("Support")).toHaveFocus();
    });

    it("skips disabled triggers", async () => {
      const user = userEvent.setup();
      await render(Example, { disabledItems: ["returns"] });
      await focus(trigger("Shipping"));
      await user.keyboard("{ArrowDown}");
      expect(trigger("Support")).toHaveFocus();
      await user.keyboard("{Home}");
      expect(trigger("Shipping")).toHaveFocus();
    });

    it("ignores arrow keys pressed with a modifier", async () => {
      const user = userEvent.setup();
      await render(Example);
      await focus(trigger("Shipping"));
      await user.keyboard("{Shift>}{ArrowDown}{/Shift}");
      await user.keyboard("{Alt>}{ArrowDown}{/Alt}");
      await user.keyboard("{Control>}{End}{/Control}");
      expect(trigger("Shipping")).toHaveFocus();
    });

    it("moves between its own triggers only, not those of a nested accordion", async () => {
      const user = userEvent.setup();
      await renderTree(() =>
        h(AccordionRoot, { defaultValue: ["a"] }, () => [
          h(AccordionItem, { value: "a" }, () => [
            h(AccordionHeader, null, () => h(AccordionTrigger, null, () => "Outer a")),
            h(AccordionContent, null, () =>
              h(AccordionRoot, { defaultValue: ["x"] }, () =>
                ["x", "y"].map((value) =>
                  h(AccordionItem, { key: value, value }, () => [
                    h(AccordionHeader, null, () =>
                      h(AccordionTrigger, null, () => `Inner ${value}`),
                    ),
                    h(AccordionContent, null, () => `${value} content`),
                  ]),
                ),
              ),
            ),
          ]),
          h(AccordionItem, { value: "b" }, () => [
            h(AccordionHeader, null, () => h(AccordionTrigger, null, () => "Outer b")),
            h(AccordionContent, null, () => "b content"),
          ]),
        ]),
      );
      await focus(trigger("Outer a"));
      await user.keyboard("{ArrowDown}");
      expect(trigger("Outer b")).toHaveFocus();
      await user.keyboard("{ArrowDown}");
      expect(trigger("Outer a")).toHaveFocus();
      await focus(trigger("Inner x"));
      await user.keyboard("{ArrowDown}");
      expect(trigger("Inner y")).toHaveFocus();
      await user.keyboard("{ArrowDown}");
      expect(trigger("Inner x")).toHaveFocus();
    });
  });

  it("keeps nested accordions independent", async () => {
    const user = userEvent.setup();
    await renderTree(() =>
      h(AccordionRoot, null, () =>
        h(AccordionItem, { value: "outer" }, () => [
          h(AccordionHeader, null, () => h(AccordionTrigger, null, () => "Outer")),
          h(AccordionContent, null, () =>
            h(AccordionRoot, null, () =>
              h(AccordionItem, { value: "inner" }, () => [
                h(AccordionHeader, null, () => h(AccordionTrigger, null, () => "Inner")),
                h(AccordionContent, null, () => "Inner panel"),
              ]),
            ),
          ),
        ]),
      ),
    );
    await user.click(trigger("Outer"));
    expect(document.body).not.toHaveTextContent("Inner panel");
    await user.click(trigger("Inner"));
    expect(document.body).toHaveTextContent("Inner panel");
    expect(trigger("Outer")).toHaveAttribute("aria-expanded", "true");
    await user.click(trigger("Inner"));
    expect(document.body).not.toHaveTextContent("Inner panel");
    expect(trigger("Outer")).toHaveAttribute("aria-expanded", "true");
  });

  describe("presence", () => {
    it("unmounts a content while its item is closed", async () => {
      const user = userEvent.setup();
      await render(Example);
      expect(regions()).toHaveLength(0);
      await user.click(trigger("Shipping"));
      expect(document.body).toHaveTextContent("Shipping content");
      await user.click(trigger("Returns"));
      expect(document.body).not.toHaveTextContent("Shipping content");
      expect(document.body).toHaveTextContent("Returns content");
    });

    it("keeps a content mounted until its exit animation finishes", async () => {
      const user = userEvent.setup();
      const exit = stubExitAnimation();
      await render(Example, { defaultValue: ["shipping"] });
      const leaving = region("Shipping");

      await user.click(trigger("Shipping"));
      expect(region("Shipping")).toBe(leaving);
      expect(leaving).toHaveAttribute("data-state", "closed");
      expect(leaving).not.toHaveAttribute("hidden");
      expect(trigger("Shipping")).toHaveAttribute("aria-expanded", "false");

      exit.finish();
      await vi.waitFor(() => expect(regions()).toHaveLength(0));
    });

    it("keeps the contents mounted and hidden while closed with forceMount", async () => {
      const user = userEvent.setup();
      await render(Example, { forceMountContent: true });
      expect(regions()).toHaveLength(3);
      expect(part("content")).not.toBeVisible();
      expect(part("content")).toHaveAttribute("hidden");
      expect(part("content")).toHaveAttribute("data-state", "closed");

      const same = part("content");
      await user.click(trigger("Shipping"));
      expect(part("content")).toBe(same);
      expect(same).not.toHaveAttribute("hidden");
      expect(same).toBeVisible();

      await user.click(trigger("Shipping"));
      expect(part("content")).toBe(same);
      expect(same).toHaveAttribute("hidden");
    });

    it("references a force-mounted content from its trigger while it is hidden", async () => {
      await render(Example, { forceMountContent: true });
      expect(trigger("Shipping")).toHaveAttribute("aria-controls", part("content").id);
      expect(part("content")).toHaveAttribute("aria-labelledby", trigger("Shipping").id);
    });

    it("does not hide a content without forceMount while it exits", async () => {
      const user = userEvent.setup();
      stubExitAnimation();
      await render(Example, { defaultValue: ["shipping"] });
      await user.click(trigger("Shipping"));
      expect(region("Shipping")).not.toHaveAttribute("hidden");
    });
  });

  describe("content size", () => {
    it("writes the natural size as CSS variables under the accordion's names", async () => {
      const user = userEvent.setup();
      stubSize({ height: 120, width: 300 });
      await render(Example);
      await user.click(trigger("Shipping"));
      expect(region("Shipping").style.getPropertyValue(HEIGHT)).toBe("120px");
      expect(region("Shipping").style.getPropertyValue(WIDTH)).toBe("300px");
      expect(region("Shipping").style.getPropertyValue("--kimak-collapsible-content-height")).toBe(
        "",
      );
    });

    it("writes the variables to a content that starts open", async () => {
      stubSize({ height: 120, width: 300 });
      await render(Example, { defaultValue: ["shipping"] });
      expect(region("Shipping").style.getPropertyValue(HEIGHT)).toBe("120px");
    });

    it("keeps the variables while the content animates out", async () => {
      const user = userEvent.setup();
      stubSize({ height: 120, width: 300 });
      const exit = stubExitAnimation();
      await render(Example, { defaultValue: ["shipping"] });
      await user.click(trigger("Shipping"));
      expect(part("content")).toHaveAttribute("data-state", "closed");
      expect(part("content").style.getPropertyValue(HEIGHT)).toBe("120px");
      exit.finish();
      await vi.waitFor(() => expect(regions()).toHaveLength(0));
    });

    it("measures the content that forceMount keeps in the DOM", async () => {
      const user = userEvent.setup();
      stubSize({ height: 90, width: 200 });
      await render(Example, { forceMountContent: true });
      expect(part("content").style.getPropertyValue(HEIGHT)).toBe("90px");
      await user.click(trigger("Shipping"));
      expect(part("content").style.getPropertyValue(HEIGHT)).toBe("90px");
    });

    it("does not play the opening animation of a content that is open on the first render", async () => {
      await render(Example, { defaultValue: ["shipping"] });
      expect(region("Shipping").style.getPropertyValue("animation-name")).toBe("none");
    });

    it("plays the opening animation of a content opened later", async () => {
      const user = userEvent.setup();
      await render(Example);
      await user.click(trigger("Shipping"));
      expect(region("Shipping").style.getPropertyValue("animation-name")).toBe("");
    });

    it("lets the first close of a content that started open animate", async () => {
      const user = userEvent.setup();
      stubExitAnimation();
      await render(Example, { defaultValue: ["shipping"] });
      await user.click(trigger("Shipping"));
      await vi.waitFor(() =>
        expect(part("content").style.getPropertyValue("animation-name")).toBe(""),
      );
    });

    it("plays the opening animation when a content that started open opens again", async () => {
      const user = userEvent.setup();
      await render(Example, { defaultValue: ["shipping"] });
      await user.click(trigger("Shipping"));
      expect(regions()).toHaveLength(0);
      await user.click(trigger("Shipping"));
      expect(region("Shipping").style.getPropertyValue("animation-name")).toBe("");
    });

    it("removes the variables when the content unmounts", async () => {
      const user = userEvent.setup();
      stubSize({ height: 120, width: 300 });
      await render(Example, { defaultValue: ["shipping"] });
      const open = region("Shipping");
      await user.click(trigger("Shipping"));
      expect(open.style.getPropertyValue(HEIGHT)).toBe("");
    });
  });

  describe("items added and removed at runtime", () => {
    it("drops the reference to a trigger that was removed", async () => {
      const user = userEvent.setup();
      const showTrigger = ref(true);
      await renderTree(() => [
        h("button", { type: "button", onClick: () => (showTrigger.value = false) }, "Remove"),
        h(AccordionRoot, { defaultValue: ["a"] }, () =>
          h(AccordionItem, { value: "a" }, () => [
            showTrigger.value
              ? h(AccordionHeader, null, () => h(AccordionTrigger, null, () => "A"))
              : null,
            h(AccordionContent, null, () => "Panel a"),
          ]),
        ),
      ]);
      expect(region("A")).toHaveAttribute("aria-labelledby");
      const content = part("content");
      await user.click(button("Remove"));
      await flushPromises();
      expect(document.querySelector('[data-slot="trigger"]')).toBeNull();
      await vi.waitFor(() => expect(content).not.toHaveAttribute("aria-labelledby"));
    });

    it("keeps the other items working when an open item is removed", async () => {
      const user = userEvent.setup();
      const values = ref(["a", "b", "c"]);
      await renderTree(() => [
        h(
          "button",
          { type: "button", onClick: () => (values.value = values.value.filter((v) => v !== "b")) },
          "Remove b",
        ),
        h(AccordionRoot, { defaultValue: ["b"] }, () =>
          values.value.map((value) =>
            h(AccordionItem, { key: value, value }, () => [
              h(AccordionHeader, null, () => h(AccordionTrigger, null, () => value)),
              h(AccordionContent, null, () => `${value} panel`),
            ]),
          ),
        ),
      ]);
      expect(document.body).toHaveTextContent("b panel");
      await user.click(button("Remove b"));
      await flushPromises();
      expect(document.body).not.toHaveTextContent("b panel");
      await focus(trigger("a"));
      await user.keyboard("{ArrowDown}");
      expect(trigger("c")).toHaveFocus();
      await user.keyboard("{Enter}");
      await flushPromises();
      expect(document.body).toHaveTextContent("c panel");
      expect(trigger("c")).toHaveAttribute("aria-controls", region("c").id);
    });

    it("opens an item added later when its value is already in the value", async () => {
      const user = userEvent.setup();
      const values = ref(["a"]);
      await renderTree(() => [
        h("button", { type: "button", onClick: () => (values.value = ["a", "b"]) }, "Add b"),
        h(AccordionRoot, { defaultValue: ["b"] }, () =>
          values.value.map((value) =>
            h(AccordionItem, { key: value, value }, () => [
              h(AccordionHeader, null, () => h(AccordionTrigger, null, () => value)),
              h(AccordionContent, null, () => `${value} panel`),
            ]),
          ),
        ),
      ]);
      expect(document.body).not.toHaveTextContent("b panel");
      await user.click(button("Add b"));
      expect(document.body).toHaveTextContent("b panel");
      expect(trigger("b")).toHaveAttribute("aria-expanded", "true");
    });
  });

  it("re-renders only the parts of the items whose state changed", async () => {
    // The default slot of a part runs once per render of that part, so it is the part's render
    // counter (Vue has no `<Profiler>`). A content that is not mounted returns `null` and never
    // runs its slot, so it counts only while it is open or leaving.
    const user = userEvent.setup();
    const renders: string[] = [];
    const count = (id: string, label: string) => () => {
      renders.push(id);
      return label;
    };
    await renderTree(() =>
      h(AccordionRoot, { defaultValue: ["a"] }, () => {
        renders.push("root");
        return ["a", "b", "c", "d"].map((value) =>
          h(AccordionItem, { key: value, value }, () => {
            renders.push(`item:${value}`);
            return [
              h(AccordionHeader, null, () => {
                renders.push(`header:${value}`);
                return h(AccordionTrigger, null, count(`trigger:${value}`, value));
              }),
              h(AccordionContent, null, () => {
                renders.push(`content:${value}`);
                return h(AccordionBody, null, count(`body:${value}`, `${value} panel`));
              }),
            ];
          }),
        );
      }),
    );
    const rendered = () => [...new Set(renders)].sort();

    // Moving focus changes no state: nothing renders, because there is no focus state.
    renders.length = 0;
    await focus(trigger("b"));
    await user.keyboard("{ArrowDown}");
    expect(trigger("c")).toHaveFocus();
    expect(rendered()).toEqual([]);

    // Opening c closes a: the parts of those two items render, b and d and the root do not. The
    // content of a is gone by then, so it renders nothing and counts nothing.
    renders.length = 0;
    await user.keyboard("{Enter}");
    await flushPromises();
    expect(expanded()).toEqual(["c"]);
    expect(rendered()).toEqual(
      [
        "body:c",
        "content:c",
        "header:a",
        "header:c",
        "item:a",
        "item:c",
        "trigger:a",
        "trigger:c",
      ].sort(),
    );
  });

  it("re-renders only the toggled item in multiple mode", async () => {
    const user = userEvent.setup();
    const renders: string[] = [];
    await renderTree(() =>
      h(AccordionRoot, { multiple: true, defaultValue: ["a"] }, () =>
        ["a", "b", "c"].map((value) =>
          h(AccordionItem, { key: value, value }, () => {
            renders.push(`item:${value}`);
            return [
              h(AccordionHeader, null, () => {
                renders.push(`header:${value}`);
                return h(AccordionTrigger, null, () => {
                  renders.push(`trigger:${value}`);
                  return value;
                });
              }),
              h(AccordionContent, null, () => {
                renders.push(`content:${value}`);
                return `${value} panel`;
              }),
            ];
          }),
        ),
      ),
    );
    renders.length = 0;
    await user.click(trigger("b"));
    await flushPromises();
    expect(expanded()).toEqual(["a", "b"]);
    expect([...new Set(renders)].sort()).toEqual(["content:b", "header:b", "item:b", "trigger:b"]);
  });

  it("does not re-render the root when an item is toggled or focus moves", async () => {
    const user = userEvent.setup();
    const rootRenders = vi.fn();
    await renderTree(() =>
      h(AccordionRoot, null, () => {
        rootRenders();
        return ["a", "b"].map((value) =>
          h(AccordionItem, { key: value, value }, () => [
            h(AccordionHeader, null, () => h(AccordionTrigger, null, () => value)),
            h(AccordionContent, null, () => `${value} panel`),
          ]),
        );
      }),
    );
    expect(rootRenders).toHaveBeenCalledTimes(1);
    await focus(trigger("a"));
    await user.keyboard("{ArrowDown}");
    await user.click(trigger("a"));
    await user.click(trigger("b"));
    await flushPromises();
    expect(expanded()).toEqual(["b"]);
    expect(rootRenders).toHaveBeenCalledTimes(1);
  });

  it("re-renders the root when its own props change", async () => {
    const orientation = ref<"horizontal" | "vertical">("vertical");
    await renderTree(() =>
      h(AccordionRoot, { orientation: orientation.value }, () =>
        h(AccordionItem, { value: "a" }, () => [
          h(AccordionHeader, null, () => h(AccordionTrigger, null, () => "A")),
          h(AccordionContent, null, () => "Panel"),
        ]),
      ),
    );
    expect(root()).toHaveAttribute("data-orientation", "vertical");
    orientation.value = "horizontal";
    await nextTick();
    expect(root()).toHaveAttribute("data-orientation", "horizontal");
    expect(part("item")).toHaveAttribute("data-orientation", "horizontal");
    expect(trigger("A")).toHaveAttribute("data-orientation", "horizontal");
  });

  it("re-renders the parts of an item when its own props change", async () => {
    const disabled = ref(false);
    await renderTree(() =>
      h(AccordionRoot, { defaultValue: ["a"] }, () =>
        h(AccordionItem, { value: "a", disabled: disabled.value }, () => [
          h(AccordionHeader, null, () => h(AccordionTrigger, null, () => "A")),
          h(AccordionContent, null, () => h(AccordionBody, null, () => "Panel")),
        ]),
      ),
    );
    expect(trigger("A")).toBeEnabled();
    disabled.value = true;
    await nextTick();
    expect(trigger("A")).toBeDisabled();
    expect(part("item")).toHaveAttribute("data-disabled", "");
    expect(part("content")).toHaveAttribute("data-disabled", "");
  });

  it("re-renders useAccordion consumers when the value changes", async () => {
    const user = userEvent.setup();
    const Summary = defineComponent({
      setup() {
        const getAccordion = useAccordion();
        return () => h("output", null, getAccordion().value.join(",") || "none");
      },
    });
    await renderTree(() =>
      h(AccordionRoot, null, () => [
        h(AccordionItem, { value: "a" }, () => [
          h(AccordionHeader, null, () => h(AccordionTrigger, null, () => "A")),
          h(AccordionContent, null, () => "Panel"),
        ]),
        h(Summary),
      ]),
    );
    const output = () => document.querySelector("output");
    expect(output()).toHaveTextContent("none");
    await user.click(trigger("A"));
    expect(output()).toHaveTextContent("a");
  });

  it("composes every part onto other elements with as", async () => {
    // A tag other than `button` drops the native button attributes, so the trigger brings its own
    // keyboard activation; its click handler still comes from the machine.
    const user = userEvent.setup();
    await renderTree(() =>
      h(AccordionRoot, { defaultValue: ["a"], as: "section" }, () =>
        h(AccordionItem, { value: "a", as: "article" }, () => [
          h(AccordionHeader, { as: "h2" }, () =>
            h(AccordionTrigger, { as: "span", "data-custom": "" }, () => "A"),
          ),
          h(AccordionContent, { as: "aside" }, () => h(AccordionBody, { as: "p" }, () => "Panel")),
        ]),
      ),
    );
    expect(root().tagName).toBe("SECTION");
    expect(part("item").tagName).toBe("ARTICLE");
    expect(part("header").tagName).toBe("H2");
    expect(trigger("A").tagName).toBe("SPAN");
    expect(trigger("A")).toHaveAttribute("data-custom", "");
    expect(trigger("A")).not.toHaveAttribute("type");
    expect(trigger("A")).toHaveAttribute("aria-expanded", "true");
    expect(region("A").tagName).toBe("ASIDE");
    expect(region("A")).toHaveAttribute("role", "region");
    expect(part("body").tagName).toBe("P");
    await user.click(trigger("A"));
    expect(trigger("A")).toHaveAttribute("aria-expanded", "false");
  });

  it("forwards host attributes, refs, and handlers to every part", async () => {
    // In Vue a consumer `ref` on a component receives the component instance; `$el` is its
    // element.
    const user = userEvent.setup();
    const instances = {
      root: ref<{ $el: Element } | null>(null),
      item: ref<{ $el: Element } | null>(null),
      header: ref<{ $el: Element } | null>(null),
      trigger: ref<{ $el: Element } | null>(null),
      content: ref<{ $el: Element } | null>(null),
      body: ref<{ $el: Element } | null>(null),
    };
    const onClick = vi.fn();
    await renderTree(() =>
      h(AccordionRoot, { defaultValue: ["a"], ref: instances.root, class: "root" }, () =>
        h(AccordionItem, { value: "a", ref: instances.item, class: "item" }, () => [
          h(AccordionHeader, { ref: instances.header, class: "header" }, () =>
            h(AccordionTrigger, { ref: instances.trigger, class: "trigger", onClick }, () => "A"),
          ),
          h(AccordionContent, { ref: instances.content, class: "content" }, () =>
            h(AccordionBody, { ref: instances.body, class: "body" }, () => "Panel"),
          ),
        ]),
      ),
    );
    for (const slot of Object.keys(instances) as (keyof typeof instances)[]) {
      const node = document.querySelector(`[data-slot="${slot}"]`);
      expect(node).toHaveClass(slot);
      expect(instances[slot].value?.$el).toBe(node);
    }
    await user.click(trigger("A"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not restart the content size effect when the accordion re-renders", async () => {
    // Vue calls a consumer's function ref on every patch of its vnode, so the React test of
    // "refs are not re-attached" has no Vue counterpart. What matters here is that the parts'
    // own refs stay stable: a new ref identity would restart the effect, which removes the
    // variables and puts them back.
    const user = userEvent.setup();
    stubSize({ height: 120, width: 300 });
    const count = ref(0);
    await renderTree(() =>
      h(AccordionRoot, { defaultValue: ["a"] }, () =>
        h(AccordionItem, { value: "a" }, () => [
          h(AccordionHeader, null, () => h(AccordionTrigger, null, () => "A")),
          h(AccordionContent, null, () =>
            h(
              "button",
              {
                type: "button",
                onClick: () => {
                  count.value += 1;
                },
              },
              `Count ${count.value}`,
            ),
          ),
        ]),
      ),
    );
    const removeProperty = vi.spyOn(CSSStyleDeclaration.prototype, "removeProperty");
    await user.click(button("Count 0"));
    await user.click(button("Count 1"));
    expect(button("Count 2")).toBeInTheDocument();
    expect(removeProperty).not.toHaveBeenCalledWith(HEIGHT);
    expect(region("A").style.getPropertyValue(HEIGHT)).toBe("120px");
  });

  it("renders on the server without touching the document", async () => {
    vi.stubGlobal("document", undefined);
    let html: string;
    try {
      html = await renderToString(createSSRApp(Example, { id: "faq", defaultValue: ["returns"] }));
    } finally {
      vi.unstubAllGlobals();
    }
    expect(html).toContain('id="faq"');
    expect(html).toMatch(/data-slot="trigger"[^>]*aria-expanded="true"/);
    expect(html).toContain("Returns content");
    expect(html).not.toContain("Shipping content");
    // Every trigger is a tab stop, so no trigger carries a tabindex, and whether a content exists
    // is only known once it is mounted.
    expect(html).not.toMatch(/data-slot="trigger"[^>]*tabindex/);
    expect(html).not.toContain("aria-controls");
  });

  it("hydrates server markup without mismatch warnings and keeps working", async () => {
    const user = userEvent.setup();
    const container = document.createElement("div");
    container.innerHTML = await renderToString(
      createSSRApp(Example, { defaultValue: ["returns"] }),
    );
    document.body.append(container);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const app = createSSRApp(Example, { defaultValue: ["returns"] });
    app.mount(container);
    unmount = () => app.unmount();
    await flushPromises();
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    expect(expanded()).toEqual(["Returns"]);
    await user.click(trigger("Shipping"));
    expect(expanded()).toEqual(["Shipping"]);
    expect(regions()).toHaveLength(1);
    await user.keyboard("{ArrowDown}");
    expect(trigger("Returns")).toHaveFocus();
  });

  it("wires each trigger to its content after server rendering and hydration", async () => {
    // The trigger and the content report themselves while Vue hydrates, before the other part's
    // first client render, and Vue does not patch attributes against the server markup.
    const container = document.createElement("div");
    container.innerHTML = await renderToString(
      createSSRApp(Example, { defaultValue: ["returns"] }),
    );
    document.body.append(container);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const app = createSSRApp(Example, { defaultValue: ["returns"] });
    app.mount(container);
    unmount = () => app.unmount();
    await flushPromises();
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    expect(trigger("Returns")).toHaveAttribute("aria-controls", region("Returns").id);
    expect(region("Returns")).toHaveAttribute("aria-labelledby", trigger("Returns").id);
    expect(region("Returns")).toHaveAccessibleName("Returns");
  });

  it("has no axe violations open and closed, disabled, horizontal, and with forceMount", async () => {
    const user = userEvent.setup();
    const wrapper = await renderTree(() =>
      h("div", null, [
        h(Example),
        h(Example, {
          multiple: true,
          defaultValue: ["shipping", "returns"],
          disabledItems: ["support"],
        }),
        h(Example, { orientation: "horizontal", disabled: true }),
        h(Example, { forceMountContent: true }),
      ]),
    );
    await expectNoAxeViolations(wrapper.element as HTMLElement);
    await user.click(
      Array.from(document.querySelectorAll<HTMLElement>('[data-slot="trigger"]')).find(
        (node) => node.textContent === "Support" && !node.hasAttribute("disabled"),
      )!,
    );
    await flushPromises();
    expect(document.querySelector('[role="region"][aria-labelledby]')).not.toBeNull();
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });
});
