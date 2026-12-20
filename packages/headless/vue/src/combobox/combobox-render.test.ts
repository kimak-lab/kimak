import type { ComboboxService } from "@kimak/core";
import userEvent from "@testing-library/user-event";
import { defineComponent, h, ref, type VNode } from "vue";
import { afterEach, describe, expect, it } from "vitest";
import {
  focus,
  getAllByRole,
  getButton,
  getByRole,
  renderTree,
  settle,
  unmountAll,
} from "../dropdown-menu/__fixtures__/queries.js";
import { hiddenInput, input } from "./__fixtures__/example.js";
import {
  ComboboxClear,
  ComboboxContent,
  ComboboxControl,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemText,
  ComboboxLabel,
  ComboboxList,
  ComboboxPortal,
  ComboboxPositioner,
  ComboboxRoot,
  ComboboxTrigger,
  useComboboxService,
} from "./index.js";

const item = (name: string) => getByRole("option", { name });
const options = () => getAllByRole("option").map((option) => option.textContent);

/**
 * Counts renders the way the Vue list suites do. The default slot of an item runs once per
 * render of that item, so it is its render counter (Vue has no `<Profiler>`). A part that has to
 * be counted by itself, because its slot sits behind a slot boundary or it has none, gets
 * `onVnodeBeforeUpdate` instead: the hook runs when the part's element is patched, which is
 * once per render of the part.
 */
function createRenders() {
  const renders: string[] = [];
  return {
    /** A slot that counts one render of the item `id` and renders its text. */
    letter:
      (id: string, text = id) =>
      (): VNode => {
        renders.push(id);
        return h(ComboboxItemText, null, () => text);
      },
    /** A hook that counts one render of the part it is passed to. */
    hook: (id: string) => ({ onVnodeBeforeUpdate: () => renders.push(id) }),
    /** The distinct ids that rendered since the last call, sorted. */
    take: () => {
      const ids = [...new Set(renders)].sort();
      renders.length = 0;
      return ids;
    },
    /** How often `id` rendered since the last `take`, without resetting. */
    count: (id: string) => renders.filter((entry) => entry === id).length,
  };
}

type Renders = ReturnType<typeof createRenders>;

/** The combobox of the tests: every structural part counts its renders. */
function counted(renders: Renders, rootProps: Record<string, unknown> = {}) {
  return renderTree(() =>
    h(ComboboxRoot, { id: "letters", ...rootProps }, () => [
      h(ComboboxControl, renders.hook("control"), () => [
        h(ComboboxInput, { "aria-label": "Letters", ...renders.hook("input") }),
        h(ComboboxClear, { "aria-label": "Clear", ...renders.hook("clear") }),
        h(ComboboxTrigger, { "aria-label": "Open", ...renders.hook("trigger") }),
      ]),
      h(ComboboxPortal, null, () =>
        h(ComboboxPositioner, renders.hook("positioner"), () =>
          h(ComboboxContent, renders.hook("content"), () =>
            h(ComboboxList, { "aria-label": "Letters", ...renders.hook("list") }, () =>
              h(ComboboxGroup, renders.hook("group"), () => [
                h(ComboboxLabel, null, () => "Letters"),
                ...["a", "b", "c", "d"].map((name) =>
                  h(ComboboxItem, { key: name, value: name }, renders.letter(name)),
                ),
              ]),
            ),
          ),
        ),
      ),
    ]),
  );
}

afterEach(() => {
  unmountAll();
});

