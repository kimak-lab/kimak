import { fireEvent, render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { flushSync } from "svelte";
import { describe, expect, it, vi } from "vitest";
import type { ComboboxService } from "@kimak/core";
import ClearForceExample from "./__fixtures__/clear-force-example.svelte";
import DelegationExample from "./__fixtures__/delegation-example.svelte";
import DisabledItemExample from "./__fixtures__/disabled-item-example.svelte";
import EffectExample from "./__fixtures__/effect-example.svelte";
import Example from "./__fixtures__/example.svelte";
import FormExample from "./__fixtures__/form-example.svelte";
import { hiddenInput, hiddenInputs, input, settle } from "./__fixtures__/helpers.js";
import ServiceExample from "./__fixtures__/service-example.svelte";

const item = (name: string) => screen.getByRole("option", { name });
const options = () => screen.queryAllByRole("option").map((option) => option.textContent?.trim());
const listbox = () => screen.queryByRole("listbox");
const part = (slot: string) =>
  document.querySelector<HTMLElement>(`[data-scope="combobox"][data-slot="${slot}"]`)!;
/** Wraps a programmatic focus, or the next Tab reads stale `tabindex` attributes. */
const focusInput = () => flushSync(() => input().focus());
const liveRegion = () => document.querySelector('[data-scope="kimak"][data-slot="live-region"]');

describe("Combobox interaction", () => {
  describe("typing", () => {
    it("opens the list and narrows it to the options that match the text", async () => {
      const user = userEvent.setup();
      render(Example);
      expect(listbox()).toBeNull();
      await user.type(input(), "c");
      expect(options()).toEqual(["Cherry", "Cranberry"]);
      await user.keyboard("r");
      expect(options()).toEqual(["Cranberry"]);
      await user.keyboard("a");
      expect(options()).toEqual(["Cranberry"]);
      await user.keyboard("{Backspace}{Backspace}");
      expect(input()).toHaveValue("c");
      expect(options()).toEqual(["Cherry", "Cranberry"]);
    });

    it("matches the way the user reads: case and accents do not count", async () => {
      const user = userEvent.setup();
      render(Example, { items: [{ value: "cafe", label: "Café" }] });
      await user.type(input(), "CAFE");
      expect(options()).toEqual(["Café"]);
    });

    it("reports every edit of the text once", async () => {
      const user = userEvent.setup();
      const onInputValueChange = vi.fn();
      render(Example, { onInputValueChange });
      await user.type(input(), "pl");
      expect(onInputValueChange.mock.calls.map((call) => call[0])).toEqual(["p", "pl"]);
    });

    it("keeps focus in the input while it types and the list narrows", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.type(input(), "ch");
      expect(input()).toHaveFocus();
      expect(listbox()).not.toBeNull();
    });

    it("opens with the list showing every option when the list opens without typing", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.type(input(), "pl");
      expect(options()).toEqual(["Apple", "Plum"]);
      await user.keyboard("{Escape}");
      expect(listbox()).toBeNull();
      // Escape put the text back to the selection, which is nothing: the text is gone.
      expect(input()).toHaveValue("");
      await user.click(part("trigger"));
      expect(options()).toEqual(["Apple", "Banana", "Cherry", "Blueberry", "Cranberry", "Plum"]);
    });

    it("shows every option again when the list reopens after a choice", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.type(input(), "plu");
      await user.keyboard("{Enter}");
      expect(input()).toHaveValue("Plum");
      expect(listbox()).toBeNull();
      await user.click(part("trigger"));
      expect(options()).toHaveLength(6);
      expect(item("Plum")).toHaveAttribute("aria-selected", "true");
    });

    it("starts filtering again as soon as the user edits the text of an open list", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: ["plum"] });
      await user.click(part("trigger"));
      expect(options()).toHaveLength(6);
      await user.keyboard("{Backspace}");
      expect(input()).toHaveValue("Plu");
      expect(options()).toEqual(["Plum"]);
    });
  });

  describe("highlight", () => {
    it("highlights the first enabled option while the user types, with autoHighlight", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.type(input(), "an");
      // "Banana" is disabled, so the first enabled option that matches comes first.
      await waitFor(() => expect(item("Cranberry")).toHaveAttribute("data-highlighted", ""));
      expect(input()).toHaveAttribute("aria-activedescendant", item("Cranberry").id);
      expect(document.querySelectorAll("[data-highlighted]")).toHaveLength(1);
    });

    it("moves the highlight back to the first option as the list changes under it", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.type(input(), "c");
      await waitFor(() => expect(item("Cherry")).toHaveAttribute("data-highlighted", ""));
      await user.keyboard("h");
      await waitFor(() => expect(item("Cherry")).toHaveAttribute("data-highlighted", ""));
      await user.keyboard("{Backspace}{Backspace}p");
      await waitFor(() => expect(item("Apple")).toHaveAttribute("data-highlighted", ""));
    });

    it("highlights nothing while the user types, without autoHighlight", async () => {
      const user = userEvent.setup();
      render(Example, { autoHighlight: false });
      await user.type(input(), "ch");
      expect(options()).toEqual(["Cherry"]);
      await settle();
      expect(document.querySelector("[data-highlighted]")).toBeNull();
      expect(input()).not.toHaveAttribute("aria-activedescendant");
    });

    it("lets the arrow keys take over from autoHighlight", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.type(input(), "c");
      await waitFor(() => expect(item("Cherry")).toHaveAttribute("data-highlighted", ""));
      await user.keyboard("{ArrowDown}");
      expect(item("Cranberry")).toHaveAttribute("data-highlighted", "");
      expect(item("Cherry")).not.toHaveAttribute("data-highlighted");
    });

    it("moves aria-activedescendant with the arrow keys while focus stays in the input", async () => {
      const user = userEvent.setup();
      render(Example);
      focusInput();
      await user.keyboard("{ArrowDown}");
      expect(input()).toHaveAttribute("aria-activedescendant", item("Apple").id);
      // The disabled option is skipped.
      await user.keyboard("{ArrowDown}");
      expect(input()).toHaveAttribute("aria-activedescendant", item("Cherry").id);
      await user.keyboard("{ArrowUp}");
      expect(input()).toHaveAttribute("aria-activedescendant", item("Apple").id);
      expect(input()).toHaveFocus();
      expect(item("Apple")).not.toHaveFocus();
    });

    it("wraps from the last option to the first, and not with loopFocus off", async () => {
      const user = userEvent.setup();
      const { unmount } = render(Example);
      focusInput();
      await user.keyboard("{ArrowUp}");
      expect(item("Plum")).toHaveAttribute("data-highlighted", "");
      await user.keyboard("{ArrowDown}");
      expect(item("Apple")).toHaveAttribute("data-highlighted", "");
      unmount();

      render(Example, { loopFocus: false });
      focusInput();
      await user.keyboard("{ArrowUp}");
      expect(item("Plum")).toHaveAttribute("data-highlighted", "");
      await user.keyboard("{ArrowDown}");
      expect(item("Plum")).toHaveAttribute("data-highlighted", "");
    });

    it("highlights the selected option when the list opens, and nothing without one", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: ["cherry"] });
      await user.click(input());
      expect(item("Cherry")).toHaveAttribute("data-highlighted", "");
      await user.keyboard("{Escape}");
    });

    it("highlights with the pointer and takes the highlight away when the pointer leaves", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(part("trigger"));
      await user.hover(item("Cherry"));
      expect(item("Cherry")).toHaveAttribute("data-highlighted", "");
      expect(input()).toHaveAttribute("aria-activedescendant", item("Cherry").id);
      await user.hover(item("Plum"));
      expect(item("Cherry")).not.toHaveAttribute("data-highlighted");
      expect(item("Plum")).toHaveAttribute("data-highlighted", "");
      await user.unhover(item("Plum"));
      expect(document.querySelector("[data-highlighted]")).toBeNull();
      expect(input()).toHaveFocus();
    });

    it("never highlights a disabled option with the pointer", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(part("trigger"));
      await user.hover(item("Banana"));
      expect(item("Banana")).not.toHaveAttribute("data-highlighted");
    });
  });

  describe("choosing", () => {
    it("chooses the highlighted option with Enter, closes the list, and shows its label", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { onValueChange });
      await user.type(input(), "ch");
      await user.keyboard("{Enter}");
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["cherry"]);
      expect(input()).toHaveValue("Cherry");
      expect(hiddenInput()).toHaveValue("cherry");
      expect(listbox()).toBeNull();
      expect(input()).toHaveFocus();
    });

    it("chooses an option with a click, keeping focus in the input", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { onValueChange });
      await user.click(part("trigger"));
      await user.click(item("Blueberry"));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["blueberry"]);
      expect(input()).toHaveValue("Blueberry");
      expect(listbox()).toBeNull();
      expect(input()).toHaveFocus();
    });

    it("does nothing when a disabled option is clicked, and does not run its own onclick", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const onClick = vi.fn();
      render(DisabledItemExample, { onValueChange, onClick });
      await user.click(item("Banana"));
      expect(onValueChange).not.toHaveBeenCalled();
      expect(onClick).not.toHaveBeenCalled();
      expect(listbox()).not.toBeNull();
    });

    it("does not submit a surrounding form when Enter chooses the highlighted option", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      render(FormExample, { onSubmit });
      await user.type(input(), "pl");
      await waitFor(() => expect(item("Apple")).toHaveAttribute("data-highlighted", ""));
      await user.keyboard("{Enter}");
      expect(input()).toHaveValue("Apple");
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it("submits a surrounding form when Enter is pressed with nothing highlighted", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      render(FormExample, { onSubmit, autoHighlight: false });
      await user.type(input(), "pl");
      expect(document.querySelector("[data-highlighted]")).toBeNull();
      await user.keyboard("{Enter}");
      expect(onSubmit).toHaveBeenCalledTimes(1);
      // Nothing was chosen: the text is the user's until the list closes.
      expect(hiddenInput()).toHaveValue("");
    });

    it("submits a surrounding form when Enter is pressed with the list closed", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      render(FormExample, { onSubmit, defaultValue: ["plum"] });
      focusInput();
      await user.keyboard("{Enter}");
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
  });

  describe("closing", () => {
    it("puts the label of the selection back into the input on Escape", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: ["apple"] });
      await user.type(input(), "xyz", { initialSelectionStart: 5, initialSelectionEnd: 5 });
      expect(input()).toHaveValue("Applexyz");
      await user.keyboard("{Escape}");
      expect(input()).toHaveValue("Apple");
      expect(listbox()).toBeNull();
      expect(hiddenInput()).toHaveValue("apple");
    });

    it("empties the text on Escape when nothing is selected", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.type(input(), "xyz");
      await user.keyboard("{Escape}");
      expect(input()).toHaveValue("");
    });

    it("puts the label back when Tab leaves the input", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: ["apple"] });
      await user.type(input(), "xyz", { initialSelectionStart: 5, initialSelectionEnd: 5 });
      await user.tab();
      expect(input()).toHaveValue("Apple");
      expect(listbox()).toBeNull();
      expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
    });

    it("puts the label back when the input loses focus to a press outside", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: ["apple"] });
      await user.type(input(), "xyz", { initialSelectionStart: 5, initialSelectionEnd: 5 });
      await user.click(screen.getByRole("button", { name: "Outside" }));
      expect(input()).toHaveValue("Apple");
      expect(listbox()).toBeNull();
      expect(hiddenInput()).toHaveValue("apple");
    });

    it("puts the label back when focus leaves while the list is closed", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: ["apple"] });
      await user.type(input(), "xyz", { initialSelectionStart: 5, initialSelectionEnd: 5 });
      await user.keyboard("{Escape}");
      await user.type(input(), "q", { initialSelectionStart: 5, initialSelectionEnd: 5 });
      flushSync(() => input().blur());
      expect(input()).toHaveValue("Apple");
    });

    it("clears a single selection when the user empties the text and leaves", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { defaultValue: ["apple"], onValueChange });
      await user.clear(input());
      expect(onValueChange).not.toHaveBeenCalled();
      await user.tab();
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith([]);
      expect(input()).toHaveValue("");
      expect(hiddenInput()).toHaveValue("");
    });

    it("keeps the selection when the user empties the text but stays", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { defaultValue: ["apple"], onValueChange });
      await user.clear(input());
      expect(onValueChange).not.toHaveBeenCalled();
      expect(hiddenInput()).toHaveValue("apple");
    });

    it("closes the list on the first Escape and clears the text and the selection on the second", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { defaultValue: ["apple"], onValueChange });
      focusInput();
      await user.keyboard("{ArrowDown}");
      expect(listbox()).not.toBeNull();
      await user.keyboard("{Escape}");
      expect(listbox()).toBeNull();
      expect(input()).toHaveValue("Apple");
      expect(onValueChange).not.toHaveBeenCalled();
      await user.keyboard("{Escape}");
      expect(input()).toHaveValue("");
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith([]);
      expect(hiddenInput()).toHaveValue("");
      expect(input()).toHaveFocus();
    });

    it("closes on a press outside and not on a press on the control or the list", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(input());
      expect(listbox()).not.toBeNull();
      await user.click(part("control"));
      expect(listbox()).not.toBeNull();
      await user.click(part("content"));
      expect(listbox()).not.toBeNull();
      await user.click(screen.getByRole("button", { name: "Outside" }));
      expect(listbox()).toBeNull();
    });

    it("does not close on Escape with closeOnEscape off", async () => {
      const user = userEvent.setup();
      render(Example, { closeOnEscape: false });
      await user.click(input());
      await user.keyboard("{Escape}");
      expect(listbox()).not.toBeNull();
    });
  });

  describe("multiple", () => {
    it("toggles options, empties the text after each choice, and keeps the list open", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { multiple: true, name: "fruit", onValueChange });
      await user.type(input(), "ch");
      await user.keyboard("{Enter}");
      expect(onValueChange).toHaveBeenLastCalledWith(["cherry"]);
      expect(input()).toHaveValue("");
      expect(listbox()).not.toBeNull();
      expect(options()).toHaveLength(6);
      await user.click(item("Apple"));
      expect(onValueChange).toHaveBeenLastCalledWith(["cherry", "apple"]);
      expect(item("Apple")).toHaveAttribute("aria-selected", "true");
      expect(item("Cherry")).toHaveAttribute("aria-selected", "true");
      await user.click(item("Cherry"));
      expect(onValueChange).toHaveBeenLastCalledWith(["apple"]);
      expect(item("Cherry")).toHaveAttribute("aria-selected", "false");
      expect(input()).toHaveValue("");
      expect(listbox()).not.toBeNull();
    });

    it("submits one hidden input per value, keyed by value", async () => {
      const user = userEvent.setup();
      render(Example, { multiple: true, name: "fruit", defaultValue: ["apple"] });
      expect(hiddenInputs().map((element) => element.getAttribute("name"))).toEqual([
        null,
        "fruit",
      ]);
      await user.click(part("trigger"));
      await user.click(item("Plum"));
      expect(
        hiddenInputs()
          .slice(1)
          .map((element) => element.value),
      ).toEqual(["apple", "plum"]);
    });

    it("removes the last value with Backspace in an empty input, and not while there is text", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, {
        multiple: true,
        name: "fruit",
        defaultValue: ["apple", "cherry"],
        onValueChange,
      });
      focusInput();
      await user.keyboard("p");
      await user.keyboard("{Backspace}");
      expect(onValueChange).not.toHaveBeenCalled();
      await user.keyboard("{Backspace}");
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["apple"]);
      await user.keyboard("{Backspace}");
      expect(onValueChange).toHaveBeenLastCalledWith([]);
      await user.keyboard("{Backspace}");
      expect(onValueChange).toHaveBeenCalledTimes(2);
    });

    it("keeps the input empty when the list closes, because it only holds the search text", async () => {
      const user = userEvent.setup();
      render(Example, { multiple: true, defaultValue: ["apple"] });
      expect(input()).toHaveValue("");
      await user.type(input(), "xyz");
      await user.keyboard("{Escape}");
      expect(input()).toHaveValue("");
    });

    it("closes the list after a choice with closeOnSelect", async () => {
      const user = userEvent.setup();
      render(Example, { multiple: true, closeOnSelect: true });
      await user.click(part("trigger"));
      await user.click(item("Apple"));
      expect(listbox()).toBeNull();
    });

    it("keeps a single combobox's list open after a choice with closeOnSelect off", async () => {
      const user = userEvent.setup();
      render(Example, { closeOnSelect: false });
      await user.click(part("trigger"));
      await user.click(item("Apple"));
      expect(listbox()).not.toBeNull();
      expect(input()).toHaveValue("Apple");
    });
  });

  describe("buttons", () => {
    it("does not take focus from the input when the trigger is pressed", async () => {
      const user = userEvent.setup();
      render(Example);
      focusInput();
      await user.click(part("trigger"));
      expect(input()).toHaveFocus();
      expect(part("trigger")).not.toHaveFocus();
    });

    it("moves focus to the input when the trigger is pressed from elsewhere", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(part("trigger"));
      expect(input()).toHaveFocus();
      expect(listbox()).not.toBeNull();
    });

    it("keeps the buttons out of the tab order", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: ["apple"] });
      focusInput();
      await user.tab();
      expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
    });

    it("clears the text and the selection with the clear button, keeping focus in the input", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { defaultValue: ["apple"], onValueChange });
      expect(part("clear")).not.toBeNull();
      await user.click(part("clear"));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith([]);
      expect(input()).toHaveValue("");
      expect(hiddenInput()).toHaveValue("");
      expect(input()).toHaveFocus();
      expect(part("clear")).toBeNull();
    });

    it("shows the clear button while there is text to clear", async () => {
      const user = userEvent.setup();
      render(Example);
      expect(part("clear")).toBeNull();
      await user.type(input(), "pl");
      expect(part("clear")).not.toBeNull();
      await user.click(part("clear"));
      expect(input()).toHaveValue("");
      expect(part("clear")).toBeNull();
    });

    it("keeps the clear button mounted but hidden with forceMount while there is nothing to clear", async () => {
      const user = userEvent.setup();
      render(ClearForceExample);
      expect(part("clear")).toHaveAttribute("hidden");
      expect(part("clear")).toHaveAttribute("data-state", "closed");
      await user.type(input(), "p");
      expect(part("clear")).not.toHaveAttribute("hidden");
      expect(part("clear")).toHaveAttribute("data-state", "open");
    });
  });

  describe("opening", () => {
    it("opens on a click of the input, and not with openOnClick off", async () => {
      const user = userEvent.setup();
      const { unmount } = render(Example);
      await user.click(input());
      expect(listbox()).not.toBeNull();
      unmount();

      render(Example, { openOnClick: false });
      await user.click(input());
      expect(listbox()).toBeNull();
      expect(input()).toHaveFocus();
      await user.keyboard("{ArrowDown}");
      expect(listbox()).not.toBeNull();
    });

    it("opens when the input receives focus with openOnFocus", async () => {
      const user = userEvent.setup();
      render(Example, { openOnFocus: true });
      focusInput();
      await settle();
      expect(listbox()).not.toBeNull();
      await user.keyboard("{Escape}");
      expect(listbox()).toBeNull();
    });

    it("opens the list with the trigger from an unfocused input, with openOnFocus", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(Example, { openOnFocus: true, onOpenChange });
      expect(input()).not.toHaveFocus();
      await user.click(part("trigger"));
      expect(listbox()).not.toBeNull();
      expect(input()).toHaveFocus();
      expect(onOpenChange.mock.calls).toEqual([[true]]);
    });

    it("closes the list with the trigger, with openOnFocus", async () => {
      const user = userEvent.setup();
      render(Example, { openOnFocus: true });
      await user.click(part("trigger"));
      expect(listbox()).not.toBeNull();
      await user.click(part("trigger"));
      expect(listbox()).toBeNull();
    });

    it("opens the list again with the trigger after Escape closed it, with openOnFocus", async () => {
      const user = userEvent.setup();
      render(Example, { openOnFocus: true });
      focusInput();
      await settle();
      await user.keyboard("{Escape}");
      expect(listbox()).toBeNull();
      await user.click(part("trigger"));
      expect(listbox()).not.toBeNull();
    });

    it("opens the list with a typed character without a click", async () => {
      const user = userEvent.setup();
      render(Example);
      focusInput();
      await user.keyboard("p");
      expect(listbox()).not.toBeNull();
      expect(options()).toEqual(["Apple", "Plum"]);
    });
  });

  describe("disabled and read-only", () => {
    it("does not open, type, or take focus while disabled", async () => {
      const user = userEvent.setup();
      render(Example, { disabled: true });
      await user.click(input());
      await user.click(part("trigger"));
      expect(listbox()).toBeNull();
      expect(input()).not.toHaveFocus();
    });

    it("does not open or change anything while read-only, but stays focusable", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const onInputValueChange = vi.fn();
      render(Example, {
        readOnly: true,
        defaultValue: ["apple"],
        onValueChange,
        onInputValueChange,
      });
      await user.click(input());
      expect(input()).toHaveFocus();
      expect(listbox()).toBeNull();
      await user.keyboard("{ArrowDown}x{Escape}");
      expect(listbox()).toBeNull();
      await user.click(part("trigger"));
      await user.click(part("clear"));
      expect(listbox()).toBeNull();
      expect(onValueChange).not.toHaveBeenCalled();
      expect(onInputValueChange).not.toHaveBeenCalled();
      expect(input()).toHaveValue("Apple");
    });
  });

  describe("empty", () => {
    it("appears when nothing matches the text, and goes when something does", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.type(input(), "zzz");
      await waitFor(() => expect(part("empty")).not.toBeNull());
      expect(part("empty")).toHaveTextContent("No results");
      expect(options()).toEqual([]);
      // The listbox stays rendered, empty, and the message is outside it.
      expect(listbox()).not.toBeNull();
      expect(listbox()?.contains(part("empty"))).toBe(false);
      await user.keyboard("{Backspace}{Backspace}{Backspace}");
      await waitFor(() => expect(part("empty")).toBeNull());
    });

    it("is announced once through the live region when it appears", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.type(input(), "zzz");
      await waitFor(() => expect(liveRegion()).toHaveTextContent("No results"));
    });

    it("is not rendered while the list holds items", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(input());
      expect(part("empty")).toBeNull();
    });
  });

  describe("cleanup", () => {
    it("leaves no inert marks, scroll lock, or portal behind when it unmounts while open", async () => {
      const user = userEvent.setup();
      const { container, unmount } = render(Example);
      await user.type(input(), "pl");
      expect(listbox()).not.toBeNull();
      unmount();
      expect(document.documentElement.style.overflow).toBe("");
      expect(document.querySelector("[inert]")).toBeNull();
      expect(container.innerHTML).toBe("");
      expect(document.body.querySelector("[data-scope='combobox']")).toBeNull();
    });

    it("removes every listener and observer it added when it unmounts while open", async () => {
      const user = userEvent.setup();
      const { unmount } = render(Example);
      const targets = [document, window];
      const adds = targets.map((target) => vi.spyOn(target, "addEventListener"));
      const removes = targets.map((target) => vi.spyOn(target, "removeEventListener"));
      const observe = vi.spyOn(MutationObserver.prototype, "observe");
      const disconnect = vi.spyOn(MutationObserver.prototype, "disconnect");
      await user.click(input());
      await user.keyboard("p");
      await settle();
      expect(adds.flatMap((spy) => spy.mock.calls).length).toBeGreaterThan(0);
      expect(observe).toHaveBeenCalled();
      unmount();
      adds.forEach((add, index) => {
        const removed = removes[index]!.mock.calls.map(([type, listener]) => [type, listener]);
        for (const [type, listener] of add.mock.calls) {
          expect(removed, `${type} listener is removed`).toContainEqual([type, listener]);
        }
      });
      expect(disconnect.mock.calls.length).toBeGreaterThanOrEqual(observe.mock.calls.length);
      for (const spy of [...adds, ...removes]) spy.mockRestore();
      observe.mockRestore();
      disconnect.mockRestore();
    });

    it("leaves no timer behind when it unmounts while open and while the user types", async () => {
      vi.useFakeTimers();
      const pending = new Set<unknown>();
      const { setTimeout: realSet, clearTimeout: realClear } = globalThis;
      // jsdom schedules a zero-delay timer of its own when an element takes focus, so only the
      // timers that have a delay are followed.
      globalThis.setTimeout = ((handler: () => void, delay?: number) => {
        const id = realSet(() => {
          pending.delete(id);
          handler();
        }, delay);
        if (delay) pending.add(id);
        return id;
      }) as typeof setTimeout;
      globalThis.clearTimeout = ((id: Parameters<typeof clearTimeout>[0]) => {
        pending.delete(id);
        realClear(id);
      }) as typeof clearTimeout;
      try {
        const { unmount } = render(Example);
        flushSync(() => input().focus());
        await fireEvent.keyDown(input(), { key: "ArrowDown" });
        await fireEvent.input(input(), { target: { value: "p" } });
        await vi.advanceTimersByTimeAsync(0);
        expect(listbox()).not.toBeNull();
        unmount();
        expect(pending.size).toBe(0);
      } finally {
        globalThis.setTimeout = realSet;
        globalThis.clearTimeout = realClear;
        vi.useRealTimers();
      }
    });

    it("stops listening for a press outside once it closed", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(Example, { onOpenChange });
      await user.click(input());
      await user.keyboard("{Escape}");
      onOpenChange.mockClear();
      await user.click(screen.getByRole("button", { name: "Outside" }));
      await user.keyboard("{Escape}");
      expect(onOpenChange).not.toHaveBeenCalled();
    });
  });
});

