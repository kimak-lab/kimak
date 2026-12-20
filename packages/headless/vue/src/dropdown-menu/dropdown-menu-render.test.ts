import type { DropdownMenuService } from "@kimak/core";
import userEvent from "@testing-library/user-event";
import { defineComponent, h, ref } from "vue";
import { afterEach, describe, expect, it } from "vitest";
import { getByRole, getByText, renderTree, settle, unmountAll } from "./__fixtures__/queries.js";
import {
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuPositioner,
  DropdownMenuRoot,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubPositioner,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  useDropdownMenuService,
} from "./index.js";

const trigger = () => getByText("Actions", '[data-slot="trigger"]');
const item = (name: string) => getByRole("menuitem", { name });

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
    /** A slot that counts one render of `id`. */
    slot: (id: string, label: string) => () => {
      renders.push(id);
      return label;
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

describe("DropdownMenu render counts", () => {
  it("re-renders only the two items involved when the highlight moves", async () => {
    const user = userEvent.setup();
    const renders = createRenders();
    await renderTree(() =>
      h(DropdownMenuRoot, { defaultOpen: true }, () =>
        h(DropdownMenuPortal, null, () =>
          h(DropdownMenuPositioner, null, () =>
            h(DropdownMenuContent, { "aria-label": "Letters" }, () =>
              ["a", "b", "c", "d"].map((name) =>
                h(DropdownMenuItem, { key: name }, renders.slot(name, name)),
              ),
            ),
          ),
        ),
      ),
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

  it("does not re-render the trigger, the positioner, or the content when the highlight moves", async () => {
    const user = userEvent.setup();
    const renders = createRenders();
    await renderTree(() =>
      h(DropdownMenuRoot, { defaultOpen: true }, () => [
        h(DropdownMenuTrigger, renders.hook("trigger"), () => "Actions"),
        h(DropdownMenuPortal, null, () =>
          h(DropdownMenuPositioner, renders.hook("positioner"), () =>
            h(DropdownMenuContent, { "aria-label": "Letters", ...renders.hook("content") }, () => [
              h(DropdownMenuItem, null, () => "a"),
              h(DropdownMenuItem, null, () => "b"),
              h(DropdownMenuItem, null, () => "c"),
            ]),
          ),
        ),
      ]),
    );
    await settle();
    renders.take();

    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(item("c")).toHaveFocus();
    await user.hover(item("a"));
    expect(item("a")).toHaveFocus();
    expect(renders.take()).toEqual([]);
  });

  it("re-renders the content but not its items when the menu is measured", async () => {
    // The content re-renders when it is measured. Its items sit behind a slot boundary, so a new
    // measurement of the menu does not recreate them.
    const renders = createRenders();
    let service: DropdownMenuService | undefined;
    const Probe = defineComponent({
      setup() {
        service = useDropdownMenuService();
        return () => null;
      },
    });
    await renderTree(() =>
      h(DropdownMenuRoot, { defaultOpen: true, modal: false }, () => [
        h(Probe),
        h(DropdownMenuPortal, null, () =>
          h(DropdownMenuPositioner, null, () =>
            h(DropdownMenuContent, { "aria-label": "Letters", ...renders.hook("content") }, () => [
              h(DropdownMenuItem, null, renders.slot("a", "a")),
              h(DropdownMenuItem, null, renders.slot("b", "b")),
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
    expect(renders.take()).toEqual(["content"]);
  });

  it("does not re-render the items of a menu when a submenu opens or its items are highlighted", async () => {
    const user = userEvent.setup();
    const renders = createRenders();
    await renderTree(() =>
      h(DropdownMenuRoot, { defaultOpen: true }, () =>
        h(DropdownMenuPortal, null, () =>
          h(DropdownMenuPositioner, null, () =>
            h(DropdownMenuContent, { "aria-label": "Actions" }, () => [
              h(DropdownMenuItem, null, renders.slot("copy", "Copy")),
              h(DropdownMenuSub, null, () => [
                h(DropdownMenuSubTrigger, null, renders.slot("more", "More")),
                h(DropdownMenuPortal, null, () =>
                  h(DropdownMenuSubPositioner, null, () =>
                    h(DropdownMenuSubContent, null, () => [
                      h(DropdownMenuItem, null, renders.slot("save", "Save as")),
                      h(DropdownMenuItem, null, renders.slot("print", "Print")),
                    ]),
                  ),
                ),
              ]),
              h(DropdownMenuItem, null, renders.slot("paste", "Paste")),
            ]),
          ),
        ),
      ),
    );
    await settle();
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
          h(DropdownMenuRoot, { defaultOpen: true }, () =>
            h(DropdownMenuPortal, null, () =>
              h(DropdownMenuPositioner, null, () =>
                h(DropdownMenuContent, { "aria-label": "Letters" }, () => [
                  h(DropdownMenuItem, { disabled: disabled.value }, () => "a"),
                  h(
                    DropdownMenuItem,
                    { closeOnSelect: false, onClick: () => (disabled.value = true) },
                    () => "Disable a",
                  ),
                ]),
              ),
            ),
          );
      },
    });
    await renderTree(() => h(Toggleable));
    await settle();
    expect(item("a")).not.toHaveAttribute("aria-disabled");
    await user.click(item("Disable a"));
    expect(item("a")).toHaveAttribute("aria-disabled", "true");
    expect(item("a")).toHaveAttribute("data-disabled", "");
  });

  it("updates parts in other components when open is controlled", async () => {
    const open = ref(false);
    const Trigger = defineComponent({
      setup: () => () => h(DropdownMenuTrigger, null, () => "Actions"),
    });
    const Panel = defineComponent({
      setup: () => () =>
        h(DropdownMenuPortal, null, () =>
          h(DropdownMenuPositioner, null, () =>
            h(DropdownMenuContent, { "aria-label": "Actions" }, () =>
              h(DropdownMenuItem, null, () => "Copy"),
            ),
          ),
        ),
    });
    await renderTree(() =>
      h(DropdownMenuRoot, { open: open.value, modal: false }, () => [h(Trigger), h(Panel)]),
    );
    open.value = true;
    await settle();
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(getByRole("menu", { name: "Actions" })).toBeInTheDocument();
    open.value = false;
    await settle();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(document.querySelector('[role="menu"]')).toBeNull();
  });

  it("updates a checkbox item in another component when its controlled state changes", async () => {
    const checked = ref(false);
    const Toolbar = defineComponent({
      props: { checked: Boolean },
      setup(props) {
        return () => h(DropdownMenuCheckboxItem, { checked: props.checked }, () => "Toolbar");
      },
    });
    await renderTree(() =>
      h(DropdownMenuRoot, { defaultOpen: true, modal: false }, () =>
        h(DropdownMenuPortal, null, () =>
          h(DropdownMenuPositioner, null, () =>
            h(DropdownMenuContent, { "aria-label": "View" }, () =>
              h(Toolbar, { checked: checked.value }),
            ),
          ),
        ),
      ),
    );
    await settle();
    const toolbar = () => getByRole("menuitemcheckbox", { name: "Toolbar" });
    expect(toolbar()).toHaveAttribute("aria-checked", "false");
    checked.value = true;
    await settle();
    expect(toolbar()).toHaveAttribute("aria-checked", "true");
  });
});
