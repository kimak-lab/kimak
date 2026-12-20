// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { dropdownMenuSpec } from "@kimak/spec";
import { resetDismissStack, trackDismissableLayer } from "../platform/dismiss.js";
import { trackFocusScope } from "../platform/focus.js";
import {
  createMenuNodes,
  hover,
  mountDropdownMenu,
  openWithKey,
  openWithPointer,
  pointer,
  pressKey,
  releaseKey,
  type DropdownMenuHarness,
  type HarnessOptions,
  type MenuNode,
} from "./__fixtures__/dropdown-menu.harness.js";

let mounted: DropdownMenuHarness | null = null;

function mount(options: HarnessOptions = {}): DropdownMenuHarness {
  mounted = mountDropdownMenu(options);
  return mounted;
}

const active = () => document.activeElement;

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  mounted?.destroy();
  mounted = null;
  resetDismissStack();
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
  document.body.innerHTML = "";
  document.body.removeAttribute("style");
  document.documentElement.removeAttribute("style");
});

describe("trackDropdownMenu: opening", () => {
  it("opens on a click of the trigger and focuses the content with nothing highlighted", () => {
    const menu = mount();
    expect(menu.content()).toBeNull();
    openWithPointer(menu);
    expect(menu.isOpen()).toBe(true);
    expect(active()).toBe(menu.content());
    expect(menu.highlighted()).toEqual([]);
    expect(menu.trigger?.getAttribute("aria-expanded")).toBe("true");
    expect(menu.trigger?.getAttribute("aria-controls")).toBe("menu:content");
    expect(menu.content()?.getAttribute("aria-labelledby")).toBe("menu:trigger");
  });

  it("closes on a second click of the trigger", () => {
    const menu = mount();
    openWithPointer(menu);
    menu.trigger?.click();
    expect(menu.isOpen()).toBe(false);
    expect(menu.content()).toBeNull();
  });

  it("does not open from a disabled trigger", () => {
    const menu = mount({ triggerDisabled: true });
    expect(menu.trigger?.hasAttribute("disabled")).toBe(true);
    expect(menu.trigger?.hasAttribute("data-disabled")).toBe(true);
    menu.trigger?.click();
    menu.trigger?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(menu.isOpen()).toBe(false);
  });

  it.each(dropdownMenuSpec.keyboard.filter((binding) => binding.slot === "trigger"))(
    "$code on the trigger: $then",
    (binding) => {
      const menu = mount();
      menu.trigger?.focus();
      const key = binding.code === "Space" ? " " : binding.code;
      const event = pressKey(key);
      expect(event.defaultPrevented).toBe(true);
      expect(menu.isOpen()).toBe(true);
      const expected = binding.code === "ArrowUp" ? "delete" : "copy";
      expect(active()).toBe(menu.item(expected));
      expect(menu.highlighted()).toEqual([expected]);
    },
  );

  it("highlights the first enabled item when the first item is disabled", () => {
    const nodes: MenuNode[] = [
      { type: "item", id: "a", label: "A", disabled: true },
      { type: "item", id: "b", label: "B" },
    ];
    const menu = mount({ nodes });
    expect(openWithKey(menu)).toBe(menu.item("b"));
  });

  it("highlights the last enabled item when the last item is disabled", () => {
    const nodes: MenuNode[] = [
      { type: "item", id: "a", label: "A" },
      { type: "item", id: "b", label: "B", disabled: true },
    ];
    const menu = mount({ nodes });
    expect(openWithKey(menu, "ArrowUp")).toBe(menu.item("a"));
  });

  it("closes an open menu on Enter and Space on the trigger", () => {
    const menu = mount({ props: { modal: false } });
    for (const key of ["Enter", " "]) {
      openWithKey(menu);
      expect(menu.isOpen()).toBe(true);
      menu.trigger?.focus();
      pressKey(key);
      expect(menu.isOpen()).toBe(false);
    }
  });

  it("moves focus into an open menu on ArrowDown and ArrowUp on the trigger", () => {
    const menu = mount({ props: { modal: false } });
    openWithPointer(menu);
    menu.trigger?.focus();
    pressKey("ArrowDown");
    expect(active()).toBe(menu.item("copy"));
    menu.trigger?.focus();
    pressKey("ArrowUp");
    expect(active()).toBe(menu.item("delete"));
    expect(menu.isOpen()).toBe(true);
  });

  it("ignores the trigger keys while a modifier is held", () => {
    const menu = mount();
    menu.trigger?.focus();
    pressKey("ArrowDown", { ctrlKey: true });
    pressKey("Enter", { metaKey: true });
    expect(menu.isOpen()).toBe(false);
  });

  it("keeps the key up of Space on the trigger from clicking it again", () => {
    const menu = mount();
    menu.trigger?.focus();
    expect(releaseKey(" ").defaultPrevented).toBe(true);
    expect(releaseKey("a").defaultPrevented).toBe(false);
  });

  it("opens with defaultOpen and focuses the content", () => {
    const menu = mount({ props: { defaultOpen: true } });
    expect(menu.isOpen()).toBe(true);
    expect(active()).toBe(menu.content());
  });

  it("opens and closes with a controlled open prop and reports the requests", () => {
    const onOpenChange = vi.fn();
    const menu = mount({ props: { open: false, onOpenChange } });
    menu.trigger?.click();
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(menu.isOpen()).toBe(false);
    menu.service.setProps({ ...menu.service.getSnapshot().props, open: true });
    menu.service.flush();
    expect(menu.isOpen()).toBe(true);
    expect(menu.content()).not.toBeNull();
    menu.service.setProps({ ...menu.service.getSnapshot().props, open: false });
    menu.sync();
    menu.service.flush();
    menu.service.send({ type: "CLOSE" });
    expect(menu.content()).toBeNull();
  });

  it("writes the measured position onto the positioner", () => {
    const menu = mount({ props: { defaultOpen: true } });
    const positioner = menu.positioner();
    expect(positioner?.getAttribute("data-side")).toBe("bottom");
    expect(positioner?.style.getPropertyValue("--kimak-anchor-width")).toBe("80px");
    expect(positioner?.style.transform).toBe("translate3d(100px, 134px, 0)");
  });
});

