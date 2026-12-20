import { flushPromises, mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { machinePropKeys } from "@kimak/core";
import { tabsSpec } from "@kimak/spec";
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
import { Tabs, TabsContent, TabsList, TabsRoot, TabsTrigger, useTabs } from "./index.js";

const labels = { account: "Account", password: "Password", team: "Team" } as const;

/**
 * Three tabs between two plain buttons, so Tab has somewhere to come from and go. Attributes go
 * to the root.
 */
const Example = defineComponent({
  name: "TabsExample",
  inheritAttrs: false,
  props: {
    disabledTabs: { type: Array as PropType<string[]>, default: () => [] },
    forceMountPanels: { type: Boolean as PropType<boolean | undefined>, default: undefined },
  },
  setup(props, { attrs }) {
    return () => [
      h("button", { type: "button" }, "Before"),
      h(TabsRoot, { defaultValue: "password", ...attrs }, () => [
        h(TabsList, { "aria-label": "Settings" }, () =>
          Object.entries(labels).map(([value, label]) =>
            h(
              TabsTrigger,
              { key: value, value, disabled: props.disabledTabs.includes(value) },
              () => label,
            ),
          ),
        ),
        ...Object.entries(labels).map(([value, label]) =>
          h(TabsContent, { key: value, value, forceMount: props.forceMountPanels }, () => [
            `${label} panel`,
          ]),
        ),
      ]),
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
  vi.restoreAllMocks();
});

const list = (name = "Settings") =>
  document.querySelector<HTMLElement>(`[role="tablist"][aria-label="${name}"]`) as HTMLElement;
const root = () => document.querySelector<HTMLElement>('[data-slot="root"]') as HTMLElement;
const panels = () => Array.from(document.querySelectorAll<HTMLElement>('[role="tabpanel"]'));

function tab(name: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>('[role="tab"]')).find(
    (node) => node.textContent?.trim() === name,
  );
  if (!match) throw new Error(`No tab named ${name}`);
  return match;
}

function button(name: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("button")).find(
    (node) => node.getAttribute("role") === null && node.textContent?.trim() === name,
  );
  if (!match) throw new Error(`No button named ${name}`);
  return match;
}

function panel(): HTMLElement {
  const [only, ...rest] = panels();
  if (!only || rest.length > 0) throw new Error(`Expected one tabpanel, found ${panels().length}`);
  return only;
}

const selected = () =>
  Array.from(document.querySelectorAll('[role="tab"]'))
    .filter((trigger) => trigger.getAttribute("aria-selected") === "true")
    .map((trigger) => trigger.textContent);

/** Focuses an element and lets the machine's change reach the DOM. */
async function focus(element: HTMLElement) {
  element.focus();
  await nextTick();
}

/**
 * Simulates a CSS exit animation: while it runs, `getAnimations` on a panel that is not active
 * reports it, the way a `[data-state="inactive"]` keyframe would.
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
      const leaving = this.matches('[data-slot="content"][data-state="inactive"]');
      return leaving && animation.playState === "running" ? [animation] : [];
    },
  });
  return {
    finish() {
      animation.playState = "finished";
      settle();
    },
  };
}

/** Resolves the name a keyboard outcome gives: a tab, the active panel, or a plain button. */
function target(name: string): HTMLElement {
  if (name === "panel") return panel();
  if (name === "Before" || name === "After") return button(name);
  return tab(name);
}

/**
 * What each spec keyboard row does, keyed by `<key>:<slot>`: the props of the tabs, the element
 * that has focus before the key, and the one that has focus after it. Rows that select a tab also
 * give the selected tab afterwards.
 */
const keyboardOutcome: Record<
  string,
  { props?: Record<string, unknown>; from: string; to: string; selected?: string }
> = {
  "Tab:list": { from: "Before", to: "Password" },
  "Tab:trigger": { from: "Password", to: "panel" },
  "Shift + Tab:trigger": { from: "Password", to: "Before" },
  "Arrow Right:trigger": { from: "Password", to: "Team", selected: "Team" },
  "Arrow Left:trigger": { from: "Password", to: "Account", selected: "Account" },
  "Arrow Down:trigger": {
    props: { orientation: "vertical" },
    from: "Password",
    to: "Team",
    selected: "Team",
  },
  "Arrow Up:trigger": {
    props: { orientation: "vertical" },
    from: "Password",
    to: "Account",
    selected: "Account",
  },
  "Home:trigger": { from: "Password", to: "Account", selected: "Account" },
  "End:trigger": { from: "Password", to: "Team", selected: "Team" },
  // Manual mode: moving focus first leaves the selection alone, so the key does the selecting.
  "Space:trigger": {
    props: { activationMode: "manual" },
    from: "Account",
    to: "Account",
    selected: "Account",
  },
  "Enter:trigger": {
    props: { activationMode: "manual" },
    from: "Account",
    to: "Account",
    selected: "Account",
  },
};

describe("Tabs", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Tabs).toEqual({
      Root: TabsRoot,
      List: TabsList,
      Trigger: TabsTrigger,
      Content: TabsContent,
    });
  });

  it("declares every machine prop from the spec", () => {
    expect(Object.keys(TabsRoot.props)).toEqual(
      expect.arrayContaining([...machinePropKeys(tabsSpec)]),
    );
  });

  it.each([
    ["TabsList", TabsList, {}],
    ["TabsTrigger", TabsTrigger, { value: "account" }],
    ["TabsContent", TabsContent, { value: "account" }],
  ])("throws when %s is used outside its root", (_name, part, props) => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => mount(part, { props })).toThrow("[kimak] Tabs parts must be wrapped in TabsRoot");
  });

  it("renders the parts with the tabs anatomy", async () => {
    await render(Example);
    expect(root()).toHaveAttribute("data-scope", "tabs");
    expect(root()).toHaveAttribute("data-orientation", "horizontal");
    expect(root()).not.toHaveAttribute("role");
    expect(list()).toHaveAttribute("data-scope", "tabs");
    expect(list()).toHaveAttribute("data-slot", "list");
    expect(list()).toHaveAttribute("data-orientation", "horizontal");
    expect(tab("Account")).toHaveAttribute("data-slot", "trigger");
    expect(tab("Account")).toHaveAttribute("data-value", "account");
    expect(tab("Account")).toHaveAttribute("type", "button");
    expect(panel()).toHaveAttribute("data-slot", "content");
    expect(panel()).toHaveAttribute("data-orientation", "horizontal");
  });

  it.each(tabsSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    const outcome = keyboardOutcome[`${binding.key}:${binding.slot}`]!;
    await render(Example, outcome.props);
    await focus(target(outcome.from));
    await press(user, binding);
    expect(target(outcome.to)).toHaveFocus();
    if (outcome.selected) expect(selected()).toEqual([outcome.selected]);
  });

  describe("ARIA and data-state", () => {
    it("wires the list, the tabs, and the panel together", async () => {
      await render(Example);
      expect(list()).toHaveAttribute("aria-orientation", "horizontal");
      expect(tab("Password")).toHaveAttribute("aria-controls", panel().id);
      expect(panel()).toHaveAttribute("aria-labelledby", tab("Password").id);
      expect(panel()).toHaveAccessibleName("Password");
      expect(panel()).toHaveAttribute("tabindex", "0");
    });

    it("marks the selected tab with aria-selected=true and data-state=active, the others inactive", async () => {
      await render(Example);
      expect(tab("Password")).toHaveAttribute("aria-selected", "true");
      expect(tab("Password")).toHaveAttribute("data-state", "active");
      for (const name of ["Account", "Team"]) {
        expect(tab(name)).toHaveAttribute("aria-selected", "false");
        expect(tab(name)).toHaveAttribute("data-state", "inactive");
      }
      expect(panel()).toHaveAttribute("data-state", "active");
    });

    it("references a panel from its tab only while the panel is rendered", async () => {
      const user = userEvent.setup();
      await render(Example);
      expect(tab("Account")).not.toHaveAttribute("aria-controls");
      await user.click(tab("Account"));
      await flushPromises();
      expect(tab("Account")).toHaveAttribute("aria-controls", panel().id);
      // The unmounted panel reports its removal a microtask later.
      await vi.waitFor(() => expect(tab("Password")).not.toHaveAttribute("aria-controls"));
    });

    it("gives ids without white space to values with spaces and other characters", async () => {
      await renderTree(() =>
        h(TabsRoot, { defaultValue: "my account / 1" }, () => [
          h(TabsList, { "aria-label": "Settings" }, () =>
            h(TabsTrigger, { value: "my account / 1" }, () => "My account"),
          ),
          h(TabsContent, { value: "my account / 1" }, () => "Panel"),
        ]),
      );
      expect(tab("My account").id).not.toMatch(/\s/);
      expect(tab("My account")).toHaveAttribute("aria-controls", panel().id);
      expect(document.getElementById(panel().id)).toBe(panel());
      expect(panel()).toHaveAttribute("aria-labelledby", tab("My account").id);
    });

    it("takes the root id from the id prop and derives the list id from it", async () => {
      await render(Example, { id: "settings" });
      expect(root()).toHaveAttribute("id", "settings");
      expect(list()).toHaveAttribute("id", "settings:list");
      expect(tab("Account").id.startsWith("settings:trigger:")).toBe(true);
    });
  });

  describe("no value", () => {
    it("selects no tab and shows no panel", async () => {
      await render(Example, { defaultValue: undefined });
      expect(selected()).toEqual([]);
      expect(panels()).toHaveLength(0);
    });

    it("lands Tab on the first enabled tab, and in automatic mode selects it", async () => {
      const user = userEvent.setup();
      await render(Example, { defaultValue: undefined, disabledTabs: ["account"] });
      await focus(button("Before"));
      await user.tab();
      expect(tab("Password")).toHaveFocus();
      expect(selected()).toEqual(["Password"]);
    });
  });

  describe("activation", () => {
    it("selects a tab when it receives focus in automatic mode", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      await render(Example, { onValueChange });
      await focus(tab("Password"));
      await user.keyboard("{ArrowRight}");
      expect(tab("Team")).toHaveFocus();
      expect(selected()).toEqual(["Team"]);
      expect(panel()).toHaveTextContent("Team panel");
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("team");
    });

    it("moves focus without selecting in manual mode", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      await render(Example, { activationMode: "manual", onValueChange });
      await focus(tab("Password"));
      await user.keyboard("{ArrowRight}{ArrowRight}");
      expect(tab("Account")).toHaveFocus();
      expect(selected()).toEqual(["Password"]);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("selects the focused tab with Space and Enter in manual mode", async () => {
      const user = userEvent.setup();
      await render(Example, { activationMode: "manual" });
      await focus(tab("Password"));
      await user.keyboard("{ArrowRight}");
      expect(selected()).toEqual(["Password"]);
      await user.keyboard(" ");
      expect(selected()).toEqual(["Team"]);
      await user.keyboard("{ArrowLeft}{Enter}");
      expect(selected()).toEqual(["Password"]);
    });

    it("selects a clicked tab in both modes", async () => {
      const user = userEvent.setup();
      await render(Example, { activationMode: "manual" });
      await user.click(tab("Team"));
      expect(selected()).toEqual(["Team"]);
      expect(panel()).toHaveTextContent("Team panel");
    });

    it("moves Tab from a manual-mode tab to the panel of the selected tab, not the focused one", async () => {
      const user = userEvent.setup();
      await render(Example, { activationMode: "manual" });
      await focus(tab("Password"));
      await user.keyboard("{ArrowRight}");
      await user.tab();
      expect(panel()).toHaveFocus();
      expect(panel()).toHaveTextContent("Password panel");
    });
  });

  describe("controlled and uncontrolled", () => {
    it("selects no tab for an empty controlled value and follows later values", async () => {
      const user = userEvent.setup();
      const value = ref("");
      await renderTree(() => [
        h(Example, {
          defaultValue: undefined,
          value: value.value,
          onValueChange: (next: string) => {
            value.value = next;
          },
        }),
        h("button", { type: "button", onClick: () => (value.value = "") }, "Clear"),
      ]);
      expect(selected()).toEqual([]);
      expect(panels()).toHaveLength(0);
      await user.click(tab("Team"));
      expect(selected()).toEqual(["Team"]);
      expect(panel()).toHaveTextContent("Team panel");
      await user.click(button("Clear"));
      expect(selected()).toEqual([]);
      expect(panels()).toHaveLength(0);
    });

    it("selects uncontrolled from defaultValue and reports onValueChange", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      await render(Example, { defaultValue: "account", onValueChange });
      expect(selected()).toEqual(["Account"]);
      await user.click(tab("Team"));
      expect(selected()).toEqual(["Team"]);
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("team");
    });

    it("follows the controlled value", async () => {
      const user = userEvent.setup();
      const value = ref("account");
      await renderTree(() => [
        h(Example, {
          defaultValue: undefined,
          value: value.value,
          onValueChange: (next: string) => {
            value.value = next;
          },
        }),
        h("output", null, value.value),
      ]);
      await user.click(tab("Team"));
      await nextTick();
      expect(selected()).toEqual(["Team"]);
      expect(panel()).toHaveTextContent("Team panel");
      expect(document.querySelector("output")).toHaveTextContent("team");
    });

    it("follows a controlled v-model:value", async () => {
      const user = userEvent.setup();
      const value = ref("account");
      await renderTree(() => [
        h(Example, {
          defaultValue: undefined,
          value: value.value,
          "onUpdate:value": (next: string) => {
            value.value = next;
          },
        }),
        h("output", null, value.value),
      ]);
      await user.click(tab("Team"));
      await nextTick();
      expect(document.querySelector("output")).toHaveTextContent("team");
      expect(selected()).toEqual(["Team"]);
      value.value = "password";
      await nextTick();
      expect(selected()).toEqual(["Password"]);
      expect(panel()).toHaveTextContent("Password panel");
    });

    it("emits update:value and onValueChange once per change", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const onUpdate = vi.fn();
      await render(Example, { onValueChange, "onUpdate:value": onUpdate });
      await user.click(tab("Team"));
      expect(onUpdate.mock.calls).toEqual([["team"]]);
      expect(onValueChange.mock.calls).toEqual([["team"]]);
      await focus(tab("Team"));
      await user.keyboard("{ArrowRight}");
      expect(onUpdate.mock.calls).toEqual([["team"], ["account"]]);
      expect(onValueChange.mock.calls).toEqual([["team"], ["account"]]);
    });

    it("stays unchanged when the controlled parent keeps its value", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      await render(Example, { defaultValue: undefined, value: "account", onValueChange });
      await user.click(tab("Team"));
      expect(onValueChange).toHaveBeenCalledWith("team");
      expect(selected()).toEqual(["Account"]);
      expect(panel()).toHaveTextContent("Account panel");
    });
  });

  describe("roving tabindex", () => {
    it("is one tab stop: the list while focus is outside, the focused tab while inside", async () => {
      const user = userEvent.setup();
      await render(Example);
      expect(list()).toHaveAttribute("tabindex", "0");
      for (const name of ["Account", "Password", "Team"]) {
        expect(tab(name)).toHaveAttribute("tabindex", "-1");
      }
      await focus(tab("Password"));
      expect(list()).toHaveAttribute("tabindex", "-1");
      expect(tab("Password")).toHaveAttribute("tabindex", "0");
      await user.keyboard("{ArrowRight}");
      expect(tab("Password")).toHaveAttribute("tabindex", "-1");
      expect(tab("Team")).toHaveAttribute("tabindex", "0");
      await user.tab();
      expect(panel()).toHaveFocus();
      await user.tab();
      expect(button("After")).toHaveFocus();
      expect(list()).toHaveAttribute("tabindex", "0");
      expect(tab("Team")).toHaveAttribute("tabindex", "-1");
    });

    it("lands Tab on the active tab", async () => {
      const user = userEvent.setup();
      await render(Example, { defaultValue: "team" });
      await focus(button("Before"));
      await user.tab();
      expect(tab("Team")).toHaveFocus();
    });

    it("lands Tab on the first enabled tab when none is active", async () => {
      const user = userEvent.setup();
      await render(Example, {
        defaultValue: undefined,
        activationMode: "manual",
        disabledTabs: ["account"],
      });
      await focus(button("Before"));
      await user.tab();
      expect(tab("Password")).toHaveFocus();
      expect(selected()).toEqual([]);
    });

    it("lands Shift+Tab from the panel on the active tab", async () => {
      const user = userEvent.setup();
      await render(Example, { defaultValue: "team" });
      await focus(panel());
      await user.tab({ shift: true });
      expect(tab("Team")).toHaveFocus();
    });

    it("lands Shift+Tab from after the tabs on the panel, then on the active tab", async () => {
      const user = userEvent.setup();
      await render(Example, { defaultValue: "team" });
      await focus(button("After"));
      await user.tab({ shift: true });
      expect(panel()).toHaveFocus();
      await user.tab({ shift: true });
      expect(tab("Team")).toHaveFocus();
    });

    it("forgets the focused tab when focus leaves, so Tab lands on the active tab again", async () => {
      const user = userEvent.setup();
      await render(Example, { activationMode: "manual" });
      await focus(tab("Password"));
      await user.keyboard("{ArrowLeft}");
      expect(tab("Account")).toHaveFocus();
      await user.tab();
      expect(panel()).toHaveFocus();
      await user.tab({ shift: true });
      expect(tab("Password")).toHaveFocus();
    });

    it("makes the clicked tab the tab stop", async () => {
      const user = userEvent.setup();
      await render(Example);
      await user.click(tab("Team"));
      expect(tab("Team")).toHaveFocus();
      expect(tab("Team")).toHaveAttribute("tabindex", "0");
    });

    it("returns the tab stop to the list when the focused tab is removed", async () => {
      const user = userEvent.setup();
      const values = ref(["account", "password"]);
      await renderTree(() =>
        h(TabsRoot, { defaultValue: "account", activationMode: "manual" }, () =>
          h(TabsList, { "aria-label": "Settings" }, () =>
            values.value.map((value) =>
              h(
                TabsTrigger,
                {
                  key: value,
                  value,
                  onKeydown: (event: KeyboardEvent) => {
                    if (event.key === "Delete") {
                      values.value = values.value.filter((entry) => entry !== value);
                    }
                  },
                },
                () => value,
              ),
            ),
          ),
        ),
      );
      await focus(tab("password"));
      expect(list()).toHaveAttribute("tabindex", "-1");
      await user.keyboard("{Delete}");
      // The ref reports the removal a microtask later.
      await vi.waitFor(() => expect(list()).toHaveAttribute("tabindex", "0"));
    });
  });

  describe("keyboard", () => {
    it("mirrors ArrowLeft and ArrowRight in rtl", async () => {
      const user = userEvent.setup();
      await render(Example, { dir: "rtl" });
      await focus(tab("Password"));
      await user.keyboard("{ArrowLeft}");
      expect(tab("Team")).toHaveFocus();
      await user.keyboard("{ArrowRight}{ArrowRight}");
      expect(tab("Account")).toHaveFocus();
    });

    it("takes dir from a DirectionProvider", async () => {
      const user = userEvent.setup();
      await renderTree(() => h(DirectionProvider, { dir: "rtl" }, () => h(Example)));
      expect(root()).toHaveAttribute("dir", "rtl");
      await focus(tab("Password"));
      await user.keyboard("{ArrowLeft}");
      expect(tab("Team")).toHaveFocus();
    });

    it("lays out vertically: writes the orientation and swaps the arrow keys", async () => {
      const user = userEvent.setup();
      await render(Example, { orientation: "vertical" });
      expect(list()).toHaveAttribute("aria-orientation", "vertical");
      expect(list()).toHaveAttribute("data-orientation", "vertical");
      expect(tab("Account")).toHaveAttribute("data-orientation", "vertical");
      expect(panel()).toHaveAttribute("data-orientation", "vertical");
      await focus(tab("Password"));
      await user.keyboard("{ArrowLeft}{ArrowRight}");
      expect(tab("Password")).toHaveFocus();
      await user.keyboard("{ArrowDown}");
      expect(tab("Team")).toHaveFocus();
    });

    it("ignores ArrowUp and ArrowDown when horizontal", async () => {
      const user = userEvent.setup();
      await render(Example);
      await focus(tab("Password"));
      await user.keyboard("{ArrowUp}{ArrowDown}");
      expect(tab("Password")).toHaveFocus();
    });

    it("wraps around at the ends while loop is true", async () => {
      const user = userEvent.setup();
      await render(Example, { defaultValue: "team" });
      await focus(tab("Team"));
      await user.keyboard("{ArrowRight}");
      expect(tab("Account")).toHaveFocus();
      await user.keyboard("{ArrowLeft}");
      expect(tab("Team")).toHaveFocus();
    });

    it("stops at the ends when loop is false", async () => {
      const user = userEvent.setup();
      await render(Example, { defaultValue: "team", loop: false });
      await focus(tab("Team"));
      await user.keyboard("{ArrowRight}");
      expect(tab("Team")).toHaveFocus();
      await user.keyboard("{Home}{ArrowLeft}");
      expect(tab("Account")).toHaveFocus();
    });

    it("skips disabled tabs", async () => {
      const user = userEvent.setup();
      await render(Example, { disabledTabs: ["password"], defaultValue: "account" });
      await focus(tab("Account"));
      await user.keyboard("{ArrowRight}");
      expect(tab("Team")).toHaveFocus();
      await user.keyboard("{Home}");
      expect(tab("Account")).toHaveFocus();
    });

    it("moves between its own tabs only, not those of nested tabs", async () => {
      const user = userEvent.setup();
      await renderTree(() =>
        h(TabsRoot, { defaultValue: "a" }, () => [
          h(TabsList, { "aria-label": "Outer" }, () => [
            h(TabsTrigger, { value: "a" }, () => "a"),
            h(TabsTrigger, { value: "b" }, () => "b"),
          ]),
          h(TabsContent, { value: "a" }, () =>
            h(TabsRoot, { defaultValue: "x" }, () => [
              h(TabsList, { "aria-label": "Inner" }, () => [
                h(TabsTrigger, { value: "x" }, () => "x"),
                h(TabsTrigger, { value: "y" }, () => "y"),
              ]),
              h(TabsContent, { value: "x" }, () => "x panel"),
              h(TabsContent, { value: "y" }, () => "y panel"),
            ]),
          ),
        ]),
      );
      await focus(tab("a"));
      await user.keyboard("{ArrowRight}");
      expect(tab("b")).toHaveFocus();
      await user.keyboard("{ArrowRight}");
      expect(tab("a")).toHaveFocus();
      await focus(tab("x"));
      await user.keyboard("{ArrowRight}");
      expect(tab("y")).toHaveFocus();
      expect(tab("a")).toHaveAttribute("aria-selected", "true");
      expect(tab("y")).toHaveAttribute("aria-selected", "true");
      expect(panels().map((node) => node.textContent)).toContain("y panel");
    });
  });

  describe("disabled", () => {
    it("renders a disabled tab natively disabled and ignores clicks on it", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      await render(Example, { disabledTabs: ["account"], onValueChange });
      expect(tab("Account")).toBeDisabled();
      expect(tab("Account")).toHaveAttribute("data-disabled", "");
      await user.click(tab("Account"));
      expect(onValueChange).not.toHaveBeenCalled();
      expect(selected()).toEqual(["Password"]);
      expect(tab("Password")).toBeEnabled();
    });

    it("cannot be selected with the keyboard", async () => {
      const user = userEvent.setup();
      await render(Example, { disabledTabs: ["team"], activationMode: "manual" });
      await focus(tab("Password"));
      await user.keyboard("{ArrowRight}");
      expect(tab("Account")).toHaveFocus();
      await user.keyboard(" ");
      expect(selected()).toEqual(["Account"]);
      expect(tab("Team")).toHaveAttribute("aria-selected", "false");
    });
  });

  describe("panels", () => {
    it("unmounts a panel while its tab is not selected", async () => {
      const user = userEvent.setup();
      await render(Example);
      expect(panels()).toHaveLength(1);
      expect(document.body).not.toHaveTextContent("Account panel");
      await user.click(tab("Account"));
      expect(panels()).toHaveLength(1);
      expect(document.body).toHaveTextContent("Account panel");
      expect(document.body).not.toHaveTextContent("Password panel");
    });

    it("keeps every panel mounted and hidden while unselected with forceMount", async () => {
      const user = userEvent.setup();
      await render(Example, { forceMountPanels: true });
      const byText = (text: string) =>
        panels().find((node) => node.textContent === text) as HTMLElement;
      expect(panels()).toHaveLength(3);
      expect(byText("Password panel")).toBeVisible();
      expect(byText("Account panel")).not.toBeVisible();
      expect(byText("Account panel")).toHaveAttribute("hidden");
      expect(byText("Account panel")).toHaveAttribute("data-state", "inactive");
      expect(byText("Password panel")).not.toHaveAttribute("hidden");
      await user.click(tab("Account"));
      expect(byText("Account panel")).toBeVisible();
      expect(byText("Password panel")).not.toBeVisible();
    });

    it("keeps a panel mounted without hidden while its exit animation runs", async () => {
      const user = userEvent.setup();
      const exit = stubExitAnimation();
      await render(Example);
      const leaving = panel();
      expect(leaving).toHaveTextContent("Password panel");

      await user.click(tab("Team"));
      expect(panels().find((node) => node.textContent === "Password panel")).toBe(leaving);
      expect(leaving).toHaveAttribute("data-state", "inactive");
      expect(leaving).not.toHaveAttribute("hidden");
      expect(panels().find((node) => node.textContent === "Team panel")).toHaveAttribute(
        "data-state",
        "active",
      );

      exit.finish();
      await vi.waitFor(() => expect(document.body).not.toHaveTextContent("Password panel"));
    });

    it("references a force-mounted panel from its tab while it is hidden", async () => {
      await render(Example, { forceMountPanels: true });
      const hidden = panels().find((node) => node.textContent === "Account panel") as HTMLElement;
      expect(tab("Account")).toHaveAttribute("aria-controls", hidden.id);
      expect(hidden).toHaveAttribute("aria-labelledby", tab("Account").id);
    });

    it("drops the reference to a tab that was removed", async () => {
      const user = userEvent.setup();
      const showAccount = ref(true);
      await renderTree(() => [
        h("button", { type: "button", onClick: () => (showAccount.value = false) }, "Remove"),
        h(TabsRoot, { defaultValue: "password" }, () => [
          h(TabsList, { "aria-label": "Settings" }, () => [
            showAccount.value
              ? h(TabsTrigger, { key: "account", value: "account" }, () => "Account")
              : null,
            h(TabsTrigger, { key: "password", value: "password" }, () => "Password"),
          ]),
          h(TabsContent, { value: "account", forceMount: true }, () => "Account panel"),
          h(TabsContent, { value: "password" }, () => "Password panel"),
        ]),
      ]);
      const accountPanel = panels().find(
        (node) => node.textContent === "Account panel",
      ) as HTMLElement;
      expect(accountPanel).toHaveAttribute("aria-labelledby");
      await user.click(button("Remove"));
      await flushPromises();
      expect(document.querySelectorAll('[role="tab"]')).toHaveLength(1);
      await vi.waitFor(() => expect(accountPanel).not.toHaveAttribute("aria-labelledby"));
      expect(tab("Password")).toHaveAttribute("aria-selected", "true");
    });
  });

  it("re-renders only the triggers and panels involved when a tab is selected", async () => {
    // The default slot of a part runs once per render of that part, so it is the part's render
    // counter (Vue has no `<Profiler>`). The panels are force-mounted so that an uninvolved
    // panel would show up as a render; a panel that returns `null` never runs its slot. The
    // root and the list count the same way: their slot runs once per render of their own.
    const user = userEvent.setup();
    const renders: string[] = [];
    const count = (id: string, label: string) => () => {
      renders.push(id);
      return label;
    };
    const letters = ["a", "b", "c", "d"];
    await renderTree(() =>
      h(TabsRoot, { defaultValue: "a", activationMode: "manual" }, () => {
        renders.push("root");
        return [
          h(TabsList, { "aria-label": "Letters" }, () => {
            renders.push("list");
            return letters.map((value) =>
              h(TabsTrigger, { key: value, value }, count(`trigger:${value}`, value)),
            );
          }),
          ...letters.map((value) =>
            h(
              TabsContent,
              { key: value, value, forceMount: true },
              count(`content:${value}`, `${value} panel`),
            ),
          ),
        ];
      }),
    );
    const rendered = () => [...new Set(renders)].sort();
    expect(rendered()).toEqual([
      "content:a",
      "content:b",
      "content:c",
      "content:d",
      "list",
      "root",
      "trigger:a",
      "trigger:b",
      "trigger:c",
      "trigger:d",
    ]);

    // Moving focus changes no selection: only the trigger that receives it renders, and the
    // list (its tab stop follows focus) without its triggers.
    renders.length = 0;
    await focus(tab("b"));
    expect(tab("b")).toHaveAttribute("tabindex", "0");
    expect(rendered()).toEqual(["trigger:b"]);

    renders.length = 0;
    await user.keyboard("{ArrowRight}");
    await nextTick();
    expect(tab("c")).toHaveFocus();
    expect(rendered()).toEqual(["trigger:b", "trigger:c"]);

    // Selecting c: the two triggers and the two panels involved render, b and d do not. Neither
    // the root nor the list slot runs again.
    renders.length = 0;
    await user.keyboard(" ");
    await flushPromises();
    expect(selected()).toEqual(["c"]);
    expect(rendered()).toEqual(["content:a", "content:c", "trigger:a", "trigger:c"]);
  });

  it("does not re-render the root when a tab is selected or focus moves", async () => {
    const user = userEvent.setup();
    const rootRenders = vi.fn();
    await renderTree(() =>
      h(TabsRoot, { defaultValue: "a" }, () => {
        rootRenders();
        return [
          h(TabsList, { "aria-label": "Letters" }, () => [
            h(TabsTrigger, { value: "a" }, () => "a"),
            h(TabsTrigger, { value: "b" }, () => "b"),
          ]),
          h(TabsContent, { value: "a" }, () => "a panel"),
          h(TabsContent, { value: "b" }, () => "b panel"),
        ];
      }),
    );
    expect(rootRenders).toHaveBeenCalledTimes(1);
    await focus(tab("a"));
    await user.keyboard("{ArrowRight}");
    await user.click(tab("a"));
    await flushPromises();
    expect(selected()).toEqual(["a"]);
    expect(rootRenders).toHaveBeenCalledTimes(1);
  });

  it("re-renders the root when its own props change", async () => {
    const orientation = ref<"horizontal" | "vertical">("horizontal");
    await renderTree(() =>
      h(TabsRoot, { defaultValue: "a", orientation: orientation.value }, () => [
        h(TabsList, { "aria-label": "Letters" }, () => h(TabsTrigger, { value: "a" }, () => "a")),
      ]),
    );
    expect(root()).toHaveAttribute("data-orientation", "horizontal");
    orientation.value = "vertical";
    await nextTick();
    expect(root()).toHaveAttribute("data-orientation", "vertical");
    expect(list("Letters")).toHaveAttribute("aria-orientation", "vertical");
    expect(tab("a")).toHaveAttribute("data-orientation", "vertical");
  });

  it("re-renders a trigger when its own props change", async () => {
    const disabled = ref(false);
    await renderTree(() =>
      h(TabsRoot, { defaultValue: "a" }, () =>
        h(TabsList, { "aria-label": "Letters" }, () =>
          h(TabsTrigger, { value: "a", disabled: disabled.value }, () => "a"),
        ),
      ),
    );
    expect(tab("a")).toBeEnabled();
    disabled.value = true;
    await nextTick();
    expect(tab("a")).toBeDisabled();
  });

  it("re-renders useTabs consumers when the value changes", async () => {
    const user = userEvent.setup();
    const Summary = defineComponent({
      setup() {
        const getTabs = useTabs();
        return () => h("output", null, getTabs().value ?? "none");
      },
    });
    await renderTree(() =>
      h(TabsRoot, null, () => [
        h(TabsList, { "aria-label": "Settings" }, () => [
          h(TabsTrigger, { value: "account" }, () => "Account"),
          h(TabsTrigger, { value: "team" }, () => "Team"),
        ]),
        h(Summary),
      ]),
    );
    const output = () => document.querySelector("output");
    expect(output()).toHaveTextContent("none");
    await user.click(tab("Account"));
    expect(output()).toHaveTextContent("account");
    await user.click(tab("Team"));
    expect(output()).toHaveTextContent("team");
  });

  it("composes every part onto other elements with as", async () => {
    // A tag other than `button` drops the native button attributes, so the trigger brings its
    // own keyboard activation; its role and tabindex still come from the machine.
    const user = userEvent.setup();
    await renderTree(() =>
      h(TabsRoot, { defaultValue: "account", as: "section" }, () => [
        h(TabsList, { "aria-label": "Settings", as: "nav" }, () => [
          h(TabsTrigger, { value: "account", as: "span", "data-custom": "" }, () => "Account"),
          h(TabsTrigger, { value: "team" }, () => "Team"),
        ]),
        h(TabsContent, { value: "account", as: "article" }, () => "Account panel"),
      ]),
    );
    expect(root().tagName).toBe("SECTION");
    expect(list().tagName).toBe("NAV");
    expect(tab("Account").tagName).toBe("SPAN");
    expect(tab("Account")).toHaveAttribute("data-custom", "");
    expect(tab("Account")).toHaveAttribute("role", "tab");
    expect(tab("Account")).not.toHaveAttribute("type");
    expect(panel().tagName).toBe("ARTICLE");
    expect(panel()).toHaveAttribute("role", "tabpanel");
    await user.click(tab("Team"));
    expect(tab("Team")).toHaveAttribute("aria-selected", "true");
  });

  it("forwards host attributes, refs, and handlers to every part", async () => {
    // In Vue a consumer `ref` on a component receives the component instance; `$el` is its
    // element.
    const user = userEvent.setup();
    const rootInstance = ref<{ $el: Element } | null>(null);
    const listInstance = ref<{ $el: Element } | null>(null);
    const triggerInstance = ref<{ $el: Element } | null>(null);
    const contentInstance = ref<{ $el: Element } | null>(null);
    const onClick = vi.fn();
    await renderTree(() =>
      h(TabsRoot, { defaultValue: "account", ref: rootInstance, class: "tabs" }, () => [
        h(TabsList, { "aria-label": "Settings", ref: listInstance, class: "list" }, () =>
          h(
            TabsTrigger,
            { value: "account", ref: triggerInstance, class: "trigger", onClick },
            () => "Account",
          ),
        ),
        h(TabsContent, { value: "account", ref: contentInstance, class: "content" }, () => "Panel"),
      ]),
    );
    expect(root()).toHaveClass("tabs");
    expect(rootInstance.value?.$el).toBe(root());
    expect(list()).toHaveClass("list");
    expect(listInstance.value?.$el).toBe(list());
    expect(tab("Account")).toHaveClass("trigger");
    expect(triggerInstance.value?.$el).toBe(tab("Account"));
    expect(panel()).toHaveClass("content");
    expect(contentInstance.value?.$el).toBe(panel());
    await user.click(tab("Account"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders on the server with the list as the tab stop, without touching the document", async () => {
    vi.stubGlobal("document", undefined);
    let html: string;
    try {
      html = await renderToString(createSSRApp(Example, { id: "settings" }));
    } finally {
      vi.unstubAllGlobals();
    }
    expect(html).toContain('id="settings"');
    expect(html).toMatch(/role="tablist"[^>]*tabindex="0"/);
    expect(html).toMatch(/role="tab"[^>]*aria-selected="true"[^>]*data-state="active"/);
    expect(html).toContain("Password panel");
    expect(html).not.toContain("Account panel");
    expect(html).not.toMatch(/data-slot="trigger"[^>]*tabindex="0"/);
  });

  it("hydrates server markup without mismatch warnings and keeps working", async () => {
    const user = userEvent.setup();
    const container = document.createElement("div");
    container.innerHTML = await renderToString(createSSRApp(Example));
    document.body.append(container);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const app = createSSRApp(Example);
    app.mount(container);
    unmount = () => app.unmount();
    await flushPromises();
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    // The references between tabs and panels need the elements, so they appear after mount.
    expect(tab("Password")).toHaveAttribute("aria-controls", panel().id);
    await focus(button("Before"));
    await user.tab();
    expect(tab("Password")).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(selected()).toEqual(["Team"]);
    expect(panel()).toHaveTextContent("Team panel");
  });

  it("wires each tab to its panel after server rendering and hydration", async () => {
    // The trigger reports itself while Vue hydrates, before its panel's first client render, and
    // Vue does not patch the panel's attributes against the server markup.
    const container = document.createElement("div");
    container.innerHTML = await renderToString(createSSRApp(Example));
    document.body.append(container);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const app = createSSRApp(Example);
    app.mount(container);
    unmount = () => app.unmount();
    await flushPromises();
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    expect(tab("Password")).toHaveAttribute("aria-controls", panel().id);
    expect(panel()).toHaveAttribute("aria-labelledby", tab("Password").id);
    expect(panel()).toHaveAccessibleName("Password");
  });

  it("has no axe violations in both modes, with a disabled tab and forced panels", async () => {
    const wrapper = await renderTree(() =>
      h("div", null, [
        h(Example),
        h(Example, { activationMode: "manual", orientation: "vertical", disabledTabs: ["team"] }),
        h(Example, { forceMountPanels: true }),
      ]),
    );
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });
});
