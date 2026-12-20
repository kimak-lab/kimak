import type { DropdownMenuService } from "@kimak/core";
import userEvent from "@testing-library/user-event";
import { defineComponent, h, ref } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import { normalizeProps } from "../normalize-props.js";
import {
  getByRole,
  getByText,
  renderTree,
  settle,
  unmountAll,
} from "../dropdown-menu/__fixtures__/queries.js";
import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuPortal,
  ContextMenuPositioner,
  ContextMenuRoot,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubPositioner,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  useContextMenuService,
} from "./index.js";

const area = () => getByText("Area", '[data-slot="trigger"]');
const item = (name: string) => getByRole("menuitem", { name });

/**
 * Counts renders the way the Vue list suites do. The default slot of an item runs once per
 * render of that item, so it is its render counter (Vue has no `<Profiler>`).
 *
 * A structural part (the area, the positioner, the content) is counted by the props it asks
 * `connect()` for: every render of a part builds its props once, and the props carry the part's
 * `data-slot`. The `onVnodeBeforeUpdate` hook the dropdown menu suite uses does not work here:
 * a context menu part is a thin component around the dropdown menu part, and Vue keeps that
 * hook on the vnode it was written on, which is the thin component's and never updates.
 */
function createRenders() {
  const renders: string[] = [];
  const element = vi.spyOn(normalizeProps, "element");
  return {
    /** A slot that counts one render of `id`. */
    slot: (id: string, label: string) => () => {
      renders.push(id);
      return label;
    },
    /** The `data-slot` of every part that built its props since the last call. */
    parts: () => {
      const slots = element.mock.calls.map(([props]) => String(props["data-slot"]));
      element.mockClear();
      return slots;
    },
    /** The distinct ids that rendered since the last call, sorted. */
    take: () => {
      const ids = [...new Set(renders)].sort();
      renders.length = 0;
      return ids;
    },
  };
}

/** Opens the menu the way the context menu key does: a `contextmenu` event on the area. */
async function openMenu() {
  area().dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
  await settle();
}

afterEach(() => {
  unmountAll();
});