describe("trackDropdownMenu: scrolling to the entry", () => {
  const AVAILABLE_HEIGHT = "--kimak-available-height";
  /** What each `scrollIntoView` call saw: the item, and the height its positioner had by then. */
  const calls: Array<{ item: Element; height: string }> = [];

  beforeEach(() => {
    calls.length = 0;
    // jsdom has no layout and no `scrollIntoView`: a spy that records the state of the positioner
    // at the moment of each call stands in for the scroll.
    Element.prototype.scrollIntoView = function (this: Element) {
      const positioner = this.closest<HTMLElement>(
        '[data-slot="positioner"], [data-slot="sub-positioner"]',
      );
      calls.push({
        item: this,
        height: positioner?.style.getPropertyValue(AVAILABLE_HEIGHT) ?? "",
      });
    };
  });

  afterEach(() => {
    delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
    vi.unstubAllGlobals();
  });

  /** The available height of the position a service holds, as its positioner shows it. */
  const measuredHeight = (service: DropdownMenuHarness["service"]) =>
    `${service.getSnapshot().context.position?.availableHeight}px`;

  it("scrolls the last item into view again once the menu has its measured size", async () => {
    const menu = mount();
    openWithKey(menu, "ArrowUp");
    await Promise.resolve();
    expect(menu.highlighted()).toEqual(["delete"]);
    // Focus scrolls natively, which jsdom does not do and the spy does not see. The one call is
    // ours, and it comes after the position was written onto the positioner.
    expect(calls.map((call) => call.item)).toEqual([menu.item("delete")]);
    expect(calls[0]?.height).toBe(measuredHeight(menu.service));
    // Focus is not moved again.
    expect(active()).toBe(menu.item("delete"));
  });

  it("scrolls the first item into view again when ArrowDown opened the menu", async () => {
    const menu = mount();
    openWithKey(menu, "ArrowDown");
    await Promise.resolve();
    expect(calls.map((call) => call.item)).toEqual([menu.item("copy")]);
    expect(calls[0]?.height).toBe(measuredHeight(menu.service));
  });

  it("does not scroll again on later repositions of the same opening", async () => {
    const menu = mount();
    openWithKey(menu, "ArrowUp");
    await Promise.resolve();
    expect(calls).toHaveLength(1);
    const before = measuredHeight(menu.service);
    vi.stubGlobal("innerHeight", window.innerHeight - 200);
    window.dispatchEvent(new Event("resize"));
    vi.advanceTimersByTime(50);
    await Promise.resolve();
    // The menu was measured again and written again, and the user's own scroll is left alone.
    expect(measuredHeight(menu.service)).not.toBe(before);
    expect(menu.positioner()?.style.getPropertyValue(AVAILABLE_HEIGHT)).toBe(
      measuredHeight(menu.service),
    );
    expect(calls).toHaveLength(1);
  });

  it("scrolls again only when the room changed since the last opening", async () => {
    const menu = mount();
    openWithKey(menu, "ArrowUp");
    await Promise.resolve();
    const first = measuredHeight(menu.service);
    menu.service.send({ type: "CLOSE" });
    expect(menu.isOpen()).toBe(false);

    // The same room: the menu opens with the limit it was measured with, so the scroll that
    // comes with focus is right and there is nothing to do again.
    calls.length = 0;
    openWithKey(menu, "ArrowUp");
    await Promise.resolve();
    expect(menu.positioner()?.style.getPropertyValue(AVAILABLE_HEIGHT)).toBe(first);
    expect(calls).toEqual([]);
    menu.service.send({ type: "CLOSE" });

    // Another room: it opens with the old limit and is scrolled again under the new one.
    vi.stubGlobal("innerHeight", window.innerHeight - 200);
    openWithKey(menu, "ArrowUp");
    await Promise.resolve();
    expect(measuredHeight(menu.service)).not.toBe(first);
    expect(calls.map((call) => call.height)).toEqual([measuredHeight(menu.service)]);
  });

  it("does not scroll when nothing is highlighted", async () => {
    const menu = mount();
    openWithPointer(menu);
    await Promise.resolve();
    expect(menu.highlighted()).toEqual([]);
    expect(calls).toEqual([]);
  });

  it("does not scroll after the menu closed before it was measured", async () => {
    const menu = mount();
    openWithKey(menu, "ArrowUp");
    menu.service.send({ type: "CLOSE" });
    calls.length = 0;
    await Promise.resolve();
    expect(calls).toEqual([]);
  });
});

