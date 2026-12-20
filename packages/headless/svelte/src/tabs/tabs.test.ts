import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { tabsSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { flushSync, tick } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import AsExample from "./__fixtures__/as-example.svelte";
import AxeExample from "./__fixtures__/axe-example.svelte";
import BoundExample from "./__fixtures__/bound-example.svelte";
import CountedExample from "./__fixtures__/counted-example.svelte";
import DirectionExample from "./__fixtures__/direction-example.svelte";
import Example from "./__fixtures__/example.svelte";
import HostExample from "./__fixtures__/host-example.svelte";
import KeptExample from "./__fixtures__/kept-example.svelte";
import NestedExample from "./__fixtures__/nested-example.svelte";
import OddValueExample from "./__fixtures__/odd-value-example.svelte";
import RemovableExample from "./__fixtures__/removable-example.svelte";
import RemovableTriggerExample from "./__fixtures__/removable-trigger-example.svelte";
import SummaryExample from "./__fixtures__/summary-example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";
import UnsetBoundExample from "./__fixtures__/unset-bound-example.svelte";
import { Tabs, TabsContent, TabsList, TabsRoot, TabsTrigger } from "./index.js";
import type { TabsRootProps } from "./types.js";

// The root has no consumer prop a probe could read once per derivation (`splitProps` copies them),
// so the test counts how often the root asks core for its props: every derivation of the root's
// props goes through `normalizeProps.element` with `data-slot="root"`.
const derived = vi.hoisted(() => ({ roots: 0 }));
vi.mock("../normalize-props.js", async (importOriginal) => {
  const original = await importOriginal<typeof import("../normalize-props.js")>();
  return {
    ...original,
    normalizeProps: {
      ...original.normalizeProps,
      element: (props: Record<string, unknown>) => {
        if (props["data-slot"] === "root") derived.roots += 1;
        return original.normalizeProps.element(props);
      },
    },
  };
});

type ExampleProps = Omit<TabsRootProps, "children"> & {
  disabledTabs?: string[];
  forceMountPanels?: boolean;
};

const list = () => screen.getByRole("tablist", { name: "Settings" });
const tab = (name: string) => screen.getByRole("tab", { name });
const panel = () => screen.getByRole("tabpanel");
const button = (name: string) => screen.getByRole("button", { name });
const rootElement = (container: HTMLElement) =>
  container.querySelector('[data-scope="tabs"][data-slot="root"]');
const selected = () =>
  screen
    .getAllByRole("tab")
    .filter((trigger) => trigger.getAttribute("aria-selected") === "true")
    .map((trigger) => trigger.textContent);

/**
 * Focuses `element` and flushes the update, as React's `act` does: Tab reads the tab stops from
 * the DOM, so they must be written before the next key.
 */
const focus = (element: HTMLElement) => flushSync(() => element.focus());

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
  { props?: ExampleProps; from: string; to: string; selected?: string }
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

  it.each([
    ["TabsList", TabsList, {}],
    ["TabsTrigger", TabsTrigger, { value: "account" }],
    ["TabsContent", TabsContent, { value: "account" }],
  ])("throws when %s is used outside its root", (_name, component, props) => {
    expect(() => render(component as typeof TabsTrigger, props as { value: string })).toThrow(
      "[kimak] Tabs parts must be wrapped in TabsRoot",
    );
  });

  it("renders the parts with the tabs anatomy", () => {
    const { container } = render(Example);
    const root = rootElement(container);
    expect(root).toHaveAttribute("data-orientation", "horizontal");
    expect(root).not.toHaveAttribute("role");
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
    render(Example, { ...outcome.props });
    focus(target(outcome.from));
    await press(user, binding);
    expect(target(outcome.to)).toHaveFocus();
    if (outcome.selected) expect(selected()).toEqual([outcome.selected]);
  });

  describe("ARIA and data-state", () => {
    it("wires the list, the tabs, and the panel together", async () => {
      render(Example);
      await tick();
      expect(list()).toHaveAttribute("aria-orientation", "horizontal");
      expect(tab("Password")).toHaveAttribute("aria-controls", panel().id);
      expect(panel()).toHaveAttribute("aria-labelledby", tab("Password").id);
      expect(panel()).toHaveAccessibleName("Password");
      expect(panel()).toHaveAttribute("tabindex", "0");
    });

    it("marks the selected tab with aria-selected=true and data-state=active, the others inactive", () => {
      render(Example);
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
      render(Example);
      await tick();
      expect(tab("Account")).not.toHaveAttribute("aria-controls");
      await user.click(tab("Account"));
      await waitFor(() => expect(tab("Account")).toHaveAttribute("aria-controls", panel().id));
      // The unmounted panel reports its removal a tick later.
      await waitFor(() => expect(tab("Password")).not.toHaveAttribute("aria-controls"));
    });

    it("gives ids without white space to values with spaces and other characters", async () => {
      render(OddValueExample);
      await tick();
      expect(tab("My account").id).not.toMatch(/\s/);
      expect(tab("My account")).toHaveAttribute("aria-controls", panel().id);
      expect(document.getElementById(panel().id)).toBe(panel());
      expect(panel()).toHaveAttribute("aria-labelledby", tab("My account").id);
    });

    it("takes the root id from the id prop and derives the list id from it", () => {
      const { container } = render(Example, { id: "settings" });
      expect(rootElement(container)).toHaveAttribute("id", "settings");
      expect(list()).toHaveAttribute("id", "settings:list");
      expect(tab("Account").id.startsWith("settings:trigger:")).toBe(true);
    });

    it("lets ids.root win over the id prop and follows a changed id", async () => {
      const { container, rerender } = render(Example, { id: "settings" });
      await rerender({ id: "settings", ids: { root: "settings-root" } });
      expect(rootElement(container)).toHaveAttribute("id", "settings-root");
      expect(list()).toHaveAttribute("id", "settings:list");
    });
  });

  describe("no value", () => {
    it("selects no tab and shows no panel", () => {
      render(Example, { defaultValue: undefined });
      expect(selected()).toEqual([]);
      expect(screen.queryByRole("tabpanel")).toBeNull();
    });

    it("lands Tab on the first enabled tab, and in automatic mode selects it", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: undefined, disabledTabs: ["account"] });
      focus(button("Before"));
      await user.tab();
      expect(tab("Password")).toHaveFocus();
      expect(selected()).toEqual(["Password"]);
    });
  });

  describe("activation", () => {
    it("selects a tab when it receives focus in automatic mode", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { onValueChange });
      focus(tab("Password"));
      await user.keyboard("{ArrowRight}");
      expect(tab("Team")).toHaveFocus();
      expect(selected()).toEqual(["Team"]);
      expect(panel()).toHaveTextContent("Team panel");
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("team");
    });

    it("moves focus without selecting in manual mode", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { activationMode: "manual", onValueChange });
      focus(tab("Password"));
      await user.keyboard("{ArrowRight}{ArrowRight}");
      expect(tab("Account")).toHaveFocus();
      expect(selected()).toEqual(["Password"]);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("selects the focused tab with Space and Enter in manual mode", async () => {
      const user = userEvent.setup();
      render(Example, { activationMode: "manual" });
      focus(tab("Password"));
      await user.keyboard("{ArrowRight}");
      expect(selected()).toEqual(["Password"]);
      await user.keyboard(" ");
      expect(selected()).toEqual(["Team"]);
      await user.keyboard("{ArrowLeft}{Enter}");
      expect(selected()).toEqual(["Password"]);
    });

    it("selects a clicked tab in both modes", async () => {
      const user = userEvent.setup();
      render(Example, { activationMode: "manual" });
      await user.click(tab("Team"));
      expect(selected()).toEqual(["Team"]);
      expect(panel()).toHaveTextContent("Team panel");
    });

    it("moves Tab from a manual-mode tab to the panel of the selected tab, not the focused one", async () => {
      const user = userEvent.setup();
      render(Example, { activationMode: "manual" });
      focus(tab("Password"));
      await user.keyboard("{ArrowRight}");
      await user.tab();
      expect(panel()).toHaveFocus();
      expect(panel()).toHaveTextContent("Password panel");
    });
  });

  describe("controlled and uncontrolled", () => {
    it("selects no tab for an empty controlled value and follows later values", async () => {
      const user = userEvent.setup();
      render(BoundExample);
      expect(selected()).toEqual(["Account"]);
      await user.click(button("Clear from outside"));
      expect(selected()).toEqual([]);
      expect(screen.queryByRole("tabpanel")).toBeNull();
      await user.click(tab("Team"));
      expect(selected()).toEqual(["Team"]);
      expect(panel()).toHaveTextContent("Team panel");
      await user.click(button("Clear from outside"));
      expect(selected()).toEqual([]);
      expect(screen.queryByRole("tabpanel")).toBeNull();
    });

    it("follows a changed value prop, an empty one included", async () => {
      const { rerender } = render(Example, { defaultValue: undefined, value: "" });
      expect(selected()).toEqual([]);
      expect(screen.queryByRole("tabpanel")).toBeNull();
      await rerender({ defaultValue: undefined, value: "team" });
      expect(selected()).toEqual(["Team"]);
      expect(panel()).toHaveTextContent("Team panel");
      await rerender({ defaultValue: undefined, value: "" });
      expect(selected()).toEqual([]);
    });

    it("selects uncontrolled from defaultValue and reports onValueChange", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { defaultValue: "account", onValueChange });
      expect(selected()).toEqual(["Account"]);
      await user.click(tab("Team"));
      expect(selected()).toEqual(["Team"]);
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("team");
    });

    it("follows the controlled value", async () => {
      const user = userEvent.setup();
      render(BoundExample);
      await user.click(tab("Team"));
      expect(selected()).toEqual(["Team"]);
      expect(panel()).toHaveTextContent("Team panel");
      expect(screen.getByRole("status")).toHaveTextContent("team");
      await user.click(button("Team from outside"));
      expect(selected()).toEqual(["Team"]);
    });

    // The Svelte form of a parent that keeps its value is a function binding whose getter does
    // not change. A plain `value="account"` without a binding is a prop the root may override
    // locally, as with any Svelte bindable prop.
    it("stays unchanged when the controlled parent keeps its value", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(KeptExample, { onValueChange });
      await user.click(tab("Team"));
      expect(onValueChange).toHaveBeenCalledWith("team");
      expect(selected()).toEqual(["Account"]);
      expect(panel()).toHaveTextContent("Account panel");
    });

    it("updates a bind:value variable that starts undefined", async () => {
      const user = userEvent.setup();
      render(UnsetBoundExample);
      expect(screen.getByRole("status")).toHaveTextContent("undefined");
      expect(selected()).toEqual([]);
      await user.click(tab("Account"));
      expect(screen.getByRole("status")).toHaveTextContent("account");
      await user.click(tab("Team"));
      expect(screen.getByRole("status")).toHaveTextContent("team");
      expect(selected()).toEqual(["Team"]);
      expect(panel()).toHaveTextContent("Team panel");
    });
  });

  describe("roving tabindex", () => {
    it("is one tab stop: the list while focus is outside, the focused tab while inside", async () => {
      const user = userEvent.setup();
      render(Example);
      expect(list()).toHaveAttribute("tabindex", "0");
      for (const name of ["Account", "Password", "Team"]) {
        expect(tab(name)).toHaveAttribute("tabindex", "-1");
      }
      focus(tab("Password"));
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
      render(Example, { defaultValue: "team" });
      focus(button("Before"));
      await user.tab();
      expect(tab("Team")).toHaveFocus();
    });

    it("lands Tab on the first enabled tab when none is active", async () => {
      const user = userEvent.setup();
      render(Example, {
        defaultValue: undefined,
        activationMode: "manual",
        disabledTabs: ["account"],
      });
      focus(button("Before"));
      await user.tab();
      expect(tab("Password")).toHaveFocus();
      expect(selected()).toEqual([]);
    });

    it("forwards focus on the list to the active tab", () => {
      render(Example, { defaultValue: "team" });
      focus(list());
      expect(tab("Team")).toHaveFocus();
    });

    it("lands Shift+Tab from the panel on the active tab", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: "team" });
      focus(panel());
      await user.tab({ shift: true });
      expect(tab("Team")).toHaveFocus();
    });

    it("lands Shift+Tab from after the tabs on the panel, then on the active tab", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: "team" });
      focus(button("After"));
      await user.tab({ shift: true });
      expect(panel()).toHaveFocus();
      await user.tab({ shift: true });
      expect(tab("Team")).toHaveFocus();
    });

    it("forgets the focused tab when focus leaves, so Tab lands on the active tab again", async () => {
      const user = userEvent.setup();
      render(Example, { activationMode: "manual" });
      focus(tab("Password"));
      await user.keyboard("{ArrowLeft}");
      expect(tab("Account")).toHaveFocus();
      await user.tab();
      expect(panel()).toHaveFocus();
      await user.tab({ shift: true });
      expect(tab("Password")).toHaveFocus();
    });

    it("makes the clicked tab the tab stop", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(tab("Team"));
      expect(tab("Team")).toHaveFocus();
      expect(tab("Team")).toHaveAttribute("tabindex", "0");
    });

    it("returns the tab stop to the list when the focused tab is removed", async () => {
      const user = userEvent.setup();
      render(RemovableExample);
      focus(tab("password"));
      expect(list()).toHaveAttribute("tabindex", "-1");
      await user.keyboard("{Delete}");
      // The ref reports the removal a tick later.
      await tick();
      expect(list()).toHaveAttribute("tabindex", "0");
    });
  });

  describe("keyboard", () => {
    it("mirrors ArrowLeft and ArrowRight in rtl", async () => {
      const user = userEvent.setup();
      render(Example, { dir: "rtl" });
      focus(tab("Password"));
      await user.keyboard("{ArrowLeft}");
      expect(tab("Team")).toHaveFocus();
      await user.keyboard("{ArrowRight}{ArrowRight}");
      expect(tab("Account")).toHaveFocus();
    });

    it("takes dir from a DirectionProvider", async () => {
      const user = userEvent.setup();
      const { container } = render(DirectionExample, { dir: "rtl" });
      expect(rootElement(container)).toHaveAttribute("dir", "rtl");
      focus(tab("Password"));
      await user.keyboard("{ArrowLeft}");
      expect(tab("Team")).toHaveFocus();
    });

    it("lays out vertically: writes the orientation and swaps the arrow keys", async () => {
      const user = userEvent.setup();
      render(Example, { orientation: "vertical" });
      expect(list()).toHaveAttribute("aria-orientation", "vertical");
      expect(list()).toHaveAttribute("data-orientation", "vertical");
      expect(tab("Account")).toHaveAttribute("data-orientation", "vertical");
      expect(panel()).toHaveAttribute("data-orientation", "vertical");
      focus(tab("Password"));
      await user.keyboard("{ArrowLeft}{ArrowRight}");
      expect(tab("Password")).toHaveFocus();
      await user.keyboard("{ArrowDown}");
      expect(tab("Team")).toHaveFocus();
    });

    it("follows a changed orientation on every part", async () => {
      const { container, rerender } = render(Example, { orientation: "horizontal" });
      await rerender({ orientation: "vertical" });
      expect(rootElement(container)).toHaveAttribute("data-orientation", "vertical");
      expect(list()).toHaveAttribute("data-orientation", "vertical");
      expect(tab("Account")).toHaveAttribute("data-orientation", "vertical");
      expect(panel()).toHaveAttribute("data-orientation", "vertical");
    });

    it("ignores ArrowUp and ArrowDown when horizontal", async () => {
      const user = userEvent.setup();
      render(Example);
      focus(tab("Password"));
      await user.keyboard("{ArrowUp}{ArrowDown}");
      expect(tab("Password")).toHaveFocus();
    });

    it("wraps around at the ends while loop is true", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: "team" });
      focus(tab("Team"));
      await user.keyboard("{ArrowRight}");
      expect(tab("Account")).toHaveFocus();
      await user.keyboard("{ArrowLeft}");
      expect(tab("Team")).toHaveFocus();
    });

    it("stops at the ends when loop is false", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: "team", loop: false });
      focus(tab("Team"));
      await user.keyboard("{ArrowRight}");
      expect(tab("Team")).toHaveFocus();
      await user.keyboard("{Home}{ArrowLeft}");
      expect(tab("Account")).toHaveFocus();
    });

    it("skips disabled tabs", async () => {
      const user = userEvent.setup();
      render(Example, { disabledTabs: ["password"], defaultValue: "account" });
      focus(tab("Account"));
      await user.keyboard("{ArrowRight}");
      expect(tab("Team")).toHaveFocus();
      await user.keyboard("{Home}");
      expect(tab("Account")).toHaveFocus();
    });

    it("moves between its own tabs only, not those of nested tabs", async () => {
      const user = userEvent.setup();
      render(NestedExample);
      focus(tab("a"));
      await user.keyboard("{ArrowRight}");
      expect(tab("b")).toHaveFocus();
      await user.keyboard("{ArrowRight}");
      expect(tab("a")).toHaveFocus();
      focus(tab("x"));
      await user.keyboard("{ArrowRight}");
      expect(tab("y")).toHaveFocus();
      expect(tab("a")).toHaveAttribute("aria-selected", "true");
      expect(tab("y")).toHaveAttribute("aria-selected", "true");
      expect(screen.getAllByRole("tabpanel").map((node) => node.textContent)).toContain("y panel");
    });
  });

  describe("disabled", () => {
    it("renders a disabled tab natively disabled and ignores clicks on it", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { disabledTabs: ["account"], onValueChange });
      expect(tab("Account")).toBeDisabled();
      expect(tab("Account")).toHaveAttribute("data-disabled", "");
      await user.click(tab("Account"));
      expect(onValueChange).not.toHaveBeenCalled();
      expect(selected()).toEqual(["Password"]);
      expect(tab("Password")).toBeEnabled();
    });

    it("cannot be selected with the keyboard", async () => {
      const user = userEvent.setup();
      render(Example, { disabledTabs: ["team"], activationMode: "manual" });
      focus(tab("Password"));
      await user.keyboard("{ArrowRight}");
      expect(tab("Account")).toHaveFocus();
      await user.keyboard(" ");
      expect(selected()).toEqual(["Account"]);
      expect(tab("Team")).toHaveAttribute("aria-selected", "false");
    });
  });

  describe("panels", () => {
    afterEach(() => {
      delete (Element.prototype as Partial<Element>).getAnimations;
    });

    it("unmounts a panel while its tab is not selected", async () => {
      const user = userEvent.setup();
      render(Example);
      expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
      expect(screen.queryByText("Account panel")).toBeNull();
      await user.click(tab("Account"));
      await waitFor(() => expect(screen.queryByText("Password panel")).toBeNull());
      expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
      expect(screen.getByText("Account panel")).toBeInTheDocument();
    });

    it("keeps every panel mounted and hidden while unselected with forceMount", async () => {
      const user = userEvent.setup();
      render(Example, { forceMountPanels: true });
      const panels = () => screen.getAllByRole("tabpanel", { hidden: true });
      expect(panels()).toHaveLength(3);
      const byText = (text: string) => screen.getByText(text);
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
      render(Example);
      const leaving = panel();
      expect(leaving).toHaveTextContent("Password panel");

      await user.click(tab("Team"));
      expect(screen.getByText("Password panel")).toBe(leaving);
      expect(leaving).toHaveAttribute("data-state", "inactive");
      expect(leaving).not.toHaveAttribute("hidden");
      expect(screen.getByText("Team panel")).toHaveAttribute("data-state", "active");

      exit.finish();
      await waitFor(() => expect(screen.queryByText("Password panel")).toBeNull());
    });

    it("references a force-mounted panel from its tab while it is hidden", async () => {
      render(Example, { forceMountPanels: true });
      await tick();
      const hidden = screen.getByText("Account panel");
      expect(tab("Account")).toHaveAttribute("aria-controls", hidden.id);
      expect(hidden).toHaveAttribute("aria-labelledby", tab("Account").id);
    });

    it("drops the reference to a tab that was removed", async () => {
      const user = userEvent.setup();
      render(RemovableTriggerExample);
      await tick();
      const accountPanel = screen.getByText("Account panel");
      expect(accountPanel).toHaveAttribute("aria-labelledby");
      await user.click(button("Remove"));
      await tick();
      expect(screen.queryByRole("tab", { name: "Account" })).toBeNull();
      expect(accountPanel).not.toHaveAttribute("aria-labelledby");
      expect(tab("Password")).toHaveAttribute("aria-selected", "true");
    });
  });

  // Svelte has no render pass to profile. What a part costs is the derivation of its props: when
  // it runs, the part's attributes are spread onto its element again, and when it does not, the
  // element is not touched. The fixture's probes count those derivations per part.
  async function expectOnlyInvolvedParts(props: { bound?: boolean } = {}) {
    const user = userEvent.setup();
    const computed: string[] = [];
    render(CountedExample, { ...props, onCompute: (part: string) => computed.push(part) });
    await tick();
    const rendered = () => [...new Set(computed)].sort();
    const letter = (name: string) => screen.getByRole("tab", { name });
    // A panel that is not selected is not mounted, so it derives nothing until it is.
    expect(rendered()).toEqual(["content:a", "trigger:a", "trigger:b", "trigger:c", "trigger:d"]);
    const rootDerivations = derived.roots;
    expect(rootDerivations).toBeGreaterThan(0);

    // Moving focus changes no selection: only the trigger that receives it derives, and the root
    // does not.
    computed.length = 0;
    focus(letter("b"));
    expect(rendered()).toEqual(["trigger:b"]);
    expect(derived.roots).toBe(rootDerivations);

    computed.length = 0;
    await user.keyboard("{ArrowRight}");
    expect(letter("c")).toHaveFocus();
    expect(rendered()).toEqual(["trigger:b", "trigger:c"]);
    expect(derived.roots).toBe(rootDerivations);

    // Selecting c: the two triggers and the two panels involved derive, b and d do not, and the
    // root still does not.
    computed.length = 0;
    await user.keyboard(" ");
    await tick();
    expect(rendered()).toEqual(["content:a", "content:c", "trigger:a", "trigger:c"]);
    expect(selected()).toEqual(["c"]);
    expect(derived.roots).toBe(rootDerivations);

    // Space on the selected tab changes nothing.
    computed.length = 0;
    await user.keyboard(" ");
    await tick();
    expect(computed).toEqual([]);
    expect(derived.roots).toBe(rootDerivations);
  }

  it("re-renders only the triggers and panels involved when a tab is selected", async () => {
    await expectOnlyInvolvedParts();
  });

  // With `bind:value` every selection writes a new value back to the parent's `$state`, which
  // reaches the machine as a new prop; the parts still update by their slice only, and the root
  // still does not derive again.
  it("re-renders only the triggers and panels involved with bind:value", async () => {
    await expectOnlyInvolvedParts({ bound: true });
  });

  it("derives the root's props again only when one of the props they are built from changes", async () => {
    const { container, rerender } = render(Example);
    const before = derived.roots;
    await rerender({ orientation: "vertical" });
    expect(rootElement(container)).toHaveAttribute("data-orientation", "vertical");
    expect(derived.roots).toBeGreaterThan(before);
  });

  it("re-renders useTabs consumers when the value changes", async () => {
    const user = userEvent.setup();
    render(SummaryExample);
    expect(screen.getByRole("status")).toHaveTextContent("none");
    await user.click(tab("Account"));
    expect(screen.getByRole("status")).toHaveTextContent("account");
    await user.click(tab("Team"));
    expect(screen.getByRole("status")).toHaveTextContent("team");
  });

  it("composes every part onto other elements with as", async () => {
    const user = userEvent.setup();
    const { container } = render(AsExample);
    expect(rootElement(container)?.tagName).toBe("SECTION");
    expect(list().tagName).toBe("NAV");
    expect(tab("Account").tagName).toBe("SPAN");
    expect(tab("Account")).toHaveAttribute("data-custom", "");
    // Native button attributes do not belong on a span.
    expect(tab("Account")).not.toHaveAttribute("type");
    expect(panel().tagName).toBe("ARTICLE");
    expect(panel()).toHaveAttribute("role", "tabpanel");
    await user.click(tab("Team"));
    expect(tab("Team")).toHaveAttribute("aria-selected", "true");
  });

  it("forwards host attributes, refs, and handlers to every part", async () => {
    const user = userEvent.setup();
    const rootRef = vi.fn();
    const listRef = vi.fn();
    const triggerRef = vi.fn();
    const contentRef = vi.fn();
    const onclick = vi.fn();
    const { container } = render(HostExample, {
      rootRef,
      listRef,
      triggerRef,
      contentRef,
      onclick,
    });
    expect(rootElement(container)).toHaveClass("tabs");
    expect(rootRef).toHaveBeenCalledWith(rootElement(container));
    expect(list()).toHaveClass("list");
    expect(listRef).toHaveBeenCalledWith(list());
    expect(tab("Account")).toHaveClass("trigger");
    expect(triggerRef).toHaveBeenCalledWith(tab("Account"));
    expect(panel()).toHaveClass("content");
    expect(contentRef).toHaveBeenCalledWith(panel());
    await user.click(tab("Account"));
    expect(onclick).toHaveBeenCalledTimes(1);
  });

  it("does not re-attach a consumer ref when the tabs re-render", async () => {
    const user = userEvent.setup();
    const rootRef = vi.fn();
    const listRef = vi.fn();
    const triggerRef = vi.fn();
    const contentRef = vi.fn();
    const { container } = render(HostExample, {
      rootRef,
      listRef,
      triggerRef,
      contentRef,
      onclick: vi.fn(),
    });
    await user.click(tab("Team"));
    await user.click(tab("Account"));
    await user.click(tab("Team"));
    // The list and the triggers derived their props on every selection and focus move; their
    // refs were not attached again.
    expect(triggerRef.mock.calls).toEqual([[tab("Account")]]);
    expect(listRef.mock.calls).toEqual([[list()]]);
    expect(rootRef.mock.calls).toEqual([[rootElement(container)]]);
  });

  it("gives each root its own id from $props.id()", () => {
    const { container } = render(TwinExample);
    const [first, second] = [...container.querySelectorAll('[data-slot="root"]')];
    expect(first!.id).toMatch(/^kimak-.+/);
    expect(first!.id).not.toContain(":");
    expect(first!.id).not.toBe(second!.id);
    expect(screen.getByRole("tab", { name: "a" }).id).not.toBe(
      screen.getByRole("tab", { name: "b" }).id,
    );
  });

  it("has no axe violations in both modes, with a disabled tab and forced panels", async () => {
    const { container } = render(AxeExample);
    await expectNoAxeViolations(container);
  });
});