describe("Combobox render counts", () => {
  it("re-renders only the two items involved when the highlight moves", async () => {
    const user = userEvent.setup();
    const renders = createRenders();
    await counted(renders, { defaultOpen: true });
    await settle();
    await focus(input());
    renders.take();

    await user.keyboard("{ArrowDown}");
    expect(input()).toHaveAttribute("aria-activedescendant", item("a").id);
    expect(renders.take().filter((id) => ["a", "b", "c", "d"].includes(id))).toEqual(["a"]);

    await user.keyboard("{ArrowDown}");
    expect(input()).toHaveAttribute("aria-activedescendant", item("b").id);
    expect(renders.take().filter((id) => ["a", "b", "c", "d"].includes(id))).toEqual(["a", "b"]);

    await user.hover(item("d"));
    expect(item("d")).toHaveAttribute("data-highlighted", "");
    expect(renders.take().filter((id) => ["a", "b", "c", "d"].includes(id))).toEqual(["b", "d"]);

    await user.unhover(item("d"));
    expect(renders.take().filter((id) => ["a", "b", "c", "d"].includes(id))).toEqual(["d"]);
  });

  it("does not re-render the control, the buttons, the positioner, the content, the list, or a group when the highlight moves", async () => {
    const user = userEvent.setup();
    const renders = createRenders();
    await counted(renders, { defaultOpen: true });
    await settle();
    await focus(input());
    await settle();
    renders.take();

    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(input()).toHaveAttribute("aria-activedescendant", item("c").id);
    await user.hover(item("a"));
    expect(item("a")).toHaveAttribute("data-highlighted", "");
    expect(renders.take()).toEqual(["a", "b", "c", "input"]);
  });

  it("re-renders the input once for each move of the highlight, because it names the highlighted option", async () => {
    const user = userEvent.setup();
    const renders = createRenders();
    await counted(renders, { defaultOpen: true });
    await settle();
    await focus(input());
    await settle();
    renders.take();
    await user.keyboard("{ArrowDown}");
    expect(renders.count("input")).toBe(1);
    await user.keyboard("{ArrowDown}");
    expect(renders.count("input")).toBe(2);
  });

  it("re-renders the input and the clear button, and not the control, the trigger, the content, or the list, while typing", async () => {
    const user = userEvent.setup();
    const renders = createRenders();
    await counted(renders);
    await user.click(input());
    await settle();
    renders.take();

    await user.keyboard("a");
    expect(input()).toHaveValue("a");
    expect(renders.count("input")).toBeGreaterThan(0);
    expect(renders.count("clear")).toBeGreaterThan(0);
    for (const key of ["control", "trigger", "positioner", "content", "list", "group"]) {
      expect(renders.count(key), key).toBe(0);
    }

    // The clear button already shows: a second character changes nothing it renders.
    renders.take();
    await user.keyboard("b");
    expect(renders.count("clear")).toBe(0);
  });

  it("re-renders the two items involved and the input when a choice changes the selection", async () => {
    const renders = createRenders();
    // `open` is held by the parent, so the list stays mounted and the choice shows what it changes.
    await counted(renders, { open: true, defaultValue: ["a"] });
    await settle();
    renders.take();

    // `click()`: a real pointer click would first move the highlight, which is another change.
    item("c").click();
    await settle();
    expect(input()).toHaveValue("c");
    expect(hiddenInput()).toHaveValue("c");
    const rendered = renders.take();
    expect(rendered).toEqual(expect.arrayContaining(["a", "c", "input"]));
    for (const key of ["b", "d", "control", "trigger", "list", "group"]) {
      expect(rendered, key).not.toContain(key);
    }
  });

  it("re-renders the content but not its items when the list is measured", async () => {
    // The content re-renders when it is measured. Its items sit behind a slot boundary, so a new
    // measurement of the list does not recreate them.
    const renders = createRenders();
    let service: ComboboxService | undefined;
    const Probe = defineComponent({
      setup() {
        service = useComboboxService();
        return () => null;
      },
    });
    await renderTree(() =>
      h(ComboboxRoot, { defaultOpen: true }, () => [
        h(Probe),
        h(ComboboxInput, { "aria-label": "Letters" }),
        h(ComboboxPortal, null, () =>
          h(ComboboxPositioner, renders.hook("positioner"), () =>
            h(ComboboxContent, renders.hook("content"), () =>
              h(ComboboxList, { "aria-label": "Letters" }, () => [
                h(ComboboxItem, { value: "a" }, renders.letter("a")),
                h(ComboboxItem, { value: "b" }, renders.letter("b")),
              ]),
            ),
          ),
        ),
      ]),
    );
    await settle();
    renders.take();
    service?.send({
      type: "POSITION",
      position: {
        x: 10,
        y: 20,
        side: "bottom",
        align: "start",
        availableWidth: 100,
        availableHeight: 100,
        anchorWidth: 10,
        anchorHeight: 10,
        arrowX: null,
        arrowY: null,
      },
    });
    await settle();
    expect(renders.take()).toEqual(["content", "positioner"]);
  });

  it("re-renders the content but not the options of the item slot when the list is measured", async () => {
    const renders = createRenders();
    let service: ComboboxService | undefined;
    const Probe = defineComponent({
      setup() {
        service = useComboboxService();
        return () => null;
      },
    });
    const items = [
      { value: "a", label: "a" },
      { value: "b", label: "b" },
    ];
    await renderTree(() =>
      h(ComboboxRoot, { defaultOpen: true, items }, () => [
        h(Probe),
        h(ComboboxInput, { "aria-label": "Letters" }),
        h(ComboboxPortal, null, () =>
          h(ComboboxPositioner, renders.hook("positioner"), () =>
            h(ComboboxContent, renders.hook("content"), () =>
              h(
                ComboboxList,
                { "aria-label": "Letters" },
                {
                  item: ({ item: entry }: { item: { value: string } }) =>
                    h(ComboboxItem, { value: entry.value }, renders.letter(entry.value)),
                },
              ),
            ),
          ),
        ),
      ]),
    );
    await settle();
    renders.take();
    service?.send({
      type: "POSITION",
      position: {
        x: 10,
        y: 20,
        side: "bottom",
        align: "start",
        availableWidth: 100,
        availableHeight: 100,
        anchorWidth: 10,
        anchorHeight: 10,
        arrowX: null,
        arrowY: null,
      },
    });
    await settle();
    expect(renders.take()).toEqual(["content", "positioner"]);
  });

  it("does not re-render an item that stays in the list when typing narrows it", async () => {
    const user = userEvent.setup();
    const renders = createRenders();
    const entries = [
      { value: "apple", label: "Apple" },
      { value: "apricot", label: "Apricot" },
      { value: "avocado", label: "Avocado" },
      { value: "banana", label: "Banana" },
      { value: "cherry", label: "Cherry" },
    ];
    await renderTree(() =>
      h(ComboboxRoot, { id: "fruit", items: entries, autoHighlight: false }, () => [
        h(ComboboxInput, { "aria-label": "Fruit" }),
        h(ComboboxPortal, null, () =>
          h(ComboboxPositioner, null, () =>
            h(ComboboxContent, null, () =>
              h(
                ComboboxList,
                { "aria-label": "Fruits" },
                {
                  item: ({ item: entry }: { item: { value: string; label: string } }) =>
                    h(
                      ComboboxItem,
                      { value: entry.value },
                      renders.letter(entry.value, entry.label),
                    ),
                },
              ),
            ),
          ),
        ),
      ]),
    );
    await user.click(input());
    await user.keyboard("a");
    expect(options()).toEqual(["Apple", "Apricot", "Avocado", "Banana"]);
    renders.take();

    await user.keyboard("p");
    expect(options()).toEqual(["Apple", "Apricot"]);
    // Nothing stays in need of a render: the two that stay were not touched, the others left.
    expect(renders.take()).toEqual([]);

    await user.keyboard("{Backspace}");
    expect(options()).toEqual(["Apple", "Apricot", "Avocado", "Banana"]);
    // Only the options that came back are new; the two that stayed did not render again.
    expect(renders.take()).toEqual(["avocado", "banana"]);
  });

  it("renders an item again when its position among the visible options changes", async () => {
    const user = userEvent.setup();
    const renders = createRenders();
    const entries = [
      { value: "apple", label: "Apple" },
      { value: "banana", label: "Banana" },
      { value: "cherry", label: "Cherry" },
    ];
    await renderTree(() =>
      h(ComboboxRoot, { id: "fruit", items: entries, autoHighlight: false }, () => [
        h(ComboboxInput, { "aria-label": "Fruit" }),
        h(ComboboxPortal, null, () =>
          h(ComboboxPositioner, null, () =>
            h(ComboboxContent, null, () =>
              h(
                ComboboxList,
                { "aria-label": "Fruits" },
                {
                  item: ({
                    item: entry,
                    index,
                  }: {
                    item: { value: string; label: string };
                    index: number;
                  }) =>
                    h(
                      ComboboxItem,
                      { value: entry.value, "data-index": index },
                      renders.letter(entry.value, entry.label),
                    ),
                },
              ),
            ),
          ),
        ),
      ]),
    );
    await user.click(input());
    renders.take();
    await user.keyboard("r");
    // "Cherry" moved from the third position to the first: its `index` changed.
    expect(options()).toEqual(["Cherry"]);
    expect(item("Cherry")).toHaveAttribute("data-index", "0");
    expect(renders.take()).toContain("cherry");
  });

  it("re-renders an item when its own props change", async () => {
    const user = userEvent.setup();
    const Toggleable = defineComponent({
      setup() {
        const disabled = ref(false);
        return () =>
          h(ComboboxRoot, { defaultOpen: true }, () => [
            h(ComboboxInput, { "aria-label": "Letters" }),
            h(ComboboxPortal, null, () =>
              h(ComboboxPositioner, null, () =>
                h(ComboboxContent, null, () => [
                  h(ComboboxList, { "aria-label": "Letters" }, () =>
                    h(ComboboxItem, { value: "a", disabled: disabled.value }, () =>
                      h(ComboboxItemText, null, () => "a"),
                    ),
                  ),
                  h(
                    "button",
                    { type: "button", onClick: () => (disabled.value = true) },
                    "Disable a",
                  ),
                ]),
              ),
            ),
          ]);
      },
    });
    await renderTree(() => h(Toggleable));
    await settle();
    expect(item("a")).not.toHaveAttribute("aria-disabled");
    await user.click(getButton("Disable a"));
    expect(item("a")).toHaveAttribute("aria-disabled", "true");
    expect(item("a")).toHaveAttribute("data-disabled", "");
  });

  it("updates parts in other components when open is controlled", async () => {
    const open = ref(false);
    const Control = defineComponent({
      setup: () => () =>
        h(ComboboxControl, null, () => [
          h(ComboboxInput, { "aria-label": "Letters" }),
          h(ComboboxTrigger, { "aria-label": "Open" }),
        ]),
    });
    const Panel = defineComponent({
      setup: () => () =>
        h(ComboboxPortal, null, () =>
          h(ComboboxPositioner, null, () =>
            h(ComboboxContent, null, () =>
              h(ComboboxList, { "aria-label": "Letters" }, () =>
                h(ComboboxItem, { value: "a" }, () => h(ComboboxItemText, null, () => "a")),
              ),
            ),
          ),
        ),
    });
    await renderTree(() => h(ComboboxRoot, { open: open.value }, () => [h(Control), h(Panel)]));
    open.value = true;
    await settle();
    expect(input()).toHaveAttribute("aria-expanded", "true");
    expect(getByRole("listbox")).toBeInTheDocument();
    open.value = false;
    await settle();
    expect(input()).toHaveAttribute("aria-expanded", "false");
    expect(document.querySelector('[role="listbox"]')).toBeNull();
  });

  it("updates an item and the input in other components when the controlled value changes", async () => {
    const current = ref(["a"]);
    const Items = defineComponent({
      setup: () => () =>
        h(ComboboxPortal, null, () =>
          h(ComboboxPositioner, null, () =>
            h(ComboboxContent, null, () =>
              h(ComboboxList, { "aria-label": "Letters" }, () => [
                h(ComboboxItem, { value: "a" }, () => h(ComboboxItemText, null, () => "a")),
                h(ComboboxItem, { value: "b" }, () => h(ComboboxItemText, null, () => "b")),
              ]),
            ),
          ),
        ),
    });
    const Text = defineComponent({
      setup: () => () => h(ComboboxInput, { "aria-label": "Letters" }),
    });
    await renderTree(() =>
      h(
        ComboboxRoot,
        {
          value: current.value,
          items: [
            { value: "a", label: "a" },
            { value: "b", label: "b" },
          ],
          defaultOpen: true,
        },
        () => [h(Text), h(Items)],
      ),
    );
    await settle();
    expect(item("a")).toHaveAttribute("aria-selected", "true");
    current.value = ["b"];
    await settle();
    expect(item("a")).toHaveAttribute("aria-selected", "false");
    expect(item("b")).toHaveAttribute("aria-selected", "true");
    expect(input()).toHaveValue("b");
    expect(hiddenInput()).toHaveValue("b");
  });

  it("updates the input in another component when the controlled inputValue changes", async () => {
    const text = ref("one");
    const Text = defineComponent({
      setup: () => () => h(ComboboxInput, { "aria-label": "Letters" }),
    });
    await renderTree(() =>
      h(
        ComboboxRoot,
        { inputValue: text.value, "onUpdate:inputValue": (next: string) => (text.value = next) },
        () => h(Text),
      ),
    );
    expect(input()).toHaveValue("one");
    text.value = "two";
    await settle();
    expect(input()).toHaveValue("two");
  });
});
