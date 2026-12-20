import { createComboboxFilter, type ComboboxItemData } from "@kimak/core";
import userEvent from "@testing-library/user-event";
import { mount } from "@vue/test-utils";
import { defineComponent, h, ref, shallowRef, type PropType, type VNodeChild } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getAllByRole,
  getButton,
  getByRole,
  renderInto,
  renderTree,
  settle,
  unmountAll,
} from "../dropdown-menu/__fixtures__/queries.js";
import { Example, Option, fruitItems, input } from "./__fixtures__/example.js";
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

const options = () => getAllByRole("option").map((option) => option.textContent);
const part = (slot: string) =>
  document.querySelector<HTMLElement>(`[data-scope="combobox"][data-slot="${slot}"]`)!;

const startsWith = createComboboxFilter().startsWith;
const stableFilter = createComboboxFilter().contains;

/** The options laid out by the consumer from `useComboboxItems`: the berries in a group. */
const Groups = defineComponent({
  name: "ComboboxGroups",
  props: {
    filter: {
      type: Function as unknown as PropType<ComboboxItemFilter | null>,
      default: undefined,
    },
    onItems: Function as PropType<(items: readonly ComboboxItemData[]) => void>,
  },
  setup(props) {
    const getItems = useComboboxItems(props.filter);
    return (): VNodeChild => {
      const visible = getItems();
      props.onItems?.(visible);
      const berries = visible.filter((entry) => entry.label.endsWith("berry"));
      const others = visible.filter((entry) => !entry.label.endsWith("berry"));
      return [
        ...others.map((entry) =>
          Option(entry.value, entry.label, "disabled" in entry && Boolean(entry.disabled)),
        ),
        berries.length > 0
          ? h(ComboboxGroup, null, () => [
              h(ComboboxLabel, null, () => "Berries"),
              ...berries.map((entry) => Option(entry.value, entry.label)),
            ])
          : null,
      ];
    };
  },
});

/** A combobox whose list is laid out by the consumer from `useComboboxItems`. */
const HookList = defineComponent({
  name: "ComboboxHookList",
  props: {
    filter: {
      type: Function as unknown as PropType<ComboboxItemFilter | null>,
      default: undefined,
    },
    onItems: Function as PropType<(items: readonly ComboboxItemData[]) => void>,
    items: { type: Array as PropType<ReadonlyArray<ComboboxItemData>>, default: () => fruitItems },
  },
  setup(props) {
    return () =>
      h(ComboboxRoot, { id: "fruit", items: props.items }, () => [
        h(ComboboxInput, { "aria-label": "Fruit" }),
        h(ComboboxPortal, null, () =>
          h(ComboboxPositioner, null, () =>
            h(ComboboxContent, null, () =>
              h(ComboboxList, { "aria-label": "Fruits" }, () =>
                h(Groups, { filter: props.filter, onItems: props.onItems }),
              ),
            ),
          ),
        ),
      ]);
  },
});

/** A combobox around a list that renders its options with the `item` slot. */
function itemSlotTree(
  list: Record<string, unknown>,
  slots: { item?: (props: { item: ComboboxItemData; index: number }) => VNodeChild } & Record<
    string,
    unknown
  >,
  root: Record<string, unknown> = { items: fruitItems },
) {
  return renderTree(() =>
    h(ComboboxRoot, { id: "fruit", ...root }, () => [
      h(ComboboxInput, { "aria-label": "Fruit" }),
      h(ComboboxPortal, null, () =>
        h(ComboboxPositioner, null, () =>
          h(ComboboxContent, null, () =>
            h(ComboboxList, { "aria-label": "Fruits", ...list }, slots as never),
          ),
        ),
      ),
    ]),
  );
}

afterEach(() => {
  unmountAll();
  vi.restoreAllMocks();
});

