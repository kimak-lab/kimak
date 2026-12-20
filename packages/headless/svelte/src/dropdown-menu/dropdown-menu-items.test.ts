import { expectNoAxeViolations } from "@kimak/test-utils";
import { fireEvent, render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { tick } from "svelte";
import { describe, expect, it, vi } from "vitest";
import CheckboxExample from "./__fixtures__/checkbox-example.svelte";
import CountedRadioExample from "./__fixtures__/counted-radio-example.svelte";
import GroupsExample from "./__fixtures__/groups-example.svelte";
import IndicatorExample from "./__fixtures__/indicator-example.svelte";
import InlineRadioExample from "./__fixtures__/inline-radio-example.svelte";
import ItemsAxeExample from "./__fixtures__/items-axe-example.svelte";
import KeptCheckboxExample from "./__fixtures__/kept-checkbox-example.svelte";
import KeptRadioExample from "./__fixtures__/kept-radio-example.svelte";
import LabelExample from "./__fixtures__/label-example.svelte";
import LabelToggleExample from "./__fixtures__/label-toggle-example.svelte";
import ListExample from "./__fixtures__/list-example.svelte";
import RadioExample from "./__fixtures__/radio-example.svelte";

const trigger = () => screen.getByText("Actions", { selector: '[data-slot="trigger"]' });
const item = (name: string) => screen.getByRole("menuitem", { name });
const checkbox = (name: string) => screen.getByRole("menuitemcheckbox", { name });
const radio = (name: string) => screen.getByRole("menuitemradio", { name });
/** Waits until a typeahead search has ended, so the next character starts a new one. */
const endSearch = () => new Promise((resolve) => setTimeout(resolve, 520));
const state = () => screen.getByRole("status", { hidden: true });

/** Lets Svelte flush what a change caused, ids from refs included. */
async function settle() {
  for (let round = 0; round < 3; round += 1) {
    await tick();
    await Promise.resolve();
  }
}

describe("DropdownMenu checkbox items", () => {
  it("toggles through onCheckedChange with the next state and keeps the menu open", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(CheckboxExample, { onCheckedChange });
    await settle();
    expect(checkbox("Toolbar")).toHaveAttribute("aria-checked", "false");
    expect(checkbox("Toolbar")).toHaveAttribute("data-state", "unchecked");

    await user.click(checkbox("Toolbar"));
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    expect(checkbox("Toolbar")).toHaveAttribute("aria-checked", "true");
    expect(checkbox("Toolbar")).toHaveAttribute("data-state", "checked");
    expect(screen.getByRole("menu")).toBeInTheDocument();

    await user.click(checkbox("Toolbar"));
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
    expect(checkbox("Toolbar")).toHaveAttribute("aria-checked", "false");
  });

  it("toggles with Enter and Space", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(CheckboxExample, { onCheckedChange });
    await settle();
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    await user.keyboard(" ");
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("turns an indeterminate item on", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(CheckboxExample, { initial: "indeterminate", onCheckedChange });
    await settle();
    expect(checkbox("Toolbar")).toHaveAttribute("aria-checked", "mixed");
    expect(checkbox("Toolbar")).toHaveAttribute("data-state", "indeterminate");
    await user.click(checkbox("Toolbar"));
    expect(onCheckedChange).toHaveBeenCalledExactlyOnceWith(true);
  });

  it("stays as it is when the parent ignores the change", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    // A function binding whose getter never changes: the parent hears the request and keeps its
    // state, which a plain `checked={false}` could not express.
    render(KeptCheckboxExample, { onCheckedChange });
    await settle();
    await user.click(checkbox("Toolbar"));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(checkbox("Toolbar")).toHaveAttribute("aria-checked", "false");
    expect(checkbox("Toolbar")).toHaveAttribute("data-state", "unchecked");
    expect(document.querySelector('[data-slot="item-indicator"]')).toHaveAttribute(
      "data-state",
      "unchecked",
    );
  });

  it("closes the menu when closeOnSelect is set", async () => {
    const user = userEvent.setup();
    render(CheckboxExample, { initial: true, closeOnSelect: true });
    await settle();
    await user.click(checkbox("Toolbar"));
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("does nothing while disabled, and keeps its consumer onclick from running", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const onclick = vi.fn();
    render(CheckboxExample, { disabled: true, onCheckedChange, onclick });
    await settle();
    expect(checkbox("Toolbar")).toHaveAttribute("aria-disabled", "true");
    await user.click(checkbox("Toolbar"));
    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(onclick).not.toHaveBeenCalled();
  });

  it("writes every change back to bind:checked, also on a variable that starts undefined", async () => {
    const user = userEvent.setup();
    render(CheckboxExample, { unset: true });
    await settle();
    expect(state()).toHaveTextContent("undefined");
    await user.click(checkbox("Toolbar"));
    expect(state()).toHaveTextContent("true");
    await user.click(checkbox("Toolbar"));
    expect(state()).toHaveTextContent("false");
  });
});