describe("Combobox event delegation", () => {
  // Svelte delegates `input`, `keydown`, `click`, `pointerdown`, `mousedown`, and `pointermove`
  // to the root. The machine's handlers read `currentTarget` (the input, the control, the buttons,
  // and the items by their `data-value`), so the element a handler was written on must be what
  // `currentTarget` reads.
  it("passes the element a handler was written on as currentTarget", async () => {
    const user = userEvent.setup();
    const seen = new Map<string, EventTarget | null>();
    render(DelegationExample, {
      onEvent: (name: string, event: Event) => seen.set(name, event.currentTarget),
    });
    await settle();

    await user.type(input(), "p");
    expect(seen.get("input:focus")).toBe(input());
    expect(seen.get("input:input")).toBe(input());
    expect(seen.get("input:keydown")).toBe(input());
    await user.click(input());
    expect(seen.get("input:click")).toBe(input());
    expect(seen.get("control:pointerdown")).toBe(part("control"));
    expect(seen.get("control:mousedown")).toBe(part("control"));

    await user.click(part("trigger"));
    expect(seen.get("trigger:pointerdown")).toBe(part("trigger"));
    expect(seen.get("trigger:click")).toBe(part("trigger"));
    // A canceled `pointerdown` leaves out the mouse events that follow it, so send this one.
    await fireEvent.mouseDown(part("trigger"));
    expect(seen.get("trigger:mousedown")).toBe(part("trigger"));
    expect(seen.get("control:pointerdown")).toBe(part("control"));

    await user.click(part("trigger"));
    await user.keyboard("{ArrowDown}");
    await user.hover(item("Apple"));
    expect(seen.get("apple:pointermove")).toBe(item("Apple"));
    await user.hover(item("Plum"));
    expect(seen.get("apple:pointerleave")).toBe(item("Apple"));
    await user.pointer({ target: part("content"), keys: "[MouseLeft>]" });
    expect(seen.get("content:pointerdown")).toBe(part("content"));
    const apple = item("Apple");
    await user.click(apple);
    expect(seen.get("apple:click")).toBe(apple);
    await user.click(part("clear"));
    expect(seen.get("clear:click")).toBe(part("clear"));
    expect(seen.get("clear:pointerdown")).toBe(part("clear"));
  });

  it("highlights the item the pointer moves over and selects the item that was clicked", async () => {
    const user = userEvent.setup();
    render(DelegationExample, { onEvent: () => {} });
    await settle();
    await user.click(part("trigger"));
    await user.hover(item("Plum"));
    // The machine's own handlers found their item in `data-value` of `currentTarget`.
    expect(item("Plum")).toHaveAttribute("data-highlighted", "");
    expect(item("Apple")).not.toHaveAttribute("data-highlighted");
    await user.click(item("Plum"));
    expect(listbox()).toBeNull();
    await waitFor(() => expect(hiddenInput()).toHaveValue("plum"));
    expect(input()).toHaveValue("Plum");
  });

  it("selects the highlighted item with Enter, through the input's key handler", async () => {
    const user = userEvent.setup();
    render(DelegationExample, { onEvent: () => {} });
    await settle();
    await user.type(input(), "p");
    // The list holds fixed elements, so typing highlights the first one; the arrow key moves on.
    await waitFor(() => expect(item("Apple")).toHaveAttribute("data-highlighted", ""));
    await user.keyboard("{ArrowDown}{Enter}");
    expect(listbox()).toBeNull();
    await waitFor(() => expect(hiddenInput()).toHaveValue("plum"));
  });

  it("keeps focus in the input when a press lands on the control, a button, or the list", async () => {
    const user = userEvent.setup();
    render(DelegationExample, { onEvent: () => {} });
    await settle();
    focusInput();
    await user.click(part("control"));
    expect(input()).toHaveFocus();
    await user.click(part("trigger"));
    expect(input()).toHaveFocus();
    await user.click(part("content"));
    expect(input()).toHaveFocus();
  });
});

