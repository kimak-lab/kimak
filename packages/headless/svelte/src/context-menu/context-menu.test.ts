import { contextMenuAnatomy, contextMenuSpec } from "@kimak/spec";
import type { DropdownMenuService } from "@kimak/core";
import { expectNoAxeViolations, press, type PressTarget } from "@kimak/test-utils";
import { fireEvent, render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { flushSync, tick } from "svelte";
import { afterEach, describe, expect, it, vi, type Mock } from "vitest";
import { stubExitAnimation } from "../dropdown-menu/__fixtures__/exit-animation.js";
import BoundExample from "./__fixtures__/bound-example.svelte";
import DelegationExample from "./__fixtures__/delegation-example.svelte";
import EffectExample from "./__fixtures__/effect-example.svelte";
import Example from "./__fixtures__/example.svelte";
import FullExample from "./__fixtures__/full-example.svelte";
import ItemsExample from "./__fixtures__/items-example.svelte";
import Misplaced from "./__fixtures__/misplaced.svelte";
import OpenerExample from "./__fixtures__/opener-example.svelte";
import Orphan from "./__fixtures__/orphan.svelte";
import Probe from "./__fixtures__/probe.svelte";
import ServiceExample from "./__fixtures__/service-example.svelte";
import StatusExample from "./__fixtures__/status-example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuItemIndicator,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuPositioner,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuRoot,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubPositioner,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "./index.js";

type User = ReturnType<typeof userEvent.setup>;

const menu = () => screen.queryByRole("menu", { name: "Actions" });
const item = (name: string) => screen.getByRole("menuitem", { name });
const area = () => document.querySelector<HTMLElement>('[data-slot="trigger"]')!;
const positioner = () => document.querySelector<HTMLElement>('[data-slot="positioner"]');
const transform = () => positioner()?.style.transform;
const outside = () => screen.getByRole("button", { name: "Outside" });
/** Wraps a programmatic focus, or the next Tab reads stale `tabindex` attributes. */
const focusElement = (element: HTMLElement) => flushSync(() => element.focus());

/**
 * Lets Svelte flush what a change caused. The ids core learns from refs arrive one update after
 * the part mounts, and `trackDropdownMenu` starts a tick after the positioner does.
 */
async function settle() {
  for (let round = 0; round < 3; round += 1) {
    await tick();
    await Promise.resolve();
  }
}

/** A right click: the secondary button goes down and the browser sends `contextmenu`. */
async function rightClick(user: User, x = 40, y = 50, target: Element = area()) {
  await user.pointer({ keys: "[MouseRight]", target, coords: { clientX: x, clientY: y } });
}

describe("ContextMenu", () => {
  afterEach(() => {
    delete (Element.prototype as Partial<Element>).getAnimations;
    vi.useRealTimers();
  });

  describe("exports", () => {
    it("exposes each part as a flat export and a namespace member", () => {
      expect(ContextMenu).toEqual({
        Root: ContextMenuRoot,
        Trigger: ContextMenuTrigger,
        Portal: ContextMenuPortal,
        Positioner: ContextMenuPositioner,
        Content: ContextMenuContent,
        Item: ContextMenuItem,
        CheckboxItem: ContextMenuCheckboxItem,
        RadioGroup: ContextMenuRadioGroup,
        RadioItem: ContextMenuRadioItem,
        ItemIndicator: ContextMenuItemIndicator,
        Group: ContextMenuGroup,
        Label: ContextMenuLabel,
        Separator: ContextMenuSeparator,
        Shortcut: ContextMenuShortcut,
        Sub: ContextMenuSub,
        SubTrigger: ContextMenuSubTrigger,
        SubPositioner: ContextMenuSubPositioner,
        SubContent: ContextMenuSubContent,
      });
    });

    it("has an anatomy part for every part but the root and the submenu root", () => {
      // The portal is the adapter's: it renders no element of the anatomy.
      const members = Object.keys(ContextMenu).filter(
        (name) => name !== "Root" && name !== "Sub" && name !== "Portal",
      );
      expect(members.length).toBe(contextMenuAnatomy.parts.length - 1);
    });
  });

  describe("errors", () => {
    it.each([
      "ContextMenuTrigger",
      "ContextMenuPortal",
      "ContextMenuPositioner",
      "ContextMenuContent",
      "ContextMenuItem",
      "ContextMenuCheckboxItem",
      "ContextMenuRadioGroup",
      "ContextMenuRadioItem",
      "ContextMenuItemIndicator",
      "ContextMenuGroup",
      "ContextMenuLabel",
      "ContextMenuSeparator",
      "ContextMenuShortcut",
      "ContextMenuSub",
      "ContextMenuSubTrigger",
      "ContextMenuSubPositioner",
      "ContextMenuSubContent",
    ])("throws when %s is used outside its root", (part) => {
      expect(() => render(Orphan, { part })).toThrow(
        "[kimak] ContextMenu parts must be wrapped in ContextMenuRoot",
      );
    });

    it("throws when a part is used in a dropdown menu instead of a context menu", () => {
      expect(() => render(Misplaced, { part: "in-dropdown-menu" })).toThrow(
        "[kimak] ContextMenu parts must be wrapped in ContextMenuRoot",
      );
    });

    it("throws when a part is used outside the part it needs", () => {
      expect(() => render(Misplaced, { part: "sub-trigger" })).toThrow(
        "[kimak] ContextMenuSubTrigger must be wrapped in ContextMenuSub",
      );
      expect(() => render(Misplaced, { part: "sub-positioner" })).toThrow(
        "[kimak] ContextMenuSubPositioner must be wrapped in ContextMenuSub",
      );
      expect(() => render(Misplaced, { part: "sub-content" })).toThrow(
        "[kimak] ContextMenuSubContent must be wrapped in ContextMenuSub",
      );
      expect(() => render(Misplaced, { part: "radio-item" })).toThrow(
        "[kimak] ContextMenuRadioItem must be wrapped in ContextMenuRadioGroup",
      );
      expect(() => render(Misplaced, { part: "item-indicator" })).toThrow(
        "[kimak] ContextMenuItemIndicator must be wrapped in ContextMenuCheckboxItem or ContextMenuRadioItem",
      );
    });
  });

  describe("the area", () => {
    it("renders a div with the anatomy attributes, no ARIA, and no menu while closed", () => {
      render(Example);
      expect(area().tagName).toBe("DIV");
      expect(area()).toHaveAttribute("data-scope", "context-menu");
      expect(area()).toHaveAttribute("data-slot", "trigger");
      expect(area()).toHaveAttribute("data-state", "closed");
      expect(
        area()
          .getAttributeNames()
          .filter((name) => name.startsWith("aria-")),
      ).toEqual([]);
      for (const name of ["role", "type", "tabindex", "disabled", "data-disabled"]) {
        expect(area(), name).not.toHaveAttribute(name);
      }
      expect(screen.queryByRole("menu")).toBeNull();
      expect(positioner()).toBeNull();
    });

    it("forwards the host attributes and the consumer's handlers", async () => {
      const user = userEvent.setup();
      const oncontextmenu = vi.fn();
      render(Example, { areaProps: { id: "canvas", class: "canvas", oncontextmenu, title: "x" } });
      expect(area()).toHaveAttribute("id", "canvas");
      expect(area()).toHaveClass("canvas");
      expect(area()).toHaveAttribute("title", "x");
      await rightClick(user);
      expect(oncontextmenu).toHaveBeenCalledTimes(1);
      expect(menu()).not.toBeNull();
    });

    it("renders another element with as", async () => {
      const user = userEvent.setup();
      render(Example, { areaProps: { as: "section", "data-testid": "custom" } });
      const custom = screen.getByTestId("custom");
      expect(custom.tagName).toBe("SECTION");
      expect(custom).toHaveAttribute("data-slot", "trigger");
      await rightClick(user, 40, 50, custom);
      expect(menu()).not.toBeNull();
      expect(custom).toHaveAttribute("data-state", "open");
    });

    it("does not open, and leaves the browser's menu alone, when disabled", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(Example, { onOpenChange, areaProps: { disabled: true } });
      expect(area()).toHaveAttribute("data-disabled", "");
      const notPrevented = await fireEvent.contextMenu(area(), {
        button: 2,
        clientX: 40,
        clientY: 50,
      });
      // `fireEvent` returns false when a handler called `preventDefault()`.
      expect(notPrevented).toBe(true);
      await rightClick(user);
      expect(menu()).toBeNull();
      expect(onOpenChange).not.toHaveBeenCalled();
    });
  });

  describe("opening", () => {
    it("opens at the pointer with the menu portalled into the body, focused, with nothing highlighted", async () => {
      const user = userEvent.setup();
      const { container } = render(Example);
      await rightClick(user, 40, 50);
      await settle();

      const content = screen.getByRole("menu", { name: "Actions" });
      expect(content).toHaveAttribute("data-state", "open");
      expect(content).toHaveAttribute("data-scope", "context-menu");
      expect(content).toHaveAttribute("aria-orientation", "vertical");
      expect(content).not.toHaveAttribute("aria-labelledby");
      expect(content).toHaveAttribute("tabindex", "-1");
      expect(container.contains(content)).toBe(false);
      // The portal host is a `display: contents` wrapper appended to the body.
      expect(positioner()?.parentElement?.parentElement).toBe(document.body);
      expect(positioner()?.style.position).toBe("fixed");
      await waitFor(() => expect(transform()).toBe("translate3d(40px, 50px, 0)"));
      expect(content).toHaveFocus();
      expect(document.querySelector("[data-highlighted]")).toBeNull();
      expect(screen.getAllByRole("menuitem")).toHaveLength(5);
      expect(area()).toHaveAttribute("data-state", "open");
      expect(area()).not.toHaveFocus();
    });

    it("prevents the browser's menu", async () => {
      render(Example);
      expect(await fireEvent.contextMenu(area(), { button: 2, clientX: 40, clientY: 50 })).toBe(
        false,
      );
    });

    it("opens from an element inside the area", async () => {
      const user = userEvent.setup();
      render(Example, { inside: "inner" });
      await rightClick(user, 70, 80, screen.getByTestId("inner"));
      expect(menu()).not.toBeNull();
      await waitFor(() => expect(transform()).toBe("translate3d(70px, 80px, 0)"));
    });

    it("anchors at the center of the area for a contextmenu from the keyboard", async () => {
      render(Example);
      vi.spyOn(area(), "getBoundingClientRect").mockReturnValue(new DOMRect(100, 200, 80, 40));
      await fireEvent.contextMenu(area());
      await waitFor(() => expect(transform()).toBe("translate3d(140px, 220px, 0)"));
      expect(screen.getByRole("menu", { name: "Actions" })).toHaveFocus();
      expect(document.querySelector("[data-highlighted]")).toBeNull();
    });

    it("anchors at the center of the focused element inside the area", async () => {
      render(Example, { inside: "field" });
      const field = screen.getByRole("textbox", { name: "Name" });
      vi.spyOn(field, "getBoundingClientRect").mockReturnValue(new DOMRect(300, 400, 100, 20));
      focusElement(field);
      await fireEvent.contextMenu(field);
      await waitFor(() => expect(transform()).toBe("translate3d(350px, 410px, 0)"));
    });

    it("has no open or side props: it passes none of them to the machine", async () => {
      const user = userEvent.setup();
      // Untyped callers may still pass them. The machine props come from the spec.
      const untyped = { open: true, side: "right", align: "end", sideOffset: 40 } as object;
      render(Example, untyped);
      await settle();
      expect(menu()).toBeNull();
      await rightClick(user, 40, 50);
      expect(screen.getByRole("menu", { name: "Actions" })).toHaveAttribute("data-side", "bottom");
      await waitFor(() => expect(transform()).toBe("translate3d(40px, 50px, 0)"));
    });
  });

  describe("onOpenChange", () => {
    it("reports once per change: open, move (nothing), close", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(Example, { onOpenChange });
      await rightClick(user, 40, 50);
      expect(onOpenChange.mock.calls).toEqual([[true]]);
      await rightClick(user, 200, 300);
      expect(onOpenChange.mock.calls).toEqual([[true]]);
      await user.keyboard("{Escape}");
      expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    });

    it("exposes the open state, the point, and the highlight through useContextMenu", async () => {
      const user = userEvent.setup();
      render(StatusExample);
      // Hidden from the accessibility tree while a modal menu is open, like the area.
      const status = () => screen.getByRole("status", { hidden: true });
      expect(status()).toHaveTextContent("closed:none:none");
      await rightClick(user, 40, 50, screen.getByText("Area"));
      expect(status()).toHaveTextContent("open:none:40,50");
      await user.keyboard("{ArrowDown}");
      expect(status()).toHaveTextContent("open:set:40,50");
    });

    it("throws from useContextMenu outside its root", () => {
      expect(() => render(Probe)).toThrow(
        "[kimak] ContextMenu parts must be wrapped in ContextMenuRoot",
      );
    });

    it("opens at a point from code with setOpen", async () => {
      const user = userEvent.setup();
      render(OpenerExample);
      await user.click(screen.getByRole("button", { name: "Open at point" }));
      await settle();
      expect(menu()).not.toBeNull();
      await waitFor(() => expect(transform()).toBe("translate3d(12px, 34px, 0)"));
    });
  });

  describe("moving", () => {
    it("moves the open menu to another right click without closing it", async () => {
      const user = userEvent.setup();
      render(Example);
      await rightClick(user, 40, 50);
      const content = screen.getByRole("menu", { name: "Actions" });
      await rightClick(user, 200, 300);
      expect(screen.getByRole("menu", { name: "Actions" })).toBe(content);
      await waitFor(() => expect(transform()).toBe("translate3d(200px, 300px, 0)"));
      expect(content).toHaveFocus();
    });

    it("highlights nothing after it moved, and closes the open submenu", async () => {
      const user = userEvent.setup();
      render(Example);
      await rightClick(user, 40, 50);
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowRight}");
      expect(screen.getByRole("menu", { name: "More" })).toBeInTheDocument();
      await rightClick(user, 200, 300);
      expect(screen.queryByRole("menu", { name: "More" })).toBeNull();
      expect(menu()).not.toBeNull();
      expect(document.querySelector("[data-highlighted]")).toBeNull();
      expect(screen.getByRole("menu", { name: "Actions" })).toHaveFocus();
    });

    it("does nothing on a right click inside the menu", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(Example, { onOpenChange });
      await rightClick(user, 40, 50);
      await waitFor(() => expect(transform()).toBe("translate3d(40px, 50px, 0)"));
      // The menu is portalled: its event never reaches the area, whose handler would ignore it.
      const notPrevented = await fireEvent.contextMenu(item("Paste"), {
        button: 2,
        clientX: 300,
        clientY: 300,
      });
      // The browser's own menu stays out of the menu.
      expect(notPrevented).toBe(false);
      expect(menu()).not.toBeNull();
      expect(transform()).toBe("translate3d(40px, 50px, 0)");
      expect(onOpenChange.mock.calls).toEqual([[true]]);
    });

    it("does nothing on a right click inside a submenu", async () => {
      const user = userEvent.setup();
      render(Example);
      await rightClick(user, 40, 50);
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowRight}");
      await fireEvent.contextMenu(item("Save as"), { button: 2, clientX: 300, clientY: 300 });
      expect(screen.getByRole("menu", { name: "More" })).toBeInTheDocument();
      expect(transform()).toBe("translate3d(40px, 50px, 0)");
    });
  });

  describe("long press", () => {
    const touchDown = (x = 60, y = 70, pointerId = 1) =>
      fireEvent.pointerDown(area(), {
        pointerType: "touch",
        pointerId,
        button: 0,
        buttons: 1,
        clientX: x,
        clientY: y,
      });

    it("opens after 700 ms at the press point", async () => {
      vi.useFakeTimers();
      render(Example);
      await touchDown();
      vi.advanceTimersByTime(699);
      await settle();
      expect(menu()).toBeNull();
      vi.advanceTimersByTime(1);
      await settle();
      expect(menu()).not.toBeNull();
      expect(transform()).toBe("translate3d(60px, 70px, 0)");
      expect(screen.getByRole("menu", { name: "Actions" })).toHaveFocus();
    });

    it("is cancelled by a move, a release, a cancel, and a native contextmenu", async () => {
      vi.useFakeTimers();
      const onOpenChange = vi.fn();
      render(Example, { onOpenChange });
      const base = { pointerType: "touch", pointerId: 1 };

      await touchDown();
      await fireEvent.pointerMove(area(), { ...base, clientX: 60, clientY: 82 });
      vi.advanceTimersByTime(1000);
      await settle();
      expect(menu()).toBeNull();

      await touchDown();
      await fireEvent.pointerUp(area(), base);
      vi.advanceTimersByTime(1000);
      await settle();
      expect(menu()).toBeNull();

      await touchDown();
      await fireEvent.pointerCancel(area(), base);
      vi.advanceTimersByTime(1000);
      await settle();
      expect(menu()).toBeNull();

      await touchDown();
      vi.advanceTimersByTime(500);
      await fireEvent.contextMenu(area(), { button: 0, clientX: 61, clientY: 71 });
      vi.advanceTimersByTime(1000);
      await settle();
      expect(menu()).not.toBeNull();
      expect(transform()).toBe("translate3d(61px, 71px, 0)");
      expect(onOpenChange.mock.calls).toEqual([[true]]);
    });

    it("does not start for a mouse or while the area is disabled", async () => {
      vi.useFakeTimers();
      const view = render(Example);
      await fireEvent.pointerDown(area(), { pointerType: "mouse", pointerId: 1, button: 0 });
      vi.advanceTimersByTime(1000);
      await settle();
      expect(menu()).toBeNull();
      await view.rerender({ areaProps: { disabled: true } });
      await touchDown();
      vi.advanceTimersByTime(1000);
      await settle();
      expect(menu()).toBeNull();
    });

    it("drops a running long press when the area unmounts", async () => {
      vi.useFakeTimers();
      const { unmount } = render(Example);
      await touchDown();
      expect(vi.getTimerCount()).toBeGreaterThan(0);
      unmount();
      await settle();
      expect(vi.getTimerCount()).toBe(0);
    });
  });

  describe("dismissal", () => {
    it("closes on a press outside and reports it once", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(Example, { onOpenChange });
      await rightClick(user);
      await user.pointer({ keys: "[MouseLeft]", target: document.body });
      expect(menu()).toBeNull();
      expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    });

    it("closes on a primary press on the area, which is outside the menu", async () => {
      const user = userEvent.setup();
      render(Example, { modal: false });
      await rightClick(user);
      await user.pointer({ keys: "[MouseLeft]", target: area() });
      expect(menu()).toBeNull();
    });

    it("stays open on a press outside with closeOnInteractOutside false", async () => {
      const user = userEvent.setup();
      render(Example, { modal: false, closeOnInteractOutside: false });
      await rightClick(user);
      await user.click(outside());
      expect(menu()).not.toBeNull();
    });

    it("keeps the menu mounted until its exit animation finishes", async () => {
      const user = userEvent.setup();
      const exit = stubExitAnimation();
      render(Example);
      await rightClick(user);
      await settle();
      const content = screen.getByRole("menu", { name: "Actions" });
      await user.keyboard("{Escape}");
      expect(screen.getByRole("menu", { name: "Actions" })).toBe(content);
      expect(content).toHaveAttribute("data-state", "closed");
      expect(area()).toHaveAttribute("data-state", "closed");
      exit.finish();
      await waitFor(() => expect(menu()).toBeNull());
    });

    it("leaves no scroll lock, inert page, or open submenu behind when it unmounts while open", async () => {
      const user = userEvent.setup();
      const { container, unmount } = render(Example);
      await rightClick(user);
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowRight}");
      expect(screen.getByRole("menu", { name: "More" })).toBeInTheDocument();
      unmount();
      expect(document.documentElement.style.overflow).toBe("");
      expect(container).not.toHaveAttribute("inert");
      expect(document.querySelector('[data-scope="context-menu"]')).toBeNull();
      expect(document.querySelectorAll("[inert]")).toHaveLength(0);
    });
  });

  describe("focus", () => {
    it("returns focus to the element that had it on Escape, and never focuses the area", async () => {
      const user = userEvent.setup();
      render(Example, { inside: "field" });
      const field = screen.getByRole("textbox", { name: "Name" });
      const focused = vi.fn();
      area().addEventListener("focus", focused, true);
      focusElement(outside());
      // The keyboard's contextmenu does not move focus, so the element that had it is the opener.
      await fireEvent.contextMenu(area());
      await settle();
      expect(screen.getByRole("menu", { name: "Actions" })).toHaveFocus();
      await user.keyboard("{Escape}");
      expect(menu()).toBeNull();
      expect(outside()).toHaveFocus();

      focusElement(field);
      focused.mockClear();
      await fireEvent.contextMenu(field);
      await settle();
      await user.keyboard("{Escape}");
      expect(field).toHaveFocus();
      expect(area()).not.toHaveFocus();
    });

    it("returns focus to the element that had it after an item is activated", async () => {
      const user = userEvent.setup();
      const onAction = vi.fn();
      render(Example, { onAction });
      focusElement(outside());
      await fireEvent.contextMenu(area());
      await settle();
      await user.click(item("Paste"));
      expect(onAction).toHaveBeenCalledExactlyOnceWith("paste");
      expect(menu()).toBeNull();
      expect(outside()).toHaveFocus();
    });

    it("leaves focus where the user put it after a press outside a menu that is not modal", async () => {
      const user = userEvent.setup();
      render(Example, { modal: false });
      await rightClick(user);
      await user.click(outside());
      expect(menu()).toBeNull();
      expect(outside()).toHaveFocus();
    });
  });

  describe("modal", () => {
    it("locks the page scroll and makes the page inert while open, and restores both on close", async () => {
      const user = userEvent.setup();
      const { container } = render(Example);
      await rightClick(user);
      await settle();
      expect(document.documentElement.style.overflow).toBe("hidden");
      expect(container).toHaveAttribute("inert");
      expect(screen.getByRole("menu", { name: "Actions" })).not.toHaveAttribute("inert");
      await user.keyboard("{Escape}");
      expect(document.documentElement.style.overflow).toBe("");
      expect(container).not.toHaveAttribute("inert");
    });

    it("leaves the page interactive with modal false", async () => {
      const user = userEvent.setup();
      const { container } = render(Example, { modal: false });
      await rightClick(user);
      expect(document.documentElement.style.overflow).toBe("");
      expect(container).not.toHaveAttribute("inert");
      await user.click(outside());
      expect(menu()).toBeNull();
    });
  });

  describe("items", () => {
    it("runs the item's onclick on click and closes the menu", async () => {
      const user = userEvent.setup();
      const onAction = vi.fn();
      render(Example, { onAction });
      await rightClick(user);
      await user.click(item("Paste"));
      expect(onAction).toHaveBeenCalledExactlyOnceWith("paste");
      expect(menu()).toBeNull();
    });

    it("does nothing when a disabled item is clicked", async () => {
      const user = userEvent.setup();
      const onAction = vi.fn();
      render(Example, { onAction });
      await rightClick(user);
      expect(item("Cut")).toHaveAttribute("aria-disabled", "true");
      await user.click(item("Cut"));
      expect(onAction).not.toHaveBeenCalled();
      expect(menu()).not.toBeNull();
    });

    it("highlights the item the pointer moves over and gives it up when it leaves", async () => {
      const user = userEvent.setup();
      render(Example);
      await rightClick(user);
      await user.hover(item("Paste"));
      expect(item("Paste")).toHaveAttribute("data-highlighted", "");
      expect(item("Paste")).toHaveFocus();
      await user.unhover(item("Paste"));
      expect(document.querySelector("[data-highlighted]")).toBeNull();
      expect(screen.getByRole("menu", { name: "Actions" })).toHaveFocus();
    });

    it("toggles a checkbox item and selects a radio item, which the parent owns", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      const onValueChange = vi.fn();
      render(ItemsExample, { onCheckedChange, onValueChange });
      await rightClick(user, 40, 50, screen.getByText("Canvas"));
      const toolbar = screen.getByRole("menuitemcheckbox", { name: "Toolbar" });
      expect(toolbar).toHaveAttribute("aria-checked", "true");
      await user.click(toolbar);
      expect(onCheckedChange).toHaveBeenCalledExactlyOnceWith(false);
      // The parent keeps `checked`, and a checkbox item keeps the menu open.
      expect(screen.getByRole("menu", { name: "View" })).toBeInTheDocument();
      expect(toolbar).toHaveAttribute("aria-checked", "true");

      await user.click(screen.getByRole("menuitemradio", { name: "Large" }));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("large");
      expect(screen.getByRole("menuitemradio", { name: "Small" })).toHaveAttribute(
        "aria-checked",
        "true",
      );
      expect(screen.getByRole("menu", { name: "View" })).toBeInTheDocument();
    });

    it("opens a submenu on hover and by key, and closes it with Escape or the arrow back", async () => {
      const user = userEvent.setup();
      render(Example);
      await rightClick(user);
      await user.hover(item("More"));
      await waitFor(() => expect(screen.getByRole("menu", { name: "More" })).toBeInTheDocument());
      expect(screen.getByRole("menu", { name: "More" })).toHaveAttribute(
        "data-scope",
        "context-menu",
      );
      await user.keyboard("{ArrowRight}");
      expect(item("Save as")).toHaveFocus();
      await user.keyboard("{Escape}");
      expect(screen.queryByRole("menu", { name: "More" })).toBeNull();
      expect(item("More")).toHaveFocus();
      expect(menu()).not.toBeNull();
      await user.keyboard("{ArrowRight}");
      await user.keyboard("{ArrowLeft}");
      expect(screen.queryByRole("menu", { name: "More" })).toBeNull();
      expect(menu()).not.toBeNull();
    });

    it("closes the whole menu when an item of a submenu is activated", async () => {
      const user = userEvent.setup();
      const onAction = vi.fn();
      render(Example, { onAction });
      await rightClick(user);
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowRight}");
      await user.click(item("Print"));
      expect(onAction).toHaveBeenCalledExactlyOnceWith("print");
      expect(menu()).toBeNull();
      expect(screen.queryByRole("menu", { name: "More" })).toBeNull();
    });

    it("renders an item as a link with as", async () => {
      const user = userEvent.setup();
      render(Example, { extra: "link" });
      await rightClick(user);
      expect(screen.getByRole("menuitem", { name: "Docs" }).tagName).toBe("A");
    });

    it("does not render a dropdown menu item as a context menu one", async () => {
      // The parts are the same components: a dropdown item in a context menu root is still wired.
      const user = userEvent.setup();
      render(Example, { extra: "dropdown-item" });
      await rightClick(user);
      expect(screen.getByRole("menuitem", { name: "Docs" })).toHaveAttribute(
        "data-scope",
        "context-menu",
      );
    });
  });

  describe("keyboard", () => {
    type Outcome = (
      user: User,
      binding: PressTarget,
      onAction: Mock<(name: string) => void>,
    ) => Promise<void>;

    /** Opens the menu with a `contextmenu` event, which is what the context menu key sends. */
    async function open() {
      focusElement(outside());
      await fireEvent.contextMenu(area());
      await settle();
      expect(screen.getByRole("menu", { name: "Actions" })).toHaveFocus();
    }

    /** Opens the "More" submenu with the keyboard and leaves focus on its first item. */
    async function openSubmenu(user: User) {
      await open();
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
      expect(item("More")).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(item("Save as")).toHaveFocus();
    }

    const activateHighlighted: Outcome = async (user, binding, onAction) => {
      await open();
      await user.keyboard("{ArrowDown}");
      expect(item("Copy")).toHaveFocus();
      await press(user, binding);
      expect(onAction).toHaveBeenCalledExactlyOnceWith("copy");
      expect(menu()).toBeNull();
      expect(outside()).toHaveFocus();
    };

    const closeTree: Outcome = async (user, binding) => {
      await openSubmenu(user);
      await press(user, binding);
      expect(menu()).toBeNull();
      expect(screen.queryByRole("menu", { name: "More" })).toBeNull();
      expect(outside()).toHaveFocus();
    };

    const opensSubmenu: Outcome = async (user, binding) => {
      await open();
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
      expect(item("More")).toHaveFocus();
      await press(user, binding);
      expect(screen.getByRole("menu", { name: "More" })).toBeInTheDocument();
      expect(item("Save as")).toHaveFocus();
      expect(item("Save as")).toHaveAttribute("data-highlighted", "");
      expect(item("More")).toHaveAttribute("aria-expanded", "true");
    };

    const closesSubmenu: Outcome = async (user, binding) => {
      await openSubmenu(user);
      await press(user, binding);
      expect(screen.queryByRole("menu", { name: "More" })).toBeNull();
      expect(item("More")).toHaveFocus();
      expect(menu()).not.toBeNull();
    };

    /**
     * What each spec keyboard row does, keyed by `<key>:<slot>`. Every outcome runs the key on
     * the part the row names, and checks what the row says happens. There is no row for the
     * area: the keys that open the menu reach it as a `contextmenu` event.
     */
    const outcomes: Record<string, { props?: Record<string, unknown>; run: Outcome }> = {
      "Arrow Down:content": {
        run: async (user, binding) => {
          await open();
          await press(user, binding);
          expect(item("Copy")).toHaveFocus();
          // Cut is disabled, so the next one is Paste; the end of the menu is a stop.
          await press(user, binding);
          expect(item("Paste")).toHaveFocus();
          await press(user, binding);
          await press(user, binding);
          expect(item("Delete")).toHaveFocus();
          await press(user, binding);
          expect(item("Delete")).toHaveFocus();
        },
      },
      "Arrow Up:content": {
        run: async (user, binding) => {
          await open();
          await press(user, binding);
          expect(item("Delete")).toHaveFocus();
          await press(user, binding);
          expect(item("More")).toHaveFocus();
          await user.keyboard("{Home}");
          await press(user, binding);
          expect(item("Copy")).toHaveFocus();
        },
      },
      "Home:content": {
        run: async (user, binding) => {
          await open();
          await user.keyboard("{ArrowUp}");
          expect(item("Delete")).toHaveFocus();
          await press(user, binding);
          expect(item("Copy")).toHaveFocus();
        },
      },
      "End:content": {
        run: async (user, binding) => {
          await open();
          await press(user, binding);
          expect(item("Delete")).toHaveFocus();
        },
      },
      "Enter:content": { run: activateHighlighted },
      "Space:content": { run: activateHighlighted },
      "Escape:content": {
        run: async (user, binding) => {
          await open();
          await press(user, binding);
          expect(menu()).toBeNull();
          expect(outside()).toHaveFocus();
        },
      },
      "Escape:sub-content": {
        run: async (user, binding) => {
          await openSubmenu(user);
          await press(user, binding);
          expect(screen.queryByRole("menu", { name: "More" })).toBeNull();
          expect(item("More")).toHaveFocus();
          expect(menu()).not.toBeNull();
        },
      },
      "Tab:content": { run: closeTree },
      "Shift + Tab:content": { run: closeTree },
      "Character:content": {
        run: async (user, binding) => {
          await open();
          await press(user, binding, { character: "p" });
          expect(item("Paste")).toHaveFocus();
        },
      },
      "Arrow Right:sub-trigger": { run: opensSubmenu },
      "Arrow Left:sub-trigger": { props: { dir: "rtl" }, run: opensSubmenu },
      "Enter:sub-trigger": { run: opensSubmenu },
      "Space:sub-trigger": { run: opensSubmenu },
      "Arrow Left:sub-content": { run: closesSubmenu },
      "Arrow Right:sub-content": { props: { dir: "rtl" }, run: closesSubmenu },
    };

    it.each(contextMenuSpec.keyboard)("$key on $slot: $then", async (binding) => {
      const user = userEvent.setup();
      const outcome = outcomes[`${binding.key}:${binding.slot}`]!;
      const onAction = vi.fn<(name: string) => void>();
      render(Example, { onAction, ...outcome.props });
      await outcome.run(user, binding, onAction);
    });

    it("has an outcome for every spec keyboard row, and no other", () => {
      expect(Object.keys(outcomes).sort()).toEqual(
        contextMenuSpec.keyboard.map((binding) => `${binding.key}:${binding.slot}`).sort(),
      );
    });

    it("stops at the ends of the menu by default and wraps with loopFocus", async () => {
      const user = userEvent.setup();
      const { unmount } = render(Example);
      await open();
      await user.keyboard("{ArrowDown}{ArrowUp}");
      expect(item("Copy")).toHaveFocus();
      unmount();

      render(Example, { loopFocus: true });
      await open();
      await user.keyboard("{ArrowDown}{ArrowUp}");
      expect(item("Delete")).toHaveFocus();
    });

    it("keeps the menu open on Escape with closeOnEscape false", async () => {
      const user = userEvent.setup();
      render(Example, { closeOnEscape: false });
      await open();
      await user.keyboard("{Escape}");
      expect(menu()).not.toBeNull();
    });
  });

  describe("ARIA and data attributes", () => {
    const attributesOf = (element: Element, prefix: string) =>
      element
        .getAttributeNames()
        .filter((name) => name.startsWith(prefix) && name !== "data-scope" && name !== "data-slot");

    /** Checks one rendered part against its spec contract and returns it. */
    function expectMatchesSpec(slot: (typeof contextMenuAnatomy.parts)[number], index = 0) {
      const part = contextMenuSpec.parts[slot] as {
        role?: string;
        dataAttrs: readonly string[];
        dataStates?: readonly string[];
        ariaAttrs?: readonly string[];
      };
      const element = document.querySelectorAll(`[data-slot="${slot}"]`)[index];
      expect(element, slot).toBeTruthy();
      expect(element, slot).toHaveAttribute("data-scope", "context-menu");
      if (part.role) expect(element, slot).toHaveAttribute("role", part.role);
      else expect(element, slot).not.toHaveAttribute("role");
      for (const name of attributesOf(element!, "data-")) {
        expect(part.dataAttrs, `${slot} emits ${name}`).toContain(name);
      }
      for (const name of attributesOf(element!, "aria-")) {
        // The label of the content comes from the consumer: it has no trigger to take one from.
        if (slot === "content" && name === "aria-label") continue;
        expect(part.ariaAttrs ?? [], `${slot} emits ${name}`).toContain(name);
      }
      const state = element!.getAttribute("data-state");
      if (state !== null) expect(part.dataStates, `${slot} state ${state}`).toContain(state);
      return element!;
    }

    it("emits only what the spec lists on every part while the menu is closed", async () => {
      render(FullExample);
      await settle();
      for (const slot of contextMenuAnatomy.parts) {
        if (slot === "sub" || slot === "shortcut") continue;
        expectMatchesSpec(slot);
      }
      for (const slot of [
        "trigger",
        "positioner",
        "content",
        "sub-trigger",
        "sub-content",
      ] as const) {
        expect(expectMatchesSpec(slot)).toHaveAttribute("data-state", "closed");
      }
    });

    it("emits only what the spec lists on every part while the menu is open", async () => {
      const user = userEvent.setup();
      // Not modal: a modal menu marks the parts that were mounted before it opened as hidden.
      render(FullExample, { modal: false });
      await rightClick(user, 40, 50, screen.getByText("Canvas"));
      await settle();
      for (const slot of contextMenuAnatomy.parts) {
        if (slot === "sub" || slot === "shortcut") continue;
        expectMatchesSpec(slot);
      }
      const content = expectMatchesSpec("content");
      expect(content).toHaveAttribute("data-state", "open");
      expect(content).toHaveAttribute("aria-label", "View");
      expect(expectMatchesSpec("trigger")).toHaveAttribute("data-state", "open");
      expect(
        expectMatchesSpec("trigger")
          .getAttributeNames()
          .filter((n) => n.startsWith("aria-")),
      ).toEqual([]);
    });

    it("gives the checkbox items, radio items, and indicators their state and aria-checked", async () => {
      render(FullExample);
      await settle();
      expect(expectMatchesSpec("checkbox-item", 0)).toHaveAttribute("aria-checked", "true");
      expect(expectMatchesSpec("checkbox-item", 1)).toHaveAttribute("aria-checked", "mixed");
      expect(expectMatchesSpec("radio-item", 0)).toHaveAttribute("data-state", "checked");
      const large = expectMatchesSpec("radio-item", 1);
      expect(large).toHaveAttribute("aria-disabled", "true");
      expect(large).toHaveAttribute("data-disabled", "");
      expect(expectMatchesSpec("item-indicator", 1)).toHaveAttribute("data-state", "indeterminate");
      expect(expectMatchesSpec("item-indicator", 0)).toHaveAttribute("aria-hidden", "true");
    });

    it("gives the sub trigger the aria of the submenu it opens, and labels the submenu by it", async () => {
      render(FullExample);
      await settle();
      const subTrigger = expectMatchesSpec("sub-trigger");
      expect(subTrigger).toHaveAttribute("role", "menuitem");
      expect(subTrigger).toHaveAttribute("aria-haspopup", "menu");
      expect(subTrigger).toHaveAttribute("aria-expanded", "false");
      expect(expectMatchesSpec("sub-content")).toHaveAttribute("aria-labelledby", subTrigger.id);
    });

    it("emits the decorative parts: shortcut, separator, group, and label", async () => {
      render(FullExample);
      await settle();
      expect(expectMatchesSpec("separator")).toHaveAttribute("aria-orientation", "horizontal");
      expect(expectMatchesSpec("group")).toHaveAttribute(
        "aria-labelledby",
        expectMatchesSpec("label").id,
      );
      const shortcut = document.querySelector('[data-slot="shortcut"]');
      expect(shortcut).toHaveAttribute("data-scope", "context-menu");
      expect(shortcut?.tagName).toBe("SPAN");
    });

    it("has no arrow part", async () => {
      render(FullExample);
      await settle();
      expect(document.querySelector('[data-slot="arrow"]')).toBeNull();
      expect(contextMenuAnatomy.parts).not.toContain("arrow");
    });
  });

  describe("ids", () => {
    it("derives the part ids from id and lets ids override them", async () => {
      const user = userEvent.setup();
      render(Example, { id: "page", ids: { content: "page-menu" } });
      expect(area()).toHaveAttribute("id", "page:trigger");
      await rightClick(user);
      expect(screen.getByRole("menu", { name: "Actions" })).toHaveAttribute("id", "page-menu");
      expect(positioner()).toHaveAttribute("id", "page:positioner");
    });

    it("generates ids for the parts and for every item", async () => {
      const user = userEvent.setup();
      render(Example);
      await rightClick(user);
      const ids = screen.getAllByRole("menuitem").map((element) => element.id);
      expect(ids.every(Boolean)).toBe(true);
      expect(new Set(ids).size).toBe(ids.length);
      expect(area().id).toMatch(/:trigger$/);
    });

    it("generates ids from $props.id() that differ per root", () => {
      render(TwinExample);
      const ids = [...document.querySelectorAll('[data-slot="trigger"]')].map(
        (element) => element.id,
      );
      expect(ids).toHaveLength(2);
      expect(ids[0]).toMatch(/^kimak-.+:trigger$/);
      expect(ids[0]).not.toBe(ids[1]);
    });

    it("derives the ids of a submenu from its own id", async () => {
      const user = userEvent.setup();
      render(Example);
      await rightClick(user);
      await user.click(item("More"));
      await settle();
      const subContent = screen.getByRole("menu", { name: "More" });
      expect(item("More").id).toMatch(/:sub-trigger$/);
      expect(subContent.id).toBe(item("More").id.replace(":sub-trigger", ":sub-content"));
      expect(item("More")).toHaveAttribute("aria-controls", subContent.id);
    });
  });

  describe("direction", () => {
    it("passes dir to the area, the menu, and its submenus", async () => {
      const user = userEvent.setup();
      render(Example, { dir: "rtl" });
      expect(area()).toHaveAttribute("dir", "rtl");
      await rightClick(user);
      expect(screen.getByRole("menu", { name: "Actions" })).toHaveAttribute("dir", "rtl");
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowLeft}");
      expect(screen.getByRole("menu", { name: "More" })).toHaveAttribute("dir", "rtl");
    });
  });

  describe("binding", () => {
    // The menu of the fixture is not modal, so the outputs stay reachable while it is open.
    it("starts a bound variable that is undefined from the part's own default", async () => {
      const user = userEvent.setup();
      render(BoundExample);
      await rightClick(user, 40, 50, screen.getByText("Canvas"));
      expect(screen.getByTestId("checked")).toHaveTextContent("undefined");
      expect(screen.getByTestId("value")).toHaveTextContent("undefined");
      expect(screen.getByTestId("sub-open")).toHaveTextContent("undefined");
      expect(screen.getByRole("menuitemcheckbox", { name: "Toolbar" })).toHaveAttribute(
        "aria-checked",
        "false",
      );
      expect(screen.getByRole("menuitemradio", { name: "Small" })).toHaveAttribute(
        "aria-checked",
        "false",
      );
    });

    it("writes every change back to bind:checked, also on a variable that starts undefined", async () => {
      const user = userEvent.setup();
      render(BoundExample);
      await rightClick(user, 40, 50, screen.getByText("Canvas"));
      const toolbar = () => screen.getByRole("menuitemcheckbox", { name: "Toolbar" });
      await user.click(toolbar());
      expect(screen.getByTestId("checked")).toHaveTextContent("true");
      expect(toolbar()).toHaveAttribute("aria-checked", "true");
      await user.click(toolbar());
      expect(screen.getByTestId("checked")).toHaveTextContent("false");
      expect(toolbar()).toHaveAttribute("aria-checked", "false");
    });

    it("writes every change back to bind:value, also on a variable that starts undefined", async () => {
      const user = userEvent.setup();
      render(BoundExample);
      await rightClick(user, 40, 50, screen.getByText("Canvas"));
      await user.click(screen.getByRole("menuitemradio", { name: "Large" }));
      expect(screen.getByTestId("value")).toHaveTextContent("large");
      expect(screen.getByRole("menuitemradio", { name: "Large" })).toHaveAttribute(
        "aria-checked",
        "true",
      );
    });

    it("writes every change back to bind:open of a submenu, also on a variable that starts undefined", async () => {
      const user = userEvent.setup();
      render(BoundExample);
      await rightClick(user, 40, 50, screen.getByText("Canvas"));
      await user.click(item("More"));
      expect(screen.getByTestId("sub-open")).toHaveTextContent("true");
      expect(screen.getByRole("menu", { name: "More" })).toBeInTheDocument();
      await user.keyboard("{Escape}");
      expect(screen.getByTestId("sub-open")).toHaveTextContent("false");
      expect(screen.queryByRole("menu", { name: "More" })).toBeNull();
    });
  });

  describe("event delegation", () => {
    // Svelte delegates `contextmenu`, `pointerdown`, `pointermove`, and `pointerup` to the root
    // (`pointercancel` is not delegated). The area compares the target of the event with the
    // element a handler was written on, so that element must be what `currentTarget` reads, and
    // the target must stay the element the event started on.
    it("passes the area as currentTarget and the element inside it as target", async () => {
      const seen = new Map<string, { currentTarget: unknown; target: unknown }>();
      render(DelegationExample, {
        onEvent: (name: string, event: Event) =>
          seen.set(name, { currentTarget: event.currentTarget, target: event.target }),
      });
      const inner = screen.getByTestId("inner");
      await fireEvent.pointerDown(inner, { pointerType: "mouse", pointerId: 1 });
      await fireEvent.pointerMove(inner, { pointerType: "mouse", pointerId: 1 });
      await fireEvent.pointerUp(inner, { pointerType: "mouse", pointerId: 1 });
      await fireEvent.pointerCancel(inner, { pointerType: "mouse", pointerId: 1 });
      await fireEvent.contextMenu(inner, { button: 2, clientX: 10, clientY: 20 });
      for (const name of [
        "area:pointerdown",
        "area:pointermove",
        "area:pointerup",
        "area:pointercancel",
        "area:contextmenu",
      ]) {
        expect(seen.get(name)?.currentTarget, `${name} currentTarget`).toBe(area());
        expect(seen.get(name)?.target, `${name} target`).toBe(inner);
      }
      await settle();
      expect(menu()).not.toBeNull();
    });

    it("opens from an element inside the area, at its coordinates", async () => {
      const user = userEvent.setup();
      render(DelegationExample, { onEvent: () => {} });
      await rightClick(user, 33, 44, screen.getByTestId("inner"));
      await waitFor(() => expect(transform()).toBe("translate3d(33px, 44px, 0)"));
    });

    it("never runs the area's handler for a right click on the portalled menu", async () => {
      const user = userEvent.setup();
      const onEvent = vi.fn();
      render(DelegationExample, { onEvent });
      await rightClick(user, 40, 50);
      await waitFor(() => expect(transform()).toBe("translate3d(40px, 50px, 0)"));
      onEvent.mockClear();

      // The menu sits in the body, outside the area: Svelte walks the real DOM, so the event
      // reaches the content's own handler and stops there.
      const notPrevented = await fireEvent.contextMenu(item("Copy"), {
        button: 2,
        clientX: 300,
        clientY: 300,
      });
      expect(notPrevented).toBe(false);
      expect(onEvent.mock.calls.map(([name]) => name)).toEqual(["content:contextmenu"]);
      expect(transform()).toBe("translate3d(40px, 50px, 0)");
      expect(menu()).not.toBeNull();
    });
  });

  describe("cleanup", () => {
    it("does not make an effect that sends events to the context menu depend on it", async () => {
      const user = userEvent.setup();
      const onRun = vi.fn();
      // The machine tells its subscribers while the sender's effect runs: core reads the snapshot
      // there. That read must not subscribe the effect to the menu.
      render(EffectExample, { onRun });
      await settle();
      expect(menu()).not.toBeNull();
      expect(onRun).toHaveBeenCalledTimes(1);

      await user.keyboard("{ArrowDown}{Escape}");
      await settle();
      expect(menu()).toBeNull();
      expect(onRun).toHaveBeenCalledTimes(1);
    });

    it("gives the parts one service object per menu, the root's and each submenu's", async () => {
      const user = userEvent.setup();
      let root: DropdownMenuService | undefined;
      let sub: DropdownMenuService | undefined;
      render(ServiceExample, {
        onService: (next: DropdownMenuService) => (root = next),
        onSubService: (next: DropdownMenuService) => (sub = next),
      });
      await rightClick(user, 40, 50, screen.getByText("Area"));
      await settle();
      expect(root).toBeDefined();
      expect(sub).toBeDefined();
      expect(sub).not.toBe(root);
      expect(sub?.getSnapshot().props.parent).toBe(root);
      expect(root?.refs.area).toBe(area());
      expect(root?.refs.content).toBe(screen.getByRole("menu", { name: "Actions" }));
    });
  });

  describe("accessibility", () => {
    it("has no axe violations while closed", async () => {
      const { container } = render(Example);
      await expectNoAxeViolations(container);
    });

    it("has no axe violations while open, with a label, and with a submenu open", async () => {
      const user = userEvent.setup();
      render(Example);
      await rightClick(user);
      await expectNoAxeViolations(document.body);
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowRight}");
      expect(screen.getByRole("menu", { name: "More" })).toBeInTheDocument();
      await expectNoAxeViolations(document.body);
    });

    it("has no axe violations with every part rendered", async () => {
      const user = userEvent.setup();
      render(FullExample);
      await rightClick(user, 40, 50, screen.getByText("Canvas"));
      await expectNoAxeViolations(document.body);
    });
  });
});
