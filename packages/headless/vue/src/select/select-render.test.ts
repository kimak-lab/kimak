import type { SelectService } from "@kimak/core";
import userEvent from "@testing-library/user-event";
import { defineComponent, h, ref, type VNode } from "vue";
import { afterEach, describe, expect, it } from "vitest";
import {
  getButton,
  getByRole,
  renderTree,
  settle,
  unmountAll,
} from "../dropdown-menu/__fixtures__/queries.js";
import { trigger } from "./__fixtures__/example.js";
import {
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectItemText,
  SelectLabel,
  SelectPortal,
  SelectPositioner,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  useSelectService,
} from "./index.js";

const item = (name: string) => getByRole("option", { name });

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
    letter: (id: string) => (): VNode => {
      renders.push(id);
      return h(SelectItemText, null, () => id);
    },
    /** A hook that counts one render of the part it is passed to. */
    hook: (id: string) => ({ onVnodeBeforeUpdate: () => renders.push(id) }),
    /** The distinct ids that rendered since the last call, sorted. */
    take: () => {
      const ids = [...new Set(renders)].sort();
      renders.length = 0;
      return ids;
    },
  };
}

afterEach(() => {
  unmountAll();
});

describe("Select render counts", () => {
  it("re-renders only the two items involved when the highlight moves", async () => {
    const user = userEvent.setup();
    const renders = createRenders();
    await renderTree(() =>
      h(SelectRoot, { defaultOpen: true, modal: false }, () => [
        h(SelectTrigger, { "aria-label": "Letters" }),
        h(SelectPortal, null, () =>
          h(SelectPositioner, null, () =>
            h(SelectContent, null, () =>
              ["a", "b", "c", "d"].map((name) =>
                h(SelectItem, { key: name, value: name }, renders.letter(name)),
              ),
            ),
          ),
        ),
      ]),
    );
    await settle();
    renders.take();

    await user.keyboard("{ArrowDown}");
    expect(item("a")).toHaveFocus();
    expect(renders.take()).toEqual(["a"]);

    await user.keyboard("{ArrowDown}");
    expect(item("b")).toHaveFocus();
    expect(renders.take()).toEqual(["a", "b"]);

    await user.hover(item("d"));
    expect(item("d")).toHaveFocus();
    expect(renders.take()).toEqual(["b", "d"]);

    await user.unhover(item("d"));
    expect(renders.take()).toEqual(["d"]);
  });

  it("does not re-render the trigger, the value, the positioner, or the content when the highlight moves", async () => {
    const user = userEvent.setup();
    const renders = createRenders();
    await renderTree(() =>
      h(
        SelectRoot,
        { defaultOpen: true, modal: false, defaultValue: "a", items: [{ value: "a", label: "a" }] },
        () => [
          h(SelectTrigger, { "aria-label": "Letters", ...renders.hook("trigger") }, () =>
            h(SelectValue, renders.hook("value")),
          ),
          h(SelectPortal, null, () =>
            h(SelectPositioner, renders.hook("positioner"), () =>
              h(SelectContent, renders.hook("content"), () =>
                h(SelectGroup, renders.hook("group"), () => [
                  h(SelectLabel, null, () => "Letters"),
                  h(SelectItem, { value: "a" }, () => h(SelectItemText, null, () => "a")),
                  h(SelectItem, { value: "b" }, () => h(SelectItemText, null, () => "b")),
                  h(SelectItem, { value: "c" }, () => h(SelectItemText, null, () => "c")),
                ]),
              ),
            ),
          ),
        ],
      ),
    );
    await settle();
    renders.take();

    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(item("c")).toHaveFocus();
    await user.hover(item("a"));
    expect(item("a")).toHaveFocus();
    expect(renders.take()).toEqual([]);
  });

  it("re-renders the content but not its items when the list is measured", async () => {
    // The content re-renders when it is measured. Its items sit behind a slot boundary, so a new
    // measurement of the list does not recreate them.
    const renders = createRenders();
    let service: SelectService | undefined;
    const Probe = defineComponent({
      setup() {
        service = useSelectService();
        return () => null;
      },
    });
    await renderTree(() =>
      h(SelectRoot, { defaultOpen: true, modal: false }, () => [
        h(Probe),
        h(SelectTrigger, { "aria-label": "Letters" }),
        h(SelectPortal, null, () =>
          h(SelectPositioner, renders.hook("positioner"), () =>
            h(SelectContent, renders.hook("content"), () => [
              h(SelectItem, { value: "a" }, renders.letter("a")),
              h(SelectItem, { value: "b" }, renders.letter("b")),
            ]),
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

  it("re-renders the two items involved and the value when a choice changes the selection", async () => {
    const renders = createRenders();
    // `open` is held by the parent, so the list stays mounted and the choice shows what it changes.
    await renderTree(() =>
      h(SelectRoot, { open: true, modal: false, defaultValue: "a" }, () => [
        h(SelectTrigger, { "aria-label": "Letters", ...renders.hook("trigger") }, () =>
          h(SelectValue, renders.hook("value")),
        ),
        h(SelectPortal, null, () =>
          h(SelectPositioner, null, () =>
            h(SelectContent, null, () =>
              ["a", "b", "c"].map((name) =>
                h(SelectItem, { key: name, value: name }, renders.letter(name)),
              ),
            ),
          ),
        ),
      ]),
    );
    await settle();
    renders.take();

    // `click()`: a real pointer click would first move the highlight, which is another change.
    item("c").click();
    await settle();
    expect(renders.take()).toEqual(["a", "c", "value"]);
    expect(trigger()).toHaveTextContent("c");
  });

  it("re-renders the value, not the trigger, when the label changes", async () => {
    const renders = createRenders();
    const labels = [
      { value: "a", label: "Alpha" },
      { value: "b", label: "Beta" },
    ];
    const current = ref("a");
    // A component of its own, so only the select's own subscriptions can reach the parts.
    const Inner = defineComponent({
      setup: () => () =>
        h(SelectTrigger, { "aria-label": "Letters", ...renders.hook("trigger") }, () =>
          h(SelectValue, renders.hook("value")),
        ),
    });
    await renderTree(() => [
      h("button", { type: "button", onClick: () => (current.value = "b") }, "Change"),
      h(SelectRoot, { value: current.value, items: labels }, () => h(Inner)),
    ]);
    await settle();
    renders.take();
    getButton("Change").click();
    await settle();
    expect(trigger()).toHaveTextContent("Beta");
    expect(renders.take()).toEqual(["value"]);
  });

  it("re-renders an item when its own props change", async () => {
    const user = userEvent.setup();
    const Toggleable = defineComponent({
      setup() {
        const disabled = ref(false);
        return () =>
          h(SelectRoot, { defaultOpen: true, modal: false }, () => [
            h(SelectTrigger, { "aria-label": "Letters" }),
            h(SelectPortal, null, () =>
              h(SelectPositioner, null, () =>
                h(SelectContent, null, () => [
                  h(SelectItem, { value: "a", disabled: disabled.value }, () =>
                    h(SelectItemText, null, () => "a"),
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
    const Trigger = defineComponent({
      setup: () => () =>
        h(SelectTrigger, { "aria-label": "Letters" }, () =>
          h(SelectValue, { placeholder: "Pick" }),
        ),
    });
    const Panel = defineComponent({
      setup: () => () =>
        h(SelectPortal, null, () =>
          h(SelectPositioner, null, () =>
            h(SelectContent, null, () =>
              h(SelectItem, { value: "a" }, () => h(SelectItemText, null, () => "a")),
            ),
          ),
        ),
    });
    await renderTree(() =>
      h(SelectRoot, { open: open.value, modal: false }, () => [h(Trigger), h(Panel)]),
    );
    open.value = true;
    await settle();
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(getByRole("listbox")).toBeInTheDocument();
    open.value = false;
    await settle();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(document.querySelector('[role="listbox"]')).toBeNull();
  });

  it("updates an item and the value in other components when the controlled value changes", async () => {
    const current = ref("a");
    const Items = defineComponent({
      setup: () => () =>
        h(SelectPortal, null, () =>
          h(SelectPositioner, null, () =>
            h(SelectContent, null, () => [
              h(SelectItem, { value: "a" }, () => h(SelectItemText, null, () => "a")),
              h(SelectItem, { value: "b" }, () => h(SelectItemText, null, () => "b")),
            ]),
          ),
        ),
    });
    const Value = defineComponent({
      setup: () => () => h(SelectTrigger, { "aria-label": "Letters" }, () => h(SelectValue)),
    });
    await renderTree(() =>
      h(SelectRoot, { value: current.value, defaultOpen: true, modal: false }, () => [
        h(Value),
        h(Items),
      ]),
    );
    await settle();
    expect(item("a")).toHaveAttribute("aria-selected", "true");
    current.value = "b";
    await settle();
    expect(item("a")).toHaveAttribute("aria-selected", "false");
    expect(item("b")).toHaveAttribute("aria-selected", "true");
    expect(trigger()).toHaveTextContent("b");
  });

  it("updates the trigger of another component when the field's flags change", async () => {
    const disabled = ref(false);
    const Trigger = defineComponent({
      setup: () => () => h(SelectTrigger, { "aria-label": "Letters" }),
    });
    await renderTree(() => h(SelectRoot, { disabled: disabled.value }, () => h(Trigger)));
    expect(trigger()).toBeEnabled();
    disabled.value = true;
    await settle();
    expect(trigger()).toBeDisabled();
  });
});
