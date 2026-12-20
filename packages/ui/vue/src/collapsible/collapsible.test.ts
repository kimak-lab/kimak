import { flushPromises, mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import {
  CollapsibleContent as CollapsibleContentPart,
  CollapsibleRoot as CollapsibleRootPart,
  CollapsibleTrigger as CollapsibleTriggerPart,
} from "@kimak/headless-vue/collapsible";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { defineComponent, h, nextTick, ref, type Component } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
  useCollapsible,
} from "./index.js";

/** A collapsible with one trigger and one content. Attributes go to the root. */
const Example = defineComponent({
  name: "CollapsibleSugarExample",
  inheritAttrs: false,
  setup(_props, { attrs }) {
    return () =>
      h(Collapsible, attrs, () => [
        h(CollapsibleTrigger, null, () => "Details"),
        h(CollapsibleContent, null, () => "The details."),
      ]);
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
});

const root = () => document.querySelector<HTMLElement>('[data-slot="root"]') as HTMLElement;
const content = () => document.querySelector<HTMLElement>('[data-slot="content"]');
const trigger = () =>
  Array.from(document.querySelectorAll<HTMLElement>("button")).find(
    (node) => node.textContent?.trim() === "Details",
  ) as HTMLElement;

describe("Collapsible sugar", () => {
  it("exposes the headless parts as flat exports and static members", () => {
    expect(CollapsibleRoot).toBe(CollapsibleRootPart);
    expect(CollapsibleTrigger).toBe(CollapsibleTriggerPart);
    expect(CollapsibleContent).toBe(CollapsibleContentPart);
    expect(Collapsible.Root).toBe(CollapsibleRootPart);
    expect(Collapsible.Trigger).toBe(CollapsibleTriggerPart);
    expect(Collapsible.Content).toBe(CollapsibleContentPart);
    expect(CollapsibleRootPart).not.toHaveProperty("Trigger");
  });

  it("renders the parts with the collapsible anatomy", async () => {
    await render(Example, { defaultOpen: true });
    expect(root()).toHaveAttribute("data-scope", "collapsible");
    expect(trigger()).toHaveAttribute("data-scope", "collapsible");
    expect(trigger()).toHaveAttribute("data-slot", "trigger");
    expect(content()).toHaveTextContent("The details.");
    expect(content()).toHaveAttribute("data-slot", "content");
  });

  it("writes no look attributes", async () => {
    await render(Example, { defaultOpen: true });
    for (const node of [root(), trigger(), content()]) {
      expect(node).not.toHaveAttribute("data-variant");
      expect(node).not.toHaveAttribute("data-size");
    }
  });

  it("behaves as a collapsible", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    await render(Example, { onOpenChange });
    expect(content()).toBeNull();
    await user.click(trigger());
    expect(content()).toHaveTextContent("The details.");
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
  });

  it("follows a controlled v-model:open", async () => {
    const user = userEvent.setup();
    const open = ref(false);
    await renderTree(() =>
      h(Example, {
        open: open.value,
        "onUpdate:open": (next: boolean) => {
          open.value = next;
        },
      }),
    );
    await user.click(trigger());
    expect(open.value).toBe(true);
    expect(content()).not.toBeNull();
    open.value = false;
    await nextTick();
    expect(content()).toBeNull();
  });

  it("exposes useCollapsible", async () => {
    const user = userEvent.setup();
    const Label = defineComponent({
      setup() {
        const getCollapsible = useCollapsible();
        return () => h("span", { "data-testid": "label" }, getCollapsible().open ? "Hide" : "Show");
      },
    });
    await renderTree(() =>
      h(Collapsible, null, () => [h(CollapsibleTrigger, null, () => "Details"), h(Label)]),
    );
    const label = () => document.querySelector('[data-testid="label"]');
    expect(label()).toHaveTextContent("Show");
    await user.click(trigger());
    expect(label()).toHaveTextContent("Hide");
  });

  it("forwards host attributes and refs to every part", async () => {
    // In Vue a consumer `ref` on a component receives the component instance; `$el` is its
    // element.
    const rootInstance = ref<{ $el: Element } | null>(null);
    const triggerInstance = ref<{ $el: Element } | null>(null);
    const contentInstance = ref<{ $el: Element } | null>(null);
    await renderTree(() =>
      h(
        Collapsible,
        { defaultOpen: true, ref: rootInstance, class: "collapsible", "data-testid": "root" },
        () => [
          h(CollapsibleTrigger, { ref: triggerInstance, class: "trigger" }, () => "Details"),
          h(CollapsibleContent, { ref: contentInstance, class: "content" }, () => "The details."),
        ],
      ),
    );
    expect(root()).toHaveClass("collapsible");
    expect(root()).toHaveAttribute("data-testid", "root");
    expect(rootInstance.value?.$el).toBe(root());
    expect(trigger()).toHaveClass("trigger");
    expect(triggerInstance.value?.$el).toBe(trigger());
    expect(content()).toHaveClass("content");
    expect(contentInstance.value?.$el).toBe(content());
  });

  it("has no axe violations", async () => {
    const wrapper = await render(Example, { defaultOpen: true });
    await expectNoAxeViolations(wrapper.element.parentElement as HTMLElement);
  });
});
