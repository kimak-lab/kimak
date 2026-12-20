import { flushPromises, mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import {
  AccordionBody as AccordionBodyPart,
  AccordionHeader as AccordionHeaderPart,
  AccordionItem as AccordionItemPart,
  AccordionRoot as AccordionRootPart,
} from "@kimak/headless-vue/accordion";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { defineComponent, h, nextTick, ref, type Component } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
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

/** Two items with their triggers and contents. Attributes go to the root. */
const Example = defineComponent({
  name: "AccordionSugarExample",
  inheritAttrs: false,
  setup(_props, { attrs }) {
    return () =>
      h(Accordion, attrs, () => [
        h(AccordionItem, { value: "shipping" }, () => [
          h(AccordionTrigger, null, () => "Shipping"),
          h(AccordionContent, null, () => "Three to five days."),
        ]),
        h(AccordionItem, { value: "returns" }, () => [
          h(AccordionTrigger, null, () => "Returns"),
          h(AccordionContent, null, () => "Within 30 days."),
        ]),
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

const slot = (name: string, index = 0) =>
  document.querySelectorAll<HTMLElement>(`[data-scope="accordion"][data-slot="${name}"]`)[
    index
  ] as HTMLElement;

function trigger(name: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>('[data-slot="trigger"]')).find(
    (node) => node.textContent?.trim() === name,
  );
  if (!match) throw new Error(`No trigger named ${name}`);
  return match;
}

const content = () => document.querySelector<HTMLElement>('[role="region"]') as HTMLElement;
const expanded = () =>
  Array.from(document.querySelectorAll('[data-slot="trigger"][aria-expanded="true"]')).map(
    (node) => node.textContent,
  );

describe("Accordion sugar", () => {
  it("exposes the headless parts as flat exports and static members", () => {
    expect(AccordionRoot).toBe(AccordionRootPart);
    expect(AccordionItem).toBe(AccordionItemPart);
    expect(AccordionHeader).toBe(AccordionHeaderPart);
    expect(AccordionBody).toBe(AccordionBodyPart);
    expect(Accordion.Root).toBe(AccordionRootPart);
    expect(Accordion.Item).toBe(AccordionItemPart);
    expect(Accordion.Header).toBe(AccordionHeaderPart);
    expect(Accordion.Trigger).toBe(AccordionTrigger);
    expect(Accordion.Content).toBe(AccordionContent);
    expect(Accordion.Body).toBe(AccordionBodyPart);
    expect(AccordionRootPart).not.toHaveProperty("Item");
  });

  it("bundles the header and the trigger in AccordionTrigger", async () => {
    await render(Example);
    expect(slot("header").tagName).toBe("H3");
    expect(slot("header")).toContainElement(trigger("Shipping"));
    expect(trigger("Shipping")).toHaveAttribute("data-scope", "accordion");
    expect(trigger("Shipping")).toHaveAttribute("data-slot", "trigger");
    expect(document.querySelectorAll("h3")).toHaveLength(2);
  });

  it("bundles the content and the body in AccordionContent, and puts the children in the body", async () => {
    await render(Example, { defaultValue: ["shipping"] });
    expect(content()).toHaveAttribute("data-slot", "content");
    expect(content()).toHaveAccessibleName("Shipping");
    expect(slot("body")).toHaveTextContent("Three to five days.");
    expect(slot("body").parentElement).toBe(content());
  });

  it("forwards headerProps to the header", async () => {
    await renderTree(() =>
      h(Accordion, null, () =>
        h(AccordionItem, { value: "a" }, () => [
          h(AccordionTrigger, { headerProps: { as: "h2", class: "header" } }, () => "A"),
          h(AccordionContent, null, () => "Panel"),
        ]),
      ),
    );
    expect(slot("header").tagName).toBe("H2");
    expect(slot("header")).toHaveClass("header");
    expect(trigger("A")).not.toHaveClass("header");
    expect(document.querySelector("h3")).toBeNull();
  });

  it("forwards bodyProps to the body", async () => {
    await renderTree(() =>
      h(Accordion, { defaultValue: ["a"] }, () =>
        h(AccordionItem, { value: "a" }, () => [
          h(AccordionTrigger, null, () => "A"),
          h(AccordionContent, { bodyProps: { class: "body", id: "body", as: "p" } }, () => "Panel"),
        ]),
      ),
    );
    expect(document.getElementById("body")).toHaveClass("body");
    expect(document.getElementById("body")?.tagName).toBe("P");
    expect(document.getElementById("body")).toHaveAttribute("data-slot", "body");
    expect(content()).not.toHaveClass("body");
  });

  it("keeps the content mounted while closed with forceMount", async () => {
    await renderTree(() =>
      h(Accordion, null, () =>
        h(AccordionItem, { value: "a" }, () => [
          h(AccordionTrigger, null, () => "A"),
          h(AccordionContent, { forceMount: true }, () => "Panel"),
        ]),
      ),
    );
    expect(content()).toHaveAttribute("hidden");
    expect(content()).toHaveAttribute("data-state", "closed");
    expect(slot("body")).toHaveTextContent("Panel");
  });

  it("writes no look attributes", async () => {
    await render(Example, { defaultValue: ["shipping"] });
    for (const node of document.querySelectorAll("[data-scope='accordion']")) {
      expect(node).not.toHaveAttribute("data-variant");
      expect(node).not.toHaveAttribute("data-size");
    }
  });

  it("behaves as an accordion", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    await render(Example, { onValueChange });
    expect(document.body).not.toHaveTextContent("Three to five days.");
    await user.click(trigger("Shipping"));
    expect(document.body).toHaveTextContent("Three to five days.");
    expect(trigger("Shipping")).toHaveAttribute("aria-expanded", "true");
    await user.click(trigger("Returns"));
    expect(document.body).not.toHaveTextContent("Three to five days.");
    expect(onValueChange.mock.calls).toEqual([[["shipping"]], [["returns"]]]);
    await user.keyboard("{ArrowUp}");
    expect(trigger("Shipping")).toHaveFocus();
  });

  it("follows a controlled v-model:value", async () => {
    const user = userEvent.setup();
    const value = ref<string[]>(["shipping"]);
    await renderTree(() =>
      h(Example, {
        value: value.value,
        "onUpdate:value": (next: string[]) => {
          value.value = next;
        },
      }),
    );
    expect(expanded()).toEqual(["Shipping"]);
    await user.click(trigger("Returns"));
    expect(value.value).toEqual(["returns"]);
    value.value = ["shipping"];
    await nextTick();
    expect(expanded()).toEqual(["Shipping"]);
  });

  it("exposes useAccordion", async () => {
    const user = userEvent.setup();
    const Count = defineComponent({
      setup() {
        const getAccordion = useAccordion();
        return () => h("span", { "data-testid": "count" }, String(getAccordion().value.length));
      },
    });
    await renderTree(() =>
      h(Accordion, { multiple: true }, () => [
        h(AccordionItem, { value: "a" }, () => [
          h(AccordionTrigger, null, () => "A"),
          h(AccordionContent, null, () => "Panel"),
        ]),
        h(Count),
      ]),
    );
    const count = () => document.querySelector('[data-testid="count"]');
    expect(count()).toHaveTextContent("0");
    await user.click(trigger("A"));
    expect(count()).toHaveTextContent("1");
  });

  it("keeps the item subscriptions: toggling an item re-renders only the items involved", async () => {
    // The default slot of an item runs once per render of that item, so it is the item's render
    // counter. The sugar root must not re-render every item when one is toggled.
    const user = userEvent.setup();
    const renders: string[] = [];
    await renderTree(() =>
      h(Accordion, { multiple: true }, () =>
        ["a", "b", "c"].map((value) =>
          h(AccordionItem, { key: value, value }, () => {
            renders.push(value);
            return [
              h(AccordionTrigger, null, () => value),
              h(AccordionContent, null, () => `${value} panel`),
            ];
          }),
        ),
      ),
    );
    renders.length = 0;
    await user.click(trigger("b"));
    await flushPromises();
    expect([...new Set(renders)]).toEqual(["b"]);
  });

  it("forwards host attributes and refs to every part", async () => {
    // In Vue a consumer `ref` on a component receives the component instance; `$el` is its
    // outermost element. The trigger sugar renders the heading around the button, so its `$el`
    // is the heading.
    const rootInstance = ref<{ $el: Element } | null>(null);
    const triggerInstance = ref<{ $el: Element } | null>(null);
    const contentInstance = ref<{ $el: Element } | null>(null);
    const onClick = vi.fn();
    const user = userEvent.setup();
    await renderTree(() =>
      h(
        Accordion,
        { defaultValue: ["a"], ref: rootInstance, class: "accordion", "data-testid": "root" },
        () =>
          h(AccordionItem, { value: "a", class: "item" }, () => [
            h(AccordionTrigger, { ref: triggerInstance, class: "trigger", onClick }, () => "A"),
            h(AccordionContent, { ref: contentInstance, class: "content" }, () => "Panel"),
          ]),
      ),
    );
    const root = document.querySelector('[data-slot="root"]');
    expect(root).toHaveClass("accordion");
    expect(root).toHaveAttribute("data-testid", "root");
    expect(rootInstance.value?.$el).toBe(root);
    expect(slot("item")).toHaveClass("item");
    expect(trigger("A")).toHaveClass("trigger");
    expect(triggerInstance.value?.$el).toBe(slot("header"));
    expect(slot("header")).not.toHaveClass("trigger");
    expect(content()).toHaveClass("content");
    expect(contentInstance.value?.$el).toBe(content());
    await user.click(trigger("A"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("has no axe violations open and closed", async () => {
    const wrapper = await renderTree(() =>
      h("div", null, [
        h(Example),
        h(Example, { multiple: true, defaultValue: ["shipping", "returns"] }),
      ]),
    );
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });
});