describe("Combobox effects of other components", () => {
  it("does not make an effect that sends events to the combobox depend on it", async () => {
    const user = userEvent.setup();
    const onRun = vi.fn();
    // The machine tells its subscribers while the sender's effect runs: core reads the snapshot
    // there. That read must not subscribe the effect to the combobox.
    render(EffectExample, { onRun });
    await settle();
    expect(listbox()).not.toBeNull();
    expect(onRun).toHaveBeenCalledTimes(1);

    focusInput();
    await user.keyboard("{ArrowDown}{Escape}");
    await settle();
    expect(listbox()).toBeNull();
    expect(onRun).toHaveBeenCalledTimes(1);
  });

  it("gives the parts one service object per combobox", async () => {
    let root: ComboboxService | undefined;
    let inner: ComboboxService | undefined;
    let other: ComboboxService | undefined;
    render(ServiceExample, {
      onService: (next: ComboboxService) => (root = next),
      onInnerService: (next: ComboboxService) => (inner = next),
      onOtherService: (next: ComboboxService) => (other = next),
    });
    await settle();
    expect(root).toBeDefined();
    expect(inner).toBe(root);
    expect(other).not.toBe(root);
    expect(root?.refs.input).toBe(document.querySelector('[aria-label="Fruit"]'));
    expect(root?.refs.hiddenInput).toBe(hiddenInputs()[0]);
    expect(root?.refs.input).not.toBe(other?.refs.input);
  });
});

describe("Combobox remounting", () => {
  it("opens, navigates, chooses, and cleans up, mounted twice in a row", async () => {
    const user = userEvent.setup();
    for (let round = 0; round < 2; round += 1) {
      const onValueChange = vi.fn();
      const { unmount } = render(Example, { name: "fruit", onValueChange });
      focusInput();
      await user.keyboard("{ArrowDown}");
      expect(item("Apple")).toHaveAttribute("data-highlighted", "");
      await user.keyboard("{ArrowDown}{Enter}");
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["cherry"]);
      expect(listbox()).toBeNull();
      expect(input()).toHaveFocus();
      await waitFor(() => expect(hiddenInput()).toHaveValue("cherry"));
      expect(document.documentElement.style.overflow).toBe("");
      await user.click(input());
      unmount();
      expect(document.documentElement.style.overflow).toBe("");
      expect(document.querySelector("[inert]")).toBeNull();
    }
  });
});
