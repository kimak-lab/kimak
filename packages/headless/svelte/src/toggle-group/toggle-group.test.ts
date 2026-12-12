import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import type { ToggleGroupService } from "@kimak/core";
import { toggleGroupSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { flushSync, tick } from "svelte";
import { describe, expect, it, vi } from "vitest";
import AsExample from "./__fixtures__/as-example.svelte";
import AxeExample from "./__fixtures__/axe-example.svelte";
import BoundExample from "./__fixtures__/bound-example.svelte";
import ControlledExample from "./__fixtures__/controlled-example.svelte";
import CountedExample from "./__fixtures__/counted-example.svelte";
import DirectionExample from "./__fixtures__/direction-example.svelte";
import Example from "./__fixtures__/example.svelte";
import HostExample from "./__fixtures__/host-example.svelte";
import KeptExample from "./__fixtures__/kept-example.svelte";
import NestedExample from "./__fixtures__/nested-example.svelte";
import RemovableExample from "./__fixtures__/removable-example.svelte";
import SummaryExample from "./__fixtures__/summary-example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";
import UnsetBoundExample from "./__fixtures__/unset-bound-example.svelte";
import { ToggleGroup, ToggleGroupItem, ToggleGroupRoot } from "./index.js";
import type { ToggleGroupRootProps } from "./types.js";

type ExampleProps = Omit<ToggleGroupRootProps, "children"> & { disabledItems?: string[] };

const group = () => screen.getByRole("group", { name: "Text alignment" });
const item = (name: string) => screen.getByRole("button", { name });
const pressed = () =>
  screen
    .getAllByRole("button")
    .filter((button) => button.getAttribute("aria-pressed") === "true")
    .map((button) => button.textContent?.trim());

/**
 * Focuses `element` and flushes the update, as React's `act` does: Tab reads the tab stops from
 * the DOM, so they must be written before the next key.
 */
const focus = (element: HTMLElement) => flushSync(() => element.focus());

/**
 * What each spec keyboard row does, keyed by `<key>:<slot>`: the props of the group, the element
 * that has focus before the key, and the one that has focus after it. Rows that press an item
 * also give the pressed items afterwards.
 */
const keyboardOutcome: Record<
  string,
  { props?: ExampleProps; from: string; to: string; pressed?: string[] }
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

  it("throws when an item is used outside its root", () => {
    expect(() => render(ToggleGroupItem, { value: "left" })).toThrow(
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
    focus(item(outcome.from));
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
      expect(screen.queryByRole("radiogroup")).toBeNull();
      expect(screen.queryAllByRole("radio")).toEqual([]);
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
      render(ControlledExample);
      await user.click(item("right"));
      expect(pressed()).toEqual(["right"]);
      expect(screen.getByRole("status")).toHaveTextContent("right");
    });

    // The Svelte form of a parent that keeps its value is a function binding whose getter does
    // not change. A plain `value={["center"]}` without a binding is a prop the root may override
    // locally, as with any Svelte bindable prop.
    it("stays unchanged when the controlled parent keeps its value", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(KeptExample, { onValueChange });
      await user.click(item("left"));
      expect(onValueChange).toHaveBeenCalledWith(["left"]);
      expect(pressed()).toEqual(["center"]);
    });

    it("follows a controlled bind:value", async () => {
      const user = userEvent.setup();
      render(BoundExample);
      expect(pressed()).toEqual(["center"]);
      await user.click(item("right"));
      expect(screen.getByRole("status")).toHaveTextContent("right");
      expect(pressed()).toEqual(["right"]);
      await user.click(item("right"));
      expect(screen.getByRole("status")).toHaveTextContent("");
      expect(pressed()).toEqual([]);
      await user.click(screen.getByRole("button", { name: "Align left from outside" }));
      expect(pressed()).toEqual(["left"]);
    });

    it("updates a bind:value variable that starts undefined", async () => {
      const user = userEvent.setup();
      render(UnsetBoundExample);
      expect(screen.getByRole("status")).toHaveTextContent("undefined");
      expect(pressed()).toEqual([]);
      await user.click(item("left"));
      expect(screen.getByRole("status")).toHaveTextContent("left");
      await user.click(item("right"));
      expect(screen.getByRole("status")).toHaveTextContent("left,right");
      expect(pressed()).toEqual(["left", "right"]);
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
      focus(item("center"));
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
      focus(item("Before"));
      await user.tab();
      expect(item("center")).toHaveFocus();
    });

    it("lands Tab on the first enabled item when none is pressed", async () => {
      const user = userEvent.setup();
      render(Example, { disabledItems: ["left"] });
      focus(item("Before"));
      await user.tab();
      expect(item("center")).toHaveFocus();
    });

    it("lands Shift+Tab from after the group on the pressed item", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: ["right"] });
      focus(item("After"));
      await user.tab({ shift: true });
      expect(item("right")).toHaveFocus();
    });

    it("forgets the focused item when focus leaves, so Tab lands on the pressed item again", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: ["center"] });
      focus(item("center"));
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
      render(RemovableExample);
      focus(item("center"));
      expect(group()).toHaveAttribute("tabindex", "-1");
      await user.keyboard("{Delete}");
      // The ref reports the removal a microtask later.
      await tick();
      expect(group()).toHaveAttribute("tabindex", "0");
    });
  });

  describe("keyboard", () => {
    it("mirrors ArrowLeft and ArrowRight in rtl", async () => {
      const user = userEvent.setup();
      render(Example, { dir: "rtl" });
      focus(item("center"));
      await user.keyboard("{ArrowLeft}");
      expect(item("right")).toHaveFocus();
      await user.keyboard("{ArrowRight}{ArrowRight}");
      expect(item("left")).toHaveFocus();
    });

    it("takes dir from a DirectionProvider", async () => {
      const user = userEvent.setup();
      render(DirectionExample, { dir: "rtl" });
      expect(group()).toHaveAttribute("dir", "rtl");
      focus(item("center"));
      await user.keyboard("{ArrowLeft}");
      expect(item("right")).toHaveFocus();
    });

    it("ignores ArrowLeft and ArrowRight when vertical", async () => {
      const user = userEvent.setup();
      render(Example, { orientation: "vertical" });
      expect(group()).toHaveAttribute("data-orientation", "vertical");
      expect(item("left")).toHaveAttribute("data-orientation", "vertical");
      focus(item("center"));
      await user.keyboard("{ArrowLeft}{ArrowRight}");
      expect(item("center")).toHaveFocus();
    });

    it("ignores ArrowUp and ArrowDown when horizontal", async () => {
      const user = userEvent.setup();
      render(Example);
      focus(item("center"));
      await user.keyboard("{ArrowUp}{ArrowDown}");
      expect(item("center")).toHaveFocus();
    });

    it("wraps around at the ends while loop is true", async () => {
      const user = userEvent.setup();
      render(Example);
      focus(item("right"));
      await user.keyboard("{ArrowRight}");
      expect(item("left")).toHaveFocus();
      await user.keyboard("{ArrowLeft}");
      expect(item("right")).toHaveFocus();
    });

    it("stops at the ends when loop is false", async () => {
      const user = userEvent.setup();
      render(Example, { loop: false });
      focus(item("right"));
      await user.keyboard("{ArrowRight}");
      expect(item("right")).toHaveFocus();
      await user.keyboard("{Home}{ArrowLeft}");
      expect(item("left")).toHaveFocus();
    });

    it("skips disabled items", async () => {
      const user = userEvent.setup();
      render(Example, { disabledItems: ["center"] });
      focus(item("left"));
      await user.keyboard("{ArrowRight}");
      expect(item("right")).toHaveFocus();
      await user.keyboard("{Home}");
      expect(item("left")).toHaveFocus();
    });

    it("moves between its own items only, not those of a nested group", async () => {
      const user = userEvent.setup();
      render(NestedExample);
      focus(item("a"));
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
      focus(item("Before"));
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

  // Svelte has no render pass to profile. What an item costs is the derivation of its props: when
  // it runs, the item's attributes are spread onto its element again, and when it does not, the
  // element is not touched. The fixture's probe counts those derivations per item.
  async function expectOnlyInvolvedItems(props: { bound?: boolean } = {}) {
    const user = userEvent.setup();
    const computed: string[] = [];
    render(CountedExample, { ...props, onCompute: (value: string) => computed.push(value) });
    const rendered = () => [...new Set(computed)].sort();
    expect(rendered()).toEqual(["a", "b", "c", "d"]);

    computed.length = 0;
    focus(screen.getByRole("button", { name: "b" }));
    expect(rendered()).toEqual(["b"]);

    computed.length = 0;
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "c" })).toHaveFocus();
    expect(rendered()).toEqual(["b", "c"]);

    // In single mode pressing c turns a off: a and c change, b and d do not.
    computed.length = 0;
    await user.keyboard(" ");
    expect(pressed()).toEqual(["c"]);
    expect(rendered()).toEqual(["a", "c"]);
  }

  it("re-renders only the items involved when an item is pressed or focus moves", async () => {
    await expectOnlyInvolvedItems();
  });

  // With `bind:value` every press writes a new array back to the parent's `$state`, which reaches
  // the machine as a new prop; the items still update by their slice only.
  it("re-renders only the items involved with bind:value", async () => {
    await expectOnlyInvolvedItems({ bound: true });
  });

  it("re-renders useToggleGroup consumers when the value changes", async () => {
    const user = userEvent.setup();
    render(SummaryExample);
    expect(screen.getByRole("status")).toHaveTextContent("none");
    await user.click(item("left"));
    await user.click(item("right"));
    expect(screen.getByRole("status")).toHaveTextContent("left,right");
  });

  it("composes the root and the items onto other elements with as", async () => {
    const user = userEvent.setup();
    render(AsExample);
    expect(group().tagName).toBe("SECTION");
    expect(group()).toHaveAttribute("data-slot", "root");
    expect(item("left").tagName).toBe("SPAN");
    expect(item("left")).toHaveAttribute("data-custom", "");
    // The native button attributes stay on a `<button>`.
    expect(item("left")).not.toHaveAttribute("type");
    await user.click(item("left"));
    expect(item("left")).toHaveAttribute("aria-pressed", "true");
  });

  it("forwards host attributes, refs, and handlers to the root and the items", async () => {
    const user = userEvent.setup();
    const rootRef = vi.fn();
    const itemRef = vi.fn();
    const onclick = vi.fn();
    render(HostExample, { rootRef, itemRef, onclick });
    expect(group()).toHaveClass("toolbar");
    expect(rootRef).toHaveBeenCalledWith(group());
    expect(item("left")).toHaveClass("item");
    expect(itemRef).toHaveBeenCalledWith(item("left"));
    await user.click(item("left"));
    expect(onclick).toHaveBeenCalledTimes(1);
    // The item's props re-derived on the press; its refs were not attached again.
    expect(rootRef.mock.calls).toEqual([[group()]]);
    expect(itemRef.mock.calls).toEqual([[item("left")]]);
  });

  it("renders the id prop as the root's id", () => {
    render(Example, { id: "alignment" });
    expect(group()).toHaveAttribute("id", "alignment");
  });

  it("gives each root its own id from $props.id()", () => {
    render(TwinExample);
    const first = screen.getByRole("group", { name: "First" });
    const second = screen.getByRole("group", { name: "Second" });
    expect(first.id).toMatch(/^kimak-.+/);
    expect(first.id).not.toContain(":");
    expect(first.id).not.toBe(second.id);
  });

  it("stores each item's node in service.refs and forgets it once the item is removed", async () => {
    const user = userEvent.setup();
    let service: ToggleGroupService | undefined;
    render(RemovableExample, { onService: (next: ToggleGroupService) => (service = next) });
    expect(service!.refs.root).toBe(group());
    expect(service!.refs["item:center"]).toBe(item("center"));
    focus(item("center"));
    await user.keyboard("{Delete}");
    await tick();
    expect(service!.refs["item:center"]).toBeUndefined();
    expect(service!.refs["item:left"]).toBe(item("left"));
  });

  it("has no axe violations in single and multiple mode", async () => {
    const { container } = render(AxeExample);
    await expectNoAxeViolations(container);
  });
});
