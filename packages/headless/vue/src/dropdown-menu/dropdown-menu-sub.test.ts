import userEvent from "@testing-library/user-event";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { defineComponent, h, ref } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import { stubExitAnimation } from "./__fixtures__/exit-animation.js";
import { NestedExample } from "./__fixtures__/nested-example.js";
import {
  firePointer,
  focus,
  getAllByRole,
  getByRole,
  getByText,
  queryByRole,
  renderInto,
  settle,
  unmountAll,
} from "./__fixtures__/queries.js";
import {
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
} from "./index.js";

const trigger = () => getByText("Actions", '[data-slot="trigger"]');
const item = (name: string) => getByRole("menuitem", { name });
const menu = (name: string) => queryByRole("menu", { name });

/** Opens the root menu with the keyboard, leaving focus on its first item. */
async function openMenu(user: ReturnType<typeof userEvent.setup>) {
  await focus(trigger());
  await user.keyboard("{Enter}");
}

describe("DropdownMenu submenu", () => {
  afterEach(() => {
    unmountAll();
    delete (Element.prototype as Partial<Element>).getAnimations;
  });

  it("declares the machine props of a submenu from the spec", () => {
    expect(Object.keys(DropdownMenuSub.props)).toEqual(
      expect.arrayContaining(["open", "defaultOpen", "onOpenChange", "sideOffset", "loopFocus"]),
    );
  });

  it("renders the sub trigger as a menu item that controls a menu it labels", async () => {
    const user = userEvent.setup();
    await renderInto(NestedExample);
    await user.click(trigger());
    expect(item("More")).toHaveAttribute("data-slot", "sub-trigger");
    expect(item("More")).toHaveAttribute("aria-haspopup", "menu");
    expect(item("More")).toHaveAttribute("aria-expanded", "false");
    expect(item("More")).toHaveAttribute("data-state", "closed");
    expect(item("More")).not.toHaveAttribute("aria-controls");
    expect(menu("More")).toBeNull();

    await user.click(item("More"));
    await settle();
    const sub = menu("More")!;
    expect(sub).toHaveAttribute("data-slot", "sub-content");
    expect(sub).toHaveAttribute("data-state", "open");
    expect(item("More")).toHaveAttribute("aria-expanded", "true");
    expect(item("More")).toHaveAttribute("data-state", "open");
    expect(item("More")).toHaveAttribute("aria-controls", sub.id);
    expect(sub.parentElement).toHaveAttribute("data-slot", "sub-positioner");
    expect(sub.parentElement?.parentElement).toBe(document.body);
  });

  describe("opening", () => {
    it("opens on click and keeps focus on the sub trigger", async () => {
      const user = userEvent.setup();
      await renderInto(NestedExample);
      await user.click(trigger());
      await user.click(item("More"));
      expect(menu("More")).not.toBeNull();
      expect(item("More")).toHaveFocus();
      expect(item("More")).toHaveAttribute("data-highlighted", "");
    });

    it("opens with the keys and moves focus to the first enabled item", async () => {
      const user = userEvent.setup();
      await renderInto(NestedExample);
      await openMenu(user);
      await user.keyboard("{ArrowDown}{ArrowRight}");
      expect(menu("More")).not.toBeNull();
      expect(item("Save as")).toHaveFocus();
      // The sub trigger keeps the highlight of the menu around it while its submenu has focus.
      expect(item("More")).toHaveAttribute("aria-expanded", "true");
    });

    it("does not open a disabled sub trigger, whatever opens it", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      await renderInto(NestedExample, { shareDisabled: true });
      await user.click(trigger());
      expect(item("Share")).toHaveAttribute("aria-disabled", "true");
      expect(item("Share")).toHaveAttribute("data-disabled", "");
      await user.click(item("Share"));
      await user.hover(item("Share"));
      expect(item("Share")).not.toHaveAttribute("data-highlighted");
      expect(menu("Share")).toBeNull();
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
      expect(item("Share")).not.toHaveFocus();
      expect(onClick).not.toHaveBeenCalled();
    });

    it("keeps a disabled sub trigger from running its consumer onClick, and runs it while enabled", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      const SubMenu = defineComponent({
        props: { disabled: Boolean },
        setup(props) {
          return () =>
            h(DropdownMenuRoot, { defaultOpen: true }, () => [
              h(DropdownMenuTrigger, null, () => "Actions"),
              h(DropdownMenuPortal, null, () =>
                h(DropdownMenuPositioner, null, () =>
                  h(DropdownMenuContent, null, () =>
                    h(DropdownMenuSub, null, () => [
                      h(
                        DropdownMenuSubTrigger,
                        { disabled: props.disabled, onClick },
                        () => "More",
                      ),
                      h(DropdownMenuPortal, null, () =>
                        h(DropdownMenuSubPositioner, null, () =>
                          h(DropdownMenuSubContent, null, () =>
                            h(DropdownMenuItem, null, () => "Print"),
                          ),
                        ),
                      ),
                    ]),
                  ),
                ),
              ),
            ]);
        },
      });
      const { unmount } = await renderInto(SubMenu, { disabled: true });
      await user.click(item("More"));
      expect(onClick).not.toHaveBeenCalled();
      expect(menu("More")).toBeNull();
      unmount();

      await renderInto(SubMenu);
      await user.click(item("More"));
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(menu("More")).not.toBeNull();
    });

    it("starts open with defaultOpen and follows a controlled open", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      const Controlled = defineComponent({
        setup() {
          const open = ref(false);
          return () =>
            h(NestedExample, {
              moreProps: {
                open: open.value,
                onOpenChange: (next: boolean) => {
                  onOpenChange(next);
                  open.value = next;
                },
              },
            });
        },
      });
      await renderInto(Controlled);
      await user.click(trigger());
      await user.click(item("More"));
      expect(onOpenChange).toHaveBeenLastCalledWith(true);
      expect(menu("More")).not.toBeNull();
      await user.keyboard("{Escape}");
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
      expect(menu("More")).toBeNull();
      expect(menu("Actions")).not.toBeNull();
    });

    it("follows a controlled v-model:open, and emits update:open and onOpenChange once per change", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      const open = ref(false);
      const Controlled = defineComponent({
        setup() {
          return () =>
            h(NestedExample, {
              moreProps: {
                open: open.value,
                "onUpdate:open": (next: boolean) => (open.value = next),
                onOpenChange,
              },
            });
        },
      });
      await renderInto(Controlled);
      await user.click(trigger());
      await user.click(item("More"));
      expect(open.value).toBe(true);
      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
      expect(menu("More")).not.toBeNull();
      await user.keyboard("{Escape}");
      expect(open.value).toBe(false);
      expect(onOpenChange).toHaveBeenCalledTimes(2);
      expect(menu("More")).toBeNull();
      open.value = true;
      await settle();
      expect(menu("More")).not.toBeNull();
    });

    it("stays open when the controlled parent ignores the request to close", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      await renderInto(NestedExample, {
        defaultOpen: true,
        moreProps: { open: true, onOpenChange },
      });
      await settle();
      await user.keyboard("{ArrowDown}");
      expect(menu("More")).not.toBeNull();
      await user.keyboard("{Escape}");
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(menu("More")).not.toBeNull();
    });

    it("starts open with defaultOpen on the submenu", async () => {
      await renderInto(NestedExample, { defaultOpen: true, moreProps: { defaultOpen: true } });
      await settle();
      expect(menu("More")).not.toBeNull();
      expect(item("More")).toHaveAttribute("aria-expanded", "true");
    });
  });

  // Fake timers stop `user-event` (Testing Library waits on a real timer after each call), so the
  // pointer is driven with dispatched events here.
  describe("on hover", () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    const hover = (element: Element) => {
      firePointer(element, "pointerenter");
      firePointer(element, "pointermove");
    };
    const unhover = (element: Element) => {
      firePointer(element, "pointerleave");
    };
    const advance = async (ms: number) => {
      vi.advanceTimersByTime(ms);
      await settle();
    };
    /** Opens the menu with the page already on fake timers; the render needs the real ones. */
    async function renderOpen(props: Record<string, unknown> = {}) {
      await renderInto(NestedExample, props);
      vi.useFakeTimers();
      trigger().click();
      await settle();
    }

    it("opens after the pointer rests on the sub trigger, and not before", async () => {
      await renderOpen();
      hover(item("More"));
      await settle();
      expect(item("More")).toHaveAttribute("data-highlighted", "");
      expect(menu("More")).toBeNull();
      await advance(99);
      expect(menu("More")).toBeNull();
      await advance(1);
      expect(menu("More")).not.toBeNull();
      // Hover opens without taking focus from the sub trigger.
      expect(item("More")).toHaveFocus();
    });

    it("does not open when the pointer leaves before the delay", async () => {
      await renderOpen();
      hover(item("More"));
      await advance(60);
      unhover(item("More"));
      await advance(500);
      expect(menu("More")).toBeNull();
      expect(document.querySelector("[data-highlighted]")).toBeNull();
    });

    it("closes when the pointer highlights another item of the menu around it", async () => {
      await renderOpen();
      hover(item("More"));
      await advance(100);
      const sub = menu("More")!;
      // jsdom has no layout: give the submenu a box to the right of its sub trigger, so the
      // pointer leaving toward the bottom left is not on its way there.
      sub.getBoundingClientRect = () => new DOMRect(200, 0, 140, 100);
      firePointer(item("More"), "pointerleave", { clientX: 150, clientY: 50 });
      firePointer(item("Delete"), "pointermove", { clientX: 50, clientY: 300 });
      await advance(1000);
      expect(menu("More")).toBeNull();
      expect(item("Delete")).toHaveAttribute("data-highlighted", "");
      expect(item("More")).toHaveAttribute("aria-expanded", "false");
    });

    it("keeps the submenu open and the sub trigger highlighted while the pointer crosses the menu toward it", async () => {
      await renderOpen();
      hover(item("More"));
      await advance(100);
      const sub = menu("More")!;
      sub.getBoundingClientRect = () => new DOMRect(200, 0, 140, 100);
      firePointer(item("More"), "pointerleave", { clientX: 150, clientY: 50 });
      // On the straight way to the submenu, over the item below the sub trigger.
      firePointer(item("Share"), "pointermove", { clientX: 190, clientY: 55 });
      await advance(1000);
      expect(menu("More")).not.toBeNull();
      expect(item("More")).toHaveAttribute("data-highlighted", "");
      expect(item("Share")).not.toHaveAttribute("data-highlighted");
    });

    it("does not open a disabled sub trigger", async () => {
      await renderOpen({ shareDisabled: true });
      hover(item("Share"));
      await advance(500);
      expect(menu("Share")).toBeNull();
      expect(item("Share")).not.toHaveAttribute("data-highlighted");
    });
  });

  describe("one at a time", () => {
    it("closes the open submenu when a sibling submenu opens", async () => {
      const user = userEvent.setup();
      await renderInto(NestedExample);
      await user.click(trigger());
      await user.click(item("More"));
      expect(menu("More")).not.toBeNull();
      await user.click(item("Share"));
      expect(menu("Share")).not.toBeNull();
      expect(menu("More")).toBeNull();
      expect(item("More")).toHaveAttribute("aria-expanded", "false");
    });

    it("closes the submenu when the keys move the highlight to another item", async () => {
      const user = userEvent.setup();
      await renderInto(NestedExample);
      await openMenu(user);
      await user.keyboard("{ArrowDown}{Enter}");
      expect(item("Save as")).toHaveFocus();
      await user.keyboard("{ArrowLeft}");
      expect(menu("More")).toBeNull();
      await user.keyboard("{ArrowDown}");
      expect(item("Share")).toHaveFocus();
    });
  });

  describe("closing", () => {
    it("closes every level when an item is activated, and returns focus to the trigger", async () => {
      const user = userEvent.setup();
      const onAction = vi.fn();
      const onOpenChange = vi.fn();
      await renderInto(NestedExample, { onAction, onOpenChange });
      await user.click(trigger());
      await user.click(item("More"));
      await user.click(item("Export"));
      expect(menu("Export")).not.toBeNull();
      await user.click(item("PDF"));
      expect(onAction).toHaveBeenCalledExactlyOnceWith("pdf");
      expect(menu("Export")).toBeNull();
      expect(menu("More")).toBeNull();
      expect(menu("Actions")).toBeNull();
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
      expect(trigger()).toHaveFocus();
    });

    it("closes every level on a press outside", async () => {
      const user = userEvent.setup();
      await renderInto(NestedExample);
      await user.click(trigger());
      await user.click(item("More"));
      await user.click(item("Export"));
      await user.pointer({ keys: "[MouseLeft]", target: document.body });
      expect(menu("Export")).toBeNull();
      expect(menu("More")).toBeNull();
      expect(menu("Actions")).toBeNull();
    });

    it("does not treat a press inside a submenu as a press outside the menu around it", async () => {
      const user = userEvent.setup();
      await renderInto(NestedExample);
      await user.click(trigger());
      await user.click(item("More"));
      await user.click(menu("More")!);
      expect(menu("More")).not.toBeNull();
      expect(menu("Actions")).not.toBeNull();
    });

    it("closes only the innermost level on Escape, level by level", async () => {
      const user = userEvent.setup();
      await renderInto(NestedExample);
      await openMenu(user);
      await user.keyboard("{ArrowDown}{Enter}");
      await user.keyboard("{ArrowDown}{Enter}");
      expect(item("PDF")).toHaveFocus();
      await user.keyboard("{Escape}");
      expect(menu("Export")).toBeNull();
      expect(menu("More")).not.toBeNull();
      expect(item("Export")).toHaveFocus();
      await user.keyboard("{Escape}");
      expect(menu("More")).toBeNull();
      expect(menu("Actions")).not.toBeNull();
      expect(item("More")).toHaveFocus();
      await user.keyboard("{Escape}");
      expect(menu("Actions")).toBeNull();
      expect(trigger()).toHaveFocus();
    });

    it("closes the whole menu on Tab from a nested submenu", async () => {
      const user = userEvent.setup();
      await renderInto(NestedExample);
      await openMenu(user);
      await user.keyboard("{ArrowDown}{Enter}");
      await user.keyboard("{ArrowDown}{Enter}");
      expect(item("PDF")).toHaveFocus();
      await user.keyboard("{Tab}");
      expect(menu("Export")).toBeNull();
      expect(menu("More")).toBeNull();
      expect(menu("Actions")).toBeNull();
      expect(trigger()).toHaveFocus();
    });

    it("keeps a submenu item with closeOnSelect false from closing anything", async () => {
      const user = userEvent.setup();
      await renderInto(NestedExample);
      await user.click(trigger());
      await user.click(item("More"));
      expect(menu("More")).not.toBeNull();
      await user.click(item("Save as"));
      expect(menu("More")).toBeNull();
    });
  });

  describe("nested two levels deep", () => {
    it("opens each level with the key and keeps the arrow keys inside the level that has focus", async () => {
      const user = userEvent.setup();
      await renderInto(NestedExample);
      await openMenu(user);
      await user.keyboard("{ArrowDown}{ArrowRight}");
      expect(item("Save as")).toHaveFocus();
      await user.keyboard("{ArrowDown}{ArrowRight}");
      expect(menu("Export")).not.toBeNull();
      expect(item("PDF")).toHaveFocus();
      await user.keyboard("{ArrowDown}{ArrowDown}");
      expect(item("PNG")).toHaveFocus();
      await user.keyboard("{ArrowLeft}");
      expect(menu("Export")).toBeNull();
      expect(item("Export")).toHaveFocus();
      await user.keyboard("{ArrowUp}");
      expect(item("Save as")).toHaveFocus();
    });

    it("moves the typeahead search inside the level that has focus", async () => {
      const user = userEvent.setup();
      await renderInto(NestedExample);
      await openMenu(user);
      await user.keyboard("{ArrowDown}{ArrowRight}");
      await user.keyboard("p");
      expect(item("Print")).toHaveFocus();
    });

    it("labels every level by its own sub trigger", async () => {
      const user = userEvent.setup();
      await renderInto(NestedExample);
      await user.click(trigger());
      await user.click(item("More"));
      await user.click(item("Export"));
      await settle();
      expect(menu("Actions")).not.toBeNull();
      expect(menu("More")).not.toBeNull();
      expect(menu("Export")).not.toBeNull();
      expect(getAllByRole("menu")).toHaveLength(3);
    });
  });

  describe("presence", () => {
    it("keeps the submenu mounted until its exit animation finishes", async () => {
      const user = userEvent.setup();
      const exit = stubExitAnimation();
      await renderInto(NestedExample);
      await user.click(trigger());
      await user.click(item("More"));
      const sub = menu("More")!;
      await user.click(item("Share"));
      expect(menu("More")).toBe(sub);
      expect(sub).toHaveAttribute("data-state", "closed");
      expect(sub.parentElement).toHaveAttribute("data-state", "closed");
      exit.finish();
      await vi.waitFor(() => expect(menu("More")).toBeNull());
    });
  });

  it("has no axe violations with two levels open", async () => {
    const user = userEvent.setup();
    await renderInto(NestedExample);
    await user.click(trigger());
    await user.click(item("More"));
    await user.click(item("Export"));
    await settle();
    await expectNoAxeViolations(document.body);
  });
});
