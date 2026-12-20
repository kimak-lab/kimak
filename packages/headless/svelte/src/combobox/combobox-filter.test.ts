import { createComboboxFilter, type ComboboxItemData } from "@kimak/core";
import { fireEvent, render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ElementsProbeExample from "./__fixtures__/elements-probe-example.svelte";
import Example from "./__fixtures__/example.svelte";
import { fruitItems, input, settle } from "./__fixtures__/helpers.js";
import HookList from "./__fixtures__/hook-list.svelte";
import IndexExample from "./__fixtures__/index-example.svelte";
import ItemsCaptureExample from "./__fixtures__/items-capture-example.svelte";
import ItemsOrphan from "./__fixtures__/items-orphan.svelte";
import NoItemsExample from "./__fixtures__/no-items-example.svelte";
import RemoteExample from "./__fixtures__/remote-example.svelte";

const options = () => screen.queryAllByRole("option").map((option) => option.textContent?.trim());
const part = (slot: string) =>
  document.querySelector<HTMLElement>(`[data-scope="combobox"][data-slot="${slot}"]`)!;

const startsWith = createComboboxFilter().startsWith;
const stableFilter = createComboboxFilter().contains;

describe("Combobox filtering", () => {
  describe("the item snippet of the list", () => {
    it("renders every option of items while the list was opened without typing", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(part("trigger"));
      expect(options()).toEqual(["Apple", "Banana", "Cherry", "Blueberry", "Cranberry", "Plum"]);
    });

    it("renders the options that match the text while the user types, in the order of items", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.type(input(), "e");
      expect(options()).toEqual(["Apple", "Cherry", "Blueberry", "Cranberry"]);
    });

    it("passes the position among the visible options as the index", async () => {
      const user = userEvent.setup();
      render(IndexExample);
      const indexes = () =>
        screen
          .getAllByRole("option")
          .map((option) => [option.textContent, (option as HTMLElement).dataset.index]);
      await user.type(input(), "e");
      expect(indexes()).toEqual([
        ["Apple", "0"],
        ["Cherry", "1"],
        ["Blueberry", "2"],
        ["Cranberry", "3"],
      ]);
      // Apple and Cherry stay and move up: the index follows the visible list.
      await user.keyboard("r");
      expect(indexes()).toEqual([
        ["Cherry", "0"],
        ["Blueberry", "1"],
        ["Cranberry", "2"],
      ]);
    });

    it("renders nothing without items on the root, and keeps the list rendered", async () => {
      const user = userEvent.setup();
      render(NoItemsExample);
      await user.click(input());
      // Not `toBeEmptyDOMElement()`: jsdom counts the anchor Svelte leaves behind.
      expect(screen.getByRole("listbox").childElementCount).toBe(0);
      expect(screen.getByRole("listbox").textContent).toBe("");
    });

    it("renders elements as they are, and leaves the filtering to the consumer", async () => {
      const user = userEvent.setup();
      render(Example, { layout: "elements" });
      await user.type(input(), "zzz");
      expect(options()).toEqual(["Apple", "Banana", "Cherry", "Blueberry", "Cranberry", "Plum"]);
    });

    it("keeps a list of elements from following the text", async () => {
      const user = userEvent.setup();
      const onCompute = vi.fn();
      const onMount = vi.fn();
      render(ElementsProbeExample, { onCompute, onMount });
      await user.click(input());
      await settle();
      const derivations = onCompute.mock.calls.length;
      expect(onMount).toHaveBeenCalledTimes(1);
      await user.keyboard("abc");
      await settle();
      // Neither the list's props nor its children derived again, and the child stayed mounted.
      expect(onCompute.mock.calls.length).toBe(derivations);
      expect(onMount).toHaveBeenCalledTimes(1);
    });

    it("narrows with the matcher of the filter prop", async () => {
      const user = userEvent.setup();
      render(Example, { filter: startsWith });
      await user.type(input(), "c");
      expect(options()).toEqual(["Cherry", "Cranberry"]);
      await user.clear(input());
      await user.type(input(), "e");
      expect(options()).toEqual([]);
    });

    it("narrows with a custom matcher that gets the label and the text", async () => {
      const user = userEvent.setup();
      const filter = vi.fn((label: string, query: string) => label.length === query.length);
      render(Example, { filter });
      await user.type(input(), "ab");
      expect(filter).toHaveBeenCalledWith("Apple", "ab");
      expect(options()).toEqual([]);
      await user.clear(input());
      await user.type(input(), "plumb");
      expect(options()).toEqual(["Apple"]);
    });

    it("renders every option always with filter null, for items a server already narrowed", async () => {
      const user = userEvent.setup();
      render(Example, { filter: null });
      await user.type(input(), "zzz");
      expect(options()).toHaveLength(6);
      expect(part("empty")).toBeNull();
    });

    it("tells an absent filter from null: the default matcher narrows, null does not", async () => {
      const user = userEvent.setup();
      const { unmount } = render(Example, { filter: undefined });
      await user.type(input(), "zzz");
      expect(options()).toEqual([]);
      unmount();

      render(Example, { filter: null });
      await user.type(input(), "zzz");
      expect(options()).toHaveLength(6);
    });

    it("follows a new items array, as a server answer gives it", async () => {
      const user = userEvent.setup();
      render(RemoteExample);
      await user.type(input(), "k");
      expect(options()).toHaveLength(6);
      // Not a pointer press: a press outside the combobox would close the list.
      await fireEvent.click(screen.getByRole("button", { name: "Answer" }));
      await waitFor(() => expect(options()).toEqual(["Kiwi"]));
      await waitFor(() =>
        expect(document.querySelector("[data-highlighted]")).toHaveTextContent("Kiwi"),
      );
    });

    it("shows the empty part when the text matches nothing, and hides it again after a choice", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.type(input(), "zzz");
      await waitFor(() => expect(part("empty")).not.toBeNull());
      await user.clear(input());
      await user.type(input(), "plu");
      await waitFor(() => expect(part("empty")).toBeNull());
      await user.keyboard("{Enter}");
      expect(options()).toEqual([]);
    });
  });

  describe("useComboboxItems", () => {
    it("returns all of items while not filtering, and the matching ones while typing", async () => {
      const user = userEvent.setup();
      const seen: Array<readonly ComboboxItemData[]> = [];
      render(HookList, { onItems: (items: readonly ComboboxItemData[]) => seen.push(items) });
      await user.click(input());
      await settle();
      expect(seen.at(-1)).toBe(fruitItems);
      await user.type(input(), "berry");
      await waitFor(() =>
        expect(seen.at(-1)?.map((entry) => entry.value)).toEqual(["blueberry", "cranberry"]),
      );
      expect(options()).toEqual(["Blueberry", "Cranberry"]);
      expect(screen.getByRole("group", { name: "Berries" })).toBeInTheDocument();
    });

    it("lets the consumer lay the list out, groups included", async () => {
      const user = userEvent.setup();
      render(HookList);
      await user.click(part("input"));
      await settle();
      const group = screen.getByRole("group", { name: "Berries" });
      expect(group).toContainElement(screen.getByRole("option", { name: "Blueberry" }));
      expect(group).not.toContainElement(screen.getByRole("option", { name: "Plum" }));
    });

    it("returns the array of items itself when the list was opened without typing", async () => {
      const user = userEvent.setup();
      const seen: Array<readonly ComboboxItemData[]> = [];
      render(HookList, { onItems: (items: readonly ComboboxItemData[]) => seen.push(items) });
      await user.click(part("input"));
      await settle();
      expect(seen.length).toBeGreaterThan(0);
      expect(seen.every((items) => items === fruitItems)).toBe(true);
    });

    it("keeps the same array while what it is made of does not change", async () => {
      const user = userEvent.setup();
      const seen: Array<readonly ComboboxItemData[]> = [];
      const view = render(HookList, {
        onItems: (items: readonly ComboboxItemData[]) => seen.push(items),
        filter: stableFilter,
        count: 0,
      });
      await user.type(input(), "pl");
      await settle();
      const typed = seen.at(-1);
      expect(typed?.map((entry) => entry.value)).toEqual(["apple", "plum"]);
      const renders = seen.length;
      await view.rerender({ count: 1 });
      await view.rerender({ count: 2 });
      await settle();
      expect(seen.length).toBeGreaterThan(renders);
      expect(new Set(seen.slice(renders))).toEqual(new Set([typed]));
    });

    it("keeps the same array for a keystroke that leaves the same options visible", async () => {
      const user = userEvent.setup();
      const seen: Array<readonly ComboboxItemData[]> = [];
      render(HookList, { onItems: (items: readonly ComboboxItemData[]) => seen.push(items) });
      await user.type(input(), "plu");
      await settle();
      const first = seen.at(-1);
      await user.keyboard("m");
      await settle();
      expect(seen.at(-1)).toBe(first);
      expect(first?.map((entry) => entry.value)).toEqual(["plum"]);
    });

    it("does not re-render the consumer for a keystroke that leaves the same options visible", async () => {
      const user = userEvent.setup();
      const onItems = vi.fn();
      render(HookList, { onItems });
      await user.type(input(), "plu");
      await settle();
      onItems.mockClear();
      await user.keyboard("m");
      await settle();
      expect(onItems).not.toHaveBeenCalled();
    });

    it("does not re-render the consumer when the highlight moves", async () => {
      const user = userEvent.setup();
      const onItems = vi.fn();
      render(HookList, { onItems });
      await user.click(input());
      await settle();
      onItems.mockClear();
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowUp}");
      await settle();
      expect(onItems).not.toHaveBeenCalled();
    });

    it("uses the matcher it is given, and null shows every option", async () => {
      const user = userEvent.setup();
      const { unmount } = render(HookList, { filter: startsWith });
      await user.type(input(), "c");
      expect(options()).toEqual(["Cherry", "Cranberry"]);
      unmount();

      render(HookList, { filter: null });
      await user.type(input(), "zzz");
      expect(options()).toHaveLength(6);
    });

    it("returns an empty array without items", async () => {
      const seen: Array<readonly ComboboxItemData[]> = [];
      render(ItemsCaptureExample, {
        onItems: (items: readonly ComboboxItemData[]) => seen.push(items),
      });
      await settle();
      expect(seen.at(-1)).toEqual([]);
    });

    it("throws outside a root", () => {
      expect(() => render(ItemsOrphan)).toThrow(
        "[kimak] Combobox parts must be wrapped in ComboboxRoot",
      );
    });

    it("follows a controlled inputValue", async () => {
      const seen: Array<readonly ComboboxItemData[]> = [];
      const view = render(ItemsCaptureExample, {
        onItems: (items: readonly ComboboxItemData[]) => seen.push(items),
        withItems: true,
        text: "",
      });
      await settle();
      // Not filtering until the user types: a text given from outside shows everything.
      expect(seen.at(-1)).toBe(fruitItems);
      await view.rerender({ text: "plum" });
      await settle();
      expect(seen.at(-1)).toBe(fruitItems);
    });
  });
});