describe("DropdownMenu radio items", () => {
  it("renders the group as a group of radio items, one checked", async () => {
    render(RadioExample);
    await settle();
    const group = document.querySelector('[data-slot="radio-group"]');
    expect(group).toHaveAttribute("role", "group");
    expect(radio("Small")).toHaveAttribute("aria-checked", "true");
    expect(radio("Small")).toHaveAttribute("data-state", "checked");
    expect(radio("Large")).toHaveAttribute("aria-checked", "false");
    expect(radio("Large")).toHaveAttribute("data-state", "unchecked");
    expect(group).toContainElement(radio("Small"));
  });

  it("reports the value of the item the user activates and keeps the menu open", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(RadioExample, { onValueChange });
    await settle();
    await user.click(radio("Large"));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("large");
    expect(radio("Large")).toHaveAttribute("aria-checked", "true");
    expect(radio("Small")).toHaveAttribute("aria-checked", "false");
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(state()).toHaveTextContent("large");
  });

  it("selects with Enter and Space", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(RadioExample, { onValueChange });
    await settle();
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("large");
    expect(radio("Large")).toHaveFocus();
  });

  it("does not report a click on the item that is already checked", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(RadioExample, { onValueChange });
    await settle();
    await user.click(radio("Small"));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("does nothing while an item is disabled", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(RadioExample, { onValueChange });
    await settle();
    expect(radio("Huge")).toHaveAttribute("aria-disabled", "true");
    await user.click(radio("Huge"));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("stays as it is when the parent ignores the change", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    // A function binding whose getter never changes: see the checkbox item.
    render(KeptRadioExample, { onValueChange });
    await settle();
    await user.click(radio("Large"));
    expect(onValueChange).toHaveBeenCalledWith("large");
    expect(radio("Small")).toHaveAttribute("aria-checked", "true");
    expect(radio("Large")).toHaveAttribute("aria-checked", "false");
  });

  it("checks nothing while the group has no value", async () => {
    render(RadioExample, { unset: true });
    await settle();
    expect(radio("Small")).toHaveAttribute("aria-checked", "false");
  });

  it("writes every change back to bind:value, also on a variable that starts undefined", async () => {
    const user = userEvent.setup();
    render(RadioExample, { unset: true });
    await settle();
    expect(state()).toHaveTextContent("undefined");
    await user.click(radio("Large"));
    expect(state()).toHaveTextContent("large");
    expect(radio("Large")).toHaveAttribute("aria-checked", "true");
  });

  it("reaches radio items when the group's value changes from outside", async () => {
    // `modal: false` keeps the page reachable, and `fireEvent` skips the pointer press that would
    // close the menu as a press outside.
    render(RadioExample, { modal: false });
    await settle();
    await fireEvent.click(screen.getByRole("button", { name: "Large from outside" }));
    expect(radio("Small")).toHaveAttribute("aria-checked", "false");
    expect(radio("Large")).toHaveAttribute("aria-checked", "true");
  });

  it("calls the latest onValueChange although it changes on every render", async () => {
    const user = userEvent.setup();
    const calls: string[] = [];
    render(InlineRadioExample, { calls });
    await settle();
    await user.click(radio("b"));
    await user.click(radio("c"));
    expect(calls).toEqual(["b@0", "c@1"]);
  });

  it("does not re-derive the radio items when the group gets a new onValueChange", async () => {
    const onCompute = vi.fn();
    render(CountedRadioExample, { onCompute });
    await settle();
    expect(onCompute).toHaveBeenCalled();
    onCompute.mockClear();

    // The group hands its items one function that never changes, so a callback of a new identity
    // reaches the group and nothing else.
    await fireEvent.click(screen.getByRole("button", { name: "Replace callback" }));
    await settle();
    expect(onCompute).not.toHaveBeenCalled();
  });
});

describe("DropdownMenu item indicator", () => {
  it("mounts only while its item is checked or indeterminate", async () => {
    const user = userEvent.setup();
    render(IndicatorExample);
    await settle();
    const indicator = () => document.querySelector('[data-slot="item-indicator"]');
    expect(indicator()).toBeNull();
    await user.click(checkbox("Toolbar"));
    expect(indicator()).toHaveAttribute("data-state", "checked");
    expect(indicator()).toHaveAttribute("aria-hidden", "true");
    expect(indicator()?.tagName).toBe("SPAN");
    await user.click(checkbox("Toolbar"));
    expect(indicator()).toBeNull();
    await user.click(item("Mixed"));
    expect(indicator()).toHaveAttribute("data-state", "indeterminate");
  });

  it("stays mounted while unchecked with forceMount", async () => {
    render(CheckboxExample, { forceIndicator: true });
    await settle();
    expect(document.querySelector('[data-slot="item-indicator"]')).toHaveAttribute(
      "data-state",
      "unchecked",
    );
  });

  it("mounts inside a radio item only for the checked one", async () => {
    render(RadioExample);
    await settle();
    expect(radio("Small").querySelector('[data-slot="item-indicator"]')).not.toBeNull();
    expect(radio("Large").querySelector('[data-slot="item-indicator"]')).toBeNull();
  });

  it("renders no anchor node while it is empty, so the recipe's glyph shows", async () => {
    render(RadioExample);
    await settle();
    const indicator = radio("Small").querySelector('[data-slot="item-indicator"]');
    expect(indicator?.childElementCount).toBe(0);
    expect(indicator?.textContent).toBe("");
  });
});

