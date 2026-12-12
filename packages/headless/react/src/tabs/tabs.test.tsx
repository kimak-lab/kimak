import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Profiler, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { tabsSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { DirectionProvider } from "../direction.js";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
  useTabs,
  type TabsRootProps,
} from "./index.js";

interface ExampleProps extends Omit<TabsRootProps, "children"> {
  disabledTabs?: string[];
  forceMountPanels?: boolean;
}

const labels = { account: "Account", password: "Password", team: "Team" } as const;

/** Three tabs between two plain buttons, so Tab has somewhere to come from and go. */
function Example({ disabledTabs = [], forceMountPanels, ...props }: ExampleProps) {
  return (
    <>
      <button type="button">Before</button>
      <TabsRoot defaultValue="password" {...props}>
        <TabsList aria-label="Settings">
          {Object.entries(labels).map(([value, label]) => (
            <TabsTrigger key={value} value={value} disabled={disabledTabs.includes(value)}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        {Object.entries(labels).map(([value, label]) => (
          <TabsContent key={value} value={value} forceMount={forceMountPanels}>
            {label} panel
          </TabsContent>
        ))}
      </TabsRoot>
      <button type="button">After</button>
    </>
  );
}

const list = () => screen.getByRole("tablist", { name: "Settings" });
const tab = (name: string) => screen.getByRole("tab", { name });
const panel = () => screen.getByRole("tabpanel");
const selected = () =>
  screen
    .getAllByRole("tab")
    .filter((trigger) => trigger.getAttribute("aria-selected") === "true")
    .map((trigger) => trigger.textContent);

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
  if (name === "Before" || name === "After") return screen.getByRole("button", { name });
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
    ["TabsList", <TabsList key="list" />],
    ["TabsTrigger", <TabsTrigger key="trigger" value="account" />],
    ["TabsContent", <TabsContent key="content" value="account" />],
  ])("throws when %s is used outside its root", (_name, element) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(element)).toThrow("[kimak] Tabs parts must be wrapped in TabsRoot");
    vi.restoreAllMocks();
  });

  it("renders the parts with the tabs anatomy", () => {
    const { container } = render(<Example />);
    const root = container.querySelector('[data-scope="tabs"][data-slot="root"]');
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
    render(<Example {...outcome.props} />);
    act(() => target(outcome.from).focus());
    await press(user, binding);
    expect(target(outcome.to)).toHaveFocus();
    if (outcome.selected) expect(selected()).toEqual([outcome.selected]);
  });

  describe("ARIA and data-state", () => {
    it("wires the list, the tabs, and the panel together", () => {
      render(<Example />);
      expect(list()).toHaveAttribute("aria-orientation", "horizontal");
      expect(tab("Password")).toHaveAttribute("aria-controls", panel().id);
      expect(panel()).toHaveAttribute("aria-labelledby", tab("Password").id);
      expect(panel()).toHaveAccessibleName("Password");
      expect(panel()).toHaveAttribute("tabindex", "0");
    });

    it("marks the selected tab with aria-selected=true and data-state=active, the others inactive", () => {
      render(<Example />);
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
      render(<Example />);
      expect(tab("Account")).not.toHaveAttribute("aria-controls");
      await user.click(tab("Account"));
      expect(tab("Account")).toHaveAttribute("aria-controls", panel().id);
      // The unmounted panel reports its removal a microtask later.
      await act(async () => {});
      expect(tab("Password")).not.toHaveAttribute("aria-controls");
    });

    it("gives ids without white space to values with spaces and other characters", () => {
      render(
        <TabsRoot defaultValue="my account / 1">
          <TabsList aria-label="Settings">
            <TabsTrigger value="my account / 1">My account</TabsTrigger>
          </TabsList>
          <TabsContent value="my account / 1">Panel</TabsContent>
        </TabsRoot>,
      );
      expect(tab("My account").id).not.toMatch(/\s/);
      expect(tab("My account")).toHaveAttribute("aria-controls", panel().id);
      expect(document.getElementById(panel().id)).toBe(panel());
      expect(panel()).toHaveAttribute("aria-labelledby", tab("My account").id);
    });

    it("takes the root id from the id prop and derives the list id from it", () => {
      const { container } = render(<Example id="settings" />);
      expect(container.querySelector('[data-slot="root"]')).toHaveAttribute("id", "settings");
      expect(list()).toHaveAttribute("id", "settings:list");
      expect(tab("Account").id.startsWith("settings:trigger:")).toBe(true);
    });
  });

  describe("no value", () => {
    it("selects no tab and shows no panel", () => {
      render(<Example defaultValue={undefined} />);
      expect(selected()).toEqual([]);
      expect(screen.queryByRole("tabpanel")).toBeNull();
    });

    it("lands Tab on the first enabled tab, and in automatic mode selects it", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue={undefined} disabledTabs={["account"]} />);
      act(() => screen.getByRole("button", { name: "Before" }).focus());
      await user.tab();
      expect(tab("Password")).toHaveFocus();
      expect(selected()).toEqual(["Password"]);
    });
  });

  describe("activation", () => {
    it("selects a tab when it receives focus in automatic mode", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example onValueChange={onValueChange} />);
      act(() => tab("Password").focus());
      await user.keyboard("{ArrowRight}");
      expect(tab("Team")).toHaveFocus();
      expect(selected()).toEqual(["Team"]);
      expect(panel()).toHaveTextContent("Team panel");
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("team");
    });

    it("moves focus without selecting in manual mode", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example activationMode="manual" onValueChange={onValueChange} />);
      act(() => tab("Password").focus());
      await user.keyboard("{ArrowRight}{ArrowRight}");
      expect(tab("Account")).toHaveFocus();
      expect(selected()).toEqual(["Password"]);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("selects the focused tab with Space and Enter in manual mode", async () => {
      const user = userEvent.setup();
      render(<Example activationMode="manual" />);
      act(() => tab("Password").focus());
      await user.keyboard("{ArrowRight}");
      expect(selected()).toEqual(["Password"]);
      await user.keyboard(" ");
      expect(selected()).toEqual(["Team"]);
      await user.keyboard("{ArrowLeft}{Enter}");
      expect(selected()).toEqual(["Password"]);
    });

    it("selects a clicked tab in both modes", async () => {
      const user = userEvent.setup();
      render(<Example activationMode="manual" />);
      await user.click(tab("Team"));
      expect(selected()).toEqual(["Team"]);
      expect(panel()).toHaveTextContent("Team panel");
    });

    it("moves Tab from a manual-mode tab to the panel of the selected tab, not the focused one", async () => {
      const user = userEvent.setup();
      render(<Example activationMode="manual" />);
      act(() => tab("Password").focus());
      await user.keyboard("{ArrowRight}");
      await user.tab();
      expect(panel()).toHaveFocus();
      expect(panel()).toHaveTextContent("Password panel");
    });
  });

  describe("controlled and uncontrolled", () => {
    it("selects no tab for an empty controlled value and follows later values", async () => {
      const user = userEvent.setup();
      function Controlled() {
        const [value, setValue] = useState("");
        return (
          <>
            <Example defaultValue={undefined} value={value} onValueChange={setValue} />
            <button type="button" onClick={() => setValue("")}>
              Clear
            </button>
          </>
        );
      }
      render(<Controlled />);
      expect(selected()).toEqual([]);
      expect(screen.queryByRole("tabpanel")).toBeNull();
      await user.click(tab("Team"));
      expect(selected()).toEqual(["Team"]);
      expect(panel()).toHaveTextContent("Team panel");
      await user.click(screen.getByRole("button", { name: "Clear" }));
      expect(selected()).toEqual([]);
      expect(screen.queryByRole("tabpanel")).toBeNull();
    });

    it("selects uncontrolled from defaultValue and reports onValueChange", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example defaultValue="account" onValueChange={onValueChange} />);
      expect(selected()).toEqual(["Account"]);
      await user.click(tab("Team"));
      expect(selected()).toEqual(["Team"]);
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("team");
    });

    it("follows the controlled value", async () => {
      const user = userEvent.setup();
      function Controlled() {
        const [value, setValue] = useState("account");
        return (
          <>
            <Example defaultValue={undefined} value={value} onValueChange={setValue} />
            <output>{value}</output>
          </>
        );
      }
      render(<Controlled />);
      await user.click(tab("Team"));
      expect(selected()).toEqual(["Team"]);
      expect(panel()).toHaveTextContent("Team panel");
      expect(screen.getByRole("status")).toHaveTextContent("team");
    });

    it("stays unchanged when the controlled parent keeps its value", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example defaultValue={undefined} value="account" onValueChange={onValueChange} />);
      await user.click(tab("Team"));
      expect(onValueChange).toHaveBeenCalledWith("team");
      expect(selected()).toEqual(["Account"]);
      expect(panel()).toHaveTextContent("Account panel");
    });
  });

  describe("roving tabindex", () => {
    it("is one tab stop: the list while focus is outside, the focused tab while inside", async () => {
      const user = userEvent.setup();
      render(<Example />);
      expect(list()).toHaveAttribute("tabindex", "0");
      for (const name of ["Account", "Password", "Team"]) {
        expect(tab(name)).toHaveAttribute("tabindex", "-1");
      }
      act(() => tab("Password").focus());
      expect(list()).toHaveAttribute("tabindex", "-1");
      expect(tab("Password")).toHaveAttribute("tabindex", "0");
      await user.keyboard("{ArrowRight}");
      expect(tab("Password")).toHaveAttribute("tabindex", "-1");
      expect(tab("Team")).toHaveAttribute("tabindex", "0");
      await user.tab();
      expect(panel()).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
      expect(list()).toHaveAttribute("tabindex", "0");
      expect(tab("Team")).toHaveAttribute("tabindex", "-1");
    });

    it("lands Tab on the active tab", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="team" />);
      act(() => screen.getByRole("button", { name: "Before" }).focus());
      await user.tab();
      expect(tab("Team")).toHaveFocus();
    });

    it("lands Tab on the first enabled tab when none is active", async () => {
      const user = userEvent.setup();
      render(
        <Example defaultValue={undefined} activationMode="manual" disabledTabs={["account"]} />,
      );
      act(() => screen.getByRole("button", { name: "Before" }).focus());
      await user.tab();
      expect(tab("Password")).toHaveFocus();
      expect(selected()).toEqual([]);
    });

    it("lands Shift+Tab from the panel on the active tab", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="team" />);
      act(() => panel().focus());
      await user.tab({ shift: true });
      expect(tab("Team")).toHaveFocus();
    });

    it("lands Shift+Tab from after the tabs on the panel, then on the active tab", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="team" />);
      act(() => screen.getByRole("button", { name: "After" }).focus());
      await user.tab({ shift: true });
      expect(panel()).toHaveFocus();
      await user.tab({ shift: true });
      expect(tab("Team")).toHaveFocus();
    });

    it("forgets the focused tab when focus leaves, so Tab lands on the active tab again", async () => {
      const user = userEvent.setup();
      render(<Example activationMode="manual" />);
      act(() => tab("Password").focus());
      await user.keyboard("{ArrowLeft}");
      expect(tab("Account")).toHaveFocus();
      await user.tab();
      expect(panel()).toHaveFocus();
      await user.tab({ shift: true });
      expect(tab("Password")).toHaveFocus();
    });

    it("makes the clicked tab the tab stop", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await user.click(tab("Team"));
      expect(tab("Team")).toHaveFocus();
      expect(tab("Team")).toHaveAttribute("tabindex", "0");
    });

    it("returns the tab stop to the list when the focused tab is removed", async () => {
      const user = userEvent.setup();
      function Removable() {
        const [values, setValues] = useState(["account", "password"]);
        return (
          <TabsRoot defaultValue="account" activationMode="manual">
            <TabsList aria-label="Settings">
              {values.map((value) => (
                <TabsTrigger
                  key={value}
                  value={value}
                  onKeyDown={(event) => {
                    if (event.key === "Delete") setValues((all) => all.filter((v) => v !== value));
                  }}
                >
                  {value}
                </TabsTrigger>
              ))}
            </TabsList>
          </TabsRoot>
        );
      }
      render(<Removable />);
      act(() => tab("password").focus());
      expect(list()).toHaveAttribute("tabindex", "-1");
      await user.keyboard("{Delete}");
      // The ref reports the removal a microtask later.
      await act(async () => {});
      expect(list()).toHaveAttribute("tabindex", "0");
    });
  });

  describe("keyboard", () => {
    it("mirrors ArrowLeft and ArrowRight in rtl", async () => {
      const user = userEvent.setup();
      render(<Example dir="rtl" />);
      act(() => tab("Password").focus());
      await user.keyboard("{ArrowLeft}");
      expect(tab("Team")).toHaveFocus();
      await user.keyboard("{ArrowRight}{ArrowRight}");
      expect(tab("Account")).toHaveFocus();
    });

    it("takes dir from a DirectionProvider", async () => {
      const user = userEvent.setup();
      const { container } = render(
        <DirectionProvider dir="rtl">
          <Example />
        </DirectionProvider>,
      );
      expect(container.querySelector('[data-slot="root"]')).toHaveAttribute("dir", "rtl");
      act(() => tab("Password").focus());
      await user.keyboard("{ArrowLeft}");
      expect(tab("Team")).toHaveFocus();
    });

    it("lays out vertically: writes the orientation and swaps the arrow keys", async () => {
      const user = userEvent.setup();
      render(<Example orientation="vertical" />);
      expect(list()).toHaveAttribute("aria-orientation", "vertical");
      expect(list()).toHaveAttribute("data-orientation", "vertical");
      expect(tab("Account")).toHaveAttribute("data-orientation", "vertical");
      expect(panel()).toHaveAttribute("data-orientation", "vertical");
      act(() => tab("Password").focus());
      await user.keyboard("{ArrowLeft}{ArrowRight}");
      expect(tab("Password")).toHaveFocus();
      await user.keyboard("{ArrowDown}");
      expect(tab("Team")).toHaveFocus();
    });

    it("ignores ArrowUp and ArrowDown when horizontal", async () => {
      const user = userEvent.setup();
      render(<Example />);
      act(() => tab("Password").focus());
      await user.keyboard("{ArrowUp}{ArrowDown}");
      expect(tab("Password")).toHaveFocus();
    });

    it("wraps around at the ends while loop is true", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="team" />);
      act(() => tab("Team").focus());
      await user.keyboard("{ArrowRight}");
      expect(tab("Account")).toHaveFocus();
      await user.keyboard("{ArrowLeft}");
      expect(tab("Team")).toHaveFocus();
    });

    it("stops at the ends when loop is false", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="team" loop={false} />);
      act(() => tab("Team").focus());
      await user.keyboard("{ArrowRight}");
      expect(tab("Team")).toHaveFocus();
      await user.keyboard("{Home}{ArrowLeft}");
      expect(tab("Account")).toHaveFocus();
    });

    it("skips disabled tabs", async () => {
      const user = userEvent.setup();
      render(<Example disabledTabs={["password"]} defaultValue="account" />);
      act(() => tab("Account").focus());
      await user.keyboard("{ArrowRight}");
      expect(tab("Team")).toHaveFocus();
      await user.keyboard("{Home}");
      expect(tab("Account")).toHaveFocus();
    });

    it("moves between its own tabs only, not those of nested tabs", async () => {
      const user = userEvent.setup();
      render(
        <TabsRoot defaultValue="a">
          <TabsList aria-label="Outer">
            <TabsTrigger value="a">a</TabsTrigger>
            <TabsTrigger value="b">b</TabsTrigger>
          </TabsList>
          <TabsContent value="a">
            <TabsRoot defaultValue="x">
              <TabsList aria-label="Inner">
                <TabsTrigger value="x">x</TabsTrigger>
                <TabsTrigger value="y">y</TabsTrigger>
              </TabsList>
              <TabsContent value="x">x panel</TabsContent>
              <TabsContent value="y">y panel</TabsContent>
            </TabsRoot>
          </TabsContent>
        </TabsRoot>,
      );
      act(() => tab("a").focus());
      await user.keyboard("{ArrowRight}");
      expect(tab("b")).toHaveFocus();
      await user.keyboard("{ArrowRight}");
      expect(tab("a")).toHaveFocus();
      act(() => tab("x").focus());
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
      render(<Example disabledTabs={["account"]} onValueChange={onValueChange} />);
      expect(tab("Account")).toBeDisabled();
      expect(tab("Account")).toHaveAttribute("data-disabled", "");
      await user.click(tab("Account"));
      expect(onValueChange).not.toHaveBeenCalled();
      expect(selected()).toEqual(["Password"]);
      expect(tab("Password")).toBeEnabled();
    });

    it("cannot be selected with the keyboard", async () => {
      const user = userEvent.setup();
      render(<Example disabledTabs={["team"]} activationMode="manual" />);
      act(() => tab("Password").focus());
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
      render(<Example />);
      expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
      expect(screen.queryByText("Account panel")).toBeNull();
      await user.click(tab("Account"));
      expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
      expect(screen.getByText("Account panel")).toBeInTheDocument();
      expect(screen.queryByText("Password panel")).toBeNull();
    });

    it("keeps every panel mounted and hidden while unselected with forceMount", async () => {
      const user = userEvent.setup();
      render(<Example forceMountPanels />);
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
      render(<Example />);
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

    it("references a force-mounted panel from its tab while it is hidden", () => {
      render(<Example forceMountPanels />);
      const hidden = screen.getByText("Account panel");
      expect(tab("Account")).toHaveAttribute("aria-controls", hidden.id);
      expect(hidden).toHaveAttribute("aria-labelledby", tab("Account").id);
    });

    it("drops the reference to a tab that was removed", async () => {
      const user = userEvent.setup();
      function Removable() {
        const [showAccount, setShowAccount] = useState(true);
        return (
          <>
            <button type="button" onClick={() => setShowAccount(false)}>
              Remove
            </button>
            <TabsRoot defaultValue="password">
              <TabsList aria-label="Settings">
                {showAccount ? <TabsTrigger value="account">Account</TabsTrigger> : null}
                <TabsTrigger value="password">Password</TabsTrigger>
              </TabsList>
              <TabsContent value="account" forceMount>
                Account panel
              </TabsContent>
              <TabsContent value="password">Password panel</TabsContent>
            </TabsRoot>
          </>
        );
      }
      render(<Removable />);
      const accountPanel = screen.getByText("Account panel");
      expect(accountPanel).toHaveAttribute("aria-labelledby");
      await user.click(screen.getByRole("button", { name: "Remove" }));
      await act(async () => {});
      expect(screen.queryByRole("tab", { name: "Account" })).toBeNull();
      expect(accountPanel).not.toHaveAttribute("aria-labelledby");
      expect(tab("Password")).toHaveAttribute("aria-selected", "true");
    });
  });

  it("re-renders only the triggers and panels involved when a tab is selected", async () => {
    const user = userEvent.setup();
    const commits: string[] = [];
    const onRender = (id: string) => commits.push(id);
    render(
      <TabsRoot defaultValue="a" activationMode="manual">
        <TabsList aria-label="Letters">
          {["a", "b", "c", "d"].map((value) => (
            <Profiler key={value} id={`trigger:${value}`} onRender={onRender}>
              <TabsTrigger value={value}>{value}</TabsTrigger>
            </Profiler>
          ))}
        </TabsList>
        {["a", "b", "c", "d"].map((value) => (
          <Profiler key={value} id={`content:${value}`} onRender={onRender}>
            <TabsContent value={value}>{value} panel</TabsContent>
          </Profiler>
        ))}
      </TabsRoot>,
    );
    await act(async () => {});
    const rendered = () => [...new Set(commits)].sort();

    // Moving focus changes no selection: only the trigger that receives it renders.
    commits.length = 0;
    act(() => tab("b").focus());
    expect(rendered()).toEqual(["trigger:b"]);

    commits.length = 0;
    await user.keyboard("{ArrowRight}");
    expect(tab("c")).toHaveFocus();
    expect(rendered()).toEqual(["trigger:b", "trigger:c"]);

    // Selecting c: the two triggers and the two panels involved render, b and d do not.
    commits.length = 0;
    await user.keyboard(" ");
    await act(async () => {});
    expect(rendered()).toEqual(["content:a", "content:c", "trigger:a", "trigger:c"]);
  });

  it("re-renders useTabs consumers when the value changes", async () => {
    const user = userEvent.setup();
    function Summary() {
      return <output>{useTabs().value ?? "none"}</output>;
    }
    render(
      <TabsRoot>
        <TabsList aria-label="Settings">
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
        </TabsList>
        <Summary />
      </TabsRoot>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("none");
    await user.click(tab("Account"));
    expect(screen.getByRole("status")).toHaveTextContent("account");
    await user.click(tab("Team"));
    expect(screen.getByRole("status")).toHaveTextContent("team");
  });

  it("composes every part onto other elements with render", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <TabsRoot defaultValue="account" render={<section />}>
        <TabsList aria-label="Settings" render={<nav />}>
          <TabsTrigger value="account" render={(props) => <button {...props} data-custom="" />}>
            Account
          </TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
        </TabsList>
        <TabsContent value="account" render={<article />}>
          Account panel
        </TabsContent>
      </TabsRoot>,
    );
    expect(container.querySelector('[data-slot="root"]')?.tagName).toBe("SECTION");
    expect(list().tagName).toBe("NAV");
    expect(tab("Account")).toHaveAttribute("data-custom", "");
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
    const onClick = vi.fn();
    const { container } = render(
      <TabsRoot defaultValue="account" ref={rootRef} className="tabs">
        <TabsList aria-label="Settings" ref={listRef} className="list">
          <TabsTrigger value="account" ref={triggerRef} className="trigger" onClick={onClick}>
            Account
          </TabsTrigger>
        </TabsList>
        <TabsContent value="account" ref={contentRef} className="content">
          Panel
        </TabsContent>
      </TabsRoot>,
    );
    expect(container.querySelector('[data-slot="root"]')).toHaveClass("tabs");
    expect(rootRef).toHaveBeenCalledWith(container.querySelector('[data-slot="root"]'));
    expect(list()).toHaveClass("list");
    expect(listRef).toHaveBeenCalledWith(list());
    expect(tab("Account")).toHaveClass("trigger");
    expect(triggerRef).toHaveBeenCalledWith(tab("Account"));
    expect(panel()).toHaveClass("content");
    expect(contentRef).toHaveBeenCalledWith(panel());
    await user.click(tab("Account"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("has no axe violations in both modes, with a disabled tab and forced panels", async () => {
    const { container } = render(
      <>
        <Example />
        <Example activationMode="manual" orientation="vertical" disabledTabs={["team"]} />
        <Example forceMountPanels />
      </>,
    );
    await expectNoAxeViolations(container);
  });
});