describe("ContextMenu render counts", () => {
  it("re-renders only the two items involved when the highlight moves", async () => {
    const user = userEvent.setup();
    const renders = createRenders();
    await renderTree(() =>
      h(ContextMenuRoot, null, () => [
        h(ContextMenuTrigger, null, () => "Area"),
        h(ContextMenuPortal, null, () =>
          h(ContextMenuPositioner, null, () =>
            h(ContextMenuContent, { "aria-label": "Letters" }, () =>
              ["a", "b", "c", "d"].map((name) =>
                h(ContextMenuItem, { key: name }, renders.slot(name, name)),
              ),
            ),
          ),
        ),
      ]),
    );
    await openMenu();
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
  });

  it("does not re-render the area, the positioner, or the content when the highlight moves", async () => {
    const user = userEvent.setup();
    const renders = createRenders();
    await renderTree(() =>
      h(ContextMenuRoot, null, () => [
        h(ContextMenuTrigger, null, () => "Area"),
        h(ContextMenuPortal, null, () =>
          h(ContextMenuPositioner, null, () =>
            h(ContextMenuContent, { "aria-label": "Letters" }, () => [
              h(ContextMenuItem, null, () => "a"),
              h(ContextMenuItem, null, () => "b"),
              h(ContextMenuItem, null, () => "c"),
            ]),
          ),
        ),
      ]),
    );
    await openMenu();
    renders.parts();

    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(item("c")).toHaveFocus();
    await user.hover(item("a"));
    expect(item("a")).toHaveFocus();
    // Items built their props (the control: the counter sees renders at all), the shell did not.
    const parts = new Set(renders.parts());
    expect(parts).toContain("item");
    for (const shell of ["trigger", "positioner", "content"]) {
      expect(parts, shell).not.toContain(shell);
    }
  });

  it("re-renders the positioner and the content but not its items when the menu is measured", async () => {
    // The positioner and the content re-render when the menu is measured. Their items sit behind
    // a slot boundary, so a new measurement of the menu does not recreate them.
    const renders = createRenders();
    let service: DropdownMenuService | undefined;
    const Probe = defineComponent({
      setup() {
        service = useContextMenuService();
        return () => null;
      },
    });
    await renderTree(() =>
      h(ContextMenuRoot, { modal: false }, () => [
        h(Probe),
        h(ContextMenuTrigger, null, () => "Area"),
        h(ContextMenuPortal, null, () =>
          h(ContextMenuPositioner, null, () =>
            h(ContextMenuContent, { "aria-label": "Letters" }, () => [
              h(ContextMenuItem, null, renders.slot("a", "a")),
              h(ContextMenuItem, null, renders.slot("b", "b")),
            ]),
          ),
        ),
      ]),
    );
    await openMenu();
    renders.take();
    renders.parts();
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
    const parts = renders.parts();
    expect(parts).toContain("positioner");
    expect(parts).toContain("content");
    expect(renders.take()).toEqual([]);
  });

  it("does not re-render the items of a menu when a submenu opens or its items are highlighted", async () => {
    const user = userEvent.setup();
    const renders = createRenders();
    await renderTree(() =>
      h(ContextMenuRoot, null, () => [
        h(ContextMenuTrigger, null, () => "Area"),
        h(ContextMenuPortal, null, () =>
          h(ContextMenuPositioner, null, () =>
            h(ContextMenuContent, { "aria-label": "Actions" }, () => [
              h(ContextMenuItem, null, renders.slot("copy", "Copy")),
              h(ContextMenuSub, null, () => [
                h(ContextMenuSubTrigger, null, renders.slot("more", "More")),
                h(ContextMenuPortal, null, () =>
                  h(ContextMenuSubPositioner, null, () =>
                    h(ContextMenuSubContent, null, () => [
                      h(ContextMenuItem, null, renders.slot("save", "Save as")),
                      h(ContextMenuItem, null, renders.slot("print", "Print")),
                    ]),
                  ),
                ),
              ]),
              h(ContextMenuItem, null, renders.slot("paste", "Paste")),
            ]),
          ),
        ),
      ]),
    );
    await openMenu();
    renders.take();

    // Highlight "More" and open its submenu: the sub trigger and the new items render, "Copy"
    // and "Paste" do not.
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(item("More")).toHaveFocus();
    renders.take();
    await user.keyboard("{ArrowRight}");
    expect(item("Save as")).toHaveFocus();
    const opened = renders.take();
    expect(opened).toContain("more");
    expect(opened).not.toContain("copy");
    expect(opened).not.toContain("paste");

    // Highlights inside the submenu leave the menu around it alone, the sub trigger included.
    await user.keyboard("{ArrowDown}");
    expect(item("Print")).toHaveFocus();
    expect(renders.take().filter((id) => id !== "save" && id !== "print")).toEqual([]);

    // Closing it with the key gives the highlight back to the sub trigger only.
    await user.keyboard("{ArrowLeft}");
    expect(item("More")).toHaveFocus();
    const closed = renders.take();
    expect(closed).toContain("more");
    expect(closed).not.toContain("copy");
    expect(closed).not.toContain("paste");
  });

  it("re-renders an item when its own props change", async () => {
    const user = userEvent.setup();
    const Toggleable = defineComponent({
      setup() {
        const disabled = ref(false);
        return () =>
          h(ContextMenuRoot, null, () => [
            h(ContextMenuTrigger, null, () => "Area"),
            h(ContextMenuPortal, null, () =>
              h(ContextMenuPositioner, null, () =>
                h(ContextMenuContent, { "aria-label": "Letters" }, () => [
                  h(ContextMenuItem, { disabled: disabled.value }, () => "a"),
                  h(
                    ContextMenuItem,
                    { closeOnSelect: false, onClick: () => (disabled.value = true) },
                    () => "Disable a",
                  ),
                ]),
              ),
            ),
          ]);
      },
    });
    await renderTree(() => h(Toggleable));
    await openMenu();
    expect(item("a")).not.toHaveAttribute("aria-disabled");
    await user.click(item("Disable a"));
    expect(item("a")).toHaveAttribute("aria-disabled", "true");
    expect(item("a")).toHaveAttribute("data-disabled", "");
  });
});
