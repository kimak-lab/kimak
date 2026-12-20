// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { resetDismissStack, trackDismissableLayer } from "../platform/dismiss.js";
import { trackFocusScope } from "../platform/focus.js";
import { markOthersInert } from "../platform/inert.js";
import {
  clickInput,
  createComboboxNodes,
  flush,
  hover,
  mountCombobox,
  nodesToItems,
  pointer,
  press,
  pressKey,
  setText,
  typeText,
  type ComboboxHarness,
  type ComboboxNode,
  type HarnessOptions,
} from "./__fixtures__/combobox.harness.js";

let mounted: ComboboxHarness | null = null;

function mount(options: HarnessOptions = {}): ComboboxHarness {
  mounted = mountCombobox(options);
  return mounted;
}

const active = () => document.activeElement;

afterEach(() => {
  mounted?.destroy();
  mounted = null;
  resetDismissStack();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
  document.body.removeAttribute("style");
  document.documentElement.removeAttribute("style");
  delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
});

describe("trackCombobox: opening", () => {
  it("opens on a click of the input with nothing highlighted, and keeps focus in the input", () => {
    const combobox = mount();
    clickInput(combobox);
    expect(combobox.isOpen()).toBe(true);
    expect(active()).toBe(combobox.input);
    expect(combobox.highlighted()).toEqual([]);
    expect(combobox.input.getAttribute("aria-activedescendant")).toBeNull();
    expect(combobox.input.getAttribute("aria-expanded")).toBe("true");
    expect(combobox.values()).toEqual([
      "apple",
      "banana",
      "cherry",
      "blueberry",
      "cranberry",
      "plum",
    ]);
  });

  it("does not toggle the list closed on a second click of the input", () => {
    const combobox = mount();
    clickInput(combobox);
    combobox.input.click();
    expect(combobox.isOpen()).toBe(true);
  });

  it("does not open on a click with openOnClick false", () => {
    const combobox = mount({ props: { openOnClick: false } });
    clickInput(combobox);
    expect(combobox.isOpen()).toBe(false);
  });

  it("opens when the input receives focus with openOnFocus, and not otherwise", () => {
    const combobox = mount({ props: { openOnFocus: true } });
    combobox.input.focus();
    expect(combobox.isOpen()).toBe(true);
    combobox.destroy();
    const plain = mount();
    plain.input.focus();
    expect(plain.isOpen()).toBe(false);
  });

  it("keeps an openOnFocus list open when the trigger is pressed on an unfocused input", () => {
    const combobox = mount({ props: { openOnFocus: true } });
    combobox.trigger?.click();
    expect(combobox.isOpen()).toBe(true);
    expect(active()).toBe(combobox.input);
  });

  it("opens the list with the trigger from an unfocused input, with openOnFocus", () => {
    const onOpenChange = vi.fn();
    const combobox = mount({ props: { openOnFocus: true, onOpenChange } });
    // The press focuses the input, which opens the list; the click that follows must not close it.
    press(combobox.trigger as Element);
    expect(combobox.isOpen()).toBe(true);
    combobox.trigger?.click();
    expect(combobox.isOpen()).toBe(true);
    expect(active()).toBe(combobox.input);
    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });

  it("closes an open list with the trigger, with openOnFocus", () => {
    const onOpenChange = vi.fn();
    const combobox = mount({ props: { openOnFocus: true, onOpenChange } });
    combobox.input.focus();
    expect(combobox.isOpen()).toBe(true);
    press(combobox.trigger as Element);
    combobox.trigger?.click();
    expect(combobox.isOpen()).toBe(false);
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("closes the list with the trigger after a press on the control opened it, with openOnFocus", () => {
    const combobox = mount({ props: { openOnFocus: true } });
    press(combobox.control);
    expect(combobox.isOpen()).toBe(true);
    // A later press on the trigger of the open list closes it, as it did before.
    press(combobox.trigger as Element);
    combobox.trigger?.click();
    expect(combobox.isOpen()).toBe(false);
  });

  it("toggles on click() without a press, from the state at the time", () => {
    const combobox = mount({ props: { openOnFocus: true } });
    combobox.trigger?.click();
    expect(combobox.isOpen()).toBe(true);
    combobox.trigger?.click();
    expect(combobox.isOpen()).toBe(false);
  });

  it("decides on the state of the first event of a press, not of the compatibility mouse event", () => {
    const onOpenChange = vi.fn();
    const combobox = mount({ props: { openOnFocus: true, onOpenChange } });
    const trigger = combobox.trigger as Element;
    // pointerdown focuses the input and opens the list; mousedown must not record that.
    pointer("pointerdown", trigger);
    pointer("mousedown", trigger);
    combobox.trigger?.click();
    expect(combobox.isOpen()).toBe(true);
    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });

  it("opens on a click of the trigger, focuses the input, and closes on a second click", () => {
    const combobox = mount();
    combobox.trigger?.click();
    expect(combobox.isOpen()).toBe(true);
    expect(active()).toBe(combobox.input);
    expect(combobox.highlighted()).toEqual([]);
    combobox.trigger?.click();
    expect(combobox.isOpen()).toBe(false);
    expect(active()).toBe(combobox.input);
  });

  it("highlights the first enabled item on ArrowDown when closed, and opens", async () => {
    const combobox = mount();
    combobox.input.focus();
    const event = pressKey("ArrowDown");
    await flush();
    expect(event.defaultPrevented).toBe(true);
    expect(combobox.isOpen()).toBe(true);
    expect(combobox.highlighted()).toEqual(["apple"]);
    expect(combobox.input.getAttribute("aria-activedescendant")).toBe("fruit:item:apple");
  });

  it("highlights the last enabled item on ArrowUp when closed", async () => {
    const combobox = mount();
    combobox.input.focus();
    pressKey("ArrowUp");
    await flush();
    expect(combobox.highlighted()).toEqual(["plum"]);
  });

  it("skips disabled items when it picks the first or the last", async () => {
    const nodes: ComboboxNode[] = [
      { type: "item", value: "a", label: "A", disabled: true },
      { type: "item", value: "b", label: "B" },
      { type: "item", value: "c", label: "C", disabled: true },
    ];
    const first = mount({ nodes });
    first.input.focus();
    pressKey("ArrowDown");
    await flush();
    expect(first.highlighted()).toEqual(["b"]);
    first.destroy();
    const last = mount({ nodes });
    last.input.focus();
    pressKey("ArrowUp");
    await flush();
    expect(last.highlighted()).toEqual(["b"]);
  });

  it("opens with defaultOpen", () => {
    const combobox = mount({ props: { defaultOpen: true } });
    expect(combobox.isOpen()).toBe(true);
    expect(combobox.list()?.getAttribute("role")).toBe("listbox");
  });

  it("opens and closes with a controlled open prop and reports the requests", () => {
    const onOpenChange = vi.fn();
    const combobox = mount({ props: { open: false, onOpenChange } });
    clickInput(combobox);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(combobox.isOpen()).toBe(false);
    combobox.setProps({ open: true });
    expect(combobox.isOpen()).toBe(true);
    pressKey("Escape");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(combobox.isOpen()).toBe(true);
  });

  it("writes the measured position onto the positioner and the width of the control", () => {
    const combobox = mount();
    clickInput(combobox);
    const style = combobox.positioner()?.style;
    expect(style?.getPropertyValue("--kimak-anchor-width")).toBe("240px");
    expect(style?.getPropertyValue("--kimak-anchor-height")).toBe("32px");
    expect(combobox.positioner()?.getAttribute("data-side")).toBe("bottom");
  });

  it("does not open from a disabled input, a disabled trigger, or a read-only combobox", () => {
    for (const props of [{ disabled: true }, { readOnly: true }]) {
      const combobox = mount({ props });
      combobox.input.focus();
      combobox.input.click();
      pressKey("ArrowDown");
      combobox.trigger?.click();
      expect(combobox.isOpen()).toBe(false);
      combobox.destroy();
    }
  });

  describe("with a selected value", () => {
    const props = { defaultValue: ["cherry"] };

    it("highlights the selected item when the list opens from a click, scrolled into view", async () => {
      const scrollIntoView = vi.fn();
      Element.prototype.scrollIntoView = scrollIntoView;
      const combobox = mount({ props });
      clickInput(combobox);
      await flush();
      expect(combobox.highlighted()).toEqual(["cherry"]);
      expect(scrollIntoView).toHaveBeenCalledWith({
        block: "nearest",
        inline: "nearest",
        behavior: "instant",
      });
      expect(scrollIntoView.mock.contexts).toContain(combobox.item("cherry"));
    });

    it("highlights the selected item on ArrowDown and ArrowUp instead of the first or last", async () => {
      const combobox = mount({ props });
      combobox.input.focus();
      pressKey("ArrowDown");
      await flush();
      expect(combobox.highlighted()).toEqual(["cherry"]);
      combobox.destroy();
      const up = mount({ props });
      up.input.focus();
      pressKey("ArrowUp");
      await flush();
      expect(up.highlighted()).toEqual(["cherry"]);
    });

    it("shows every option when it opens, the selected one included", async () => {
      const combobox = mount({ props });
      expect(combobox.text()).toBe("cherry");
      clickInput(combobox);
      await flush();
      expect(combobox.api().filtering).toBe(false);
      expect(combobox.values()).toHaveLength(6);
    });

    it("falls back to the key when the selected item is disabled", async () => {
      const combobox = mount({ props: { defaultValue: ["banana"] } });
      combobox.input.focus();
      pressKey("ArrowDown");
      await flush();
      expect(combobox.highlighted()).toEqual(["apple"]);
    });

    it("falls back to the key when the selected value has no item", async () => {
      const combobox = mount({ props: { defaultValue: ["kiwi"] } });
      combobox.input.focus();
      pressKey("ArrowUp");
      await flush();
      expect(combobox.highlighted()).toEqual(["plum"]);
    });

    it("highlights the first selected item with multiple", async () => {
      const combobox = mount({ props: { multiple: true, defaultValue: ["plum", "cherry"] } });
      clickInput(combobox);
      await flush();
      expect(combobox.highlighted()).toEqual(["cherry"]);
    });
  });
});

describe("trackCombobox: keyboard", () => {
  async function opened(options: HarnessOptions = {}) {
    const combobox = mount(options);
    clickInput(combobox);
    await flush();
    return combobox;
  }

  it("moves the highlight with ArrowDown, skipping disabled items", async () => {
    const combobox = await opened();
    pressKey("ArrowDown");
    expect(combobox.highlighted()).toEqual(["apple"]);
    pressKey("ArrowDown");
    expect(combobox.highlighted()).toEqual(["cherry"]);
    pressKey("ArrowDown");
    expect(combobox.highlighted()).toEqual(["blueberry"]);
    expect(combobox.input.getAttribute("aria-activedescendant")).toBe("fruit:item:blueberry");
    expect(active()).toBe(combobox.input);
  });

  it("moves the highlight with ArrowUp, skipping disabled items", async () => {
    const combobox = await opened();
    pressKey("ArrowUp");
    expect(combobox.highlighted()).toEqual(["plum"]);
    pressKey("ArrowUp");
    expect(combobox.highlighted()).toEqual(["cranberry"]);
  });

  it("wraps around at the ends by default", async () => {
    const combobox = await opened();
    pressKey("ArrowUp");
    pressKey("ArrowDown");
    expect(combobox.highlighted()).toEqual(["apple"]);
    pressKey("ArrowUp");
    expect(combobox.highlighted()).toEqual(["plum"]);
  });

  it("stops at the ends with loopFocus false", async () => {
    const combobox = await opened({ props: { loopFocus: false } });
    pressKey("ArrowDown");
    pressKey("ArrowUp");
    expect(combobox.highlighted()).toEqual(["apple"]);
    pressKey("ArrowUp");
    expect(combobox.highlighted()).toEqual(["apple"]);
    for (let step = 0; step < 8; step += 1) pressKey("ArrowDown");
    expect(combobox.highlighted()).toEqual(["plum"]);
    pressKey("ArrowDown");
    expect(combobox.highlighted()).toEqual(["plum"]);
  });

  it("prevents the arrow keys from moving the caret while the list is open", async () => {
    await opened();
    expect(pressKey("ArrowDown").defaultPrevented).toBe(true);
    expect(pressKey("ArrowUp").defaultPrevented).toBe(true);
  });

  it("leaves Home, End, ArrowLeft, and ArrowRight to the text", async () => {
    const combobox = await opened();
    pressKey("ArrowDown");
    for (const key of ["Home", "End", "ArrowLeft", "ArrowRight"]) {
      expect(pressKey(key).defaultPrevented).toBe(false);
    }
    expect(combobox.highlighted()).toEqual(["apple"]);
    expect(combobox.isOpen()).toBe(true);
  });

  it("does not move the highlight while a modifier is held", async () => {
    const combobox = await opened();
    for (const init of [
      { shiftKey: true },
      { altKey: true },
      { ctrlKey: true },
      { metaKey: true },
    ]) {
      pressKey("ArrowDown", init);
    }
    expect(combobox.highlighted()).toEqual([]);
  });

  it("leaves an input method's keys alone while it composes text", async () => {
    const combobox = await opened();
    pressKey("ArrowDown", { isComposing: true });
    expect(combobox.highlighted()).toEqual([]);
    pressKey("ArrowDown");
    const enter = pressKey("Enter", { isComposing: true });
    expect(enter.defaultPrevented).toBe(false);
    expect(combobox.api().value).toEqual([]);
  });

  it("chooses the highlighted item with Enter, closes the list, and keeps focus in the input", async () => {
    const onValueChange = vi.fn();
    const combobox = await opened({ props: { onValueChange } });
    pressKey("ArrowDown");
    pressKey("ArrowDown");
    const event = pressKey("Enter");
    expect(event.defaultPrevented).toBe(true);
    expect(onValueChange).toHaveBeenCalledWith(["cherry"]);
    expect(combobox.api().value).toEqual(["cherry"]);
    expect(combobox.text()).toBe("Cherry");
    expect(combobox.isOpen()).toBe(false);
    expect(active()).toBe(combobox.input);
  });

  it("does nothing on Enter while no item is highlighted, so a form submits", async () => {
    const combobox = await opened();
    const event = pressKey("Enter");
    expect(event.defaultPrevented).toBe(false);
    expect(combobox.isOpen()).toBe(true);
    expect(combobox.api().value).toEqual([]);
  });

  it("does nothing on Enter while the list is closed", () => {
    const combobox = mount({ props: { defaultValue: ["apple"] } });
    combobox.input.focus();
    const event = pressKey("Enter");
    expect(event.defaultPrevented).toBe(false);
    expect(combobox.api().value).toEqual(["apple"]);
  });

  it("does not choose with Shift + Enter", async () => {
    const combobox = await opened();
    pressKey("ArrowDown");
    const event = pressKey("Enter", { shiftKey: true });
    expect(event.defaultPrevented).toBe(false);
    expect(combobox.api().value).toEqual([]);
  });

  it("closes the list on Escape and restores the label of the selection", async () => {
    const combobox = await opened({ props: { defaultValue: ["apple"] } });
    typeText(combobox, "x");
    await flush();
    // The list rendered the label before the user typed after it.
    expect(combobox.text()).toBe("Applex");
    const event = pressKey("Escape");
    expect(event.defaultPrevented).toBe(true);
    expect(combobox.isOpen()).toBe(false);
    expect(combobox.text()).toBe("Apple");
    expect(combobox.api().value).toEqual(["apple"]);
    expect(active()).toBe(combobox.input);
  });

  it("clears the text and a single value on Escape when the list is already closed", async () => {
    const onValueChange = vi.fn();
    const combobox = mount({ props: { defaultValue: ["apple"], onValueChange } });
    combobox.input.focus();
    expect(combobox.text()).toBe("apple");
    const event = pressKey("Escape");
    expect(event.defaultPrevented).toBe(true);
    expect(combobox.text()).toBe("");
    expect(combobox.api().value).toEqual([]);
    expect(onValueChange).toHaveBeenCalledWith([]);
  });

  it("closes first and clears on the second Escape", async () => {
    const combobox = await opened({ props: { defaultValue: ["cherry"] } });
    typeText(combobox, "q");
    pressKey("Escape");
    expect(combobox.isOpen()).toBe(false);
    expect(combobox.text()).toBe("Cherry");
    expect(combobox.api().value).toEqual(["cherry"]);
    pressKey("Escape");
    expect(combobox.text()).toBe("");
    expect(combobox.api().value).toEqual([]);
  });

  it("clears only the text on Escape with multiple, and keeps the values", async () => {
    const combobox = mount({ props: { multiple: true, defaultValue: ["apple"] } });
    combobox.input.focus();
    setText(combobox, "ch");
    await flush();
    pressKey("Escape");
    expect(combobox.isOpen()).toBe(false);
    expect(combobox.text()).toBe("");
    expect(combobox.api().value).toEqual(["apple"]);
    const again = pressKey("Escape");
    // Nothing is left to clear: Escape belongs to whatever surrounds the combobox.
    expect(again.defaultPrevented).toBe(false);
    expect(combobox.api().value).toEqual(["apple"]);
  });

  it("leaves Escape to the surroundings when there is nothing to close or clear", () => {
    const combobox = mount();
    combobox.input.focus();
    expect(pressKey("Escape").defaultPrevented).toBe(false);
  });

  it("does not close or clear on Escape while read-only", () => {
    const combobox = mount({ props: { readOnly: true, defaultValue: ["apple"] } });
    combobox.input.focus();
    expect(pressKey("Escape").defaultPrevented).toBe(false);
    expect(combobox.api().value).toEqual(["apple"]);
  });

  it("keeps the list open on Escape with closeOnEscape false", async () => {
    const combobox = await opened({ props: { closeOnEscape: false } });
    const event = pressKey("Escape");
    expect(event.defaultPrevented).toBe(false);
    expect(combobox.isOpen()).toBe(true);
  });

  it("does not let an Escape that closed the list reach a layer below", async () => {
    const onDismiss = vi.fn();
    // A layer below, such as a dialog, that sees everything as inside except Escape.
    const stop = trackDismissableLayer(document, {
      getElements: () => [document.body],
      onDismiss,
    });
    const combobox = await opened();
    // The input handled the key and closed the list: the layer that is on top afterwards must not
    // take the same key for its own.
    pressKey("Escape");
    expect(combobox.isOpen()).toBe(false);
    expect(onDismiss).not.toHaveBeenCalled();
    stop();
  });

  it("closes the list on Tab without choosing, and lets focus move on", async () => {
    const combobox = await opened();
    pressKey("ArrowDown");
    for (const init of [{}, { shiftKey: true }]) {
      combobox.input.focus();
      clickInput(combobox);
      pressKey("ArrowDown");
      const event = pressKey("Tab", init);
      expect(event.defaultPrevented).toBe(false);
      expect(combobox.isOpen()).toBe(false);
      expect(combobox.api().value).toEqual([]);
    }
  });

  it("leaves Tab alone while the list is closed", () => {
    const combobox = mount();
    combobox.input.focus();
    expect(pressKey("Tab").defaultPrevented).toBe(false);
  });

  it("leaves Ctrl + Tab to the browser", async () => {
    const combobox = await opened();
    pressKey("Tab", { ctrlKey: true });
    expect(combobox.isOpen()).toBe(true);
  });

  it("removes the last selected value on Backspace in an empty input with multiple", () => {
    const onValueChange = vi.fn();
    const combobox = mount({
      props: { multiple: true, defaultValue: ["apple", "cherry"], onValueChange },
    });
    combobox.input.focus();
    pressKey("Backspace");
    expect(combobox.api().value).toEqual(["apple"]);
    expect(onValueChange).toHaveBeenLastCalledWith(["apple"]);
    pressKey("Backspace");
    expect(combobox.api().value).toEqual([]);
    pressKey("Backspace");
    expect(onValueChange).toHaveBeenCalledTimes(2);
  });

  it("leaves Backspace to the text while the input holds some, or without multiple", async () => {
    const combobox = mount({ props: { multiple: true, defaultValue: ["apple"] } });
    combobox.input.focus();
    setText(combobox, "ch");
    pressKey("Backspace");
    expect(combobox.api().value).toEqual(["apple"]);
    combobox.destroy();
    const single = mount({ props: { defaultValue: ["apple"], defaultInputValue: "" } });
    single.input.focus();
    pressKey("Backspace");
    expect(single.api().value).toEqual(["apple"]);
  });

  it("does not remove a value on Backspace while read-only", () => {
    const combobox = mount({ props: { multiple: true, readOnly: true, defaultValue: ["apple"] } });
    combobox.input.focus();
    pressKey("Backspace");
    expect(combobox.api().value).toEqual(["apple"]);
  });
});

describe("trackCombobox: typing", () => {
  it("reports each edit, opens the list, and starts filtering", async () => {
    const onInputValueChange = vi.fn();
    const onOpenChange = vi.fn();
    const combobox = mount({ props: { onInputValueChange, onOpenChange } });
    combobox.input.focus();
    typeText(combobox, "ch");
    await flush();
    expect(onInputValueChange.mock.calls).toEqual([["c"], ["ch"]]);
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(combobox.isOpen()).toBe(true);
    expect(combobox.api().filtering).toBe(true);
    expect(combobox.api().inputValue).toBe("ch");
  });

  it("narrows the list as the consumer renders the items that match, accents and case ignored", async () => {
    const combobox = mount({
      nodes: [
        { type: "item", value: "cafe", label: "Café" },
        { type: "item", value: "tea", label: "Tea" },
        { type: "item", value: "cacao", label: "Cacao" },
      ],
    });
    combobox.input.focus();
    typeText(combobox, "CAF");
    await flush();
    expect(combobox.values()).toEqual(["cafe"]);
    setText(combobox, "ca");
    await flush();
    expect(combobox.values()).toEqual(["cafe", "cacao"]);
  });

  it("highlights the first enabled item once the consumer has rendered the narrowed list", async () => {
    const combobox = mount();
    clickInput(combobox);
    await flush();
    typeText(combobox, "b");
    // The text arrived and the list was re-rendered, but the highlight waits for the list.
    expect(combobox.highlighted()).toEqual([]);
    await flush();
    // "Banana" is disabled: the first enabled match is the blueberry.
    expect(combobox.values()).toEqual(["banana", "blueberry", "cranberry"]);
    expect(combobox.highlighted()).toEqual(["blueberry"]);
    expect(combobox.input.getAttribute("aria-activedescendant")).toBe("fruit:item:blueberry");
  });

  it("highlights the first item again after each edit, whatever the keys did in between", async () => {
    const combobox = mount();
    combobox.input.focus();
    typeText(combobox, "c");
    await flush();
    pressKey("ArrowDown");
    expect(combobox.highlighted()).toEqual(["cranberry"]);
    typeText(combobox, "r");
    await flush();
    expect(combobox.highlighted()).toEqual(["cranberry"]);
    expect(combobox.values()).toEqual(["cranberry"]);
  });

  it("highlights again when an edit leaves the list as it was", async () => {
    const combobox = mount({ filter: false });
    combobox.input.focus();
    typeText(combobox, "a");
    await flush();
    pressKey("ArrowDown");
    expect(combobox.highlighted()).toEqual(["cherry"]);
    typeText(combobox, "b");
    await flush();
    expect(combobox.highlighted()).toEqual(["apple"]);
  });

  it("highlights the first item of a list that arrives after the text, as a server answer does", async () => {
    const combobox = mount({ nodes: [] });
    combobox.input.focus();
    typeText(combobox, "a");
    await flush();
    expect(combobox.highlighted()).toEqual([]);
    combobox.setNodes([
      { type: "item", value: "apple", label: "Apple" },
      { type: "item", value: "avocado", label: "Avocado" },
    ]);
    await flush();
    expect(combobox.highlighted()).toEqual(["apple"]);
  });

  it("stops highlighting the first item once the user moved the highlight", async () => {
    const combobox = mount({ nodes: [] });
    combobox.input.focus();
    typeText(combobox, "a");
    await flush();
    combobox.setNodes([
      { type: "item", value: "apple", label: "Apple" },
      { type: "item", value: "avocado", label: "Avocado" },
    ]);
    await flush();
    pressKey("ArrowDown");
    expect(combobox.highlighted()).toEqual(["avocado"]);
    combobox.setNodes([
      { type: "item", value: "apple", label: "Apple" },
      { type: "item", value: "avocado", label: "Avocado" },
      { type: "item", value: "apricot", label: "Apricot" },
    ]);
    await flush();
    expect(combobox.highlighted()).toEqual(["avocado"]);
  });

  it("highlights nothing after typing with autoHighlight false", async () => {
    const combobox = mount({ props: { autoHighlight: false } });
    combobox.input.focus();
    typeText(combobox, "c");
    await flush();
    expect(combobox.values()).toEqual(["cherry", "cranberry"]);
    expect(combobox.highlighted()).toEqual([]);
    pressKey("ArrowDown");
    expect(combobox.highlighted()).toEqual(["cherry"]);
  });

  it("clears a highlight that typing filtered out", async () => {
    const combobox = mount({ props: { autoHighlight: false } });
    combobox.input.focus();
    clickInput(combobox);
    pressKey("ArrowDown");
    expect(combobox.highlighted()).toEqual(["apple"]);
    typeText(combobox, "p");
    await flush();
    expect(combobox.highlighted()).toEqual([]);
    expect(combobox.input.getAttribute("aria-activedescendant")).toBeNull();
  });

  it("chooses the auto-highlighted item with Enter", async () => {
    const combobox = mount();
    combobox.input.focus();
    typeText(combobox, "plu");
    await flush();
    const event = pressKey("Enter");
    expect(event.defaultPrevented).toBe(true);
    expect(combobox.api().value).toEqual(["plum"]);
    expect(combobox.text()).toBe("Plum");
  });

  it("does nothing on Enter when the typed text matches no item", async () => {
    const combobox = mount();
    combobox.input.focus();
    typeText(combobox, "zzz");
    await flush();
    expect(combobox.values()).toEqual([]);
    expect(pressKey("Enter").defaultPrevented).toBe(false);
  });

  it("does not type into a read-only or disabled input", () => {
    for (const props of [{ readOnly: true }, { disabled: true }]) {
      const onInputValueChange = vi.fn();
      const combobox = mount({ props: { ...props, onInputValueChange } });
      combobox.input.focus();
      // A browser fires no input event for such an input; a stray one is ignored all the same.
      setText(combobox, "a");
      expect(onInputValueChange).not.toHaveBeenCalled();
      expect(combobox.api().inputValue).toBe("");
      expect(combobox.isOpen()).toBe(false);
      combobox.destroy();
    }
  });
});

describe("trackCombobox: filtering", () => {
  it("shows every option while the list was opened without typing, and filters after typing", async () => {
    const combobox = mount({ props: { defaultValue: ["cherry"] } });
    clickInput(combobox);
    await flush();
    expect(combobox.api().filtering).toBe(false);
    expect(combobox.api().inputValue).toBe("Cherry");
    expect(combobox.values()).toHaveLength(6);
    setText(combobox, "ch");
    await flush();
    expect(combobox.api().filtering).toBe(true);
    expect(combobox.values()).toEqual(["cherry"]);
  });

  it("stops filtering when the list closes and when an item is chosen", async () => {
    const combobox = mount();
    combobox.input.focus();
    typeText(combobox, "ch");
    await flush();
    pressKey("Enter");
    expect(combobox.api().filtering).toBe(false);
    clickInput(combobox);
    await flush();
    expect(combobox.values()).toHaveLength(6);
  });
});

describe("trackCombobox: selecting", () => {
  async function opened(options: HarnessOptions = {}) {
    const combobox = mount(options);
    clickInput(combobox);
    await flush();
    return combobox;
  }

  it("chooses on a click, shows the label of the item, and closes", async () => {
    const onValueChange = vi.fn();
    const onInputValueChange = vi.fn();
    const combobox = await opened({ props: { onValueChange, onInputValueChange } });
    combobox.item("cherry").click();
    expect(onValueChange).toHaveBeenCalledWith(["cherry"]);
    expect(onInputValueChange).toHaveBeenLastCalledWith("Cherry");
    expect(combobox.api().value).toEqual(["cherry"]);
    expect(combobox.text()).toBe("Cherry");
    expect(combobox.isOpen()).toBe(false);
    expect(active()).toBe(combobox.input);
  });

  it("shows the textValue of the item when it has one", async () => {
    const combobox = await opened({
      nodes: [{ type: "item", value: "us", label: "United States (US)", textValue: "US" }],
    });
    combobox.item("us").click();
    expect(combobox.text()).toBe("US");
  });

  it("does not report a change when the selected item is chosen again, and still closes", async () => {
    const onValueChange = vi.fn();
    const combobox = await opened({ props: { defaultValue: ["apple"], onValueChange } });
    combobox.item("apple").click();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(combobox.isOpen()).toBe(false);
    expect(combobox.text()).toBe("Apple");
  });

  it("does nothing when a disabled item is clicked", async () => {
    const combobox = await opened();
    const click = new MouseEvent("click", { bubbles: true, cancelable: true });
    combobox.item("banana").dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect(combobox.api().value).toEqual([]);
    expect(combobox.isOpen()).toBe(true);
  });

  it("chooses an item of a group", async () => {
    const combobox = await opened();
    combobox.item("cranberry").click();
    expect(combobox.api().value).toEqual(["cranberry"]);
  });

  it("replaces the selection without multiple", async () => {
    const combobox = await opened({ props: { defaultValue: ["apple"] } });
    combobox.item("plum").click();
    expect(combobox.api().value).toEqual(["plum"]);
    expect(combobox.text()).toBe("Plum");
  });

  it("toggles items, empties the text, and keeps the list open with multiple", async () => {
    const onValueChange = vi.fn();
    const combobox = mount({ props: { multiple: true, onValueChange } });
    combobox.input.focus();
    typeText(combobox, "c");
    await flush();
    expect(combobox.values()).toEqual(["cherry", "cranberry"]);
    combobox.item("cherry").click();
    expect(onValueChange).toHaveBeenLastCalledWith(["cherry"]);
    expect(combobox.text()).toBe("");
    expect(combobox.isOpen()).toBe(true);
    expect(active()).toBe(combobox.input);
    await flush();
    // The text is empty again: the consumer shows every option, and the item stays highlighted.
    expect(combobox.api().filtering).toBe(false);
    expect(combobox.values()).toHaveLength(6);
    expect(combobox.highlighted()).toEqual(["cherry"]);
    expect(combobox.item("cherry").getAttribute("aria-selected")).toBe("true");
    combobox.item("plum").click();
    expect(combobox.api().value).toEqual(["cherry", "plum"]);
    combobox.item("cherry").click();
    expect(combobox.api().value).toEqual(["plum"]);
  });

  it("chooses with Enter and keeps the highlight with multiple", async () => {
    const combobox = mount({ props: { multiple: true } });
    combobox.input.focus();
    pressKey("ArrowDown");
    await flush();
    pressKey("Enter");
    expect(combobox.api().value).toEqual(["apple"]);
    expect(combobox.isOpen()).toBe(true);
    expect(combobox.highlighted()).toEqual(["apple"]);
    pressKey("Enter");
    expect(combobox.api().value).toEqual([]);
  });

  it("closes after a choice with multiple and closeOnSelect", async () => {
    const combobox = await opened({ props: { multiple: true, closeOnSelect: true } });
    combobox.item("apple").click();
    expect(combobox.isOpen()).toBe(false);
  });

  it("stays open after a choice with closeOnSelect false", async () => {
    const combobox = await opened({ props: { closeOnSelect: false } });
    combobox.item("apple").click();
    expect(combobox.isOpen()).toBe(true);
    expect(combobox.text()).toBe("Apple");
    expect(combobox.api().filtering).toBe(false);
  });

  it("does not choose while read-only", async () => {
    const combobox = await opened({ props: { defaultOpen: true } });
    combobox.setProps({ readOnly: true });
    combobox.item("apple").click();
    expect(combobox.api().value).toEqual([]);
  });

  it("empties the text when the list closes with multiple", async () => {
    const combobox = mount({ props: { multiple: true } });
    combobox.input.focus();
    typeText(combobox, "ch");
    await flush();
    pressKey("Escape");
    expect(combobox.text()).toBe("");
  });

  it("keeps the text a controlled parent refuses, and still opens the list", async () => {
    const onInputValueChange = vi.fn();
    const combobox = mount({ props: { inputValue: "", onInputValueChange } });
    combobox.input.focus();
    setText(combobox, "ch");
    await flush();
    expect(onInputValueChange).toHaveBeenCalledWith("ch");
    expect(combobox.api().inputValue).toBe("");
    expect(combobox.text()).toBe("");
    expect(combobox.isOpen()).toBe(true);
    // The parent answers with the text it chose: the consumer renders for it.
    combobox.setProps({ inputValue: "ch" });
    await flush();
    expect(combobox.text()).toBe("ch");
    expect(combobox.values()).toEqual(["cherry"]);
  });

  it("reports the choice of a controlled value and follows the parent's answer", async () => {
    const onValueChange = vi.fn();
    const combobox = await opened({ props: { value: ["apple"], onValueChange } });
    combobox.item("plum").click();
    expect(onValueChange).toHaveBeenCalledWith(["plum"]);
    expect(combobox.api().value).toEqual(["apple"]);
    combobox.setProps({ value: ["plum"] });
    expect(combobox.api().value).toEqual(["plum"]);
    expect(combobox.text()).toBe("Plum");
  });
});

describe("trackCombobox: text rules", () => {
  it("shows the label once the list has rendered it, without waiting for a close", async () => {
    const combobox = mount({ props: { defaultValue: ["cherry"] } });
    expect(combobox.text()).toBe("cherry");
    clickInput(combobox);
    await flush();
    expect(combobox.isOpen()).toBe(true);
    expect(combobox.text()).toBe("Cherry");
  });

  it("shows the label of a list that stays in the DOM", async () => {
    const onInputValueChange = vi.fn();
    const combobox = mount({
      props: { defaultValue: ["plum"], defaultOpen: true, onInputValueChange },
      keepMounted: true,
    });
    // The item text reports its label when it mounts, before any effect reads the list.
    expect(combobox.text()).toBe("Plum");
    expect(onInputValueChange).toHaveBeenLastCalledWith("Plum");
    // The list stays in the DOM once closed, and the label stays with it.
    combobox.service.send({ type: "CLOSE" });
    expect(combobox.text()).toBe("Plum");
  });

  it("does not replace text the user is typing when labels arrive", async () => {
    const combobox = mount({ props: { defaultValue: ["plum"] } });
    combobox.input.focus();
    setText(combobox, "ap");
    combobox.service.send({ type: "ITEMS", entries: [["plum", "Plum"]] });
    expect(combobox.text()).toBe("ap");
    expect(combobox.api().inputValue).toBe("ap");
  });

  it("does not replace a text of its own when labels arrive", () => {
    const combobox = mount({ props: { defaultValue: ["plum"], defaultInputValue: "mine" } });
    combobox.service.send({ type: "ITEMS", entries: [["plum", "Plum"]] });
    expect(combobox.text()).toBe("mine");
  });

  it("follows a label learned later when the parent holds the text and accepts every request", async () => {
    // A parent that writes every request back, as a Svelte root does: the machine sees a defined
    // `inputValue` from the start.
    const onInputValueChange = vi.fn((next: string) =>
      queueMicrotask(() => combobox.setProps({ inputValue: next })),
    );
    const combobox: ComboboxHarness = mount({
      props: { defaultValue: ["plum"], inputValue: "plum", onInputValueChange },
    });
    expect(combobox.text()).toBe("plum");
    combobox.service.send({ type: "ITEMS", entries: [["plum", "Plum"]] });
    await flush();
    expect(onInputValueChange).toHaveBeenCalledExactlyOnceWith("Plum");
    expect(combobox.text()).toBe("Plum");
    // Text the user is typing stays theirs, held by the parent or not.
    combobox.input.focus();
    setText(combobox, "ap");
    await flush();
    combobox.service.send({ type: "ITEMS", entries: [["plum", "Plums"]] });
    await flush();
    expect(combobox.text()).toBe("ap");
  });

  it("does not replace a text a parent controls, nor the empty text of a multiple combobox", () => {
    const controlled = mount({ props: { defaultValue: ["plum"], inputValue: "held" } });
    controlled.service.send({ type: "ITEMS", entries: [["plum", "Plum"]] });
    expect(controlled.text()).toBe("held");
    controlled.destroy();
    const multiple = mount({ props: { multiple: true, defaultValue: ["plum"] } });
    multiple.service.send({ type: "ITEMS", entries: [["plum", "Plum"]] });
    expect(multiple.text()).toBe("");
  });

  it("puts the label of the selection back when the list closes without a choice", async () => {
    const combobox = mount({ props: { defaultValue: ["apple"] } });
    clickInput(combobox);
    typeText(combobox, "zz");
    await flush();
    combobox.input.blur();
    expect(combobox.isOpen()).toBe(false);
    expect(combobox.text()).toBe("Apple");
    expect(combobox.api().value).toEqual(["apple"]);
  });

  it("empties free text that is not a value when focus leaves", async () => {
    const onInputValueChange = vi.fn();
    const combobox = mount({ props: { onInputValueChange } });
    combobox.input.focus();
    typeText(combobox, "zz");
    await flush();
    combobox.input.blur();
    expect(combobox.text()).toBe("");
    expect(onInputValueChange).toHaveBeenLastCalledWith("");
  });

  it("clears a single value when the text is emptied by hand and focus leaves", async () => {
    const onValueChange = vi.fn();
    const combobox = mount({ props: { defaultValue: ["apple"], onValueChange } });
    combobox.input.focus();
    setText(combobox, "");
    await flush();
    expect(combobox.api().value).toEqual(["apple"]);
    combobox.input.blur();
    expect(combobox.api().value).toEqual([]);
    expect(onValueChange).toHaveBeenLastCalledWith([]);
    expect(combobox.text()).toBe("");
    expect(combobox.isOpen()).toBe(false);
  });

  it("clears a single value when Tab leaves an emptied input", async () => {
    const combobox = mount({ props: { defaultValue: ["apple"] } });
    combobox.input.focus();
    setText(combobox, "");
    await flush();
    pressKey("Tab");
    expect(combobox.api().value).toEqual([]);
  });

  it("keeps the value when an emptied input only loses its list to Escape", async () => {
    const combobox = mount({ props: { defaultValue: ["apple"] } });
    combobox.input.focus();
    setText(combobox, "");
    await flush();
    pressKey("Escape");
    expect(combobox.api().value).toEqual(["apple"]);
    expect(combobox.text()).toBe("Apple");
  });

  it("returns to the label of the old value on the next blur when a controlled parent keeps it", async () => {
    const onValueChange = vi.fn();
    const combobox = mount({ props: { value: ["apple"], onValueChange } });
    clickInput(combobox);
    await flush();
    combobox.item("plum").click();
    expect(combobox.api().value).toEqual(["apple"]);
    combobox.input.blur();
    expect(combobox.text()).toBe("Apple");
  });

  it("follows a value that changes from outside, when the user is not typing", () => {
    const combobox = mount({
      props: { value: ["apple"], items: nodesToItems(createComboboxNodes()) },
    });
    expect(combobox.text()).toBe("Apple");
    combobox.setProps({ value: ["plum"] });
    expect(combobox.text()).toBe("Plum");
    combobox.setProps({ value: [] });
    expect(combobox.text()).toBe("");
  });

  it("does not take the text away from a user who is typing when the value changes from outside", async () => {
    const combobox = mount({ props: { value: ["apple"] } });
    combobox.input.focus();
    setText(combobox, "ch");
    await flush();
    combobox.setProps({ value: ["plum"] });
    expect(combobox.text()).toBe("ch");
  });
});

describe("trackCombobox: focus and presses", () => {
  async function opened(options: HarnessOptions = {}) {
    const combobox = mount(options);
    clickInput(combobox);
    await flush();
    return combobox;
  }

  it("closes the list when focus leaves to something outside", async () => {
    const combobox = await opened();
    const outside = document.createElement("button");
    document.body.append(outside);
    outside.focus();
    expect(combobox.isOpen()).toBe(false);
    expect(active()).toBe(outside);
  });

  it("keeps the list open when focus moves to the trigger or the clear button", async () => {
    const combobox = await opened({ props: { defaultValue: ["apple"] } });
    combobox.trigger?.focus();
    expect(combobox.isOpen()).toBe(true);
    combobox.clearButton()?.focus();
    expect(combobox.isOpen()).toBe(true);
  });

  it("does not move focus away from the input on a press of the popup, an item, or the buttons", async () => {
    const combobox = await opened({ props: { defaultValue: ["apple"] } });
    for (const target of [
      combobox.content() as Element,
      combobox.list() as Element,
      combobox.item("cherry"),
      combobox.trigger as Element,
      combobox.clearButton() as Element,
    ]) {
      expect(press(target)).toBe(false);
    }
    expect(active()).toBe(combobox.input);
    expect(combobox.isOpen()).toBe(true);
  });

  it("lets a press on the input itself act: the caret goes where it was pressed", async () => {
    const combobox = await opened();
    expect(press(combobox.input)).toBe(true);
  });

  it("puts focus in the input on a press of the control that is not on the input", async () => {
    const combobox = mount();
    const down = pointer("pointerdown", combobox.control);
    expect(down.defaultPrevented).toBe(true);
    expect(active()).toBe(combobox.input);
    expect(combobox.isOpen()).toBe(false);
  });

  it("does not focus a disabled input from a press of the control", () => {
    const combobox = mount({ props: { disabled: true } });
    pointer("pointerdown", combobox.control);
    expect(active()).not.toBe(combobox.input);
  });

  it("does not close the list on a press inside the control, the popup, or on the trigger", async () => {
    const combobox = await opened();
    for (const target of [
      combobox.content() as Element,
      combobox.item("apple"),
      combobox.control,
      combobox.trigger as Element,
    ]) {
      pointer("pointerdown", target);
    }
    expect(combobox.isOpen()).toBe(true);
  });

  it("closes without changing the value on a press outside, and settles the text", async () => {
    const combobox = mount({ props: { defaultValue: ["apple"] } });
    clickInput(combobox);
    typeText(combobox, "zz");
    await flush();
    pointer("pointerdown", document.body);
    expect(combobox.isOpen()).toBe(false);
    expect(combobox.api().value).toEqual(["apple"]);
    expect(combobox.text()).toBe("Apple");
  });

  it("clears a single value on a press outside after the text was emptied", async () => {
    const combobox = mount({ props: { defaultValue: ["apple"] } });
    combobox.input.focus();
    setText(combobox, "");
    await flush();
    pointer("pointerdown", document.body);
    expect(combobox.api().value).toEqual([]);
  });

  it("closes on a focus move outside the control and the popup", async () => {
    const combobox = await opened();
    const outside = document.createElement("input");
    document.body.append(outside);
    outside.focus();
    expect(combobox.isOpen()).toBe(false);
  });

  it("lets the press that closes the list reach the layers below it", async () => {
    const onDismiss = vi.fn();
    const stop = trackDismissableLayer(document, { getElements: () => [], onDismiss });
    await opened();
    pointer("pointerdown", document.body);
    expect(onDismiss).toHaveBeenCalledWith("pointer-outside", expect.any(Event));
    stop();
  });

  it("reports the close requests of a controlled list once", async () => {
    const onOpenChange = vi.fn();
    const combobox = mount({ props: { open: true, onOpenChange } });
    pointer("pointerdown", document.body);
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(combobox.isOpen()).toBe(true);
  });
});

describe("trackCombobox: pointer", () => {
  async function opened(options: HarnessOptions = {}) {
    const combobox = mount(options);
    clickInput(combobox);
    await flush();
    return combobox;
  }

  it("highlights an enabled item when a mouse moves over it, without moving focus or scrolling", async () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    const combobox = await opened();
    hover(combobox.item("cherry"));
    expect(combobox.highlighted()).toEqual(["cherry"]);
    expect(combobox.input.getAttribute("aria-activedescendant")).toBe("fruit:item:cherry");
    expect(active()).toBe(combobox.input);
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("highlights for a pen as it does for a mouse", async () => {
    const combobox = await opened();
    hover(combobox.item("plum"), { pointerType: "pen" });
    expect(combobox.highlighted()).toEqual(["plum"]);
  });

  it("does not highlight on a pointerenter alone, so a list opening under a resting pointer stays plain", async () => {
    const combobox = await opened();
    pointer("pointerenter", combobox.item("plum"));
    expect(combobox.highlighted()).toEqual([]);
  });

  it("does not highlight on a touch move", async () => {
    const combobox = await opened();
    hover(combobox.item("plum"), { pointerType: "touch" });
    expect(combobox.highlighted()).toEqual([]);
  });

  it("never highlights a disabled item, and leaves the highlight where it was", async () => {
    const combobox = await opened();
    hover(combobox.item("cherry"));
    hover(combobox.item("banana"));
    expect(combobox.highlighted()).toEqual(["cherry"]);
  });

  it("clears the highlight the pointer set when the pointer leaves the item", async () => {
    const combobox = await opened();
    hover(combobox.item("cherry"));
    pointer("pointerleave", combobox.item("cherry"));
    expect(combobox.highlighted()).toEqual([]);
    expect(pressKey("Enter").defaultPrevented).toBe(false);
    expect(combobox.api().value).toEqual([]);
  });

  it("keeps the highlight the keys set when the pointer leaves an item", async () => {
    const combobox = await opened();
    pressKey("ArrowDown");
    hover(combobox.item("cherry"));
    pressKey("ArrowDown");
    expect(combobox.highlighted()).toEqual(["blueberry"]);
    pointer("pointerleave", combobox.item("cherry"));
    expect(combobox.highlighted()).toEqual(["blueberry"]);
  });

  it("keeps the auto highlight when the pointer leaves an item it did not set", async () => {
    const combobox = mount();
    combobox.input.focus();
    typeText(combobox, "c");
    await flush();
    pointer("pointerleave", combobox.item("cherry"));
    expect(combobox.highlighted()).toEqual(["cherry"]);
  });

  it("continues from the item the pointer highlighted when a key moves on", async () => {
    const combobox = await opened();
    hover(combobox.item("cherry"));
    pressKey("ArrowDown");
    expect(combobox.highlighted()).toEqual(["blueberry"]);
  });

  it("removes the highlight from an item that unmounts", async () => {
    const combobox = await opened();
    hover(combobox.item("plum"));
    setText(combobox, "a");
    await flush();
    expect(combobox.values()).not.toContain("plum");
    expect(combobox.highlighted()).not.toContain("plum");
  });

  it("chooses on a click and not on a pointer down", async () => {
    const combobox = await opened();
    pointer("pointerdown", combobox.item("apple"));
    expect(combobox.api().value).toEqual([]);
    combobox.item("apple").click();
    expect(combobox.api().value).toEqual(["apple"]);
  });
});

describe("trackCombobox: keeping the highlight in view", () => {
  it("scrolls the highlighted item into view again once the list has its measured size", async () => {
    const calls: Array<{ item: Element; height: string }> = [];
    Element.prototype.scrollIntoView = function (this: Element) {
      const positioner = this.closest<HTMLElement>('[data-slot="positioner"]');
      calls.push({
        item: this,
        height: positioner?.style.getPropertyValue("--kimak-available-height") ?? "",
      });
    };
    const combobox = mount({ props: { defaultValue: ["plum"] } });
    clickInput(combobox);
    await flush();
    expect(combobox.highlighted()).toEqual(["plum"]);
    expect(calls.map((call) => call.item)).toEqual([combobox.item("plum"), combobox.item("plum")]);
    // With the highlight there is no height limit yet: the list is as tall as its items.
    expect(calls[0]?.height).toBe("");
    // The second call comes after the position was written onto the positioner.
    expect(calls[1]?.height).toBe(
      `${combobox.service.getSnapshot().context.position?.availableHeight}px`,
    );
    // Focus stays in the input.
    expect(active()).toBe(combobox.input);

    // Later repositions of the same opening leave the user's own scrolling alone.
    const measured = combobox.service.getSnapshot().context.position?.availableHeight;
    vi.stubGlobal("innerHeight", window.innerHeight - 200);
    window.dispatchEvent(new Event("resize"));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(combobox.service.getSnapshot().context.position?.availableHeight).not.toBe(measured);
    expect(calls).toHaveLength(2);
  });

  it("scrolls the item the keys highlight into view, and only that one", async () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    const combobox = mount();
    clickInput(combobox);
    await flush();
    scrollIntoView.mockClear();
    pressKey("ArrowDown");
    pressKey("ArrowDown");
    expect(scrollIntoView.mock.contexts).toEqual([combobox.item("apple"), combobox.item("cherry")]);
  });

  it("scrolls the auto highlight into view", async () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    const combobox = mount();
    combobox.input.focus();
    typeText(combobox, "plu");
    await flush();
    expect(scrollIntoView.mock.contexts).toContain(combobox.item("plum"));
  });
});

describe("trackCombobox: empty", () => {
  it("renders the empty message while no item matches, and removes it when one does", async () => {
    const combobox = mount();
    combobox.input.focus();
    typeText(combobox, "zzz");
    await flush();
    expect(combobox.api().empty).toBe(true);
    expect(combobox.empty()?.textContent).toBe("No results");
    expect(combobox.list()?.contains(combobox.empty())).toBe(false);
    setText(combobox, "pl");
    await flush();
    expect(combobox.api().empty).toBe(false);
    expect(combobox.empty()).toBeNull();
  });

  it("announces the empty text once through the live region", async () => {
    const combobox = mount();
    combobox.input.focus();
    typeText(combobox, "zzz");
    await flush();
    const region = document.querySelector('[data-slot="live-region"]');
    expect(region?.textContent).toBe("No results");
    // The same appearance is not announced twice.
    region?.replaceChildren();
    typeText(combobox, "z");
    await flush();
    expect(region?.textContent).toBe("");
    // A new appearance is.
    setText(combobox, "p");
    await flush();
    setText(combobox, "qqq");
    await flush();
    expect(document.querySelector('[data-slot="live-region"]')?.textContent).toBe("No results");
  });

  it("is empty for a list with no options at all", async () => {
    const combobox = mount({ nodes: [] });
    clickInput(combobox);
    await flush();
    expect(combobox.api().empty).toBe(true);
    expect(combobox.highlighted()).toEqual([]);
  });

  it("is not empty while the list is closed", async () => {
    const combobox = mount({ nodes: [] });
    clickInput(combobox);
    await flush();
    pressKey("Escape");
    await flush();
    expect(combobox.api().empty).toBe(false);
    expect(combobox.empty()).toBeNull();
  });
});

describe("trackCombobox: disabled and read-only", () => {
  it("disables the input, the buttons, and the hidden input natively", () => {
    const combobox = mount({ props: { disabled: true, defaultValue: ["apple"] } });
    expect(combobox.input.disabled).toBe(true);
    expect(combobox.trigger?.disabled).toBe(true);
    expect(combobox.clearButton()?.disabled).toBe(true);
    expect(combobox.hiddenInput.disabled).toBe(true);
    expect(combobox.control.hasAttribute("data-disabled")).toBe(true);
  });

  it("keeps a read-only input focusable, and refuses every change", async () => {
    const onValueChange = vi.fn();
    const combobox = mount({ props: { readOnly: true, defaultValue: ["apple"], onValueChange } });
    combobox.input.focus();
    expect(active()).toBe(combobox.input);
    expect(combobox.input.readOnly).toBe(true);
    combobox.clearButton()?.click();
    combobox.trigger?.click();
    pressKey("ArrowDown");
    pressKey("Backspace");
    expect(combobox.isOpen()).toBe(false);
    expect(combobox.api().value).toEqual(["apple"]);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("keeps a list that the parent holds open, whatever the read-only flag says", async () => {
    const combobox = mount({ props: { open: true, readOnly: true } });
    expect(combobox.isOpen()).toBe(true);
  });
});

describe("trackCombobox: the buttons", () => {
  it("clears the selection and the text, keeps focus in the input, and removes the clear button", async () => {
    const onValueChange = vi.fn();
    const onInputValueChange = vi.fn();
    const combobox = mount({
      props: { defaultValue: ["apple"], onValueChange, onInputValueChange },
    });
    expect(combobox.text()).toBe("apple");
    combobox.clearButton()?.click();
    expect(onValueChange).toHaveBeenCalledWith([]);
    expect(onInputValueChange).toHaveBeenCalledWith("");
    expect(combobox.api().value).toEqual([]);
    expect(combobox.text()).toBe("");
    expect(active()).toBe(combobox.input);
    expect(combobox.clearButton()).toBeNull();
  });

  it("shows the clear button only while there is something to clear", async () => {
    const combobox = mount();
    expect(combobox.clearButton()).toBeNull();
    combobox.input.focus();
    typeText(combobox, "a");
    expect(combobox.clearButton()).not.toBeNull();
    setText(combobox, "");
    expect(combobox.clearButton()).toBeNull();
  });

  it("clears every value with multiple, and leaves the list as it was", async () => {
    const combobox = mount({ props: { multiple: true, defaultValue: ["apple", "plum"] } });
    clickInput(combobox);
    await flush();
    combobox.clearButton()?.click();
    expect(combobox.api().value).toEqual([]);
    expect(combobox.isOpen()).toBe(true);
    expect(combobox.valueInputs()).toEqual([]);
  });

  it("keeps the trigger and the clear button out of the tab order", () => {
    const combobox = mount({ props: { defaultValue: ["apple"] } });
    expect(combobox.trigger?.getAttribute("tabindex")).toBe("-1");
    expect(combobox.clearButton()?.getAttribute("tabindex")).toBe("-1");
  });
});

describe("trackCombobox: while closing", () => {
  it("does not highlight an item of a closing list when the pointer moves over it", async () => {
    const combobox = mount({ keepMounted: true });
    clickInput(combobox);
    await flush();
    pressKey("Escape");
    expect(combobox.content()).not.toBeNull();
    hover(combobox.item("apple"));
    expect(combobox.highlighted()).toEqual([]);
    expect(combobox.service.getSnapshot().context.highlightedValue).toBeNull();
  });

  it("does not undo a highlight when the pointer leaves an item of a closing list", async () => {
    const combobox = mount({ keepMounted: true, props: { open: true } });
    await flush();
    hover(combobox.item("apple"));
    combobox.setProps({ open: false });
    // A controlled parent closed the list: its highlight is still there, and a leave ignores it.
    pointer("pointerleave", combobox.item("apple"));
    expect(combobox.service.getSnapshot().context.highlightedValue).toBe("apple");
  });

  it("still chooses on a click while the list closes", async () => {
    const combobox = mount({ keepMounted: true });
    clickInput(combobox);
    await flush();
    pressKey("Escape");
    combobox.item("apple").click();
    expect(combobox.api().value).toEqual(["apple"]);
  });

  it("opens a fresh list normally once the closing one is gone", async () => {
    const combobox = mount({ keepMounted: true });
    clickInput(combobox);
    pressKey("Escape");
    combobox.finishExit();
    expect(combobox.content()).toBeNull();
    clickInput(combobox);
    await flush();
    expect(combobox.isOpen()).toBe(true);
    pressKey("ArrowDown");
    expect(combobox.highlighted()).toEqual(["apple"]);
  });
});

describe("trackCombobox: cleanup", () => {
  it("leaves no document listeners, observers, or marks behind", async () => {
    const added: string[] = [];
    const removed: string[] = [];
    const add = vi.spyOn(document, "addEventListener").mockImplementation(function (
      this: Document,
      type: string,
    ) {
      added.push(type);
    } as never);
    void add;
    const remove = vi.spyOn(document, "removeEventListener").mockImplementation(function (
      this: Document,
      type: string,
    ) {
      removed.push(type);
    } as never);
    void remove;
    const combobox = mount();
    clickInput(combobox);
    await flush();
    pressKey("Escape");
    combobox.finishExit();
    resetDismissStack();
    expect(added.length).toBeGreaterThan(0);
    for (const type of new Set(added)) expect(removed).toContain(type);
    // Nothing was made inert or locked: the page stays usable while the list is open.
    expect(document.querySelector("[inert]")).toBeNull();
    expect(document.body.style.overflow).toBe("");
  });

  it("disconnects its observer and stops reading items when the list closes", async () => {
    const disconnect = vi.spyOn(MutationObserver.prototype, "disconnect");
    const combobox = mount({ keepMounted: true });
    clickInput(combobox);
    await flush();
    pressKey("Escape");
    expect(disconnect).toHaveBeenCalled();
    const count = combobox.service.getSnapshot().context.itemCount;
    const listener = vi.fn();
    combobox.service.subscribe(listener);
    // The parts are still mounted for the exit: a change to them is nobody's business now.
    combobox.list()?.append(document.createElement("div"));
    await flush();
    expect(combobox.service.getSnapshot().context.itemCount).toBe(count);
  });

  it("leaves no timer or animation frame pending once the list closes", () => {
    // jsdom starts a timer of its own when an input takes focus, so the focus comes first.
    const combobox = mount();
    combobox.input.focus();
    vi.useFakeTimers();
    try {
      combobox.input.click();
      pressKey("ArrowDown");
      typeText(combobox, "a");
      pressKey("Escape");
      expect(vi.getTimerCount()).toBe(0);
      combobox.destroy();
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it("stops everything when the harness is destroyed while open", async () => {
    const combobox = mount();
    clickInput(combobox);
    await flush();
    combobox.destroy();
    expect(document.querySelector('[data-scope="combobox"]')).toBeNull();
    pointer("pointerdown", document.body);
    await flush();
  });
});

describe("trackCombobox: inside a focus trap", () => {
  /**
   * A trapping scope, like a modal dialog, around the control. The list is portalled to `body`,
   * outside the scope's container, as a combobox opened from inside a dialog is.
   */
  function mountInTrap(options: HarnessOptions = {}) {
    const container = document.createElement("div");
    container.tabIndex = -1;
    document.body.append(container);
    const release = trackFocusScope(container, { trap: true, initialFocus: false });
    const combobox = mount({ ...options, page: container });
    return { combobox, container, release };
  }

  it("keeps focus in the input while the list is open, so the trap is not disturbed", async () => {
    const { combobox, release } = mountInTrap();
    clickInput(combobox);
    await flush();
    pressKey("ArrowDown");
    pressKey("ArrowDown");
    expect(active()).toBe(combobox.input);
    expect(combobox.highlighted()).toEqual(["cherry"]);
    combobox.item("cherry").click();
    expect(active()).toBe(combobox.input);
    release();
  });

  it("types, filters, and chooses inside the trap", async () => {
    const { combobox, release } = mountInTrap();
    combobox.input.focus();
    typeText(combobox, "plu");
    await flush();
    expect(combobox.highlighted()).toEqual(["plum"]);
    pressKey("Enter");
    expect(combobox.api().value).toEqual(["plum"]);
    expect(active()).toBe(combobox.input);
    release();
  });

  it("keeps the trap enforcing while the list is open and after it closed", async () => {
    const { combobox, container, release } = mountInTrap();
    clickInput(combobox);
    await flush();
    const outside = document.createElement("button");
    document.body.append(outside);
    outside.focus();
    expect(container.contains(active())).toBe(true);
    pressKey("Escape");
    outside.focus();
    expect(container.contains(active())).toBe(true);
    release();
  });
});

describe("trackCombobox: inside a modal layer", () => {
  it("works in a popup that is portalled after the dialog made the page inert", async () => {
    const dialog = document.createElement("div");
    const page = document.createElement("div");
    document.body.append(dialog);
    const sibling = document.createElement("div");
    document.body.append(sibling);
    const releaseInert = markOthersInert(dialog);
    dialog.append(page);
    expect(sibling.hasAttribute("inert")).toBe(true);

    const combobox = mount({ page });
    clickInput(combobox);
    await flush();
    const positioner = combobox.positioner() as HTMLElement;
    // The popup went to `body` after the dialog marked its siblings: it is not inert.
    expect(positioner.parentElement).toBe(document.body);
    expect(positioner.closest("[inert]")).toBeNull();
    expect(positioner.getAttribute("aria-hidden")).toBeNull();
    pressKey("ArrowDown");
    combobox.item("apple").click();
    expect(combobox.api().value).toEqual(["apple"]);
    releaseInert();
  });

  it("does not make anything inert or lock the scroll itself", async () => {
    const combobox = mount();
    const other = document.createElement("div");
    document.body.append(other);
    clickInput(combobox);
    await flush();
    expect(other.hasAttribute("inert")).toBe(false);
    expect(document.body.style.overflow).toBe("");
  });
});
