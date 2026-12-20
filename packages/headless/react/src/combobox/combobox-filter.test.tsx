import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { createComboboxFilter, type ComboboxItemData } from "@kimak/core";
import { Example, fruitItems, input, Option } from "./__fixtures__/example.js";
import {
  ComboboxContent,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemText,
  ComboboxLabel,
  ComboboxList,
  ComboboxPortal,
  ComboboxPositioner,
  ComboboxRoot,
  useComboboxItems,
  type ComboboxItemFilter,
} from "./index.js";

const options = () => screen.queryAllByRole("option").map((option) => option.textContent);
const part = (slot: string) =>
  document.querySelector<HTMLElement>(`[data-scope="combobox"][data-slot="${slot}"]`)!;

const startsWith = createComboboxFilter().startsWith;

/** The options laid out by the consumer from `useComboboxItems`: the berries in a group. */
function Groups({
  filter,
  onItems,
}: {
  filter?: ComboboxItemFilter | null;
  onItems?: (items: readonly ComboboxItemData[]) => void;
}): ReactNode {
  const visible = useComboboxItems(filter);
  onItems?.(visible);
  const berries = visible.filter((entry) => entry.label.endsWith("berry"));
  const others = visible.filter((entry) => !entry.label.endsWith("berry"));
  return (
    <>
      {others.map((entry) => (
        <Option key={entry.value} value={entry.value} disabled={entry.disabled}>
          {entry.label}
        </Option>
      ))}
      {berries.length > 0 ? (
        <ComboboxGroup>
          <ComboboxLabel>Berries</ComboboxLabel>
          {berries.map((entry) => (
            <Option key={entry.value} value={entry.value}>
              {entry.label}
            </Option>
          ))}
        </ComboboxGroup>
      ) : null}
    </>
  );
}

/** A combobox whose list is laid out by the consumer from `useComboboxItems`. */
function HookList({
  filter,
  onItems,
  items = fruitItems,
}: {
  filter?: ComboboxItemFilter | null;
  onItems?: (items: readonly ComboboxItemData[]) => void;
  items?: ReadonlyArray<ComboboxItemData>;
}) {
  return (
    <ComboboxRoot id="fruit" items={items}>
      <ComboboxInput aria-label="Fruit" />
      <ComboboxPortal>
        <ComboboxPositioner>
          <ComboboxContent>
            <ComboboxList aria-label="Fruits">
              <Groups filter={filter} onItems={onItems} />
            </ComboboxList>
          </ComboboxContent>
        </ComboboxPositioner>
      </ComboboxPortal>
    </ComboboxRoot>
  );
}

