// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { selectAnatomy, selectSpec } from "@kimak/spec";
import { resetDismissStack, trackDismissableLayer } from "../platform/dismiss.js";
import { trackFocusScope } from "../platform/focus.js";
import {
  createSelectNodes,
  hover,
  mountSelect,
  openWithKey,
  openWithPointer,
  pointer,
  pressKey,
  releaseKey,
  type HarnessOptions,
  type SelectHarness,
  type SelectNode,
} from "./__fixtures__/select.harness.js";

let mounted: SelectHarness | null = null;

function mount(options: HarnessOptions = {}): SelectHarness {
  mounted = mountSelect(options);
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
  vi.restoreAllMocks();
  document.body.innerHTML = "";
  document.body.removeAttribute("style");
  document.documentElement.removeAttribute("style");
});

describe("trackSelect: opening", () => {
  it("opens on a click of the trigger and focuses the content with nothing highlighted", () => {
    const select = mount();
    expect(select.content()).toBeNull();
    openWithPointer(select);
    expect(select.isOpen()).toBe(true);
    expect(active()).toBe(select.content());
    expect(select.highlighted()).toEqual([]);
    expect(select.trigger.getAttribute("aria-expanded")).toBe("true");
    expect(select.trigger.getAttribute("aria-controls")).toBe("fruit:content");
    expect(select.content()?.getAttribute("aria-labelledby")).toBe("fruit");
    expect(select.content()?.getAttribute("role")).toBe("listbox");
  });

  it("closes on a second click of the trigger", () => {
    const select = mount({ props: { modal: false } });
    openWithPointer(select);
    select.trigger.click();
    expect(select.isOpen()).toBe(false);
    expect(select.content()).toBeNull();
    expect(active()).toBe(select.trigger);
  });

  it("does not open from a disabled trigger", () => {
    const select = mount({ props: { disabled: true } });
    expect(select.trigger.hasAttribute("disabled")).toBe(true);
    expect(select.trigger.hasAttribute("data-disabled")).toBe(true);
    select.trigger.click();
    select.trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(select.isOpen()).toBe(false);
  });

  it.each(
    selectSpec.keyboard.filter(
      (binding) => binding.slot === "trigger" && binding.code !== "Character",
    ),
  )("$code on the trigger: $then", (binding) => {
    const select = mount();
    select.trigger.focus();
    const key = binding.code === "Space" ? " " : binding.code;
    const event = pressKey(key);
    expect(event.defaultPrevented).toBe(true);
    expect(select.isOpen()).toBe(true);
    // The first item is enabled; the last is `plum`.
    const expected = binding.code === "ArrowUp" ? "plum" : "apple";
    expect(active()).toBe(select.item(expected));
    expect(select.highlighted()).toEqual([expected]);
  });

  it("highlights the first enabled item when the first item is disabled", () => {
    const nodes: SelectNode[] = [
      { type: "item", value: "a", label: "A", disabled: true },
      { type: "item", value: "b", label: "B" },
    ];
    const select = mount({ nodes });
    expect(openWithKey(select)).toBe(select.item("b"));
  });

  it("highlights the last enabled item when the last item is disabled", () => {
    const nodes: SelectNode[] = [
      { type: "item", value: "a", label: "A" },
      { type: "item", value: "b", label: "B", disabled: true },
    ];
    const select = mount({ nodes });
    expect(openWithKey(select, "ArrowUp")).toBe(select.item("a"));
  });

  it("closes an open list on Enter and Space on the trigger", () => {
    const select = mount({ props: { modal: false } });
    for (const key of ["Enter", " "]) {
      openWithKey(select);
      expect(select.isOpen()).toBe(true);
      select.trigger.focus();
      pressKey(key);
      expect(select.isOpen()).toBe(false);
    }
  });

  it("moves focus into an open list on ArrowDown and ArrowUp on the trigger", () => {
    const select = mount({ props: { modal: false } });
    openWithPointer(select);
    select.trigger.focus();
    pressKey("ArrowDown");
    expect(active()).toBe(select.item("apple"));
    select.trigger.focus();
    pressKey("ArrowUp");
    expect(active()).toBe(select.item("plum"));
    expect(select.isOpen()).toBe(true);
  });

  it("ignores the trigger keys while a modifier is held", () => {
    const select = mount();
    select.trigger.focus();
    pressKey("ArrowDown", { ctrlKey: true });
    pressKey("Enter", { metaKey: true });
    pressKey("Enter", { shiftKey: true });
    expect(select.isOpen()).toBe(false);
  });

  it("keeps the key up of Space on the trigger from clicking it again", () => {
    const select = mount();
    select.trigger.focus();
    expect(releaseKey(" ").defaultPrevented).toBe(true);
  });

  it("opens with defaultOpen and focuses the content", () => {
    const select = mount({ props: { defaultOpen: true } });
    expect(select.isOpen()).toBe(true);
    expect(active()).toBe(select.content());
  });

  it("opens and closes with a controlled open prop and reports the requests", () => {
    const onOpenChange = vi.fn();
    const select = mount({ props: { open: false, onOpenChange } });
    select.trigger.click();
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(select.isOpen()).toBe(false);
    select.setProps({ open: true });
    expect(select.isOpen()).toBe(true);
    expect(select.content()).not.toBeNull();
    select.setProps({ open: false });
    expect(select.content()).toBeNull();
  });

  it("writes the measured position onto the positioner and gives it the width of the trigger", () => {
    const select = mount({ props: { defaultOpen: true } });
    const style = select.positioner()?.style;
    expect(select.service.getSnapshot().context.position).toMatchObject({
      side: "bottom",
      anchorWidth: 120,
    });
    expect(style?.getPropertyValue("--kimak-anchor-width")).toBe("120px");
    expect(style?.transform).toMatch(/^translate3d\(/);
    expect(select.positioner()?.getAttribute("data-side")).toBe("bottom");
    expect(select.content()?.getAttribute("data-align")).toBe("start");
  });

  describe("with a selected value", () => {
    it.each([
      ["a click of the trigger", (select: SelectHarness) => openWithPointer(select)],
      ["ArrowDown", (select: SelectHarness) => openWithKey(select, "ArrowDown")],
      ["ArrowUp", (select: SelectHarness) => openWithKey(select, "ArrowUp")],
      ["Enter", (select: SelectHarness) => openWithKey(select, "Enter")],
      ["Space", (select: SelectHarness) => openWithKey(select, "Space")],
    ])("highlights and focuses the selected item when opened with %s", (_name, open) => {
      const select = mount({ props: { defaultValue: "cherry" } });
      open(select);
      expect(active()).toBe(select.item("cherry"));
      expect(select.highlighted()).toEqual(["cherry"]);
      expect(select.item("cherry").getAttribute("aria-selected")).toBe("true");
      expect(select.item("apple").getAttribute("aria-selected")).toBe("false");
    });

    it("scrolls the selected item into view", () => {
      const scrollIntoView = vi.fn();
      Element.prototype.scrollIntoView = scrollIntoView;
      try {
        const select = mount({ props: { defaultValue: "plum" } });
        openWithPointer(select);
        expect(scrollIntoView).toHaveBeenCalledTimes(1);
        expect(scrollIntoView.mock.contexts[0]).toBe(select.item("plum"));
        expect(scrollIntoView).toHaveBeenCalledWith({
          block: "nearest",
          inline: "nearest",
          behavior: "instant",
        });
      } finally {
        delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
      }
    });

    it("falls back to the entry when the selected item is disabled", () => {
      const select = mount({ props: { defaultValue: "banana" } });
      openWithKey(select, "ArrowUp");
      expect(active()).toBe(select.item("plum"));
    });

    it("falls back to the entry when the selected value has no item", () => {
      const select = mount({ props: { defaultValue: "kiwi" } });
      openWithPointer(select);
      expect(active()).toBe(select.content());
    });

    it("moves focus to the selected item of an open list on ArrowDown and ArrowUp on the trigger", () => {
      const select = mount({ props: { modal: false, defaultValue: "cherry" } });
      openWithPointer(select);
      select.item("apple").focus();
      select.trigger.focus();
      pressKey("ArrowUp");
      expect(active()).toBe(select.item("cherry"));
    });
  });
});

describe("trackSelect: scrolling to the entry", () => {
  const AVAILABLE_HEIGHT = "--kimak-available-height";
  /** What each `scrollIntoView` call saw: the item, and the height the positioner had by then. */
  const calls: Array<{ item: Element; height: string }> = [];

  beforeEach(() => {
    calls.length = 0;
    // jsdom has no layout and no `scrollIntoView`: a spy that records the state of the positioner
    // at the moment of each call stands in for the scroll.
    Element.prototype.scrollIntoView = function (this: Element) {
      const positioner = this.closest<HTMLElement>(selectAnatomy.positioner.selector);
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

  /** The available height of the position the machine holds, as the positioner shows it. */
  const measuredHeight = (select: SelectHarness) =>
    `${select.service.getSnapshot().context.position?.availableHeight}px`;

  it("scrolls the selected item into view again once the list has its measured size", async () => {
    const select = mount({ props: { defaultValue: "plum" } });
    openWithPointer(select);
    await Promise.resolve();
    expect(calls.map((call) => call.item)).toEqual([select.item("plum"), select.item("plum")]);
    // With focus there is no height limit yet: the list is as tall as its items.
    expect(calls[0]?.height).toBe("");
    // The second call comes after the position was written onto the positioner.
    expect(calls[1]?.height).toBe(measuredHeight(select));
    // Focus is not moved again.
    expect(active()).toBe(select.item("plum"));
    expect(select.highlighted()).toEqual(["plum"]);
  });

  it("does not scroll again on later repositions of the same opening", async () => {
    const select = mount({ props: { defaultValue: "plum" } });
    openWithPointer(select);
    await Promise.resolve();
    expect(calls).toHaveLength(2);
    const before = measuredHeight(select);
    vi.stubGlobal("innerHeight", window.innerHeight - 200);
    window.dispatchEvent(new Event("resize"));
    vi.advanceTimersByTime(50);
    await Promise.resolve();
    // The list was measured again and written again, and the user's own scroll is left alone.
    expect(measuredHeight(select)).not.toBe(before);
    expect(select.positioner()?.style.getPropertyValue(AVAILABLE_HEIGHT)).toBe(
      measuredHeight(select),
    );
    expect(calls).toHaveLength(2);
  });

  it("scrolls on every opening", async () => {
    const select = mount({ props: { defaultValue: "plum" } });
    for (let opening = 0; opening < 3; opening += 1) {
      calls.length = 0;
      openWithPointer(select);
      await Promise.resolve();
      expect(calls.length).toBeGreaterThan(0);
      expect(calls.every((call) => call.item === select.item("plum"))).toBe(true);
      expect(calls.at(-1)?.height).toBe(measuredHeight(select));
      select.service.send({ type: "CLOSE" });
      expect(select.isOpen()).toBe(false);
    }
  });

  it("scrolls again when the room changed since the last opening", async () => {
    const select = mount({ props: { defaultValue: "plum" } });
    openWithPointer(select);
    await Promise.resolve();
    const first = measuredHeight(select);
    select.service.send({ type: "CLOSE" });
    calls.length = 0;
    vi.stubGlobal("innerHeight", window.innerHeight - 200);
    openWithPointer(select);
    await Promise.resolve();
    // The list opens with the old limit, and is scrolled again under the new one.
    expect(calls.map((call) => call.height)).toEqual([first, measuredHeight(select)]);
    expect(first).not.toBe(measuredHeight(select));
  });

  it("does not scroll when nothing is highlighted", async () => {
    const select = mount();
    openWithPointer(select);
    await Promise.resolve();
    expect(select.highlighted()).toEqual([]);
    expect(calls).toEqual([]);
  });

  it("scrolls the first enabled item into view when a key opened a list without a selection", async () => {
    const first = mount();
    openWithKey(first, "ArrowDown");
    await Promise.resolve();
    expect(calls.map((call) => call.item)).toEqual([first.item("apple"), first.item("apple")]);
    expect(calls[1]?.height).toBe(measuredHeight(first));
    first.destroy();
    document.body.innerHTML = "";

    calls.length = 0;
    const last = mount();
    openWithKey(last, "ArrowUp");
    await Promise.resolve();
    expect(calls.map((call) => call.item)).toEqual([last.item("plum"), last.item("plum")]);
    expect(calls[1]?.height).toBe(measuredHeight(last));
  });

  it("does not scroll after the list closed before it was measured", async () => {
    const select = mount({ props: { defaultValue: "plum" } });
    openWithPointer(select);
    select.service.send({ type: "CLOSE" });
    calls.length = 0;
    await Promise.resolve();
    expect(calls).toEqual([]);
  });
});

describe("trackSelect: keyboard", () => {
  it("moves the highlight with ArrowDown, skipping disabled items", () => {
    const select = mount();
    openWithKey(select);
    expect(pressKey("ArrowDown").defaultPrevented).toBe(true);
    expect(active()).toBe(select.item("cherry"));
    pressKey("ArrowDown");
    expect(active()).toBe(select.item("blueberry"));
    expect(select.highlighted()).toEqual(["blueberry"]);
  });

  it("moves the highlight with ArrowUp, skipping disabled items", () => {
    const select = mount();
    openWithKey(select);
    pressKey("ArrowDown");
    expect(active()).toBe(select.item("cherry"));
    pressKey("ArrowUp");
    expect(active()).toBe(select.item("apple"));
  });

  it("highlights the first item on ArrowDown and the last on ArrowUp while the content has focus", () => {
    const select = mount();
    openWithPointer(select);
    pressKey("ArrowDown");
    expect(active()).toBe(select.item("apple"));
    select.content()?.focus();
    expect(select.highlighted()).toEqual([]);
    pressKey("ArrowUp");
    expect(active()).toBe(select.item("plum"));
  });

  it("stops at the ends of the list by default", () => {
    const select = mount();
    openWithKey(select);
    pressKey("ArrowUp");
    expect(active()).toBe(select.item("apple"));
    pressKey("End");
    pressKey("ArrowDown");
    expect(active()).toBe(select.item("plum"));
  });

  it("wraps around at the ends with loopFocus", () => {
    const select = mount({ props: { loopFocus: true } });
    openWithKey(select);
    pressKey("ArrowUp");
    expect(active()).toBe(select.item("plum"));
    pressKey("ArrowDown");
    expect(active()).toBe(select.item("apple"));
  });

  it("moves to the first and last enabled item with Home and End", () => {
    const select = mount();
    openWithKey(select);
    expect(pressKey("End").defaultPrevented).toBe(true);
    expect(active()).toBe(select.item("plum"));
    expect(pressKey("Home").defaultPrevented).toBe(true);
    expect(active()).toBe(select.item("apple"));
  });

  it("does not move the highlight while a modifier is held", () => {
    const select = mount();
    openWithKey(select);
    pressKey("ArrowDown", { shiftKey: true });
    pressKey("End", { ctrlKey: true });
    expect(active()).toBe(select.item("apple"));
  });

  it("selects the highlighted item with Enter, closes the list, and returns focus to the trigger", () => {
    const onValueChange = vi.fn();
    const select = mount({ props: { onValueChange } });
    openWithKey(select);
    pressKey("ArrowDown");
    expect(pressKey("Enter").defaultPrevented).toBe(true);
    expect(onValueChange).toHaveBeenCalledWith("cherry");
    expect(select.service.getSnapshot().context.value).toBe("cherry");
    expect(select.isOpen()).toBe(false);
    expect(active()).toBe(select.trigger);
  });

  it("selects the highlighted item with Space when no search is in progress", () => {
    const select = mount();
    openWithKey(select);
    pressKey("ArrowDown");
    expect(pressKey(" ").defaultPrevented).toBe(true);
    expect(select.api().value).toBe("cherry");
    expect(select.isOpen()).toBe(false);
  });

  it("does nothing on Enter and Space while no item is highlighted", () => {
    const select = mount();
    openWithPointer(select);
    pressKey("Enter");
    pressKey(" ");
    expect(select.isOpen()).toBe(true);
    expect(select.api().value).toBe("");
  });

  it("does not select with Shift + Enter", () => {
    const select = mount();
    openWithKey(select);
    pressKey("Enter", { shiftKey: true });
    expect(select.isOpen()).toBe(true);
  });

  it("closes the list on Escape without changing the value and returns focus to the trigger", () => {
    const onValueChange = vi.fn();
    const select = mount({ props: { defaultValue: "apple", onValueChange } });
    openWithKey(select);
    pressKey("ArrowDown");
    expect(pressKey("Escape").defaultPrevented).toBe(true);
    expect(select.isOpen()).toBe(false);
    expect(select.api().value).toBe("apple");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(active()).toBe(select.trigger);
  });

  it("keeps the list open on Escape with closeOnEscape false", () => {
    const select = mount({ props: { closeOnEscape: false } });
    openWithKey(select);
    pressKey("Escape");
    expect(select.isOpen()).toBe(true);
  });

  it.each([
    ["Tab", {}],
    ["Shift + Tab", { shiftKey: true }],
  ])(
    "closes the list on %s without changing the value and returns focus to the trigger",
    (_name, init) => {
      const onValueChange = vi.fn();
      const select = mount({ props: { defaultValue: "apple", onValueChange } });
      openWithKey(select);
      pressKey("ArrowDown");
      expect(pressKey("Tab", init).defaultPrevented).toBe(true);
      expect(select.isOpen()).toBe(false);
      expect(select.api().value).toBe("apple");
      expect(onValueChange).not.toHaveBeenCalled();
      expect(active()).toBe(select.trigger);
    },
  );

  it("leaves Ctrl + Tab to the browser", () => {
    const select = mount();
    openWithKey(select);
    expect(pressKey("Tab", { ctrlKey: true }).defaultPrevented).toBe(false);
    expect(select.isOpen()).toBe(true);
  });

  describe("typeahead in the open list", () => {
    const nodes = (): SelectNode[] => [
      { type: "item", value: "apple", label: "Apple" },
      { type: "item", value: "apricot", label: "Apricot" },
      { type: "item", value: "banana", label: "Banana", disabled: true },
      { type: "item", value: "blueberry", label: "Blueberry" },
      { type: "item", value: "new-york", label: "New York" },
      { type: "item", value: "icon", label: "Icon label", textValue: "zebra" },
    ];

    it("moves the highlight to the next item whose text starts with the character", () => {
      const select = mount({ nodes: nodes() });
      openWithKey(select);
      pressKey("b");
      expect(active()).toBe(select.item("blueberry"));
    });

    it("cycles through the items that start with a repeated character", () => {
      const select = mount({ nodes: nodes() });
      openWithKey(select);
      pressKey("a");
      expect(active()).toBe(select.item("apricot"));
      pressKey("a");
      expect(active()).toBe(select.item("apple"));
    });

    it("extends the search with the characters typed in quick succession and ignores the case", () => {
      const select = mount({ nodes: nodes() });
      openWithKey(select);
      pressKey("A");
      pressKey("p");
      pressKey("r");
      expect(active()).toBe(select.item("apricot"));
    });

    it("starts a new search after the timeout", () => {
      const select = mount({ nodes: nodes() });
      openWithKey(select);
      pressKey("b");
      vi.advanceTimersByTime(600);
      pressKey("n");
      expect(active()).toBe(select.item("new-york"));
    });

    it("keeps Space inside a search, and selects with it otherwise", () => {
      const select = mount({ nodes: nodes() });
      openWithKey(select);
      pressKey("n");
      expect(active()).toBe(select.item("new-york"));
      expect(pressKey(" ").defaultPrevented).toBe(true);
      pressKey("y");
      expect(active()).toBe(select.item("new-york"));
      expect(select.isOpen()).toBe(true);
      vi.advanceTimersByTime(600);
      pressKey(" ");
      expect(select.api().value).toBe("new-york");
      expect(select.isOpen()).toBe(false);
    });

    it("skips disabled items", () => {
      const select = mount({ nodes: nodes() });
      openWithKey(select);
      pressKey("b");
      expect(active()).toBe(select.item("blueberry"));
      expect(select.highlighted()).toEqual(["blueberry"]);
    });

    it("matches textValue instead of the text of the item", () => {
      const select = mount({ nodes: nodes() });
      openWithKey(select);
      pressKey("z");
      expect(active()).toBe(select.item("icon"));
      pressKey("i");
      expect(active()).toBe(select.item("icon"));
    });

    it("moves nowhere when nothing matches", () => {
      const select = mount({ nodes: nodes() });
      openWithKey(select);
      pressKey("q");
      expect(active()).toBe(select.item("apple"));
    });

    it("ignores characters typed with Control, Meta, or Alt", () => {
      const select = mount({ nodes: nodes() });
      openWithKey(select);
      pressKey("b", { ctrlKey: true });
      pressKey("b", { altKey: true });
      expect(active()).toBe(select.item("apple"));
    });
  });
});

describe("trackSelect: typeahead on the closed trigger", () => {
  const items = [
    { value: "apple", label: "Apple" },
    { value: "apricot", label: "Apricot" },
    { value: "banana", label: "Banana", disabled: true },
    { value: "blueberry", label: "Blueberry" },
    { value: "new-york", label: "New York" },
  ];
  const nodes: SelectNode[] = items.map((item) => ({ type: "item", ...item }));

  it("selects the next option that starts with the character without opening the list", () => {
    const onValueChange = vi.fn();
    const select = mount({ nodes, props: { items, onValueChange } });
    select.trigger.focus();
    pressKey("b");
    expect(select.isOpen()).toBe(false);
    expect(select.api().value).toBe("blueberry");
    expect(onValueChange).toHaveBeenCalledWith("blueberry");
    expect(select.valueElement.textContent).toBe("Blueberry");
    expect(active()).toBe(select.trigger);
  });

  it("cycles through the options that start with a repeated character", () => {
    const select = mount({ nodes, props: { items } });
    select.trigger.focus();
    pressKey("a");
    expect(select.api().value).toBe("apple");
    pressKey("a");
    expect(select.api().value).toBe("apricot");
    pressKey("a");
    expect(select.api().value).toBe("apple");
  });

  it("extends the search with Space, which does not open the list while a search is in progress", () => {
    const select = mount({ nodes, props: { items } });
    select.trigger.focus();
    pressKey("n");
    expect(select.api().value).toBe("new-york");
    expect(pressKey(" ").defaultPrevented).toBe(true);
    pressKey("y");
    expect(select.api().value).toBe("new-york");
    expect(select.isOpen()).toBe(false);
    vi.advanceTimersByTime(600);
    pressKey(" ");
    expect(select.isOpen()).toBe(true);
  });

  it("skips disabled options", () => {
    const select = mount({ nodes, props: { items } });
    select.trigger.focus();
    pressKey("b");
    expect(select.api().value).toBe("blueberry");
  });

  it("does nothing without items: the labels are not known while the list is closed", () => {
    const onValueChange = vi.fn();
    const select = mount({ nodes, props: { onValueChange } });
    select.trigger.focus();
    pressKey("b");
    expect(select.api().value).toBe("");
    expect(onValueChange).not.toHaveBeenCalled();
    // Space still opens the list.
    pressKey(" ");
    expect(select.isOpen()).toBe(true);
  });

  it("does not change a read-only value", () => {
    const onValueChange = vi.fn();
    const select = mount({ nodes, props: { items, readOnly: true, onValueChange } });
    select.trigger.focus();
    pressKey("b");
    expect(select.api().value).toBe("");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("does nothing while disabled", () => {
    const select = mount({ nodes, props: { items, disabled: true } });
    select.trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "b", bubbles: true }));
    expect(select.api().value).toBe("");
  });

  it("reports the choice to the hidden input like a user choice", () => {
    const select = mount({ nodes, props: { items } });
    const onChange = vi.fn();
    select.input.addEventListener("change", onChange);
    select.trigger.focus();
    pressKey("b");
    expect(select.input.value).toBe("blueberry");
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

describe("trackSelect: pointer", () => {
  it("highlights and focuses an enabled item when a mouse moves over it", () => {
    const select = mount({ props: { defaultOpen: true } });
    hover(select.item("cherry"));
    expect(active()).toBe(select.item("cherry"));
    expect(select.highlighted()).toEqual(["cherry"]);
    hover(select.item("apple"));
    expect(select.highlighted()).toEqual(["apple"]);
  });

  it("highlights for a pen as it does for a mouse", () => {
    const select = mount({ props: { defaultOpen: true } });
    pointer("pointermove", select.item("cherry"), { pointerType: "pen" });
    expect(select.highlighted()).toEqual(["cherry"]);
  });

  it("does not highlight on a pointerenter alone, so a list opening under a resting pointer stays plain", () => {
    const select = mount({ props: { defaultOpen: true } });
    pointer("pointerenter", select.item("cherry"));
    expect(select.highlighted()).toEqual([]);
    expect(active()).toBe(select.content());
  });

  it("does not highlight on a touch move", () => {
    const select = mount({ props: { defaultOpen: true } });
    pointer("pointermove", select.item("cherry"), { pointerType: "touch" });
    expect(select.highlighted()).toEqual([]);
  });

  it("never highlights a disabled item and clears the highlight the pointer leaves behind", () => {
    const select = mount({ props: { defaultOpen: true } });
    hover(select.item("apple"));
    expect(select.highlighted()).toEqual(["apple"]);
    hover(select.item("banana"));
    expect(select.highlighted()).toEqual([]);
    expect(active()).toBe(select.content());
    expect(select.item("banana").hasAttribute("tabindex")).toBe(false);
  });

  it("gives focus to the content when the pointer leaves the highlighted item", () => {
    const select = mount({ props: { defaultOpen: true } });
    hover(select.item("cherry"));
    pointer("pointerleave", select.item("cherry"));
    expect(select.highlighted()).toEqual([]);
    expect(active()).toBe(select.content());
    // The keys still work from the content.
    pressKey("ArrowDown");
    expect(active()).toBe(select.item("apple"));
  });

  it("keeps the highlight the keys set when the pointer leaves another item", () => {
    const select = mount({ props: { defaultOpen: true } });
    hover(select.item("cherry"));
    select.item("apple").focus();
    pointer("pointerleave", select.item("cherry"));
    expect(select.highlighted()).toEqual(["apple"]);
  });

  it("highlights the item that receives focus", () => {
    const select = mount({ props: { defaultOpen: true } });
    select.item("cherry").focus();
    expect(select.highlighted()).toEqual(["cherry"]);
    select.content()?.focus();
    expect(select.highlighted()).toEqual([]);
  });

  it("removes the highlight from an item that unmounts", async () => {
    const select = mount({ props: { defaultOpen: true } });
    hover(select.item("cherry"));
    select.item("cherry").remove();
    const ref = select.api().getItemProps({ value: "cherry" }).ref as (
      node: HTMLElement | null,
    ) => void;
    ref(null);
    await Promise.resolve();
    expect(select.service.getSnapshot().context.highlightedValue).toBeNull();
  });

  it("opens on a click and not on a pointer down", () => {
    const select = mount();
    pointer("pointerdown", select.trigger);
    expect(select.isOpen()).toBe(false);
    select.trigger.click();
    expect(select.isOpen()).toBe(true);
  });
});

describe("trackSelect: selecting", () => {
  it("selects on a click, closes the list, and returns focus to the trigger", () => {
    const onValueChange = vi.fn();
    const select = mount({ props: { defaultOpen: true, onValueChange } });
    const onClick = vi.fn();
    select.item("cherry").addEventListener("click", onClick);
    select.trigger.focus();
    hover(select.item("cherry"));
    select.item("cherry").click();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith("cherry");
    expect(select.api().value).toBe("cherry");
    expect(select.isOpen()).toBe(false);
    expect(active()).toBe(select.trigger);
  });

  it("shows the label of the chosen item on the trigger after the list is gone", () => {
    const select = mount({ props: { defaultOpen: true } });
    expect(select.valueElement.textContent).toBe("Pick a fruit");
    expect(select.valueElement.getAttribute("data-placeholder")).toBe("");
    select.item("cherry").click();
    expect(select.content()).toBeNull();
    expect(select.valueElement.textContent).toBe("Cherry");
    expect(select.valueElement.hasAttribute("data-placeholder")).toBe(false);
    expect(select.trigger.hasAttribute("data-placeholder")).toBe(false);
  });

  it("does not report a change when the selected item is chosen again, and still closes", () => {
    const onValueChange = vi.fn();
    const select = mount({ props: { defaultValue: "cherry", onValueChange } });
    openWithPointer(select);
    select.item("cherry").click();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(select.isOpen()).toBe(false);
  });

  it("does nothing when a disabled item is clicked", () => {
    const onValueChange = vi.fn();
    const select = mount({ props: { defaultOpen: true, onValueChange } });
    const event = new MouseEvent("click", { bubbles: true, cancelable: true });
    select.item("banana").dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(select.isOpen()).toBe(true);
  });

  it("selects an item of a group", () => {
    const select = mount({ props: { defaultOpen: true } });
    select.item("cranberry").click();
    expect(select.api().value).toBe("cranberry");
  });

  it("closes without changing the value while read-only, and still opens", () => {
    const onValueChange = vi.fn();
    const select = mount({ props: { readOnly: true, defaultValue: "apple", onValueChange } });
    openWithPointer(select);
    expect(select.isOpen()).toBe(true);
    expect(active()).toBe(select.item("apple"));
    select.item("cherry").click();
    expect(select.isOpen()).toBe(false);
    expect(select.api().value).toBe("apple");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(active()).toBe(select.trigger);
  });

  it("reports the request of a controlled select and follows the parent's answer", () => {
    const onValueChange = vi.fn();
    const select = mount({ props: { value: "apple", defaultOpen: true, onValueChange } });
    select.item("cherry").click();
    expect(onValueChange).toHaveBeenCalledWith("cherry");
    // The parent keeps its state: the select still shows the old value, and the list closed.
    expect(select.api().value).toBe("apple");
    expect(select.valueElement.textContent).toBe("Apple");
    expect(select.isOpen()).toBe(false);
    select.setProps({ value: "cherry" });
    expect(select.api().value).toBe("cherry");
  });

  it("keeps showing the text of the old value when a controlled parent ignores the change", () => {
    const select = mount({ props: { value: "apple", onValueChange: vi.fn() } });
    openWithPointer(select);
    expect(select.valueElement.textContent).toBe("Apple");
    select.item("cherry").click();
    expect(select.valueElement.textContent).toBe("Apple");
  });
});

describe("trackSelect: labels", () => {
  it("shows the value until the list has been rendered, then the text of the selected item, which outlives the list", () => {
    const select = mount({ props: { defaultValue: "cherry" } });
    expect(select.valueElement.textContent).toBe("cherry");
    openWithPointer(select);
    expect(select.valueElement.textContent).toBe("Cherry");
    select.trigger.click();
    expect(select.isOpen()).toBe(false);
    expect(select.valueElement.textContent).toBe("Cherry");
  });

  it("shows the label of the items prop before the list was ever rendered", () => {
    const select = mount({
      props: { defaultValue: "cherry", items: [{ value: "cherry", label: "Sweet cherry" }] },
    });
    expect(select.valueElement.textContent).toBe("Sweet cherry");
    openWithPointer(select);
    // The label the consumer gave wins over the text in the list.
    expect(select.valueElement.textContent).toBe("Sweet cherry");
  });

  it("follows a change of the text of the selected item while the list is open", async () => {
    const select = mount({ props: { defaultValue: "cherry" } });
    openWithPointer(select);
    const text = select.item("cherry").querySelector("span") as HTMLElement;
    text.textContent = "Kirsche";
    await Promise.resolve();
    expect(select.api().valueLabel).toBe("Kirsche");
  });

  it("reads the text of the item that a controlled parent selects while the list is open", () => {
    const select = mount({ props: { value: "apple", onValueChange: vi.fn(), defaultOpen: true } });
    select.setProps({ value: "plum" });
    expect(select.api().valueLabel).toBe("Plum");
  });

  it("leaves the group labels and separators out of the items", () => {
    const select = mount({ props: { defaultOpen: true } });
    const group = select.content()?.querySelector('[role="group"]');
    expect(group?.getAttribute("aria-labelledby")).toBe("berries-label");
    expect(group?.querySelector("#berries-label")?.textContent).toBe("Berries");
    expect(select.content()?.querySelector('[aria-hidden="true"]')).not.toBeNull();
    pressKey("End");
    expect(active()).toBe(select.item("plum"));
  });
});

describe("trackSelect: dismissing", () => {
  it("closes on a focus move outside and does not take focus back from what was focused", () => {
    const outside = document.createElement("button");
    document.body.append(outside);
    const select = mount({ props: { modal: false } });
    openWithPointer(select);
    outside.focus();
    expect(select.isOpen()).toBe(false);
    expect(active()).toBe(outside);
  });

  it("closes on a pointer press outside without changing the value", () => {
    const outside = document.createElement("div");
    document.body.append(outside);
    const onValueChange = vi.fn();
    const select = mount({ props: { modal: false, defaultValue: "apple", onValueChange } });
    openWithPointer(select);
    pointer("pointerdown", outside);
    expect(select.isOpen()).toBe(false);
    expect(select.api().value).toBe("apple");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("returns focus to the trigger after a press outside a modal list", () => {
    const select = mount();
    openWithPointer(select);
    pointer("pointerdown", document.body);
    expect(select.isOpen()).toBe(false);
    expect(active()).toBe(select.trigger);
    // The press blurs what cannot take focus; the deferred check puts focus back.
    (active() as HTMLElement).blur();
    vi.runOnlyPendingTimers();
    expect(active()).toBe(select.trigger);
  });

  it("does not close on a press inside the content or on the trigger", () => {
    const select = mount({ props: { modal: false } });
    openWithPointer(select);
    pointer("pointerdown", select.item("cherry"));
    pointer("pointerdown", select.trigger);
    expect(select.isOpen()).toBe(true);
  });

  it("stays open on a press outside with closeOnInteractOutside false", () => {
    const select = mount({ props: { closeOnInteractOutside: false } });
    openWithPointer(select);
    pointer("pointerdown", document.body);
    expect(select.isOpen()).toBe(true);
  });

  it("reports the close requests of a controlled list once", () => {
    const onOpenChange = vi.fn();
    mount({ props: { open: true, onOpenChange } });
    pressKey("Escape");
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe("trackSelect: modal", () => {
  it("locks the page scroll and makes the rest of the page inert while open", () => {
    const page = document.createElement("main");
    const sibling = document.createElement("section");
    document.body.append(page, sibling);
    const select = mount({ page });
    openWithPointer(select);
    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(page.hasAttribute("inert")).toBe(true);
    expect(sibling.hasAttribute("inert")).toBe(true);
    expect(select.positioner()?.hasAttribute("inert")).toBe(false);
    pressKey("Escape");
    expect(document.documentElement.style.overflow).toBe("");
    expect(document.querySelectorAll("[inert]")).toHaveLength(0);
    expect(document.querySelectorAll("[aria-hidden='true'][inert]")).toHaveLength(0);
    expect(active()).toBe(select.trigger);
  });

  it("does not lock the scroll or make anything inert without modal", () => {
    const select = mount({ props: { modal: false } });
    openWithPointer(select);
    expect(document.documentElement.style.overflow).toBe("");
    expect(select.trigger.hasAttribute("inert")).toBe(false);
    expect(document.querySelectorAll("[inert]")).toHaveLength(0);
  });

  it("shields the layers below it from the press that closes it, as a modal layer does", () => {
    const below = document.createElement("div");
    document.body.append(below);
    const onDismiss = vi.fn();
    const stop = trackDismissableLayer(document, {
      getElements: () => [below],
      onDismiss: (reason) => {
        if (reason === "pointer-outside") onDismiss();
      },
    });
    const select = mount();
    openWithPointer(select);
    pointer("pointerdown", document.body);
    expect(select.isOpen()).toBe(false);
    expect(onDismiss).not.toHaveBeenCalled();
    stop();
  });

  it("lets the press that closes a list that is not modal reach the layers below it", () => {
    const below = document.createElement("div");
    document.body.append(below);
    const onDismiss = vi.fn();
    const stop = trackDismissableLayer(document, {
      getElements: () => [below],
      onDismiss: (reason) => {
        if (reason === "pointer-outside") onDismiss();
      },
    });
    const select = mount({ props: { modal: false } });
    openWithPointer(select);
    pointer("pointerdown", document.body);
    expect(select.isOpen()).toBe(false);
    expect(onDismiss).toHaveBeenCalledTimes(1);
    stop();
  });
});

describe("trackSelect: cleanup", () => {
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
    const select = mount();
    registrations.clear();
    openWithKey(select);
    hover(select.item("cherry"));
    pressKey("c");
    expect(registrations.size).toBeGreaterThan(0);
    select.api().setOpen(false);
    expect(select.isOpen()).toBe(false);
    expect([...registrations]).toEqual([]);
    expect(document.querySelectorAll("[inert]")).toHaveLength(0);
    expect(document.querySelectorAll("[aria-hidden='true'][inert]")).toHaveLength(0);
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("drops a pending typeahead query when the list closes", () => {
    const select = mount();
    openWithKey(select);
    pressKey("p");
    select.api().setOpen(false);
    openWithKey(select);
    // A leftover "p" would make this "pc".
    pressKey("c");
    expect(active()).toBe(select.item("cherry"));
  });

  it("stops observing the text of the list once it closes", () => {
    const select = mount({ props: { defaultValue: "cherry" } });
    openWithPointer(select);
    const text = select.item("cherry").querySelector("span") as HTMLElement;
    select.trigger.click();
    text.textContent = "Changed";
    expect(select.api().valueLabel).toBe("Cherry");
  });
});

describe("trackSelect: inside a focus trap", () => {
  /**
   * A trapping scope, like a modal dialog, around the trigger. The list is portalled to `body`,
   * outside the scope's container, as a select opened from inside a dialog is.
   */
  function mountInTrap(options: HarnessOptions = {}) {
    const container = document.createElement("div");
    container.tabIndex = -1;
    document.body.append(container);
    const release = trackFocusScope(container, { trap: true, initialFocus: false });
    const select = mount({ ...options, page: container });
    return { select, container, release };
  }

  it("takes focus from a trapping scope around it while open", () => {
    const { select, release } = mountInTrap();
    openWithKey(select);
    expect(active()).toBe(select.item("apple"));
    pressKey("ArrowDown");
    expect(active()).toBe(select.item("cherry"));
    pressKey("End");
    expect(active()).toBe(select.item("plum"));
    release();
  });

  it("keeps the focus the pointer opened it with on the content", () => {
    const { select, release } = mountInTrap();
    openWithPointer(select);
    expect(active()).toBe(select.content());
    pressKey("ArrowDown");
    expect(active()).toBe(select.item("apple"));
    release();
  });

  it("focuses the selected item inside the trap", () => {
    const { select, release } = mountInTrap({ props: { defaultValue: "cherry" } });
    openWithPointer(select);
    expect(active()).toBe(select.item("cherry"));
    release();
  });

  it("gives the trap back when the list closes, with focus on the trigger", () => {
    const { select, container, release } = mountInTrap();
    openWithKey(select);
    pressKey("Escape");
    expect(select.isOpen()).toBe(false);
    expect(active()).toBe(select.trigger);
    // The trap is enforcing again: focus that lands outside it is sent back inside.
    const outside = document.createElement("button");
    document.body.append(outside);
    outside.focus();
    expect(container.contains(active())).toBe(true);
    release();
  });

  it("selects an item and gives the trap back", () => {
    const { select, release } = mountInTrap();
    openWithKey(select);
    select.item("cherry").click();
    expect(select.api().value).toBe("cherry");
    expect(active()).toBe(select.trigger);
    release();
  });
});

describe("trackSelect: while closing", () => {
  it("does not take focus back into a closing list when the pointer leaves the item that was chosen", () => {
    const select = mount({ keepMounted: true });
    openWithPointer(select);
    const item = select.item("cherry");
    hover(item);
    item.click();
    expect(select.isOpen()).toBe(false);
    expect(select.content()).not.toBeNull();
    expect(active()).toBe(select.trigger);
    // With `pointer-events: none` on the closing list the browser moves and leaves the item.
    pointer("pointermove", item);
    pointer("pointerleave", item);
    expect(active()).toBe(select.trigger);
    expect(select.service.getSnapshot().context.highlightedValue).toBeNull();
  });

  it("does not take focus back when a controlled list that kept its highlight is told to close", () => {
    const onOpenChange = vi.fn();
    const select = mount({ keepMounted: true, props: { open: true, onOpenChange } });
    select.trigger.focus();
    hover(select.item("cherry"));
    expect(select.highlighted()).toEqual(["cherry"]);
    select.item("cherry").click();
    expect(onOpenChange).toHaveBeenCalledWith(false);
    // The parent follows the request. The refused close left the highlight in place.
    select.setProps({ open: false });
    expect(select.isOpen()).toBe(false);
    expect(select.service.getSnapshot().context.highlightedValue).toBe("cherry");
    expect(active()).toBe(select.trigger);
    pointer("pointerleave", select.item("cherry"));
    expect(active()).toBe(select.trigger);
    expect(select.service.getSnapshot().context.highlightedValue).toBe("cherry");
  });

  it("does not highlight an item of a closing list when the pointer moves over it", () => {
    const select = mount({ keepMounted: true });
    openWithPointer(select);
    select.trigger.click();
    expect(select.isOpen()).toBe(false);
    expect(active()).toBe(select.trigger);
    hover(select.item("apple"));
    expect(active()).toBe(select.trigger);
    expect(select.service.getSnapshot().context.highlightedValue).toBeNull();
  });

  it("does not highlight an item of a closing list when it receives focus", () => {
    const select = mount({ keepMounted: true });
    openWithPointer(select);
    select.trigger.click();
    select.item("apple").focus();
    expect(select.service.getSnapshot().context.highlightedValue).toBeNull();
  });

  it("opens a fresh list normally once the closing one is gone", () => {
    const select = mount({ keepMounted: true });
    openWithPointer(select);
    select.item("cherry").click();
    select.finishExit();
    expect(select.content()).toBeNull();
    select.trigger.focus();
    select.trigger.click();
    expect(select.isOpen()).toBe(true);
    hover(select.item("apple"));
    expect(select.highlighted()).toEqual(["apple"]);
  });
});

describe("createSelectNodes", () => {
  it("is the set of nodes the tests build on", () => {
    expect(createSelectNodes().map((node) => node.type)).toEqual([
      "item",
      "item",
      "item",
      "separator",
      "group",
      "item",
    ]);
  });
});