describe("DropdownMenu groups and labels", () => {
  it("labels a group by its label", async () => {
    render(GroupsExample);
    await settle();
    expect(screen.getByRole("group", { name: "Edit" })).toContainElement(item("Copy"));
    expect(screen.getByRole("group", { name: "View" })).toContainElement(item("Zoom"));
  });

  it("does not reference a label that is not rendered", async () => {
    render(LabelToggleExample, { initiallyShown: false });
    await settle();
    expect(document.querySelector('[data-slot="group"]')).not.toHaveAttribute("aria-labelledby");
  });

  it("stops referencing the label when it leaves", async () => {
    const user = userEvent.setup();
    render(LabelToggleExample);
    await settle();
    expect(screen.getByRole("group", { name: "Edit" })).toBeInTheDocument();
    await user.click(item("Hide label"));
    await settle();
    expect(document.querySelector('[data-slot="group"]')).not.toHaveAttribute("aria-labelledby");
  });

  it("renders a label without a group, with an id of its own", async () => {
    render(LabelExample);
    await settle();
    const label = screen.getByText("Account");
    expect(label).toHaveAttribute("data-slot", "label");
    expect(label.id).not.toBe("");
    expect(screen.getByText("Account")).not.toHaveAttribute("role");
    expect(document.querySelector('[data-slot="group"]')).toBeNull();
  });

  it("lets a label outside a group take the id it is given", async () => {
    render(LabelExample, { id: "account-label" });
    await settle();
    expect(screen.getByText("Account")).toHaveAttribute("id", "account-label");
  });

  it("is not an item: the keys skip it and the pointer does not highlight it", async () => {
    const user = userEvent.setup();
    render(LabelExample);
    await settle();
    await user.keyboard("{ArrowDown}");
    expect(item("Profile")).toHaveFocus();
    await user.hover(screen.getByText("Account"));
    expect(item("Profile")).toHaveFocus();
  });

  it("renders the separator with its role and orientation", async () => {
    render(GroupsExample);
    await settle();
    expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "horizontal");
  });
});

describe("DropdownMenu typeahead", () => {
  it("highlights the next item whose text starts with what was typed", async () => {
    const user = userEvent.setup();
    render(ListExample, {
      entries: [
        { label: "Apple" },
        { label: "Banana" },
        { label: "Blueberry" },
        { label: "Bilberry", disabled: true },
        { label: "Cherry" },
      ],
    });
    await settle();
    await user.keyboard("b");
    expect(item("Banana")).toHaveFocus();
    expect(item("Banana")).toHaveAttribute("data-highlighted", "");
    // The same character again steps to the next match; a disabled item is skipped.
    await user.keyboard("b");
    expect(item("Blueberry")).toHaveFocus();
    await endSearch();
    await user.keyboard("c");
    expect(item("Cherry")).toHaveFocus();
  });

  it("extends the search with characters typed in quick succession", async () => {
    const user = userEvent.setup();
    render(ListExample, { entries: [{ label: "Banana" }, { label: "Blueberry" }] });
    await settle();
    await user.keyboard("bl");
    expect(item("Blueberry")).toHaveFocus();
  });

  it("matches textValue instead of the text content", async () => {
    const user = userEvent.setup();
    render(ListExample, {
      entries: [{ label: "★ Share", textValue: "Share" }, { label: "Rename" }],
    });
    await settle();
    await user.keyboard("r");
    expect(item("Rename")).toHaveFocus();
    await endSearch();
    await user.keyboard("s");
    expect(item("★ Share")).toHaveFocus();
  });

  it("does not match the text of a disabled item", async () => {
    const user = userEvent.setup();
    render(ListExample, { entries: [{ label: "Delete", disabled: true }, { label: "Copy" }] });
    await settle();
    await user.keyboard("d");
    expect(screen.getByRole("menu")).toHaveFocus();
  });

  it("also finds checkbox items and radio items", async () => {
    const user = userEvent.setup();
    render(ListExample, {
      entries: [
        { label: "Toolbar", kind: "checkbox" },
        { label: "Small", kind: "radio" },
      ],
    });
    await settle();
    await user.keyboard("s");
    expect(radio("Small")).toHaveFocus();
    await endSearch();
    await user.keyboard("t");
    expect(checkbox("Toolbar")).toHaveFocus();
  });
});

describe("DropdownMenu accessibility of items", () => {
  it("has no axe violations with checkbox items, radio items, groups, and separators", async () => {
    render(ItemsAxeExample);
    await settle();
    expect(trigger()).toBeInTheDocument();
    await expectNoAxeViolations(document.body);
  });
});
