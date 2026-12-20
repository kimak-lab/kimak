import { flushPromises, mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { machinePropKeys } from "@kimak/core";
import { collapsibleSpec } from "@kimak/spec";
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
  Collapsible,
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
  useCollapsible,
} from "./index.js";

const HEIGHT = "--kimak-collapsible-content-height";
const WIDTH = "--kimak-collapsible-content-width";

/** A collapsible with one trigger and one content. Attributes go to the root. */
const Example = defineComponent({
  name: "CollapsibleExample",
  inheritAttrs: false,
  props: {
    forceMount: { type: Boolean as PropType<boolean | undefined>, default: undefined },
  },
  setup(props, { attrs }) {
    return () =>
      h(CollapsibleRoot, attrs, () => [
        h(CollapsibleTrigger, null, () => "Details"),
        h(CollapsibleContent, { forceMount: props.forceMount }, () => [
          h("p", "More about the details."),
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
  delete (Element.prototype as Partial<Element>).getAnimations;
  Reflect.deleteProperty(HTMLElement.prototype, "scrollHeight");
  Reflect.deleteProperty(HTMLElement.prototype, "scrollWidth");
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const trigger = () => button("Details");
const root = () =>
  document.querySelector<HTMLElement>(
    '[data-scope="collapsible"][data-slot="root"]',
  ) as HTMLElement;
const content = () =>
  document.querySelector<HTMLElement>('[data-scope="collapsible"][data-slot="content"]');
const text = (value: string) =>
  Array.from(document.querySelectorAll("*")).find((node) => node.textContent === value) ?? null;

function button(name: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("button")).find(
    (node) => node.textContent?.trim() === name,
  );
  if (!match) throw new Error(`No button named ${name}`);
  return match;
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

/** Waits until an assertion holds, as `waitFor` does for the DOM Testing Library. */
async function until(assertion: () => void, attempts = 50) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      assertion();
      return;
    } catch (error) {
      if (attempt >= attempts) throw error;
      await new Promise((resolve) => setTimeout(resolve, 10));
      await nextTick();
    }
  }
}

describe("Collapsible", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Collapsible).toEqual({
      Root: CollapsibleRoot,
      Trigger: CollapsibleTrigger,
      Content: CollapsibleContent,
    });
  });

  it("declares every machine prop from the spec", () => {
    expect(Object.keys(CollapsibleRoot.props)).toEqual(
      expect.arrayContaining([...machinePropKeys(collapsibleSpec)]),
    );
  });

  it.each([
    ["CollapsibleTrigger", CollapsibleTrigger],
    ["CollapsibleContent", CollapsibleContent],
  ])("throws when %s is used outside its root", (_name, part) => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => mount(part)).toThrow(
      "[kimak] Collapsible parts must be wrapped in CollapsibleRoot",
    );
  });

  it("renders the root and the trigger with the collapsible anatomy, and no content while closed", async () => {
    await render(Example);
    expect(root().tagName).toBe("DIV");
    expect(trigger()).toHaveAttribute("data-scope", "collapsible");
    expect(trigger()).toHaveAttribute("data-slot", "trigger");
    expect(trigger()).toHaveAttribute("type", "button");
    expect(content()).toBeNull();
  });

  it("uses id as the root id and derives the other ids from it", async () => {
    const user = userEvent.setup();
    await render(Example, { id: "details" });
    await user.click(trigger());
    expect(root()).toHaveAttribute("id", "details");
    expect(trigger()).toHaveAttribute("id", "details:trigger");
    expect(content()).toHaveAttribute("id", "details:content");
  });

  it("opens on click and wires aria-expanded and aria-controls", async () => {
    const user = userEvent.setup();
    await render(Example);
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(trigger()).not.toHaveAttribute("aria-controls");

    await user.click(trigger());
    await flushPromises();
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(text("More about the details.")).toBeInTheDocument();
    expect(content()).not.toHaveAttribute("role");
    expect(trigger()).toHaveAttribute("aria-controls", content()!.id);
  });

  it.each(collapsibleSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    await render(Example);
    trigger().focus();
    await press(user, binding);
    expect(content()).not.toBeNull();
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    await press(user, binding);
    expect(content()).toBeNull();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
  });

  it("writes data-state on every part", async () => {
    const user = userEvent.setup();
    await render(Example);
    expect(root()).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveAttribute("data-state", "closed");

    await user.click(trigger());
    expect(root()).toHaveAttribute("data-state", "open");
    expect(trigger()).toHaveAttribute("data-state", "open");
    expect(content()).toHaveAttribute("data-state", "open");
  });

  it("starts open with defaultOpen", async () => {
    await render(Example, { defaultOpen: true });
    expect(content()).toHaveAttribute("data-state", "open");
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
  });

  it("toggles uncontrolled and reports onOpenChange", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    await render(Example, { onOpenChange });
    await user.click(trigger());
    await user.click(trigger());
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    expect(content()).toBeNull();
  });

  it("follows a controlled open prop", async () => {
    const user = userEvent.setup();
    const open = ref(false);
    await renderTree(() => [
      h("span", { "data-testid": "state" }, open.value ? "open" : "closed"),
      h(
        "button",
        {
          type: "button",
          onClick: () => {
            open.value = true;
          },
        },
        "External",
      ),
      h(Example, {
        open: open.value,
        onOpenChange: (next: boolean) => {
          open.value = next;
        },
      }),
    ]);
    const state = () => document.querySelector('[data-testid="state"]');
    await user.click(trigger());
    expect(state()).toHaveTextContent("open");
    expect(content()).not.toBeNull();
    await user.click(trigger());
    expect(state()).toHaveTextContent("closed");
    expect(content()).toBeNull();

    await user.click(button("External"));
    expect(content()).not.toBeNull();
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
  });

  it("follows a controlled v-model:open", async () => {
    const user = userEvent.setup();
    const open = ref(false);
    await renderTree(() => [
      h("output", null, open.value ? "open" : "closed"),
      h(Example, {
        open: open.value,
        "onUpdate:open": (next: boolean) => {
          open.value = next;
        },
      }),
    ]);
    await user.click(trigger());
    expect(document.querySelector("output")).toHaveTextContent("open");
    expect(content()).not.toBeNull();
    open.value = false;
    await nextTick();
    expect(content()).toBeNull();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
  });

  it("emits update:open and onOpenChange once per change", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const onUpdate = vi.fn();
    await render(Example, { onOpenChange, "onUpdate:open": onUpdate });
    await user.click(trigger());
    expect(onUpdate.mock.calls).toEqual([[true]]);
    expect(onOpenChange.mock.calls).toEqual([[true]]);
    await user.click(trigger());
    expect(onUpdate.mock.calls).toEqual([[true], [false]]);
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("stays unchanged when the controlled parent keeps its state", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    await render(Example, { open: false, onOpenChange });
    await user.click(trigger());
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
    expect(content()).toBeNull();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
  });

  describe("disabled", () => {
    it("makes the trigger natively disabled and marks every part with data-disabled", async () => {
      await render(Example, { disabled: true, defaultOpen: true });
      expect(trigger()).toBeDisabled();
      expect(root()).toHaveAttribute("data-disabled");
      expect(trigger()).toHaveAttribute("data-disabled");
      expect(content()).toHaveAttribute("data-disabled");
    });

    it("ignores the pointer and the keyboard", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      await render(Example, { disabled: true, onOpenChange });
      await user.click(trigger());
      trigger().focus();
      await user.keyboard("{Enter}");
      await user.keyboard(" ");
      expect(content()).toBeNull();
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it("still follows the open prop", async () => {
      const open = ref(false);
      await renderTree(() => h(Example, { disabled: true, open: open.value }));
      expect(content()).toBeNull();
      open.value = true;
      await nextTick();
      expect(content()).not.toBeNull();
      expect(trigger()).toHaveAttribute("aria-expanded", "true");
    });

    it("still opens through setOpen", async () => {
      const user = userEvent.setup();
      const Opener = defineComponent({
        setup() {
          const getCollapsible = useCollapsible();
          return () =>
            h(
              "button",
              { type: "button", onClick: () => getCollapsible().setOpen(true) },
              "Programmatic",
            );
        },
      });
      await renderTree(() =>
        h(CollapsibleRoot, { disabled: true }, () => [
          h(CollapsibleTrigger, null, () => "Details"),
          h(Opener),
          h(CollapsibleContent, null, () => "Panel"),
        ]),
      );
      await user.click(button("Programmatic"));
      expect(text("Panel")).toBeInTheDocument();
    });
  });

  describe("presence", () => {
    it("keeps the content mounted until its exit animation finishes", async () => {
      const user = userEvent.setup();
      const exit = stubExitAnimation();
      await render(Example);
      await user.click(trigger());
      const open = content();

      await user.click(trigger());
      expect(content()).toBe(open);
      expect(open).toHaveAttribute("data-state", "closed");
      expect(open).not.toHaveAttribute("hidden");
      expect(trigger()).toHaveAttribute("aria-expanded", "false");

      exit.finish();
      await until(() => expect(content()).toBeNull());
    });

    it("stays mounted when reopened during the exit animation", async () => {
      const user = userEvent.setup();
      const exit = stubExitAnimation();
      await render(Example);
      await user.click(trigger());
      const open = content();

      await user.click(trigger());
      await user.click(trigger());
      expect(content()).toBe(open);
      expect(open).toHaveAttribute("data-state", "open");

      exit.finish();
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(content()).toBe(open);
    });

    it("keeps the content mounted and hidden while closed with forceMount", async () => {
      const user = userEvent.setup();
      await render(Example, { forceMount: true });
      expect(content()).toHaveAttribute("data-state", "closed");
      expect(content()).toHaveAttribute("hidden");
      expect(text("More about the details.")).not.toBeVisible();

      const same = content();
      await user.click(trigger());
      expect(content()).toBe(same);
      expect(content()).not.toHaveAttribute("hidden");
      expect(content()).toHaveAttribute("data-state", "open");

      await user.click(trigger());
      expect(content()).toBe(same);
      expect(content()).toHaveAttribute("hidden");
    });

    it("does not hide the content without forceMount while it exits", async () => {
      const user = userEvent.setup();
      stubExitAnimation();
      await render(Example);
      await user.click(trigger());
      await user.click(trigger());
      expect(content()).not.toHaveAttribute("hidden");
    });
  });

  describe("content size", () => {
    it("writes the natural size as CSS variables while the content is mounted", async () => {
      const user = userEvent.setup();
      stubSize({ height: 120, width: 300 });
      await render(Example);
      await user.click(trigger());
      expect(content()!.style.getPropertyValue(HEIGHT)).toBe("120px");
      expect(content()!.style.getPropertyValue(WIDTH)).toBe("300px");
    });

    it("writes the variables to content that starts open", async () => {
      stubSize({ height: 120, width: 300 });
      await render(Example, { defaultOpen: true });
      expect(content()!.style.getPropertyValue(HEIGHT)).toBe("120px");
    });

    it("keeps the variables while the content animates out", async () => {
      const user = userEvent.setup();
      stubSize({ height: 120, width: 300 });
      const exit = stubExitAnimation();
      await render(Example);
      await user.click(trigger());
      await user.click(trigger());
      expect(content()).toHaveAttribute("data-state", "closed");
      expect(content()!.style.getPropertyValue(HEIGHT)).toBe("120px");
      exit.finish();
      await until(() => expect(content()).toBeNull());
    });

    it("measures the content that forceMount keeps in the DOM", async () => {
      const user = userEvent.setup();
      stubSize({ height: 90, width: 200 });
      await render(Example, { forceMount: true });
      expect(content()!.style.getPropertyValue(HEIGHT)).toBe("90px");
      await user.click(trigger());
      expect(content()!.style.getPropertyValue(HEIGHT)).toBe("90px");
    });

    it("does not play the opening animation of content that starts open", async () => {
      await render(Example, { defaultOpen: true });
      expect(content()!.style.getPropertyValue("animation-name")).toBe("none");
    });

    it("plays the opening animation of content opened later", async () => {
      const user = userEvent.setup();
      await render(Example);
      await user.click(trigger());
      expect(content()!.style.getPropertyValue("animation-name")).toBe("");
    });

    it("lets the first close of content that started open animate", async () => {
      const user = userEvent.setup();
      stubExitAnimation();
      await render(Example, { defaultOpen: true });
      await user.click(trigger());
      await until(() => expect(content()!.style.getPropertyValue("animation-name")).toBe(""));
    });

    it("plays the opening animation when content that started open opens again", async () => {
      const user = userEvent.setup();
      await render(Example, { defaultOpen: true });
      await user.click(trigger());
      expect(content()).toBeNull();
      await user.click(trigger());
      expect(content()!.style.getPropertyValue("animation-name")).toBe("");
    });

    it("removes the variables when the content unmounts", async () => {
      const user = userEvent.setup();
      stubSize({ height: 120, width: 300 });
      await render(Example);
      await user.click(trigger());
      const open = content()!;
      await user.click(trigger());
      expect(open.style.getPropertyValue(HEIGHT)).toBe("");
    });
  });

  it("keeps nested collapsibles independent", async () => {
    const user = userEvent.setup();
    await renderTree(() =>
      h(CollapsibleRoot, null, () => [
        h(CollapsibleTrigger, null, () => "Outer"),
        h(CollapsibleContent, null, () =>
          h(CollapsibleRoot, null, () => [
            h(CollapsibleTrigger, null, () => "Inner"),
            h(CollapsibleContent, null, () => "Inner panel"),
          ]),
        ),
      ]),
    );
    await user.click(button("Outer"));
    expect(text("Inner panel")).toBeNull();

    await user.click(button("Inner"));
    expect(text("Inner panel")).toBeInTheDocument();
    expect(button("Outer")).toHaveAttribute("aria-expanded", "true");

    await user.click(button("Inner"));
    expect(text("Inner panel")).toBeNull();
    expect(button("Outer")).toHaveAttribute("aria-expanded", "true");
  });

  it("re-renders useCollapsible consumers when the state changes", async () => {
    const user = userEvent.setup();
    const State = defineComponent({
      setup() {
        const getCollapsible = useCollapsible();
        return () =>
          h("span", { "data-testid": "state" }, getCollapsible().open ? "open" : "closed");
      },
    });
    await renderTree(() =>
      h(CollapsibleRoot, null, () => [h(CollapsibleTrigger, null, () => "Details"), h(State)]),
    );
    const state = () => document.querySelector('[data-testid="state"]');
    expect(state()).toHaveTextContent("closed");
    await user.click(trigger());
    expect(state()).toHaveTextContent("open");
  });

  describe("direction", () => {
    it("writes ltr on the root by default and the dir prop when set", async () => {
      const dir = ref<"ltr" | "rtl" | undefined>(undefined);
      await renderTree(() => h(Example, { dir: dir.value }));
      expect(root()).toHaveAttribute("dir", "ltr");
      dir.value = "rtl";
      await nextTick();
      expect(root()).toHaveAttribute("dir", "rtl");
    });

    it("takes the direction from a DirectionProvider", async () => {
      await renderTree(() => h(DirectionProvider, { dir: "rtl" }, () => h(Example)));
      expect(root()).toHaveAttribute("dir", "rtl");
    });
  });

  it("composes the root, the trigger, and the content onto other elements with as", async () => {
    const user = userEvent.setup();
    await renderTree(() =>
      h(CollapsibleRoot, { as: "section", defaultOpen: true, "data-testid": "root" }, () => [
        h(
          CollapsibleTrigger,
          { as: "a", href: "#details", "data-testid": "trigger" },
          () => "Details",
        ),
        h(CollapsibleContent, { as: "aside", "data-testid": "content" }, () => "Panel"),
      ]),
    );
    const byId = (id: string) => document.querySelector(`[data-testid="${id}"]`);
    expect(byId("root")?.tagName).toBe("SECTION");
    expect(byId("root")).toHaveAttribute("data-slot", "root");
    expect(byId("trigger")?.tagName).toBe("A");
    expect(byId("trigger")).toHaveAttribute("data-slot", "trigger");
    expect(byId("trigger")).toHaveAttribute("aria-expanded", "true");
    expect(byId("trigger")).not.toHaveAttribute("type");
    expect(byId("content")?.tagName).toBe("ASIDE");
    expect(byId("content")).toHaveAttribute("data-state", "open");

    await user.click(byId("trigger") as HTMLElement);
    expect(byId("content")).toBeNull();
  });

  it("forwards host attributes and class to every part", async () => {
    const rootInstance = ref<{ $el: Element } | null>(null);
    const triggerInstance = ref<{ $el: Element } | null>(null);
    const contentInstance = ref<{ $el: Element } | null>(null);
    const onClick = vi.fn();
    const user = userEvent.setup();
    await renderTree(() =>
      h(
        CollapsibleRoot,
        { defaultOpen: true, ref: rootInstance, class: "root", "data-testid": "root" },
        () => [
          h(
            CollapsibleTrigger,
            { ref: triggerInstance, class: "trigger", "data-testid": "trigger", onClick },
            () => "Details",
          ),
          h(
            CollapsibleContent,
            { ref: contentInstance, class: "content", "data-testid": "content" },
            () => "Panel",
          ),
        ],
      ),
    );
    const byId = (id: string) => document.querySelector(`[data-testid="${id}"]`);
    expect(byId("root")).toHaveClass("root");
    expect(rootInstance.value?.$el).toBe(root());
    expect(byId("trigger")).toHaveClass("trigger");
    expect(triggerInstance.value?.$el).toBe(trigger());
    expect(byId("content")).toHaveClass("content");
    expect(contentInstance.value?.$el).toBe(content());
    await user.click(trigger());
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(content()).toBeNull();
  });

  it("does not restart the content size effect when the collapsible re-renders", async () => {
    // Vue calls a consumer's function ref on every patch of its vnode, so the React test of
    // "refs are not re-attached" has no Vue counterpart. What matters here is that the parts'
    // own refs stay stable: a new ref identity would restart the effect, which removes the
    // variables and puts them back.
    const user = userEvent.setup();
    stubSize({ height: 120, width: 300 });
    const count = ref(0);
    await renderTree(() =>
      h(CollapsibleRoot, { defaultOpen: true }, () => [
        h(CollapsibleTrigger, null, () => "Details"),
        h(CollapsibleContent, null, () =>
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
    );
    const removeProperty = vi.spyOn(CSSStyleDeclaration.prototype, "removeProperty");
    await user.click(button("Count 0"));
    await user.click(button("Count 1"));
    expect(button("Count 2")).toBeInTheDocument();
    expect(removeProperty).not.toHaveBeenCalledWith(HEIGHT);
    expect(content()!.style.getPropertyValue(HEIGHT)).toBe("120px");
  });

  it("renders on the server without touching the document", async () => {
    vi.stubGlobal("document", undefined);
    let html: string;
    try {
      html = await renderToString(createSSRApp(Example, { id: "details", defaultOpen: true }));
    } finally {
      vi.unstubAllGlobals();
    }
    expect(html).toContain('id="details"');
    expect(html).toMatch(/data-slot="trigger"[^>]*aria-expanded="true"/);
    expect(html).toContain("More about the details.");
    // Whether the content exists is only known once it is mounted.
    expect(html).not.toContain("aria-controls");
  });

  it("hydrates server markup without mismatch warnings and keeps working", async () => {
    const user = userEvent.setup();
    const container = document.createElement("div");
    container.innerHTML = await renderToString(createSSRApp(Example, { defaultOpen: true }));
    document.body.append(container);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const app = createSSRApp(Example, { defaultOpen: true });
    app.mount(container);
    unmount = () => app.unmount();
    await flushPromises();
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    await user.click(trigger());
    expect(content()).toBeNull();
    await user.click(trigger());
    expect(content()).not.toBeNull();
  });

  it("wires the trigger to the content after server rendering and hydration", async () => {
    // The content reports itself while Vue hydrates, before the trigger's first client render,
    // and Vue does not patch the trigger's attributes against the server markup.
    const container = document.createElement("div");
    container.innerHTML = await renderToString(createSSRApp(Example, { defaultOpen: true }));
    document.body.append(container);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const app = createSSRApp(Example, { defaultOpen: true });
    app.mount(container);
    unmount = () => app.unmount();
    await flushPromises();
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    expect(trigger()).toHaveAttribute("aria-controls", content()!.id);
  });

  it("has no axe violations open and closed", async () => {
    const user = userEvent.setup();
    const wrapper = await render(Example);
    await expectNoAxeViolations(wrapper.element.parentElement as HTMLElement);
    await user.click(trigger());
    await flushPromises();
    expect(trigger()).toHaveAttribute("aria-controls");
    await expectNoAxeViolations(wrapper.element.parentElement as HTMLElement);
  });

  it("has no axe violations with forceMount while closed", async () => {
    const wrapper = await render(Example, { forceMount: true });
    await expectNoAxeViolations(wrapper.element.parentElement as HTMLElement);
  });
});
