import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import type { RadioGroupService } from "@kimak/core";
import { radioGroupSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { flushSync, tick } from "svelte";
import { describe, expect, it, vi } from "vitest";
import AsExample from "./__fixtures__/as-example.svelte";
import BoundExample from "./__fixtures__/bound-example.svelte";
import BubbleExample from "./__fixtures__/bubble-example.svelte";
import ControlledExample from "./__fixtures__/controlled-example.svelte";
import CountedExample from "./__fixtures__/counted-example.svelte";
import DirectionExample from "./__fixtures__/direction-example.svelte";
import Example from "./__fixtures__/example.svelte";
import FieldExample from "./__fixtures__/field-example.svelte";
import ForcedExample from "./__fixtures__/forced-example.svelte";
import FormIdExample from "./__fixtures__/form-id-example.svelte";
import HiddenInputExample from "./__fixtures__/hidden-input-example.svelte";
import HostExample from "./__fixtures__/host-example.svelte";
import IgnoringExample from "./__fixtures__/ignoring-example.svelte";
import KeptExample from "./__fixtures__/kept-example.svelte";
import LabelForExample from "./__fixtures__/label-for-example.svelte";
import NoNameExample from "./__fixtures__/no-name-example.svelte";
import OrphanIndicatorExample from "./__fixtures__/orphan-indicator-example.svelte";
import ReadOnlyExample from "./__fixtures__/read-only-example.svelte";
import RederiveExample from "./__fixtures__/rederive-example.svelte";
import RemovableExample from "./__fixtures__/removable-example.svelte";
import SummaryExample from "./__fixtures__/summary-example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";
import UnsetBoundExample from "./__fixtures__/unset-bound-example.svelte";
import WrappingLabelExample from "./__fixtures__/wrapping-label-example.svelte";
import { RadioGroup, RadioGroupIndicator, RadioGroupItem, RadioGroupRoot } from "./index.js";
import type { RadioGroupRootProps } from "./types.js";

const PLANS = { free: "Free", pro: "Pro", team: "Team" } as const;

type ExampleProps = Omit<RadioGroupRootProps, "children"> & {
  disabledItems?: string[];
  onFormSubmit?: (data: FormData) => void;
};

const button = (name: string) => screen.getByRole("button", { name });
const group = () => screen.getByRole("radiogroup", { name: "Plan" });
const item = (name: string) => screen.getByRole("radio", { name });
const checked = () =>
  screen
    .getAllByRole("radio")
    .filter((radio) => radio.getAttribute("aria-checked") === "true")
    .map((radio) => radio.getAttribute("data-value"));
const indicators = () =>
  document.querySelectorAll('[data-scope="radio-group"][data-slot="indicator"]');
const hiddenInputs = () => [
  ...document.querySelectorAll<HTMLInputElement>(
    '[data-scope="radio-group"][data-slot="hiddenInput"]',
  ),
];
const hiddenInput = (value: string) => hiddenInputs().find((input) => input.value === value)!;
const form = (name = "Plan form") => screen.getByRole("form", { name }) as HTMLFormElement;
const submitted = (name?: string) => new FormData(form(name)).getAll("plan");

/**
 * Focuses `element` and flushes the update, as React's `act` does: Tab reads the tab stops from
 * the DOM, so they must be written before the next key.
 */
const focus = (element: HTMLElement) => flushSync(() => element.focus());

/**
 * `trackRadioGroup` starts a tick after the root mounts (the guide's `$effect` + `tick()`), so a
 * test that reads what it does right after `render` waits for that tick first.
 */
const tracked = () => tick();

/**
 * What each spec keyboard row does, keyed by `<key>:<slot>`: the props of the group, the element
 * that has focus before the key, the one that has focus after it, the checked items afterwards,
 * and how many times the form submits. The group starts with "pro" checked.
 */
const keyboardOutcome: Record<
  string,
  { props?: ExampleProps; from: string; to: string; checked?: string[]; submits?: number }
> = {
  "Tab:root": { from: "Before", to: "Pro", checked: ["pro"] },
  "Tab:item": { from: "Pro", to: "Submit" },
  "Shift + Tab:item": { from: "Pro", to: "Before" },
  "Arrow Down:item": { from: "Pro", to: "Team", checked: ["team"] },
  "Arrow Right:item": { from: "Pro", to: "Team", checked: ["team"] },
  "Arrow Up:item": { from: "Pro", to: "Free", checked: ["free"] },
  "Arrow Left:item": { from: "Pro", to: "Free", checked: ["free"] },
  "Space:item": { props: { defaultValue: "" }, from: "Pro", to: "Pro", checked: ["pro"] },
  "Enter:item": {
    props: { defaultValue: "" },
    from: "Pro",
    to: "Pro",
    checked: [],
    submits: 1,
  },
};

describe("RadioGroup", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(RadioGroup).toEqual({
      Root: RadioGroupRoot,
      Item: RadioGroupItem,
      Indicator: RadioGroupIndicator,
    });
  });

  it("throws when an item is used outside its root", () => {
    expect(() => render(RadioGroupItem, { value: "free" })).toThrow(
      "[kimak] RadioGroup parts must be wrapped in RadioGroupRoot",
    );
  });

  it("throws when an indicator is used outside an item", () => {
    expect(() => render(OrphanIndicatorExample)).toThrow(
      "[kimak] RadioGroupIndicator must be wrapped in RadioGroupItem",
    );
  });

  it("renders the group, the items, the indicator, and the hidden inputs with the radio group anatomy", () => {
    render(Example, { defaultValue: "pro" });
    const parts = document.querySelectorAll('[data-scope="radio-group"]');
    expect([...parts].map((part) => [part.tagName, part.getAttribute("data-slot")])).toEqual([
      ["DIV", "root"],
      ["BUTTON", "item"],
      ["INPUT", "hiddenInput"],
      ["BUTTON", "item"],
      ["SPAN", "indicator"],
      ["INPUT", "hiddenInput"],
      ["BUTTON", "item"],
      ["INPUT", "hiddenInput"],
    ]);
    expect(item("Pro")).toHaveAttribute("type", "button");
    expect(item("Pro")).toHaveAttribute("data-value", "pro");
  });

  it("renders each hidden input right after its item, outside it", () => {
    render(Example);
    for (const [value, label] of Object.entries(PLANS)) {
      expect(item(label).nextElementSibling).toBe(hiddenInput(value));
      expect(item(label).contains(hiddenInput(value))).toBe(false);
      expect(item(label)).not.toHaveAttribute("id");
      expect(hiddenInput(value)).toHaveAttribute("type", "radio");
      expect(hiddenInput(value)).toHaveAttribute("name", "plan");
      expect(hiddenInput(value)).toHaveAttribute("aria-hidden", "true");
      expect(hiddenInput(value)).toHaveAttribute("tabindex", "-1");
      expect(hiddenInput(value)).not.toHaveAttribute("id");
    }
  });

  it("uses the id prop as the root id, and lets ids.root win", async () => {
    const view = render(Example, { id: "plan-group" });
    expect(group()).toHaveAttribute("id", "plan-group");
    await view.rerender({ id: "plan-group", ids: { root: "plan-root" } });
    expect(group()).toHaveAttribute("id", "plan-root");
  });

  it.each(radioGroupSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const outcome = keyboardOutcome[`${binding.key}:${binding.slot}`]!;
    render(Example, { defaultValue: "pro", onFormSubmit: onSubmit, ...outcome.props });
    focus((outcome.from === "Before" || outcome.from === "Submit" ? button : item)(outcome.from));
    await press(user, binding);
    expect(
      (outcome.to === "Before" || outcome.to === "Submit" ? button : item)(outcome.to),
    ).toHaveFocus();
    if (outcome.checked) expect(checked()).toEqual(outcome.checked);
    expect(onSubmit).toHaveBeenCalledTimes(outcome.submits ?? 0);
  });

  describe("ARIA and data-state", () => {
    it("marks the checked item with aria-checked=true and data-state=checked, the others unchecked", () => {
      render(Example, { defaultValue: "pro" });
      expect(item("Pro")).toHaveAttribute("aria-checked", "true");
      expect(item("Pro")).toHaveAttribute("data-state", "checked");
      for (const name of ["Free", "Team"]) {
        expect(item(name)).toHaveAttribute("aria-checked", "false");
        expect(item(name)).toHaveAttribute("data-state", "unchecked");
      }
    });

    it("checks no item when the value is empty", () => {
      render(Example);
      expect(checked()).toEqual([]);
      expect(hiddenInputs().filter((input) => input.checked)).toEqual([]);
    });

    it("describes the group with a role, an orientation, and no required or read-only flags", () => {
      render(Example);
      expect(group()).toHaveAttribute("data-scope", "radio-group");
      expect(group()).toHaveAttribute("data-slot", "root");
      expect(group()).toHaveAttribute("aria-orientation", "vertical");
      expect(group()).toHaveAttribute("data-orientation", "vertical");
      expect(group()).not.toHaveAttribute("aria-required");
      expect(group()).not.toHaveAttribute("aria-readonly");
      expect(group()).not.toHaveAttribute("aria-invalid");
    });

    it("writes the orientation prop on the group", () => {
      render(Example, { orientation: "horizontal" });
      expect(group()).toHaveAttribute("aria-orientation", "horizontal");
      expect(group()).toHaveAttribute("data-orientation", "horizontal");
    });

    it("renders the indicator only inside the checked item, hidden from assistive technology", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: "pro" });
      expect(indicators()).toHaveLength(1);
      expect(item("Pro").contains(indicators()[0]!)).toBe(true);
      expect(indicators()[0]).toHaveAttribute("aria-hidden", "true");
      expect(indicators()[0]).toHaveAttribute("data-state", "checked");
      // Svelte leaves anchors in the indicator (comments and zero-length text nodes), which CSS
      // `:empty` ignores and jsdom's does not, so assert what `:empty` looks at.
      expect(indicators()[0]?.childElementCount).toBe(0);
      expect(indicators()[0]?.textContent).toBe("");
      await user.click(item("Team"));
      expect(indicators()).toHaveLength(1);
      expect(item("Team").contains(indicators()[0]!)).toBe(true);
    });

    it("keeps the indicator mounted while unchecked with forceMount", () => {
      render(ForcedExample);
      expect(indicators()[0]).toHaveAttribute("data-state", "unchecked");
    });

    it("marks an invalid group with aria-invalid and data-invalid on the group and its items", () => {
      render(Example, { invalid: true });
      for (const element of [group(), item("Free"), item("Pro")]) {
        expect(element).toHaveAttribute("aria-invalid", "true");
        expect(element).toHaveAttribute("data-invalid", "");
      }
    });
  });

  describe("checking", () => {
    it("checks one item at a time on click and reports the value", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { onValueChange });
      await user.click(item("Free"));
      expect(checked()).toEqual(["free"]);
      await user.click(item("Team"));
      expect(checked()).toEqual(["team"]);
      expect(onValueChange.mock.calls).toEqual([["free"], ["team"]]);
    });

    it("keeps the checked item checked when it is clicked again", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { defaultValue: "pro", onValueChange });
      await user.click(item("Pro"));
      expect(checked()).toEqual(["pro"]);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("does not check an item when it only receives focus", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { onValueChange });
      focus(button("Before"));
      await user.tab();
      expect(item("Free")).toHaveFocus();
      focus(item("Team"));
      expect(checked()).toEqual([]);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("moves focus and checks the item an arrow key lands on, reporting it once", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { defaultValue: "free", onValueChange });
      focus(item("Free"));
      await user.keyboard("{ArrowDown}");
      expect(item("Pro")).toHaveFocus();
      expect(checked()).toEqual(["pro"]);
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("pro");
    });

    it("moves through the items with every arrow key in both orientations", async () => {
      const user = userEvent.setup();
      render(Example, { orientation: "horizontal", defaultValue: "pro" });
      focus(item("Pro"));
      await user.keyboard("{ArrowDown}");
      expect(item("Team")).toHaveFocus();
      await user.keyboard("{ArrowUp}{ArrowUp}");
      expect(item("Free")).toHaveFocus();
      await user.keyboard("{ArrowRight}");
      expect(item("Pro")).toHaveFocus();
      expect(checked()).toEqual(["pro"]);
    });

    it("checks the focused item with Space and leaves a checked item checked", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { defaultValue: "pro", onValueChange });
      focus(item("Pro"));
      await user.keyboard(" ");
      expect(checked()).toEqual(["pro"]);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("ignores Home and End", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: "pro" });
      focus(item("Pro"));
      await user.keyboard("{Home}{End}");
      expect(item("Pro")).toHaveFocus();
      expect(checked()).toEqual(["pro"]);
    });

    it("wraps around at the ends while loop is true", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: "team" });
      focus(item("Team"));
      await user.keyboard("{ArrowDown}");
      expect(item("Free")).toHaveFocus();
      expect(checked()).toEqual(["free"]);
      await user.keyboard("{ArrowUp}");
      expect(item("Team")).toHaveFocus();
    });

    it("stops at the ends when loop is false", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { loop: false, defaultValue: "team", onValueChange });
      focus(item("Team"));
      await user.keyboard("{ArrowDown}{ArrowRight}");
      expect(item("Team")).toHaveFocus();
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("skips disabled items", async () => {
      const user = userEvent.setup();
      render(Example, { disabledItems: ["pro"], defaultValue: "free" });
      focus(item("Free"));
      await user.keyboard("{ArrowDown}");
      expect(item("Team")).toHaveFocus();
      expect(checked()).toEqual(["team"]);
      await user.keyboard("{ArrowUp}");
      expect(item("Free")).toHaveFocus();
    });

    it("mirrors ArrowLeft and ArrowRight in rtl", async () => {
      const user = userEvent.setup();
      render(Example, { dir: "rtl", defaultValue: "pro" });
      focus(item("Pro"));
      await user.keyboard("{ArrowLeft}");
      expect(item("Team")).toHaveFocus();
      expect(checked()).toEqual(["team"]);
      await user.keyboard("{ArrowRight}{ArrowRight}");
      expect(item("Free")).toHaveFocus();
      expect(checked()).toEqual(["free"]);
    });

    it("takes dir from a DirectionProvider", async () => {
      const user = userEvent.setup();
      render(DirectionExample, { dir: "rtl" });
      expect(group()).toHaveAttribute("dir", "rtl");
      focus(item("Pro"));
      await user.keyboard("{ArrowLeft}");
      expect(item("Team")).toHaveFocus();
    });
  });

  describe("controlled and uncontrolled", () => {
    it("checks uncontrolled from defaultValue and reports onValueChange", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { defaultValue: "pro", onValueChange });
      expect(checked()).toEqual(["pro"]);
      await user.click(item("Free"));
      expect(checked()).toEqual(["free"]);
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("free");
    });

    it("follows the controlled value", async () => {
      const user = userEvent.setup();
      render(ControlledExample);
      await user.click(item("Team"));
      expect(checked()).toEqual(["team"]);
      expect(screen.getByRole("status")).toHaveTextContent("team");
    });

    // The Svelte form of a parent that keeps its value is a function binding whose getter does
    // not change. A plain `value="pro"` without a binding is a prop the root may override
    // locally, as with any Svelte bindable prop.
    it("stays unchanged when the controlled parent keeps its value", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(KeptExample, { onValueChange });
      await tracked();
      await user.click(item("team"));
      expect(onValueChange).toHaveBeenCalledWith("team");
      expect(checked()).toEqual(["pro"]);
      await waitFor(() => expect(hiddenInput("pro").checked).toBe(true));
      expect(submitted()).toEqual(["pro"]);
    });

    it("follows a controlled bind:value", async () => {
      const user = userEvent.setup();
      render(BoundExample);
      await tracked();
      expect(checked()).toEqual(["pro"]);
      await user.click(item("team"));
      expect(screen.getByRole("status")).toHaveTextContent("team");
      expect(checked()).toEqual(["team"]);
      await user.click(screen.getByRole("button", { name: "Free from outside" }));
      expect(checked()).toEqual(["free"]);
      await user.click(screen.getByRole("button", { name: "Clear from outside" }));
      expect(checked()).toEqual([]);
    });

    it("updates a bind:value variable that starts undefined", async () => {
      const user = userEvent.setup();
      render(UnsetBoundExample);
      expect(screen.getByRole("status")).toHaveTextContent("undefined");
      expect(checked()).toEqual([]);
      await user.click(item("free"));
      expect(screen.getByRole("status")).toHaveTextContent("free");
      await user.click(item("team"));
      expect(screen.getByRole("status")).toHaveTextContent("team");
      expect(checked()).toEqual(["team"]);
    });

    it("checks no item for an empty controlled value and follows later values", async () => {
      const view = render(Example, { value: "" });
      await tracked();
      expect(checked()).toEqual([]);
      await view.rerender({ value: "team" });
      expect(checked()).toEqual(["team"]);
      await waitFor(() => expect(hiddenInput("team").checked).toBe(true));
      await view.rerender({ value: "" });
      expect(checked()).toEqual([]);
      await waitFor(() => expect(submitted()).toEqual([]));
    });

    it("re-renders useRadioGroup consumers when the value changes", async () => {
      const user = userEvent.setup();
      render(SummaryExample);
      expect(screen.getByRole("status")).toHaveTextContent("none");
      await user.click(item("Pro"));
      expect(screen.getByRole("status")).toHaveTextContent("pro");
    });
  });

  describe("roving tabindex", () => {
    it("is one tab stop: the root while focus is outside, the focused item while inside", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: "pro" });
      expect(group()).toHaveAttribute("tabindex", "0");
      for (const name of ["Free", "Pro", "Team"]) {
        expect(item(name)).toHaveAttribute("tabindex", "-1");
      }
      focus(item("Pro"));
      expect(group()).toHaveAttribute("tabindex", "-1");
      expect(item("Pro")).toHaveAttribute("tabindex", "0");
      await user.keyboard("{ArrowDown}");
      expect(item("Pro")).toHaveAttribute("tabindex", "-1");
      expect(item("Team")).toHaveAttribute("tabindex", "0");
      await user.tab();
      expect(button("Submit")).toHaveFocus();
      expect(group()).toHaveAttribute("tabindex", "0");
      expect(item("Team")).toHaveAttribute("tabindex", "-1");
    });

    it("lands Tab on the checked item", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: "team" });
      focus(button("Before"));
      await user.tab();
      expect(item("Team")).toHaveFocus();
      expect(checked()).toEqual(["team"]);
    });

    it("lands Tab on the first enabled item when none is checked, without checking it", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { disabledItems: ["free"], onValueChange });
      focus(button("Before"));
      await user.tab();
      expect(item("Pro")).toHaveFocus();
      expect(checked()).toEqual([]);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("lands Shift+Tab from after the group on the checked item", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: "team" });
      focus(button("Submit"));
      await user.tab({ shift: true });
      expect(item("Team")).toHaveFocus();
    });

    it("forgets the focused item when focus leaves, so Tab lands on the checked item again", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: "pro" });
      focus(item("Pro"));
      await user.keyboard("{ArrowUp}");
      expect(item("Free")).toHaveFocus();
      await user.tab();
      await user.tab({ shift: true });
      expect(item("Free")).toHaveFocus();
    });

    it("makes the clicked item the tab stop and checks it", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(item("Team"));
      expect(item("Team")).toHaveFocus();
      expect(item("Team")).toHaveAttribute("tabindex", "0");
      expect(checked()).toEqual(["team"]);
    });

    it("returns the tab stop to the root when the focused item is removed", async () => {
      const user = userEvent.setup();
      render(RemovableExample);
      focus(item("pro"));
      expect(group()).toHaveAttribute("tabindex", "-1");
      await user.keyboard("{Delete}");
      // The ref reports the removal a microtask later.
      await tick();
      expect(group()).toHaveAttribute("tabindex", "0");
    });

    it("forwards focus on the root to the checked item", () => {
      render(Example, { defaultValue: "team" });
      focus(group());
      expect(item("Team")).toHaveFocus();
    });
  });

  describe("disabled", () => {
    it("disables every item and leaves the tab order and the form when the group is disabled", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { disabled: true, defaultValue: "pro", onValueChange });
      expect(group()).toHaveAttribute("data-disabled", "");
      expect(group()).toHaveAttribute("tabindex", "-1");
      for (const name of ["Free", "Pro", "Team"]) {
        expect(item(name)).toBeDisabled();
        expect(item(name)).toHaveAttribute("data-disabled", "");
      }
      for (const input of hiddenInputs()) expect(input).toBeDisabled();
      expect(submitted()).toEqual([]);
      focus(button("Before"));
      await user.tab();
      expect(button("Submit")).toHaveFocus();
      await user.click(item("Free"));
      expect(onValueChange).not.toHaveBeenCalled();
      expect(checked()).toEqual(["pro"]);
    });

    it("ignores clicks on a disabled item and leaves its value out of the form", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { disabledItems: ["pro"], defaultValue: "pro", onValueChange });
      expect(item("Pro")).toBeDisabled();
      expect(item("Pro")).toHaveAttribute("data-disabled", "");
      expect(item("Free")).toBeEnabled();
      expect(hiddenInput("pro")).toBeDisabled();
      expect(submitted()).toEqual([]);
      await user.click(item("Pro"));
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("stays a tab stop on the root when every item is disabled one by one", () => {
      render(Example, { disabledItems: ["free", "pro", "team"] });
      expect(group()).toHaveAttribute("tabindex", "0");
    });
  });

  describe("read-only", () => {
    it("stays focusable but ignores clicks, Space, arrow checks, and label clicks", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(ReadOnlyExample, { onValueChange });
      expect(group()).toHaveAttribute("aria-readonly", "true");
      expect(group()).toHaveAttribute("data-readonly", "");
      await user.click(item("Free plan"));
      await user.click(screen.getByText("Free plan"));
      expect(item("Free plan")).toHaveFocus();
      expect(item("Free plan")).toBeEnabled();
      await press(user, "Space");
      expect(onValueChange).not.toHaveBeenCalled();
      expect(checked()).toEqual(["pro"]);
    });

    it("moves focus with the arrow keys without checking", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { readOnly: true, defaultValue: "pro", onValueChange });
      focus(item("Pro"));
      await user.keyboard("{ArrowDown}");
      expect(item("Team")).toHaveFocus();
      expect(checked()).toEqual(["pro"]);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("submits the value while read-only", () => {
      render(Example, { readOnly: true, defaultValue: "pro" });
      expect(submitted()).toEqual(["pro"]);
    });
  });

  describe("labelling", () => {
    it("checks once when a label pointing at the item is clicked", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(LabelForExample, { onValueChange });
      expect(screen.getByRole("radio", { name: "Free plan" })).toBe(item("Free plan"));
      await user.click(screen.getByText("Free plan"));
      expect(onValueChange).toHaveBeenCalledTimes(1);
      expect(item("Free plan")).toBeChecked();
    });

    it("checks once when a wrapping label is clicked", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(WrappingLabelExample, { onValueChange });
      expect(screen.getByRole("radio", { name: "Free plan" })).toBeInTheDocument();
      await user.click(screen.getByText("Pro plan"));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("pro");
      expect(item("Pro plan")).toBeChecked();
      expect(hiddenInput("pro").checked).toBe(true);
    });

    it("checks once when an item inside a wrapping label is clicked", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(WrappingLabelExample, { onValueChange });
      await user.click(item("Free plan"));
      expect(onValueChange).toHaveBeenCalledTimes(1);
    });
  });

  describe("form participation", () => {
    it("submits the checked value under the group's name", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      render(Example, { onFormSubmit: onSubmit });
      expect(submitted()).toEqual([]);
      await user.click(item("Pro"));
      expect(submitted()).toEqual(["pro"]);
      await user.click(item("Team"));
      expect(submitted()).toEqual(["team"]);
      await user.click(button("Submit"));
      expect(onSubmit).toHaveBeenCalledTimes(1);
      expect(onSubmit.mock.calls[0]![0].getAll("plan")).toEqual(["team"]);
    });

    it("submits the defaultValue before any interaction", () => {
      render(Example, { defaultValue: "pro" });
      expect(submitted()).toEqual(["pro"]);
    });

    it("submits nothing without a name", async () => {
      const user = userEvent.setup();
      render(NoNameExample);
      await user.click(item("Free"));
      expect([...new FormData(form()).keys()]).toEqual([]);
    });

    it("joins a form by id through the form prop", async () => {
      const user = userEvent.setup();
      render(FormIdExample);
      await user.click(item("Free"));
      expect(submitted("Signup")).toEqual(["free"]);
    });

    it("follows a new form id to the form it names", async () => {
      const user = userEvent.setup();
      const view = render(FormIdExample);
      await view.rerender({ form: "survey" });
      await user.click(item("Free"));
      expect(submitted("Survey")).toEqual(["free"]);
      expect(submitted("Signup")).toEqual([]);

      // `trackRadioGroup` restarted on the new form: its reset clears the group, the old form's
      // reset no longer does.
      await user.click(screen.getByRole("button", { name: "Reset signup" }));
      await tick();
      expect(checked()).toEqual(["free"]);
      await user.click(screen.getByRole("button", { name: "Reset survey" }));
      await waitFor(() => expect(checked()).toEqual([]));
    });

    it("restores the initial value when the form resets", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { defaultValue: "pro", onValueChange });
      await user.click(item("Team"));
      expect(checked()).toEqual(["team"]);
      await user.click(button("Reset"));
      await waitFor(() => expect(checked()).toEqual(["pro"]));
      expect(hiddenInput("pro").checked).toBe(true);
      expect(hiddenInput("team").checked).toBe(false);
      expect(submitted()).toEqual(["pro"]);
      expect(onValueChange).toHaveBeenLastCalledWith("pro");
    });

    it("restores an empty initial value when the form resets", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(item("Team"));
      await user.click(button("Reset"));
      await waitFor(() => expect(checked()).toEqual([]));
      expect(submitted()).toEqual([]);
    });

    it("fires native input and change events on the form when the user checks an item", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: "free" });
      await tracked();
      const inputs: string[] = [];
      const changes: string[] = [];
      form().addEventListener("input", (event) => {
        inputs.push((event.target as HTMLInputElement).value);
      });
      form().addEventListener("change", (event) => {
        changes.push((event.target as HTMLInputElement).value);
      });
      await user.click(item("Pro"));
      await user.click(item("Team"));
      await user.click(item("Team"));
      expect(inputs).toEqual(["pro", "team"]);
      expect(changes).toEqual(["pro", "team"]);
    });

    // A parent that ignores the reset needs a function binding in Svelte: a plain `value` is a
    // prop the root may override locally, so the reset would write through it.
    it("does not fire change events for controlled or reset changes", async () => {
      const user = userEvent.setup();
      render(IgnoringExample);
      await tracked();
      const onChange = vi.fn();
      form().addEventListener("change", onChange);
      await user.click(screen.getByRole("button", { name: "Set pro" }));
      expect(checked()).toEqual(["pro"]);
      await waitFor(() => expect(hiddenInput("pro").checked).toBe(true));
      await user.click(screen.getByRole("button", { name: "Clear" }));
      expect(checked()).toEqual([]);
      await user.click(button("Reset"));
      await tick();
      expect(checked()).toEqual([]);
      expect(hiddenInputs().filter((input) => input.checked)).toEqual([]);
      expect(onChange).not.toHaveBeenCalled();
    });

    it("reports user checks to the hidden input's onchange", async () => {
      const user = userEvent.setup();
      const onchange = vi.fn((event: Event) => (event.target as HTMLInputElement).value);
      render(HiddenInputExample, { onchange });
      await tracked();
      await user.click(item("Pro"));
      await user.click(item("Free"));
      expect(onchange.mock.results.map((result) => result.value)).toEqual(["pro", "free"]);
    });

    it("bubbles one click per check to ancestors", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(BubbleExample, { onClick });
      await tracked();
      await user.click(item("Pro"));
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onClick.mock.calls[0]?.[0].target).toBe(item("Pro"));
    });

    it("fails native validation while required and nothing is checked", async () => {
      const user = userEvent.setup();
      render(Example, { required: true });
      expect(group()).toHaveAttribute("aria-required", "true");
      expect(group()).toHaveAttribute("data-required", "");
      expect(form().checkValidity()).toBe(false);
      expect(hiddenInput("free").validity.valueMissing).toBe(true);
      await user.click(item("Team"));
      expect(form().checkValidity()).toBe(true);
    });

    it("blocks the submit of a required form until an item is checked", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      render(Example, { required: true, onFormSubmit: onSubmit });
      await user.click(button("Submit"));
      expect(onSubmit).not.toHaveBeenCalled();
      await user.click(item("Pro"));
      await user.click(button("Submit"));
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    it("moves focus to the item when validation focuses its hidden input", () => {
      render(Example, { required: true });
      hiddenInput("free").focus();
      expect(item("Free")).toHaveFocus();
    });

    // Svelte writes the hidden input's attributes again whenever an item derives its props. The
    // initial checked state goes in as `defaultChecked`, which never touches `checked` once
    // `trackRadioGroup` has mirrored the value, so nothing but that effect writes it.
    it("does not write a hidden input's checked state when an item derives its props again", async () => {
      const user = userEvent.setup();
      const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "checked")!;
      const writes: string[] = [];
      Object.defineProperty(HTMLInputElement.prototype, "checked", {
        ...descriptor,
        set(this: HTMLInputElement, next: boolean) {
          writes.push(this.value);
          descriptor.set!.call(this, next);
        },
      });
      try {
        render(RederiveExample);
        await tracked();
        expect(hiddenInput("pro").checked).toBe(true);
        writes.length = 0;

        // Every item derives its props again (`invalid` is in its slice), none changes state.
        await user.click(screen.getByRole("button", { name: "Flip invalid" }));
        expect(item("pro")).toHaveAttribute("aria-invalid", "true");
        focus(item("free"));
        focus(item("team"));
        expect(writes).toEqual([]);
        expect(hiddenInput("pro").checked).toBe(true);
        expect(hiddenInput("free").checked).toBe(false);

        // The spy sees writes: a check reaches the inputs through `trackRadioGroup`.
        await user.click(item("team"));
        expect(writes).toContain("team");
        expect(hiddenInput("team").checked).toBe(true);
        expect(hiddenInput("pro").checked).toBe(false);
      } finally {
        Object.defineProperty(HTMLInputElement.prototype, "checked", descriptor);
      }
    });
  });

  describe("inside a field", () => {
    it("is labelled by the field's label with aria-labelledby", () => {
      render(FieldExample);
      const radiogroup = screen.getByRole("radiogroup", { name: "Plan" });
      expect(radiogroup).toHaveAttribute("aria-labelledby", screen.getByText("Plan").id);
    });

    it("takes the field's control id as the root id", () => {
      render(FieldExample);
      const radiogroup = screen.getByRole("radiogroup");
      expect(screen.getByText("Plan")).toHaveAttribute("for", radiogroup.id);
    });

    it("keeps an explicit id on the group, and the label follows it", async () => {
      render(FieldExample, { group: { id: "plan-group" } });
      expect(screen.getByRole("radiogroup")).toHaveAttribute("id", "plan-group");
      await waitFor(() => expect(screen.getByText("Plan")).toHaveAttribute("for", "plan-group"));
    });

    it("names each item through its own id and label", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(FieldExample, { group: { onValueChange } });
      expect(screen.getByRole("radio", { name: "Free plan" })).toBeInTheDocument();
      await user.click(screen.getByText("Pro plan"));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("pro");
      expect(screen.getByRole("radio", { name: "Pro plan" })).toBeChecked();
    });

    it("is described by the field's description and, while invalid, its error", async () => {
      const view = render(FieldExample);
      const radiogroup = () => screen.getByRole("radiogroup");
      expect(radiogroup()).toHaveAccessibleDescription("You can change it later.");
      await view.rerender({ invalid: true });
      expect(radiogroup()).toHaveAccessibleDescription("You can change it later. Choose a plan.");
    });

    it("inherits disabled, invalid, required, and readOnly from the field", () => {
      render(FieldExample, { disabled: true, invalid: true, required: true, readOnly: true });
      const radiogroup = screen.getByRole("radiogroup");
      expect(radiogroup).toHaveAttribute("aria-invalid", "true");
      expect(radiogroup).toHaveAttribute("aria-required", "true");
      expect(radiogroup).toHaveAttribute("aria-readonly", "true");
      for (const attr of ["data-disabled", "data-invalid", "data-required", "data-readonly"]) {
        expect(radiogroup).toHaveAttribute(attr, "");
      }
      expect(screen.getByRole("radio", { name: "Free plan" })).toBeDisabled();
      expect(hiddenInput("free")).toBeRequired();
      expect(hiddenInput("free")).toBeDisabled();
    });

    it("lets its own props win over the field's", () => {
      render(FieldExample, {
        disabled: true,
        invalid: true,
        required: true,
        group: {
          disabled: false,
          invalid: false,
          required: false,
          "aria-describedby": "own-help",
        },
      });
      const radiogroup = screen.getByRole("radiogroup");
      expect(screen.getByRole("radio", { name: "Free plan" })).toBeEnabled();
      expect(radiogroup).not.toHaveAttribute("aria-invalid");
      expect(radiogroup).not.toHaveAttribute("aria-required");
      expect(radiogroup).toHaveAttribute("aria-describedby", "own-help");
      expect(hiddenInput("free")).not.toBeRequired();
    });

    it("has no axe violations inside an invalid field", async () => {
      const { container } = render(FieldExample, { invalid: true, required: true });
      await expectNoAxeViolations(container);
    });
  });

  it("composes the root and the items onto other elements with as", async () => {
    const user = userEvent.setup();
    render(AsExample);
    expect(group().tagName).toBe("SECTION");
    expect(group()).toHaveAttribute("data-slot", "root");
    expect(item("Free").tagName).toBe("SPAN");
    expect(item("Free")).toHaveAttribute("data-custom", "");
    // The native button attributes stay on a `<button>`.
    expect(item("Free")).not.toHaveAttribute("type");
    await user.click(item("Free"));
    expect(item("Free")).toBeChecked();
    expect(item("Free").nextElementSibling).toBe(hiddenInput("free"));
  });

  it("forwards host attributes, refs, and handlers to the root, the items, and the indicator", async () => {
    const user = userEvent.setup();
    const rootRef = vi.fn();
    const itemRef = vi.fn();
    const onclick = vi.fn();
    render(HostExample, { rootRef, itemRef, onclick });
    expect(group()).toHaveClass("plans");
    expect(rootRef).toHaveBeenCalledWith(group());
    expect(item("Free")).toHaveClass("item");
    expect(itemRef).toHaveBeenCalledWith(item("Free"));
    await user.click(item("Free"));
    expect(onclick).toHaveBeenCalledTimes(1);
    expect(indicators()[0]).toHaveClass("dot");
  });

  it("does not re-attach a consumer ref when the group re-renders", async () => {
    const user = userEvent.setup();
    const rootRef = vi.fn();
    const itemRef = vi.fn();
    render(HostExample, { rootRef, itemRef, onclick: vi.fn() });
    await user.click(item("Free"));
    await user.click(item("Pro"));
    await user.click(item("Free"));
    // The item's props re-derived on every check; its refs were not attached again.
    expect(itemRef.mock.calls).toEqual([[item("Free")]]);
    expect(rootRef.mock.calls).toEqual([[group()]]);
  });

  // Svelte has no render pass to profile. What an item costs is the derivation of its props: when
  // it runs, the item's attributes are spread onto its element again, and when it does not, the
  // element is not touched. The fixture's probe counts those derivations per item.
  async function expectOnlyInvolvedItems(props: { bound?: boolean } = {}) {
    const user = userEvent.setup();
    const computed: string[] = [];
    render(CountedExample, { ...props, onCompute: (value: string) => computed.push(value) });
    const rendered = () => [...new Set(computed)].sort();
    const letter = (name: string) => screen.getByRole("radio", { name });
    expect(rendered()).toEqual(["a", "b", "c", "d"]);

    computed.length = 0;
    focus(letter("b"));
    expect(rendered()).toEqual(["b"]);

    // Focus leaves b and enters c, and c is checked while a is unchecked: d is untouched.
    computed.length = 0;
    await user.keyboard("{ArrowDown}");
    expect(letter("c")).toHaveFocus();
    expect(checked()).toEqual(["c"]);
    expect(rendered()).toEqual(["a", "b", "c"]);

    // Space on the checked item changes nothing.
    computed.length = 0;
    await user.keyboard(" ");
    expect(computed).toEqual([]);
  }

  it("re-renders only the items involved when an item is checked or focus moves", async () => {
    await expectOnlyInvolvedItems();
  });

  // With `bind:value` every check writes a new value back to the parent's `$state`, which reaches
  // the machine as a new prop; the items still update by their slice only.
  it("re-renders only the items involved with bind:value", async () => {
    await expectOnlyInvolvedItems({ bound: true });
  });

  it("gives each root its own id from $props.id()", () => {
    render(TwinExample);
    const first = screen.getByRole("radiogroup", { name: "First" });
    const second = screen.getByRole("radiogroup", { name: "Second" });
    expect(first.id).toMatch(/^kimak-.+/);
    expect(first.id).not.toContain(":");
    expect(first.id).not.toBe(second.id);
  });

  it("stores each item's node and hidden input in service.refs and forgets them once the item is removed", async () => {
    const user = userEvent.setup();
    let service: RadioGroupService | undefined;
    render(RemovableExample, { onService: (next: RadioGroupService) => (service = next) });
    expect(service!.refs.root).toBe(group());
    expect(service!.refs["item:pro"]).toBe(item("pro"));
    expect(service!.refs["hiddenInput:pro"]).toBe(hiddenInput("pro"));
    focus(item("pro"));
    await user.keyboard("{Delete}");
    await tick();
    expect(service!.refs["item:pro"]).toBeUndefined();
    expect(service!.refs["hiddenInput:pro"]).toBeUndefined();
    expect(service!.refs["item:free"]).toBe(item("free"));
  });

  it.each([
    { state: "unchecked", props: {} },
    { state: "checked and required", props: { defaultValue: "pro", required: true } },
    { state: "disabled", props: { defaultValue: "pro", disabled: true } },
    { state: "read-only", props: { defaultValue: "pro", readOnly: true } },
  ] satisfies { state: string; props: ExampleProps }[])(
    "has no axe violations when $state",
    async ({ props }) => {
      const { container } = render(Example, props);
      await expectNoAxeViolations(container);
    },
  );
});