describe("trackDropdownMenu: keyboard", () => {
  it("moves the highlight with ArrowDown, skipping disabled items", () => {
    const menu = mount();
    openWithKey(menu);
    pressKey("ArrowDown");
    expect(active()).toBe(menu.item("paste"));
    expect(menu.highlighted()).toEqual(["paste"]);
    pressKey("ArrowDown");
    expect(active()).toBe(menu.item("hidden"));
  });

  it("moves the highlight with ArrowUp, skipping disabled items", () => {
    const menu = mount();
    openWithKey(menu);
    menu.item("paste").focus();
    pressKey("ArrowUp");
    expect(active()).toBe(menu.item("copy"));
  });

  it("highlights the first item on ArrowDown and the last on ArrowUp while the content has focus", () => {
    const menu = mount();
    openWithPointer(menu);
    expect(pressKey("ArrowDown").defaultPrevented).toBe(true);
    expect(active()).toBe(menu.item("copy"));
    menu.content()?.focus();
    expect(menu.highlighted()).toEqual([]);
    pressKey("ArrowUp");
    expect(active()).toBe(menu.item("delete"));
  });

  it("stops at the ends of the menu by default", () => {
    const menu = mount();
    openWithKey(menu);
    pressKey("ArrowUp");
    expect(active()).toBe(menu.item("copy"));
    menu.item("delete").focus();
    pressKey("ArrowDown");
    expect(active()).toBe(menu.item("delete"));
  });

  it("wraps around at the ends with loopFocus", () => {
    const menu = mount({ props: { loopFocus: true } });
    openWithKey(menu);
    pressKey("ArrowUp");
    expect(active()).toBe(menu.item("delete"));
    pressKey("ArrowDown");
    expect(active()).toBe(menu.item("copy"));
  });

  it("moves to the first and last enabled item with Home and End", () => {
    const menu = mount();
    openWithKey(menu);
    expect(pressKey("End").defaultPrevented).toBe(true);
    expect(active()).toBe(menu.item("delete"));
    expect(pressKey("Home").defaultPrevented).toBe(true);
    expect(active()).toBe(menu.item("copy"));
  });

  it("does not move the highlight while a modifier is held", () => {
    const menu = mount();
    openWithKey(menu);
    expect(pressKey("ArrowDown", { altKey: true }).defaultPrevented).toBe(false);
    expect(pressKey("End", { shiftKey: true }).defaultPrevented).toBe(false);
    expect(active()).toBe(menu.item("copy"));
  });

  it.each(["Enter", " "])("activates the highlighted item with %j through its click", (key) => {
    const menu = mount();
    openWithKey(menu);
    const onClick = vi.fn();
    menu.item("copy").addEventListener("click", onClick);
    const event = pressKey(key);
    expect(event.defaultPrevented).toBe(true);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(menu.isOpen()).toBe(false);
  });

  it("does nothing on Enter and Space while no item is highlighted", () => {
    const menu = mount();
    openWithPointer(menu);
    pressKey("Enter");
    pressKey(" ");
    expect(menu.isOpen()).toBe(true);
  });

  it("toggles a checkbox item with Enter and Space and keeps the menu open", () => {
    const onCheckedChange = vi.fn();
    const menu = mount({
      nodes: [{ type: "checkbox", id: "hidden", label: "Show hidden", onCheckedChange }],
    });
    openWithKey(menu);
    pressKey("Enter");
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    expect(menu.item("hidden").getAttribute("aria-checked")).toBe("true");
    pressKey(" ");
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
    expect(menu.item("hidden").getAttribute("aria-checked")).toBe("false");
    expect(menu.isOpen()).toBe(true);
  });

  it("selects a radio item with Enter and keeps the menu open", () => {
    const onValueChange = vi.fn();
    const menu = mount({
      nodes: [
        {
          type: "radio-group",
          id: "size",
          value: "small",
          onValueChange,
          items: [
            { id: "small", value: "small", label: "Small" },
            { id: "large", value: "large", label: "Large" },
          ],
        },
      ],
    });
    openWithKey(menu);
    pressKey("ArrowDown");
    pressKey("Enter");
    expect(onValueChange).toHaveBeenCalledWith("large");
    expect(menu.item("large").getAttribute("aria-checked")).toBe("true");
    expect(menu.item("small").getAttribute("aria-checked")).toBe("false");
    expect(menu.isOpen()).toBe(true);
  });

  it("closes the menu on Escape and returns focus to the trigger", () => {
    const menu = mount();
    openWithKey(menu);
    const event = pressKey("Escape");
    expect(event.defaultPrevented).toBe(true);
    expect(menu.isOpen()).toBe(false);
    expect(active()).toBe(menu.trigger);
  });

  it("keeps the menu open on Escape with closeOnEscape false", () => {
    const menu = mount({ props: { closeOnEscape: false } });
    openWithKey(menu);
    pressKey("Escape");
    expect(menu.isOpen()).toBe(true);
  });

  it.each([
    ["Tab", {}],
    ["Tab", { shiftKey: true }],
  ])("closes the menu on %s %j and returns focus to the trigger", (key, init) => {
    const menu = mount();
    openWithKey(menu);
    const event = pressKey(key, init);
    expect(event.defaultPrevented).toBe(true);
    expect(menu.isOpen()).toBe(false);
    expect(active()).toBe(menu.trigger);
  });

  it("leaves Ctrl + Tab to the browser", () => {
    const menu = mount();
    openWithKey(menu);
    expect(pressKey("Tab", { ctrlKey: true }).defaultPrevented).toBe(false);
    expect(menu.isOpen()).toBe(true);
  });

  describe("typeahead", () => {
    const nodes = (): MenuNode[] => [
      { type: "item", id: "close", label: "Close" },
      { type: "item", id: "open", label: "Open" },
      { type: "item", id: "open-recent", label: "Open recent" },
      { type: "item", id: "copy", label: "Copy", disabled: true },
      { type: "item", id: "save", label: "Save", textValue: "Persist" },
    ];

    it("moves the highlight to the next item whose text starts with the character", () => {
      const menu = mount({ nodes: createMenuNodes() });
      openWithKey(menu);
      pressKey("p");
      expect(active()).toBe(menu.item("paste"));
      vi.advanceTimersByTime(500);
      pressKey("d");
      expect(active()).toBe(menu.item("delete"));
    });

    it("cycles through the items that start with a repeated character", () => {
      const menu = mount({ nodes: nodes() });
      openWithKey(menu);
      pressKey("o");
      expect(active()).toBe(menu.item("open"));
      pressKey("o");
      expect(active()).toBe(menu.item("open-recent"));
      pressKey("o");
      expect(active()).toBe(menu.item("open"));
    });

    it("extends the search with the next character and keeps a matching item", () => {
      const menu = mount({ nodes: nodes() });
      openWithKey(menu);
      pressKey("o");
      pressKey("p");
      pressKey("e");
      expect(active()).toBe(menu.item("open"));
    });

    it("skips disabled items", () => {
      const menu = mount({ nodes: nodes() });
      openWithKey(menu);
      pressKey("c");
      // "Close" is the item that has focus and the only enabled match: "Copy" is disabled.
      expect(active()).toBe(menu.item("close"));
      pressKey("o");
      expect(active()).toBe(menu.item("close"));
    });

    it("matches the textValue of an item instead of its content", () => {
      const menu = mount({ nodes: nodes() });
      openWithKey(menu);
      pressKey("p");
      expect(active()).toBe(menu.item("save"));
      vi.advanceTimersByTime(500);
      pressKey("s");
      // "Save" is the item's content, but typeahead matches "Persist".
      expect(active()).toBe(menu.item("save"));
    });

    it("treats Space inside a search as part of the search and does not activate", () => {
      const menu = mount({ nodes: nodes() });
      openWithKey(menu);
      const onClick = vi.fn();
      menu.item("open-recent").addEventListener("click", onClick);
      for (const key of ["o", "p", "e", "n"]) pressKey(key);
      expect(active()).toBe(menu.item("open"));
      const space = pressKey(" ");
      expect(space.defaultPrevented).toBe(true);
      expect(active()).toBe(menu.item("open-recent"));
      expect(onClick).not.toHaveBeenCalled();
      expect(menu.isOpen()).toBe(true);
    });

    it("activates with Space again once the search has timed out", () => {
      const menu = mount({ nodes: nodes() });
      openWithKey(menu);
      pressKey("o");
      vi.advanceTimersByTime(500);
      pressKey(" ");
      expect(menu.isOpen()).toBe(false);
    });

    it("starts a new search after the timeout", () => {
      const menu = mount({ nodes: nodes() });
      openWithKey(menu);
      pressKey("o");
      pressKey("p");
      expect(active()).toBe(menu.item("open"));
      vi.advanceTimersByTime(500);
      // Without the timeout the query would be "opc" and match nothing.
      pressKey("c");
      expect(active()).toBe(menu.item("close"));
    });

    it("works while the content has focus and ignores characters typed with a modifier", () => {
      const menu = mount({ nodes: nodes() });
      openWithPointer(menu);
      pressKey("o", { ctrlKey: true });
      expect(active()).toBe(menu.content());
      pressKey("o");
      expect(active()).toBe(menu.item("open"));
    });

    it("moves nowhere when nothing matches", () => {
      const menu = mount({ nodes: nodes() });
      openWithKey(menu);
      pressKey("z");
      expect(active()).toBe(menu.item("close"));
    });
  });
});