describe("Combobox filtering", () => {
  describe("the item renderer of the list", () => {
    it("renders every option of items while the list was opened without typing", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await user.click(part("trigger"));
      expect(options()).toEqual(["Apple", "Banana", "Cherry", "Blueberry", "Cranberry", "Plum"]);
    });

    it("renders the options that match the text while the user types, in the order of items", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await user.type(input(), "e");
      expect(options()).toEqual(["Apple", "Cherry", "Blueberry", "Cranberry"]);
    });

    it("passes the position among the visible options as the index", async () => {
      const user = userEvent.setup();
      render(
        <ComboboxRoot id="fruit" items={fruitItems}>
          <ComboboxInput aria-label="Fruit" />
          <ComboboxPortal>
            <ComboboxPositioner>
              <ComboboxContent>
                <ComboboxList aria-label="Fruits">
                  {(entry, index) => (
                    <ComboboxItem value={entry.value} data-index={index}>
                      <ComboboxItemText>{entry.label}</ComboboxItemText>
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </ComboboxPositioner>
          </ComboboxPortal>
        </ComboboxRoot>,
      );
      const indexes = () =>
        screen.getAllByRole("option").map((option) => [option.textContent, option.dataset.index]);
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
      render(
        <ComboboxRoot id="fruit">
          <ComboboxInput aria-label="Fruit" />
          <ComboboxPortal>
            <ComboboxPositioner>
              <ComboboxContent>
                <ComboboxList aria-label="Fruits">{() => <p>never</p>}</ComboboxList>
              </ComboboxContent>
            </ComboboxPositioner>
          </ComboboxPortal>
        </ComboboxRoot>,
      );
      await user.click(input());
      expect(screen.getByRole("listbox")).toBeEmptyDOMElement();
    });

    it("renders elements as they are, and leaves the filtering to the consumer", async () => {
      const user = userEvent.setup();
      render(<Example layout="elements" />);
      await user.type(input(), "zzz");
      expect(options()).toEqual(["Apple", "Banana", "Cherry", "Blueberry", "Cranberry", "Plum"]);
    });

    it("keeps a list of elements from following the text", async () => {
      const user = userEvent.setup();
      let renders = 0;
      function Probe() {
        renders += 1;
        return null;
      }
      render(
        <ComboboxRoot id="fruit" items={fruitItems}>
          <ComboboxInput aria-label="Fruit" />
          <ComboboxPortal>
            <ComboboxPositioner>
              <ComboboxContent>
                <ComboboxList aria-label="Fruits">
                  <Probe />
                </ComboboxList>
              </ComboboxContent>
            </ComboboxPositioner>
          </ComboboxPortal>
        </ComboboxRoot>,
      );
      await user.click(input());
      const before = renders;
      await user.keyboard("abc");
      expect(renders).toBe(before);
    });

    it("narrows with the matcher of the filter prop", async () => {
      const user = userEvent.setup();
      render(<Example filter={startsWith} />);
      await user.type(input(), "c");
      expect(options()).toEqual(["Cherry", "Cranberry"]);
      await user.clear(input());
      await user.type(input(), "e");
      expect(options()).toEqual([]);
    });

    it("narrows with a custom matcher that gets the label and the text", async () => {
      const user = userEvent.setup();
      const filter = vi.fn((label: string, query: string) => label.length === query.length);
      render(<Example filter={filter} />);
      await user.type(input(), "ab");
      expect(filter).toHaveBeenCalledWith("Apple", "ab");
      expect(options()).toEqual([]);
      await user.clear(input());
      await user.type(input(), "plumb");
      expect(options()).toEqual(["Apple"]);
    });

    it("renders every option always with filter null, for items a server already narrowed", async () => {
      const user = userEvent.setup();
      render(<Example filter={null} />);
      await user.type(input(), "zzz");
      expect(options()).toHaveLength(6);
      expect(part("empty")).toBeNull();
    });

    it("follows a new items array, as a server answer gives it", async () => {
      const user = userEvent.setup();
      function Remote() {
        const [items, setItems] = useState<ReadonlyArray<ComboboxItemData>>(fruitItems);
        return (
          <>
            <button type="button" onClick={() => setItems([{ value: "kiwi", label: "Kiwi" }])}>
              Answer
            </button>
            <Example items={items} filter={null} />
          </>
        );
      }
      render(<Remote />);
      await user.type(input(), "k");
      expect(options()).toHaveLength(6);
      // Not a pointer press: a press outside the combobox would close the list.
      fireEvent.click(screen.getByRole("button", { name: "Answer" }));
      await waitFor(() => expect(options()).toEqual(["Kiwi"]));
      await waitFor(() =>
        expect(document.querySelector("[data-highlighted]")).toHaveTextContent("Kiwi"),
      );
    });

    it("shows the empty part when the text matches nothing, and hides it again after a choice", async () => {
      const user = userEvent.setup();
      render(<Example />);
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
      render(<HookList onItems={(items) => seen.push(items)} />);
      await user.click(input());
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
      render(<HookList />);
      await user.click(part("input"));
      const group = screen.getByRole("group", { name: "Berries" });
      expect(group).toContainElement(screen.getByRole("option", { name: "Blueberry" }));
      expect(group).not.toContainElement(screen.getByRole("option", { name: "Plum" }));
    });

    it("returns the array of items itself when the list was opened without typing", async () => {
      const user = userEvent.setup();
      const seen: Array<readonly ComboboxItemData[]> = [];
      render(<HookList onItems={(items) => seen.push(items)} />);
      await user.click(part("input"));
      expect(seen.length).toBeGreaterThan(0);
      expect(seen.every((items) => items === fruitItems)).toBe(true);
    });

    it("keeps the same array while what it is made of does not change", async () => {
      const user = userEvent.setup();
      const seen: Array<readonly ComboboxItemData[]> = [];
      function Harness() {
        const [count, setCount] = useState(0);
        return (
          <>
            <button type="button" onClick={() => setCount(count + 1)}>
              Render {count}
            </button>
            <HookList onItems={(items) => seen.push(items)} filter={stableFilter} />
          </>
        );
      }
      render(<Harness />);
      await user.type(input(), "pl");
      const typed = seen.at(-1);
      expect(typed?.map((entry) => entry.value)).toEqual(["apple", "plum"]);
      const renders = seen.length;
      fireEvent.click(screen.getByRole("button", { name: /Render/ }));
      fireEvent.click(screen.getByRole("button", { name: /Render/ }));
      expect(seen.length).toBeGreaterThan(renders);
      expect(new Set(seen.slice(renders))).toEqual(new Set([typed]));
    });

    it("keeps the same array for a keystroke that leaves the same options visible", async () => {
      const user = userEvent.setup();
      const seen: Array<readonly ComboboxItemData[]> = [];
      render(<HookList onItems={(items) => seen.push(items)} />);
      await user.type(input(), "plu");
      const first = seen.at(-1);
      await user.keyboard("m");
      expect(seen.at(-1)).toBe(first);
      expect(first?.map((entry) => entry.value)).toEqual(["plum"]);
    });

    it("does not re-render the consumer for a keystroke that leaves the same options visible", async () => {
      const user = userEvent.setup();
      const onItems = vi.fn();
      render(<HookList onItems={onItems} />);
      await user.type(input(), "plu");
      onItems.mockClear();
      await user.keyboard("m");
      expect(onItems).not.toHaveBeenCalled();
    });

    it("does not re-render the consumer when the highlight moves", async () => {
      const user = userEvent.setup();
      const onItems = vi.fn();
      render(<HookList onItems={onItems} />);
      await user.click(input());
      onItems.mockClear();
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowUp}");
      expect(onItems).not.toHaveBeenCalled();
    });

    it("uses the matcher it is given, and null shows every option", async () => {
      const user = userEvent.setup();
      const { unmount } = render(<HookList filter={startsWith} />);
      await user.type(input(), "c");
      expect(options()).toEqual(["Cherry", "Cranberry"]);
      unmount();

      render(<HookList filter={null} />);
      await user.type(input(), "zzz");
      expect(options()).toHaveLength(6);
    });

    it("returns an empty array without items", () => {
      const seen: Array<readonly ComboboxItemData[]> = [];
      function Capture() {
        seen.push(useComboboxItems());
        return null;
      }
      render(
        <ComboboxRoot>
          <Capture />
        </ComboboxRoot>,
      );
      expect(seen.at(-1)).toEqual([]);
    });

    it("throws outside a root", () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      function Capture() {
        useComboboxItems();
        return null;
      }
      expect(() => render(<Capture />)).toThrow(
        "[kimak] Combobox parts must be wrapped in ComboboxRoot",
      );
      vi.restoreAllMocks();
    });

    it("follows a controlled inputValue", async () => {
      const seen: Array<readonly ComboboxItemData[]> = [];
      const Controlled = ({ text }: { text: string }) => (
        <ComboboxRoot id="fruit" items={fruitItems} inputValue={text} defaultOpen>
          <ComboboxInput aria-label="Fruit" />
          <Capture onItems={(items) => seen.push(items)} />
        </ComboboxRoot>
      );
      function Capture({ onItems }: { onItems: (items: readonly ComboboxItemData[]) => void }) {
        onItems(useComboboxItems());
        return null;
      }
      const { rerender } = render(<Controlled text="" />);
      // Not filtering until the user types: a text given from outside shows everything.
      expect(seen.at(-1)).toBe(fruitItems);
      await act(async () => rerender(<Controlled text="plum" />));
      expect(seen.at(-1)).toBe(fruitItems);
    });
  });
});

const stableFilter = createComboboxFilter().contains;