describe("Combobox filtering", () => {
  describe("the item slot of the list", () => {
    it("renders every option of items while the list was opened without typing", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await user.click(part("trigger"));
      expect(options()).toEqual(["Apple", "Banana", "Cherry", "Blueberry", "Cranberry", "Plum"]);
    });

    it("renders the options that match the text while the user types, in the order of items", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await user.type(input(), "e");
      expect(options()).toEqual(["Apple", "Cherry", "Blueberry", "Cranberry"]);
    });

    it("passes the position among the visible options as the index", async () => {
      const user = userEvent.setup();
      await itemSlotTree(
        {},
        {
          item: ({ item: entry, index }) =>
            h(ComboboxItem, { value: entry.value, "data-index": index }, () =>
              h(ComboboxItemText, null, () => entry.label),
            ),
        },
      );
      const indexes = () =>
        getAllByRole("option").map((option) => [option.textContent, option.dataset.index]);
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
      await itemSlotTree({}, { item: () => h("p", "never") }, {});
      await user.click(input());
      expect(getByRole("listbox")).toBeEmptyDOMElement();
    });

    it("renders the item slot and not the default slot when it has both", async () => {
      const user = userEvent.setup();
      await itemSlotTree(
        {},
        {
          default: () => h("p", "default"),
          item: ({ item: entry }) =>
            h(ComboboxItem, { value: entry.value }, () =>
              h(ComboboxItemText, null, () => entry.label),
            ),
        },
      );
      await user.click(input());
      expect(options()).toHaveLength(6);
      expect(document.body).not.toHaveTextContent("default");
    });

    it("renders elements as they are, and leaves the filtering to the consumer", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { layout: "elements" });
      await user.type(input(), "zzz");
      expect(options()).toEqual(["Apple", "Banana", "Cherry", "Blueberry", "Cranberry", "Plum"]);
    });

    it("keeps a list of elements from following the text", async () => {
      const user = userEvent.setup();
      let renders = 0;
      const Probe = defineComponent({
        setup() {
          return () => {
            renders += 1;
            return null;
          };
        },
      });
      await itemSlotTree({}, { default: () => h(Probe) });
      await user.click(input());
      const before = renders;
      await user.keyboard("abc");
      expect(renders).toBe(before);
    });

    it("narrows with the matcher of the filter prop", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { filter: startsWith });
      await user.type(input(), "c");
      expect(options()).toEqual(["Cherry", "Cranberry"]);
      await user.clear(input());
      await user.type(input(), "e");
      expect(options()).toEqual([]);
    });

    it("narrows with a custom matcher that gets the label and the text", async () => {
      const user = userEvent.setup();
      const filter = vi.fn((label: string, query: string) => label.length === query.length);
      await renderInto(Example, { filter });
      await user.type(input(), "ab");
      expect(filter).toHaveBeenCalledWith("Apple", "ab");
      expect(options()).toEqual([]);
      await user.clear(input());
      await user.type(input(), "plumb");
      expect(options()).toEqual(["Apple"]);
    });

    it("renders every option always with filter null, for items a server already narrowed", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { filter: null });
      await user.type(input(), "zzz");
      expect(options()).toHaveLength(6);
      expect(part("empty")).toBeNull();
    });

    it("tells an absent filter from a null one: the default matcher, and no matcher", async () => {
      const user = userEvent.setup();
      const slots = {
        item: ({ item: entry }: { item: ComboboxItemData }) =>
          h(ComboboxItem, { value: entry.value }, () =>
            h(ComboboxItemText, null, () => entry.label),
          ),
      };
      // Absent, and explicitly undefined: the default matcher, which contains the text.
      const absent = await itemSlotTree({}, slots);
      await user.type(input(), "lum");
      expect(options()).toEqual(["Plum"]);
      absent.unmount();
      document.body.innerHTML = "";

      await itemSlotTree({ filter: undefined }, slots);
      await user.type(input(), "lum");
      expect(options()).toEqual(["Plum"]);
      unmountAll();
      document.body.innerHTML = "";

      // Null: nothing narrows the list.
      await itemSlotTree({ filter: null }, slots);
      await user.type(input(), "lum");
      expect(options()).toHaveLength(6);
    });

    it("follows a change of the filter prop", async () => {
      const user = userEvent.setup();
      const filter = shallowRef<ComboboxItemFilter | null | undefined>(undefined);
      await renderTree(() =>
        h(Example, { filter: filter.value as ComboboxItemFilter | null | undefined }),
      );
      await user.type(input(), "e");
      expect(options()).toHaveLength(4);
      filter.value = startsWith;
      await settle();
      expect(options()).toEqual([]);
      filter.value = null;
      await settle();
      expect(options()).toHaveLength(6);
    });

    it("follows a new items array, as a server answer gives it", async () => {
      const user = userEvent.setup();
      const items = shallowRef<ReadonlyArray<ComboboxItemData>>(fruitItems);
      await renderTree(() => [
        h(
          "button",
          { type: "button", onClick: () => (items.value = [{ value: "kiwi", label: "Kiwi" }]) },
          "Answer",
        ),
        h(Example, { items: items.value, filter: null }),
      ]);
      await user.type(input(), "k");
      expect(options()).toHaveLength(6);
      // Not a pointer press: a press outside the combobox would close the list.
      getButton("Answer").click();
      await vi.waitFor(() => expect(options()).toEqual(["Kiwi"]));
      await vi.waitFor(() =>
        expect(document.querySelector("[data-highlighted]")).toHaveTextContent("Kiwi"),
      );
    });

    it("shows the empty part when the text matches nothing, and hides it again after a choice", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await user.type(input(), "zzz");
      await vi.waitFor(() => expect(part("empty")).not.toBeNull());
      await user.clear(input());
      await user.type(input(), "plu");
      await vi.waitFor(() => expect(part("empty")).toBeNull());
      await user.keyboard("{Enter}");
      expect(options()).toEqual([]);
    });
  });

  describe("useComboboxItems", () => {
    it("returns all of items while not filtering, and the matching ones while typing", async () => {
      const user = userEvent.setup();
      const seen: Array<readonly ComboboxItemData[]> = [];
      await renderInto(HookList, {
        onItems: (items: readonly ComboboxItemData[]) => seen.push(items),
      });
      await user.click(input());
      expect(seen.at(-1)).toBe(fruitItems);
      await user.type(input(), "berry");
      await vi.waitFor(() =>
        expect(seen.at(-1)?.map((entry) => entry.value)).toEqual(["blueberry", "cranberry"]),
      );
      expect(options()).toEqual(["Blueberry", "Cranberry"]);
      expect(getByRole("group", { name: "Berries" })).toBeInTheDocument();
    });

    it("lets the consumer lay the list out, groups included", async () => {
      const user = userEvent.setup();
      await renderInto(HookList);
      await user.click(part("input"));
      const group = getByRole("group", { name: "Berries" });
      expect(group).toContainElement(getByRole("option", { name: "Blueberry" }));
      expect(group).not.toContainElement(getByRole("option", { name: "Plum" }));
    });

    it("returns the array of items itself when the list was opened without typing", async () => {
      const user = userEvent.setup();
      const seen: Array<readonly ComboboxItemData[]> = [];
      await renderInto(HookList, {
        onItems: (items: readonly ComboboxItemData[]) => seen.push(items),
      });
      await user.click(part("input"));
      expect(seen.length).toBeGreaterThan(0);
      expect(seen.every((items) => items === fruitItems)).toBe(true);
    });

    it("keeps the same array while what it is made of does not change", async () => {
      const user = userEvent.setup();
      const seen: Array<readonly ComboboxItemData[]> = [];
      const count = ref(0);
      await renderTree(() => [
        h("button", { type: "button", onClick: () => (count.value += 1) }, `Render ${count.value}`),
        // A new `onItems` on every render of the parent: the consumer renders again each time.
        h(HookList, {
          onItems: (items: readonly ComboboxItemData[]) => seen.push(items),
          filter: stableFilter,
        }),
      ]);
      await user.type(input(), "pl");
      const typed = seen.at(-1);
      expect(typed?.map((entry) => entry.value)).toEqual(["apple", "plum"]);
      const renders = seen.length;
      getButton("Render 0").click();
      await settle();
      getButton("Render 1").click();
      await settle();
      expect(seen.length).toBeGreaterThan(renders);
      expect(new Set(seen.slice(renders))).toEqual(new Set([typed]));
    });

    it("keeps the same array for a keystroke that leaves the same options visible", async () => {
      const user = userEvent.setup();
      const seen: Array<readonly ComboboxItemData[]> = [];
      await renderInto(HookList, {
        onItems: (items: readonly ComboboxItemData[]) => seen.push(items),
      });
      await user.type(input(), "plu");
      const first = seen.at(-1);
      await user.keyboard("m");
      expect(seen.at(-1)).toBe(first);
      expect(first?.map((entry) => entry.value)).toEqual(["plum"]);
    });

    it("does not re-render the consumer for a keystroke that leaves the same options visible", async () => {
      const user = userEvent.setup();
      const onItems = vi.fn();
      await renderInto(HookList, { onItems });
      await user.type(input(), "plu");
      onItems.mockClear();
      await user.keyboard("m");
      expect(onItems).not.toHaveBeenCalled();
    });

    it("does not re-render the consumer when the highlight moves", async () => {
      const user = userEvent.setup();
      const onItems = vi.fn();
      await renderInto(HookList, { onItems });
      await user.click(input());
      onItems.mockClear();
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowUp}");
      expect(onItems).not.toHaveBeenCalled();
    });

    it("uses the matcher it is given, and null shows every option", async () => {
      const user = userEvent.setup();
      const { unmount } = await renderInto(HookList, { filter: startsWith });
      await user.type(input(), "c");
      expect(options()).toEqual(["Cherry", "Cranberry"]);
      unmount();

      await renderInto(HookList, { filter: null });
      await user.type(input(), "zzz");
      expect(options()).toHaveLength(6);
    });

    it("returns a getter of an empty array without items", async () => {
      const seen: Array<readonly ComboboxItemData[]> = [];
      const Capture = defineComponent({
        setup() {
          const getItems = useComboboxItems();
          expect(typeof getItems).toBe("function");
          return () => {
            seen.push(getItems());
            return null;
          };
        },
      });
      await renderTree(() => h(ComboboxRoot, null, () => h(Capture)));
      expect(seen.at(-1)).toEqual([]);
    });

    it("throws outside a root", () => {
      vi.spyOn(console, "warn").mockImplementation(() => {});
      const Capture = defineComponent({
        setup() {
          useComboboxItems();
          return () => null;
        },
      });
      expect(() => mount(Capture)).toThrow(
        "[kimak] Combobox parts must be wrapped in ComboboxRoot",
      );
    });

    it("follows a controlled inputValue", async () => {
      const seen: Array<readonly ComboboxItemData[]> = [];
      const Capture = defineComponent({
        setup() {
          const getItems = useComboboxItems();
          return () => {
            seen.push(getItems());
            return null;
          };
        },
      });
      const Controlled = defineComponent({
        props: { text: { type: String, required: true } },
        setup(props) {
          return () =>
            h(
              ComboboxRoot,
              { id: "fruit", items: fruitItems, inputValue: props.text, defaultOpen: true },
              () => [h(ComboboxInput, { "aria-label": "Fruit" }), h(Capture)],
            );
        },
      });
      const { wrapper } = await renderInto(Controlled, { text: "" });
      // Not filtering until the user types: a text given from outside shows everything.
      expect(seen.at(-1)).toBe(fruitItems);
      await wrapper.setProps({ text: "plum" });
      await settle();
      expect(seen.at(-1)).toBe(fruitItems);
    });
  });
});