describe("trackDropdownMenu: pointer", () => {
  it("highlights and focuses an enabled item when a mouse moves over it", () => {
    const menu = mount({ props: { defaultOpen: true } });
    hover(menu.item("paste"));
    expect(active()).toBe(menu.item("paste"));
    expect(menu.highlighted()).toEqual(["paste"]);
    hover(menu.item("copy"));
    expect(menu.highlighted()).toEqual(["copy"]);
  });

  it("highlights for a pen as it does for a mouse", () => {
    const menu = mount({ props: { defaultOpen: true } });
    pointer("pointermove", menu.item("paste"), { pointerType: "pen" });
    expect(menu.highlighted()).toEqual(["paste"]);
  });

  it("does not highlight on a pointerenter alone, so a menu opening under a resting pointer stays plain", () => {
    const menu = mount({ props: { defaultOpen: true } });
    pointer("pointerenter", menu.item("paste"));
    expect(menu.highlighted()).toEqual([]);
    expect(active()).toBe(menu.content());
  });

  it("does not highlight on a touch move", () => {
    const menu = mount({ props: { defaultOpen: true } });
    pointer("pointermove", menu.item("paste"), { pointerType: "touch" });
    expect(menu.highlighted()).toEqual([]);
  });

  it("never highlights a disabled item and clears the highlight the pointer leaves behind", () => {
    const menu = mount({ props: { defaultOpen: true } });
    hover(menu.item("copy"));
    expect(menu.highlighted()).toEqual(["copy"]);
    hover(menu.item("cut"));
    expect(menu.highlighted()).toEqual([]);
    expect(active()).toBe(menu.content());
    expect(menu.item("cut").hasAttribute("tabindex")).toBe(false);
  });

  it("gives focus to the content when the pointer leaves the highlighted item", () => {
    const menu = mount({ props: { defaultOpen: true } });
    hover(menu.item("paste"));
    pointer("pointerleave", menu.item("paste"));
    expect(menu.highlighted()).toEqual([]);
    expect(active()).toBe(menu.content());
    // The keys still work from the content.
    pressKey("ArrowDown");
    expect(active()).toBe(menu.item("copy"));
  });

  it("keeps the highlight the keys set when the pointer leaves another item", () => {
    const menu = mount({ props: { defaultOpen: true } });
    hover(menu.item("paste"));
    menu.item("copy").focus();
    pointer("pointerleave", menu.item("paste"));
    expect(menu.highlighted()).toEqual(["copy"]);
  });

  it("highlights the item that receives focus", () => {
    const menu = mount({ props: { defaultOpen: true } });
    menu.item("paste").focus();
    expect(menu.highlighted()).toEqual(["paste"]);
    menu.content()?.focus();
    expect(menu.highlighted()).toEqual([]);
  });

  it("removes the highlight from an item that unmounts", async () => {
    const menu = mount({ props: { defaultOpen: true } });
    hover(menu.item("paste"));
    menu.item("paste").remove();
    const ref = menu.api().getItemProps({ id: "paste" }).ref as (node: HTMLElement | null) => void;
    ref(null);
    await Promise.resolve();
    expect(menu.service.getSnapshot().context.highlightedId).toBeNull();
  });
});

