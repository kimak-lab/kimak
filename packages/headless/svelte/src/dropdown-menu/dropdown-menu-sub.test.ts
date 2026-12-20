import { expectNoAxeViolations } from "@kimak/test-utils";
import { fireEvent, render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { flushSync, tick } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import { stubExitAnimation } from "./__fixtures__/exit-animation.js";
import NestedControlledExample from "./__fixtures__/nested-controlled-example.svelte";
import NestedExample from "./__fixtures__/nested-example.svelte";
import NestedKeptExample from "./__fixtures__/nested-kept-example.svelte";

const trigger = () => screen.getByText("Actions", { selector: '[data-slot="trigger"]' });
const item = (name: string) => screen.getByRole("menuitem", { name });
const menu = (name: string) => screen.queryByRole("menu", { name });

/** Lets Svelte flush what a change caused. Microtasks only: it works under fake timers. */
async function settle() {
  for (let round = 0; round < 3; round += 1) {
    await tick();
    await Promise.resolve();
  }
}

/** Opens the root menu with the keyboard, leaving focus on its first item. */
async function openMenu(user: ReturnType<typeof userEvent.setup>) {
  flushSync(() => trigger().focus());
  await user.keyboard("{Enter}");
}

describe("DropdownMenu submenu", () => {
  afterEach(() => {
    delete (Element.prototype as Partial<Element>).getAnimations;
  });

  it("renders the sub trigger as a menu item that controls a menu it labels", async () => {
    const user = userEvent.setup();
    render(NestedExample);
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
    // The portal host is a `display: contents` wrapper appended to the body.
    expect(sub.parentElement?.parentElement?.parentElement).toBe(document.body);
  });

  describe("opening", () => {
    it("opens on click and keeps focus on the sub trigger", async () => {
      const user = userEvent.setup();
      render(NestedExample);
      await user.click(trigger());
      await user.click(item("More"));
      expect(menu("More")).not.toBeNull();
      expect(item("More")).toHaveFocus();
      expect(item("More")).toHaveAttribute("data-highlighted", "");
    });

    it("opens with the keys and moves focus to the first enabled item", async () => {
      const user = userEvent.setup();
      render(NestedExample);
      await openMenu(user);
      await user.keyboard("{ArrowDown}{ArrowRight}");
      expect(menu("More")).not.toBeNull();
      expect(item("Save as")).toHaveFocus();
      // The sub trigger keeps the highlight of the menu around it while its submenu has focus.
      expect(item("More")).toHaveAttribute("aria-expanded", "true");
    });

    it("does not open a disabled sub trigger, whatever opens it", async () => {
      const user = userEvent.setup();
      const onclick = vi.fn();
      render(NestedExample, { shareDisabled: true });
      await user.click(trigger());
      expect(item("Share")).toHaveAttribute("aria-disabled", "true");
      expect(item("Share")).toHaveAttribute("data-disabled", "");
      await user.click(item("Share"));
      await user.hover(item("Share"));
      expect(item("Share")).not.toHaveAttribute("data-highlighted");
      expect(menu("Share")).toBeNull();
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
      expect(item("Share")).not.toHaveFocus();
      expect(onclick).not.toHaveBeenCalled();
    });

    it("follows a controlled open", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(NestedControlledExample, { onOpenChange });
      await user.click(trigger());
      await user.click(item("More"));
      expect(onOpenChange).toHaveBeenLastCalledWith(true);
      expect(menu("More")).not.toBeNull();
      expect(screen.getByRole("status", { hidden: true })).toHaveTextContent("true");
      await user.keyboard("{Escape}");
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
      expect(menu("More")).toBeNull();
      expect(screen.getByRole("status", { hidden: true })).toHaveTextContent("false");
      expect(menu("Actions")).not.toBeNull();
    });

    it("writes every change back to bind:open, also on a variable that starts undefined", async () => {
      const user = userEvent.setup();
      render(NestedControlledExample, { onOpenChange: vi.fn(), unset: true });
      expect(screen.getByRole("status", { hidden: true })).toHaveTextContent("undefined");
      await user.click(trigger());
      await user.click(item("More"));
      expect(screen.getByRole("status", { hidden: true })).toHaveTextContent("true");
      await user.keyboard("{Escape}");
      expect(screen.getByRole("status", { hidden: true })).toHaveTextContent("false");
    });

    it("stays open when the controlled parent ignores the request to close", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(NestedKeptExample, { onOpenChange });
      await settle();
      await user.keyboard("{ArrowDown}");
      expect(menu("More")).not.toBeNull();
      await user.keyboard("{Escape}");
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(menu("More")).not.toBeNull();
    });

    it("starts open with defaultOpen on the submenu", async () => {
      render(NestedExample, { defaultOpen: true, moreProps: { defaultOpen: true } });
      await settle();
      expect(menu("More")).not.toBeNull();
      expect(item("More")).toHaveAttribute("aria-expanded", "true");
    });

    it("keeps a submenu that is open from the first render out of the inert marks of a modal menu", async () => {
      const user = userEvent.setup();
      const onAction = vi.fn();
      render(NestedExample, { onAction, defaultOpen: true, moreProps: { defaultOpen: true } });
      await settle();
      const sub = menu("More")!;
      // The modal root marks everything outside its content when it starts. A submenu already in
      // the body by then would be marked too, so the submenu waits for it.
      expect(sub.closest("[inert]")).toBeNull();
      expect(sub.closest("[aria-hidden]")).toBeNull();
      await user.click(item("Print"));
      expect(onAction).toHaveBeenCalledWith("print");
    });
  });

  // Fake timers stop `user-event` (Testing Library waits on a real timer after each call), so the
  // pointer is driven with `fireEvent` here.
  describe("on hover", () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    const hover = async (element: Element) => {
      await fireEvent.pointerEnter(element);
      await fireEvent.pointerMove(element);
    };
    const advance = async (ms: number) => {
      vi.advanceTimersByTime(ms);
      await settle();
    };

    it("opens after the pointer rests on the sub trigger, and not before", async () => {
      vi.useFakeTimers();
      render(NestedExample);
      await fireEvent.click(trigger());
      await settle();
      await hover(item("More"));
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
      vi.useFakeTimers();
      render(NestedExample);
      await fireEvent.click(trigger());
      await settle();
      await hover(item("More"));
      await advance(60);
      await fireEvent.pointerLeave(item("More"));
      await advance(500);
      expect(menu("More")).toBeNull();
      expect(document.querySelector("[data-highlighted]")).toBeNull();
    });

    it("closes when the pointer highlights another item of the menu around it", async () => {
      vi.useFakeTimers();
      render(NestedExample);
      await fireEvent.click(trigger());
      await settle();
      await hover(item("More"));
      await advance(100);
      const sub = menu("More")!;
      // jsdom has no layout: give the submenu a box to the right of its sub trigger, so the
      // pointer leaving toward the bottom left is not on its way there.
      sub.getBoundingClientRect = () => new DOMRect(200, 0, 140, 100);
      await fireEvent.pointerLeave(item("More"), { clientX: 150, clientY: 50 });
      await fireEvent.pointerMove(item("Delete"), { clientX: 50, clientY: 300 });
      await advance(1000);
      expect(menu("More")).toBeNull();
      expect(item("Delete")).toHaveAttribute("data-highlighted", "");
      expect(item("More")).toHaveAttribute("aria-expanded", "false");
    });

    it("keeps the submenu open and the sub trigger highlighted while the pointer crosses the menu toward it", async () => {
      vi.useFakeTimers();
      render(NestedExample);
      await fireEvent.click(trigger());
      await settle();
      await hover(item("More"));
      await advance(100);
      const sub = menu("More")!;
      sub.getBoundingClientRect = () => new DOMRect(200, 0, 140, 100);
      await fireEvent.pointerLeave(item("More"), { clientX: 150, clientY: 50 });
      // On the straight way to the submenu, over the item below the sub trigger.
      await fireEvent.pointerMove(item("Share"), { clientX: 190, clientY: 55 });
      await advance(1000);
      expect(menu("More")).not.toBeNull();
      expect(item("More")).toHaveAttribute("data-highlighted", "");
      expect(item("Share")).not.toHaveAttribute("data-highlighted");
    });

    it("does not open a disabled sub trigger", async () => {
      vi.useFakeTimers();
      render(NestedExample, { shareDisabled: true });
      await fireEvent.click(trigger());
      await settle();
      await hover(item("Share"));
      await advance(500);
      expect(menu("Share")).toBeNull();
      expect(item("Share")).not.toHaveAttribute("data-highlighted");
    });
  });

  describe("one at a time", () => {
    it("closes the open submenu when a sibling submenu opens", async () => {
      const user = userEvent.setup();
      render(NestedExample);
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
      render(NestedExample);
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
      render(NestedExample, { onAction, onOpenChange });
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
      render(NestedExample);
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
      render(NestedExample);
      await user.click(trigger());
      await user.click(item("More"));
      await user.click(menu("More")!);
      expect(menu("More")).not.toBeNull();
      expect(menu("Actions")).not.toBeNull();
    });

    it("closes only the innermost level on Escape, level by level", async () => {
      const user = userEvent.setup();
      render(NestedExample);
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
      render(NestedExample);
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
      render(NestedExample);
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
      render(NestedExample);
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
      render(NestedExample);
      await openMenu(user);
      await user.keyboard("{ArrowDown}{ArrowRight}");
      await user.keyboard("p");
      expect(item("Print")).toHaveFocus();
    });

    it("labels every level by its own sub trigger", async () => {
      const user = userEvent.setup();
      render(NestedExample);
      await user.click(trigger());
      await user.click(item("More"));
      await user.click(item("Export"));
      expect(menu("Actions")).not.toBeNull();
      expect(menu("More")).not.toBeNull();
      expect(menu("Export")).not.toBeNull();
      expect(screen.getAllByRole("menu")).toHaveLength(3);
    });
  });

  describe("presence", () => {
    it("keeps the submenu mounted until its exit animation finishes", async () => {
      const user = userEvent.setup();
      const exit = stubExitAnimation();
      render(NestedExample);
      await user.click(trigger());
      await user.click(item("More"));
      const sub = menu("More")!;
      await user.click(item("Share"));
      expect(menu("More")).toBe(sub);
      expect(sub).toHaveAttribute("data-state", "closed");
      expect(sub.parentElement).toHaveAttribute("data-state", "closed");
      exit.finish();
      await waitFor(() => expect(menu("More")).toBeNull());
    });
  });

  it("has no axe violations with two levels open", async () => {
    const user = userEvent.setup();
    render(NestedExample);
    await user.click(trigger());
    await user.click(item("More"));
    await user.click(item("Export"));
    await expectNoAxeViolations(document.body);
  });
});
