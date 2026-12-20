import { flushPromises, mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import {
  TabsContent as TabsContentPart,
  TabsList as TabsListPart,
  TabsRoot as TabsRootPart,
  TabsTrigger as TabsTriggerPart,
} from "@kimak/headless-vue/tabs";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { defineComponent, h, nextTick, ref, type Component } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Tabs, TabsContent, TabsList, TabsRoot, TabsTrigger } from "./index.js";

/** Two tabs with their panels. Attributes go to the root. */
const Example = defineComponent({
  name: "TabsSugarExample",
  inheritAttrs: false,
  setup(_props, { attrs }) {
    return () =>
      h(Tabs, { defaultValue: "account", ...attrs }, () => [
        h(TabsList, { "aria-label": "Settings" }, () => [
          h(TabsTrigger, { value: "account" }, () => "Account"),
          h(TabsTrigger, { value: "password" }, () => "Password"),
        ]),
        h(TabsContent, { value: "account" }, () => "Account panel"),
        h(TabsContent, { value: "password" }, () => "Password panel"),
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
const list = () => document.querySelector<HTMLElement>('[role="tablist"]') as HTMLElement;
const panel = () => document.querySelector<HTMLElement>('[role="tabpanel"]') as HTMLElement;

function tab(name: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>('[role="tab"]')).find(
    (node) => node.textContent?.trim() === name,
  );
  if (!match) throw new Error(`No tab named ${name}`);
  return match;
}

describe("Tabs sugar", () => {
  it("exposes the headless parts as flat exports and static members", () => {
    expect(TabsRoot).toBe(TabsRootPart);
    expect(TabsList).toBe(TabsListPart);
    expect(TabsTrigger).toBe(TabsTriggerPart);
    expect(TabsContent).toBe(TabsContentPart);
    expect(Tabs.Root).toBe(TabsRootPart);
    expect(Tabs.List).toBe(TabsListPart);
    expect(Tabs.Trigger).toBe(TabsTriggerPart);
    expect(Tabs.Content).toBe(TabsContentPart);
    expect(TabsRootPart).not.toHaveProperty("List");
  });

  it("renders the parts with the tabs anatomy", async () => {
    await render(Example);
    expect(root()).toHaveAttribute("data-scope", "tabs");
    expect(list()).toHaveAttribute("data-slot", "list");
    expect(tab("Account")).toHaveAttribute("data-scope", "tabs");
    expect(tab("Account")).toHaveAttribute("data-slot", "trigger");
    expect(panel()).toHaveAttribute("data-slot", "content");
  });

  it("writes no look attributes", async () => {
    await render(Example);
    for (const node of [root(), list(), tab("Account"), panel()]) {
      expect(node).not.toHaveAttribute("data-variant");
      expect(node).not.toHaveAttribute("data-size");
    }
  });

  it("behaves as tabs", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    await render(Example, { onValueChange });
    await user.click(tab("Account"));
    await user.keyboard("{ArrowRight}");
    expect(tab("Password")).toHaveFocus();
    expect(tab("Password")).toHaveAttribute("data-state", "active");
    expect(panel()).toHaveTextContent("Password panel");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("password");
  });

  it("follows a controlled v-model:value", async () => {
    const user = userEvent.setup();
    const value = ref("account");
    await renderTree(() =>
      h(Example, {
        defaultValue: undefined,
        value: value.value,
        "onUpdate:value": (next: string) => {
          value.value = next;
        },
      }),
    );
    await user.click(tab("Password"));
    expect(value.value).toBe("password");
    value.value = "account";
    await nextTick();
    expect(tab("Account")).toHaveAttribute("aria-selected", "true");
    expect(panel()).toHaveTextContent("Account panel");
  });

  it("keeps the trigger subscriptions: selecting a tab re-renders only the triggers involved", async () => {
    // The default slot of a trigger runs once per render of that trigger, so it is the trigger's
    // render counter. The sugar root must not re-render every trigger when the selection changes.
    const user = userEvent.setup();
    const renders: string[] = [];
    await renderTree(() =>
      h(Tabs, { defaultValue: "a" }, () => [
        h(TabsList, { "aria-label": "Letters" }, () =>
          ["a", "b", "c"].map((value) =>
            h(TabsTrigger, { key: value, value }, () => {
              renders.push(value);
              return value;
            }),
          ),
        ),
        h(TabsContent, { value: "a" }, () => "a panel"),
        h(TabsContent, { value: "b" }, () => "b panel"),
      ]),
    );
    renders.length = 0;
    await user.click(tab("b"));
    await flushPromises();
    expect([...new Set(renders)].sort()).toEqual(["a", "b"]);
  });

  it("forwards host attributes and refs to every part", async () => {
    // In Vue a consumer `ref` on a component receives the component instance; `$el` is its
    // element.
    const rootInstance = ref<{ $el: Element } | null>(null);
    const triggerInstance = ref<{ $el: Element } | null>(null);
    await renderTree(() =>
      h(
        Tabs,
        { defaultValue: "account", ref: rootInstance, class: "tabs", "data-testid": "root" },
        () => [
          h(TabsList, { "aria-label": "Settings", class: "list" }, () =>
            h(
              TabsTrigger,
              { value: "account", ref: triggerInstance, class: "trigger" },
              () => "Account",
            ),
          ),
          h(TabsContent, { value: "account", class: "content" }, () => "Panel"),
        ],
      ),
    );
    expect(root()).toHaveClass("tabs");
    expect(root()).toHaveAttribute("data-testid", "root");
    expect(rootInstance.value?.$el).toBe(root());
    expect(list()).toHaveClass("list");
    expect(tab("Account")).toHaveClass("trigger");
    expect(triggerInstance.value?.$el).toBe(tab("Account"));
    expect(panel()).toHaveClass("content");
  });

  it("has no axe violations", async () => {
    const wrapper = await render(Example);
    await expectNoAxeViolations(wrapper.element.parentElement as HTMLElement);
  });
});