describe("trackDropdownMenu: activation", () => {
  it("runs the click, closes the whole menu, and returns focus to the trigger", () => {
    const menu = mount({ props: { defaultOpen: true } });
    const onClick = vi.fn();
    menu.item("paste").addEventListener("click", onClick);
    menu.trigger?.focus();
    hover(menu.item("paste"));
    menu.item("paste").click();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(menu.isOpen()).toBe(false);
    expect(active()).toBe(menu.trigger);
  });

  it("keeps the menu open when the item has closeOnSelect false", () => {
    const menu = mount({
      props: { defaultOpen: true },
      nodes: [{ type: "item", id: "a", label: "A", closeOnSelect: false }],
    });
    menu.item("a").click();
    expect(menu.isOpen()).toBe(true);
  });

  it("does nothing on a disabled item and prevents its click", () => {
    const onOpenChange = vi.fn();
    const menu = mount({ props: { defaultOpen: true, onOpenChange } });
    const click = new MouseEvent("click", { bubbles: true, cancelable: true });
    menu.item("cut").dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect(menu.isOpen()).toBe(true);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("does not call back for a checkbox item that is disabled", () => {
    const onCheckedChange = vi.fn();
    const menu = mount({
      props: { defaultOpen: true },
      nodes: [{ type: "checkbox", id: "a", label: "A", disabled: true, onCheckedChange }],
    });
    menu.item("a").click();
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it("closes through a link item without preventing its navigation", () => {
    const menu = mount({
      props: { defaultOpen: true },
      nodes: [{ type: "item", id: "docs", label: "Docs", href: "#docs" }],
    });
    const click = new MouseEvent("click", { bubbles: true, cancelable: true });
    menu.item("docs").dispatchEvent(click);
    expect(click.defaultPrevented).toBe(false);
    expect(menu.isOpen()).toBe(false);
  });

  it("activates a link item from the keyboard like a click", () => {
    const menu = mount({ nodes: [{ type: "item", id: "docs", label: "Docs", href: "#docs" }] });
    openWithKey(menu);
    const onClick = vi.fn((event: Event) => event.preventDefault());
    menu.item("docs").addEventListener("click", onClick);
    pressKey("Enter");
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(menu.isOpen()).toBe(false);
  });

  describe("checkbox item", () => {
    const mountCheckbox = (checked: boolean | "indeterminate", extra = {}) => {
      const onCheckedChange = vi.fn();
      const menu = mount({
        props: { defaultOpen: true },
        nodes: [{ type: "checkbox", id: "a", label: "A", checked, onCheckedChange, ...extra }],
      });
      return { menu, onCheckedChange };
    };

    it("reports the opposite of a boolean state and stays open", () => {
      const off = mountCheckbox(false);
      off.menu.item("a").click();
      expect(off.onCheckedChange).toHaveBeenCalledWith(true);
      expect(off.menu.isOpen()).toBe(true);
      expect(off.menu.item("a").getAttribute("data-state")).toBe("checked");
      off.menu.item("a").click();
      expect(off.onCheckedChange).toHaveBeenLastCalledWith(false);
      expect(off.menu.item("a").getAttribute("data-state")).toBe("unchecked");
    });

    it("turns an indeterminate item on", () => {
      const { menu, onCheckedChange } = mountCheckbox("indeterminate");
      expect(menu.item("a").getAttribute("aria-checked")).toBe("mixed");
      menu.item("a").click();
      expect(onCheckedChange).toHaveBeenCalledWith(true);
      expect(menu.item("a").getAttribute("aria-checked")).toBe("true");
    });

    it("shows what the parent keeps when the parent ignores the change", () => {
      const { menu, onCheckedChange } = mountCheckbox(false, { keepState: true });
      menu.item("a").click();
      expect(onCheckedChange).toHaveBeenCalledWith(true);
      expect(menu.item("a").getAttribute("aria-checked")).toBe("false");
    });

    it("closes the menu with closeOnSelect", () => {
      const { menu } = mountCheckbox(false, { closeOnSelect: true });
      menu.item("a").click();
      expect(menu.isOpen()).toBe(false);
    });
  });

  describe("radio group", () => {
    const mountRadios = (extra: { closeOnSelect?: boolean } = {}) => {
      const onValueChange = vi.fn();
      const menu = mount({
        props: { defaultOpen: true },
        nodes: [
          {
            type: "radio-group",
            id: "size",
            value: "small",
            onValueChange,
            items: [
              { id: "small", value: "small", label: "Small" },
              { id: "large", value: "large", label: "Large", ...extra },
            ],
          },
        ],
      });
      return { menu, onValueChange };
    };

    it("reports the value of the item and checks it", () => {
      const { menu, onValueChange } = mountRadios();
      menu.item("large").click();
      expect(onValueChange).toHaveBeenCalledWith("large");
      expect(menu.item("large").getAttribute("data-state")).toBe("checked");
      expect(menu.item("small").getAttribute("data-state")).toBe("unchecked");
      expect(menu.isOpen()).toBe(true);
    });

    it("does not report the item that is already checked", () => {
      const { menu, onValueChange } = mountRadios();
      menu.item("small").click();
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("closes the menu with closeOnSelect", () => {
      const { menu } = mountRadios({ closeOnSelect: true });
      menu.item("large").click();
      expect(menu.isOpen()).toBe(false);
    });
  });
});

describe("trackDropdownMenu: dismissing", () => {
  it("closes on a press outside and does not take focus back from what was pressed", () => {
    const outside = document.createElement("button");
    document.body.append(outside);
    const menu = mount({ props: { modal: false } });
    openWithPointer(menu);
    outside.focus();
    // Focus left the menu for the page: that is the outside interaction already.
    expect(menu.isOpen()).toBe(false);
    expect(active()).toBe(outside);
  });

  it("closes on a pointer press outside", () => {
    const outside = document.createElement("div");
    document.body.append(outside);
    const menu = mount({ props: { modal: false } });
    openWithPointer(menu);
    pointer("pointerdown", outside);
    expect(menu.isOpen()).toBe(false);
  });

  it("returns focus to the trigger after a press outside a modal menu", () => {
    const menu = mount();
    openWithPointer(menu);
    pointer("pointerdown", document.body);
    expect(menu.isOpen()).toBe(false);
    expect(active()).toBe(menu.trigger);
    // The press blurs what cannot take focus; the deferred check puts focus back.
    (active() as HTMLElement).blur();
    vi.runOnlyPendingTimers();
    expect(active()).toBe(menu.trigger);
  });

  it("does not close on a press inside the content or on the trigger", () => {
    const menu = mount({ props: { modal: false } });
    openWithPointer(menu);
    pointer("pointerdown", menu.item("paste"));
    pointer("pointerdown", menu.trigger as HTMLElement);
    expect(menu.isOpen()).toBe(true);
  });

  it("stays open on a press outside with closeOnInteractOutside false", () => {
    const menu = mount({ props: { closeOnInteractOutside: false } });
    openWithPointer(menu);
    pointer("pointerdown", document.body);
    expect(menu.isOpen()).toBe(true);
  });

  it("reports the close requests of a controlled menu once", () => {
    const onOpenChange = vi.fn();
    mount({ props: { open: true, onOpenChange } });
    pressKey("Escape");
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe("trackDropdownMenu: modal", () => {
  it("locks the page scroll and makes the rest of the page inert while open", () => {
    const page = document.createElement("main");
    const sibling = document.createElement("section");
    document.body.append(page, sibling);
    const menu = mount({ page });
    openWithPointer(menu);
    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(page.hasAttribute("inert")).toBe(true);
    expect(sibling.hasAttribute("inert")).toBe(true);
    expect(menu.positioner()?.hasAttribute("inert")).toBe(false);
    menu.trigger?.click();
    expect(document.documentElement.style.overflow).toBe("");
    expect(document.querySelectorAll("[inert]")).toHaveLength(0);
    expect(document.querySelectorAll("[aria-hidden]")).toHaveLength(0);
  });

  it("leaves a submenu's content interactive", () => {
    const menu = mount();
    openWithKey(menu);
    menu.item("more:sub-trigger").focus();
    pressKey("ArrowRight");
    const sub = menu.sub("more");
    expect(sub.isOpen()).toBe(true);
    expect(sub.positioner()?.hasAttribute("inert")).toBe(false);
    expect(menu.positioner()?.hasAttribute("inert")).toBe(false);
    expect(document.documentElement.style.overflow).toBe("hidden");
  });

  it("leaves a submenu rendered inside the content interactive too", () => {
    const menu = mount({ portalSubmenus: false });
    openWithKey(menu);
    menu.item("more:sub-trigger").focus();
    pressKey("ArrowRight");
    expect(menu.sub("more").positioner()?.closest("[inert]")).toBeNull();
  });

  it("does not lock the scroll or make anything inert without modal", () => {
    const menu = mount({ props: { modal: false } });
    openWithPointer(menu);
    expect(document.documentElement.style.overflow).toBe("");
    expect(menu.trigger?.hasAttribute("inert")).toBe(false);
    expect(document.querySelectorAll("[inert]")).toHaveLength(0);
  });

  it("shields the layers below it from the press that closes it, as a modal layer does", () => {
    const below = document.createElement("div");
    document.body.append(below);
    const onDismiss = vi.fn();
    // The focus that moves to the trigger and into the menu is not what is being tested.
    const stop = trackDismissableLayer(document, {
      getElements: () => [below],
      onDismiss: (reason) => {
        if (reason === "pointer-outside") onDismiss();
      },
    });
    const menu = mount();
    openWithPointer(menu);
    pointer("pointerdown", document.body);
    expect(menu.isOpen()).toBe(false);
    expect(onDismiss).not.toHaveBeenCalled();
    stop();
  });

  it("lets the press that closes a menu that is not modal reach the layers below it", () => {
    const below = document.createElement("div");
    document.body.append(below);
    const onDismiss = vi.fn();
    // The focus that moves to the trigger and into the menu is not what is being tested.
    const stop = trackDismissableLayer(document, {
      getElements: () => [below],
      onDismiss: (reason) => {
        if (reason === "pointer-outside") onDismiss();
      },
    });
    const menu = mount({ props: { modal: false } });
    openWithPointer(menu);
    pointer("pointerdown", document.body);
    expect(menu.isOpen()).toBe(false);
    expect(onDismiss).toHaveBeenCalledTimes(1);
    stop();
  });
});

describe("trackDropdownMenu: anchoring to a point", () => {
  it("opens at a point and positions against a virtual anchor there", () => {
    const menu = mount({ noTrigger: true });
    menu.api().setOpen(true, { point: { x: 40, y: 50 } });
    const { position } = menu.service.getSnapshot().context;
    expect(position).toMatchObject({
      x: 40,
      y: 54,
      side: "bottom",
      anchorWidth: 0,
      anchorHeight: 0,
    });
    expect(menu.positioner()?.style.transform).toBe("translate3d(40px, 54px, 0)");
    expect(menu.positioner()?.style.getPropertyValue("--kimak-anchor-width")).toBe("0px");
  });

  it("moves an open menu when it is opened at another point", () => {
    const onOpenChange = vi.fn();
    const menu = mount({ noTrigger: true, props: { onOpenChange } });
    menu.api().setOpen(true, { point: { x: 40, y: 50 } });
    menu.api().setOpen(true, { point: { x: 200, y: 300 } });
    expect(menu.service.getSnapshot().context.position).toMatchObject({ x: 200, y: 304 });
    expect(menu.positioner()?.style.transform).toBe("translate3d(200px, 304px, 0)");
    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });

  it("does not label the content by a trigger it does not have", () => {
    const menu = mount({ noTrigger: true });
    menu.api().setOpen(true, { point: { x: 0, y: 0 } });
    expect(menu.content()?.hasAttribute("aria-labelledby")).toBe(false);
  });

  it("returns focus to the element that had it when a menu without a trigger closes", () => {
    const opener = document.createElement("button");
    document.body.append(opener);
    const menu = mount({ noTrigger: true });
    opener.focus();
    menu.api().setOpen(true, { point: { x: 0, y: 0 }, entry: "first" });
    expect(active()).toBe(menu.item("copy"));
    pressKey("Escape");
    expect(active()).toBe(opener);
  });

  it("anchors to the trigger again after it was anchored to a point", () => {
    const menu = mount();
    menu.api().setOpen(true, { point: { x: 40, y: 50 } });
    menu.api().setOpen(false);
    menu.api().setOpen(true);
    expect(menu.service.getSnapshot().context.anchorPoint).toBeNull();
    expect(menu.service.getSnapshot().context.position).toMatchObject({ x: 100, y: 134 });
  });
});

describe("trackDropdownMenu: variant", () => {
  it("emits and queries the parts under the variant's anatomy", async () => {
    const { createAnatomy, dropdownMenuAnatomy } = await import("@kimak/spec");
    const variant = {
      anatomy: createAnatomy("context-menu", dropdownMenuAnatomy.parts),
      defaults: { modal: false },
    };
    const menu = mount({ variant, props: { id: "ctx" } });
    openWithKey(menu);
    expect(menu.content()?.getAttribute("data-scope")).toBe("context-menu");
    expect(menu.content()?.id).toBe("ctx:content");
    expect(active()).toBe(menu.item("copy"));
    pressKey("ArrowDown");
    expect(active()).toBe(menu.item("paste"));
    // The variant's defaults apply: this menu is not modal.
    expect(document.querySelectorAll("[inert]")).toHaveLength(0);
    pressKey("Escape");
    expect(menu.isOpen()).toBe(false);
  });
});

describe("trackDropdownMenu: cleanup", () => {
  it("leaves no listeners, inert marks, or scroll lock behind", () => {
    const registrations = new Set<string>();
    const key = (target: string, type: string, options: unknown) =>
      `${target}:${type}:${String(typeof options === "object" ? (options as { capture?: boolean } | null)?.capture : options)}`;
    const watch = (target: EventTarget, name: string) => {
      const add = target.addEventListener.bind(target);
      const remove = target.removeEventListener.bind(target);
      vi.spyOn(target, "addEventListener").mockImplementation(((
        type: string,
        listener: EventListener,
        options?: AddEventListenerOptions | boolean,
      ) => {
        registrations.add(key(name, type, options));
        add(type, listener, options);
      }) as typeof target.addEventListener);
      vi.spyOn(target, "removeEventListener").mockImplementation(((
        type: string,
        listener: EventListener,
        options?: EventListenerOptions | boolean,
      ) => {
        registrations.delete(key(name, type, options));
        remove(type, listener, options);
      }) as typeof target.removeEventListener);
    };
    watch(document, "document");
    watch(window, "window");
    const menu = mount();
    openWithKey(menu);
    menu.item("more:sub-trigger").focus();
    pressKey("ArrowRight");
    hover(menu.item("save-as"));
    expect(menu.sub("more").isOpen()).toBe(true);
    expect(registrations.size).toBeGreaterThan(0);
    menu.api().setOpen(false);
    expect(menu.isOpen()).toBe(false);
    expect(menu.sub("more").isOpen()).toBe(false);
    expect([...registrations]).toEqual([]);
    expect(document.querySelectorAll("[inert]")).toHaveLength(0);
    expect(document.querySelectorAll("[aria-hidden]")).toHaveLength(0);
    expect(document.documentElement.style.overflow).toBe("");
    vi.restoreAllMocks();
  });

  it("drops a pending typeahead query when the menu closes", () => {
    const menu = mount();
    openWithKey(menu);
    pressKey("p");
    menu.api().setOpen(false);
    openWithKey(menu);
    // A leftover "p" would make this "pc".
    pressKey("c");
    expect(active()).toBe(menu.item("copy"));
  });

  it("drops a pending hover-open of a submenu when the menu closes", () => {
    const onOpenChange = vi.fn();
    const nodes = createMenuNodes().map((node) =>
      node.type === "sub" ? { ...node, props: { onOpenChange } } : node,
    );
    const menu = mount({ nodes });
    openWithPointer(menu);
    hover(menu.item("more:sub-trigger"));
    menu.api().setOpen(false);
    vi.runAllTimers();
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(menu.sub("more").isOpen()).toBe(false);
  });
});

describe("trackDropdownMenu: inside a focus trap", () => {
  /**
   * A trapping scope, like a modal dialog, around the trigger. The menu is portalled to `body`,
   * outside the scope's container, as a menu opened from inside a dialog is.
   */
  function mountInTrap(options: HarnessOptions = {}) {
    const container = document.createElement("div");
    container.tabIndex = -1;
    document.body.append(container);
    const release = trackFocusScope(container, { trap: true, initialFocus: false });
    const menu = mount({ ...options, page: container });
    return { menu, container, release };
  }

  it("takes focus from a trapping scope around it while open", () => {
    const { menu, release } = mountInTrap();
    openWithKey(menu);
    expect(active()).toBe(menu.item("copy"));
    pressKey("ArrowDown");
    expect(active()).toBe(menu.item("paste"));
    pressKey("End");
    expect(active()).toBe(menu.item("delete"));
    release();
  });

  it("keeps the focus the pointer opened it with on the content", () => {
    const { menu, release } = mountInTrap();
    openWithPointer(menu);
    expect(active()).toBe(menu.content());
    pressKey("ArrowDown");
    expect(active()).toBe(menu.item("copy"));
    release();
  });

  it("gives the trap back when the menu closes, with focus on the trigger", () => {
    const { menu, container, release } = mountInTrap();
    openWithKey(menu);
    pressKey("Escape");
    expect(menu.isOpen()).toBe(false);
    expect(active()).toBe(menu.trigger);
    // The trap is enforcing again: focus that lands outside it is sent back inside.
    const outside = document.createElement("button");
    document.body.append(outside);
    outside.focus();
    expect(container.contains(active())).toBe(true);
    release();
  });

  it("lets a submenu take focus inside the trap", () => {
    const { menu, release } = mountInTrap();
    openWithKey(menu);
    menu.item("more:sub-trigger").focus();
    pressKey("ArrowRight");
    expect(menu.sub("more").isOpen()).toBe(true);
    expect(active()).toBe(menu.item("save-as"));
    pressKey("ArrowDown");
    expect(active()).toBe(menu.item("print"));
    pressKey("ArrowLeft");
    expect(active()).toBe(menu.item("more:sub-trigger"));
    release();
  });
});

describe("trackDropdownMenu: while closing", () => {
  /** Opens the menu, moves the pointer over `id`, and clicks it: the menu closes, its parts stay. */
  function clickItem(menu: DropdownMenuHarness, id: string): HTMLElement {
    const item = menu.item(id);
    hover(item);
    item.click();
    return item;
  }

  it("does not take focus back into a closing menu when the pointer leaves the item that was clicked", () => {
    const menu = mount({ keepMounted: true });
    openWithPointer(menu);
    const item = clickItem(menu, "paste");
    expect(menu.isOpen()).toBe(false);
    expect(menu.content()).not.toBeNull();
    expect(active()).toBe(menu.trigger);
    // With `pointer-events: none` on the closing content the browser moves and leaves the item.
    pointer("pointermove", item);
    pointer("pointerleave", item);
    expect(active()).toBe(menu.trigger);
    expect(menu.service.getSnapshot().context.highlightedId).toBeNull();
  });

  it("does not take focus back when a controlled menu that kept its highlight is told to close", () => {
    const onOpenChange = vi.fn();
    const menu = mount({ keepMounted: true, props: { open: true, onOpenChange } });
    menu.trigger?.focus();
    hover(menu.item("paste"));
    expect(menu.highlighted()).toEqual(["paste"]);
    menu.item("paste").click();
    expect(onOpenChange).toHaveBeenCalledWith(false);
    // The parent follows the request. The refused close left the highlight in place.
    menu.service.setProps({ ...menu.service.getSnapshot().props, open: false });
    menu.sync();
    expect(menu.isOpen()).toBe(false);
    expect(menu.service.getSnapshot().context.highlightedId).toBe("paste");
    expect(active()).toBe(menu.trigger);
    pointer("pointerleave", menu.item("paste"));
    expect(active()).toBe(menu.trigger);
    expect(menu.service.getSnapshot().context.highlightedId).toBe("paste");
  });

  it("does not highlight an item of a closing menu when the pointer moves over it", () => {
    const menu = mount({ keepMounted: true });
    openWithPointer(menu);
    menu.trigger?.click();
    expect(menu.isOpen()).toBe(false);
    expect(active()).toBe(menu.trigger);
    hover(menu.item("copy"));
    expect(active()).toBe(menu.trigger);
    expect(menu.service.getSnapshot().context.highlightedId).toBeNull();
  });

  it("does not highlight an item of a closing menu when it receives focus", () => {
    const menu = mount({ keepMounted: true });
    openWithPointer(menu);
    menu.trigger?.click();
    menu.item("copy").focus();
    expect(menu.service.getSnapshot().context.highlightedId).toBeNull();
  });

  it("does not open a submenu of a closing menu from a pointer that rests on its sub trigger", () => {
    const menu = mount({ keepMounted: true });
    openWithPointer(menu);
    menu.trigger?.click();
    expect(menu.isOpen()).toBe(false);
    const subTrigger = menu.item("more:sub-trigger");
    hover(subTrigger);
    vi.runAllTimers();
    expect(menu.sub("more").isOpen()).toBe(false);
    expect(active()).toBe(menu.trigger);
    expect(menu.service.getSnapshot().context.highlightedId).toBeNull();
    pointer("pointerleave", subTrigger);
    expect(active()).toBe(menu.trigger);
  });

  it("keeps focus on the trigger when an item's click handler re-renders the parent", () => {
    const menu = mount({ keepMounted: true });
    openWithPointer(menu);
    const item = menu.item("paste");
    // The consumer's own handler runs after the menu's and sets state in the parent.
    item.addEventListener("click", () => menu.sync());
    hover(item);
    item.click();
    expect(menu.isOpen()).toBe(false);
    pointer("pointermove", item);
    pointer("pointerleave", item);
    expect(active()).toBe(menu.trigger);
  });

  it("does not take focus back into a closing submenu when the pointer leaves the item that was clicked", () => {
    const menu = mount({ keepMounted: true });
    openWithKey(menu);
    menu.item("more:sub-trigger").focus();
    pressKey("ArrowRight");
    const sub = menu.sub("more");
    expect(sub.isOpen()).toBe(true);
    const item = clickItem(menu, "save-as");
    // Every level closes, and focus goes back to the root trigger.
    expect(sub.isOpen()).toBe(false);
    expect(menu.isOpen()).toBe(false);
    expect(active()).toBe(menu.trigger);
    pointer("pointermove", item);
    pointer("pointerleave", item);
    pointer("pointermove", menu.item("more:sub-trigger"));
    pointer("pointerleave", menu.item("more:sub-trigger"));
    expect(active()).toBe(menu.trigger);
    expect(menu.service.getSnapshot().context.highlightedId).toBeNull();
  });

  it("opens a fresh menu normally once the closing one is gone", () => {
    const menu = mount({ keepMounted: true });
    openWithPointer(menu);
    clickItem(menu, "paste");
    menu.finishExit();
    expect(menu.content()).toBeNull();
    openWithPointer(menu);
    expect(menu.isOpen()).toBe(true);
    hover(menu.item("copy"));
    expect(active()).toBe(menu.item("copy"));
    expect(menu.highlighted()).toEqual(["copy"]);
  });
});
