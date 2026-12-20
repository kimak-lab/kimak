import userEvent from "@testing-library/user-event";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { h, ref, type ComponentPublicInstance } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import { stubExitAnimation } from "../dropdown-menu/__fixtures__/exit-animation.js";
import {
  firePointer,
  focus,
  getButton,
  getByRole,
  queryByRole,
  renderInto,
  renderTree,
  settle,
  unmountAll,
} from "../dropdown-menu/__fixtures__/queries.js";
import { Example, fruitItems, hiddenInput, trigger, value } from "./__fixtures__/example.js";
import {
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectPortal,
  SelectPositioner,
  SelectRoot,
  SelectTrigger,
  SelectValue,
} from "./index.js";

const item = (name: string) => getByRole("option", { name });
const listbox = () => queryByRole("listbox");
const focusTrigger = () => focus(trigger());
/** Waits until a typeahead search has ended, so the next character starts a new one. */
const endSearch = () => new Promise((resolve) => setTimeout(resolve, 520));

/** A select that is open from the start, around `items`. */
const openSelect = (items: () => unknown[], rootProps: Record<string, unknown> = {}) =>
  renderTree(() =>
    h(SelectRoot, { defaultOpen: true, ...rootProps }, () => [
      h(SelectTrigger, { "aria-label": "Fruit" }),
      h(SelectPortal, null, () =>
        h(SelectPositioner, null, () => h(SelectContent, null, items as () => never)),
      ),
    ]),
  );

afterEach(() => {
  unmountAll();
  // `stubExitAnimation` patches the prototype; without this the next test's list never unmounts.
  delete (Element.prototype as Partial<Element>).getAnimations;
});

describe("Select pointer and focus", () => {
  it("opens with the pointer, focuses the selected item, and highlights it", async () => {
    const user = userEvent.setup();
    await renderInto(Example, { defaultValue: "cherry" });
    await user.click(trigger());
    expect(item("Cherry")).toHaveFocus();
    expect(item("Cherry")).toHaveAttribute("data-highlighted", "");
  });

  it("opens with the pointer on the content with nothing highlighted when nothing is selected", async () => {
    const user = userEvent.setup();
    await renderInto(Example);
    await user.click(trigger());
    expect(getByRole("listbox")).toHaveFocus();
    expect(document.querySelector("[data-highlighted]")).toBeNull();
  });

  it("opens with the keyboard on the selected item, and on the first enabled one otherwise", async () => {
    const user = userEvent.setup();
    const { unmount } = await renderInto(Example, { defaultValue: "cherry" });
    await focusTrigger();
    await user.keyboard("{ArrowDown}");
    expect(item("Cherry")).toHaveFocus();
    unmount();
    await renderInto(Example);
    await focusTrigger();
    await user.keyboard("{ArrowUp}");
    expect(item("Plum")).toHaveFocus();
  });

  it("highlights the item under the pointer and clears the highlight when it leaves", async () => {
    const user = userEvent.setup();
    await renderInto(Example);
    await user.click(trigger());
    await user.hover(item("Cherry"));
    expect(item("Cherry")).toHaveFocus();
    expect(item("Cherry")).toHaveAttribute("data-highlighted", "");
    await user.hover(item("Plum"));
    expect(item("Cherry")).not.toHaveAttribute("data-highlighted");
    expect(item("Plum")).toHaveAttribute("data-highlighted", "");
    await user.unhover(item("Plum"));
    expect(document.querySelector("[data-highlighted]")).toBeNull();
    expect(getByRole("listbox")).toHaveFocus();
  });

  it("selects and closes on a click, and moves focus back to the trigger", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    await renderInto(Example, { onValueChange, items: fruitItems });
    await user.click(trigger());
    await user.click(item("Cranberry"));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("cranberry");
    expect(listbox()).toBeNull();
    expect(value()).toHaveTextContent("Cranberry");
    expect(trigger()).toHaveFocus();
  });

  it("keeps focus on the trigger when the pointer leaves the chosen item while the list closes", async () => {
    const user = userEvent.setup();
    const exit = stubExitAnimation();
    const onValueChange = vi.fn();
    await renderInto(Example, { onValueChange, items: fruitItems });
    await user.click(trigger());
    await settle();
    const cranberry = item("Cranberry");
    await user.click(cranberry);
    await settle();
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("cranberry");
    // The content stays mounted for its exit animation, with the pointer still over the item.
    expect(getByRole("listbox", { hidden: true })).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveFocus();
    firePointer(cranberry, "pointermove");
    firePointer(cranberry, "pointerleave");
    await settle();
    expect(trigger()).toHaveFocus();
    exit.finish();
    await vi.waitFor(() => expect(listbox()).toBeNull());
    expect(trigger()).toHaveFocus();
  });

  it("does nothing when a disabled item is clicked, hovered, or reached with the keys", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    await renderInto(Example, { defaultValue: "apple", onValueChange });
    await user.click(trigger());
    const banana = item("Banana");
    await user.hover(banana);
    expect(banana).not.toHaveAttribute("data-highlighted");
    expect(banana).not.toHaveFocus();
    await user.click(banana);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(listbox()).not.toBeNull();
    // Hovering the disabled item took the highlight away, so the first key starts from the top.
    await user.keyboard("{ArrowDown}");
    expect(item("Apple")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(item("Cherry")).toHaveFocus();
  });

  it("does not run the onClick of a disabled item", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    await openSelect(() => [
      h(SelectItem, { value: "apple", disabled: true, onClick }, () =>
        h(SelectItemText, null, () => "Apple"),
      ),
      h(SelectItem, { value: "plum", onClick }, () => h(SelectItemText, null, () => "Plum")),
    ]);
    await settle();
    await user.click(item("Apple"));
    expect(onClick).not.toHaveBeenCalled();
    await user.click(item("Plum"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("leaves the value alone on Escape and on Tab, and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    await renderInto(Example, { defaultValue: "apple", onValueChange });
    await user.click(trigger());
    await user.keyboard("{ArrowDown}");
    expect(item("Cherry")).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(listbox()).toBeNull();
    expect(trigger()).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.keyboard("{ArrowDown}");
    await press(user, "Tab");
    expect(listbox()).toBeNull();
    expect(trigger()).toHaveFocus();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(value()).toHaveTextContent("Apple");
  });

  it("closes on a press outside and leaves the value alone", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    await renderInto(Example, { modal: false, onValueChange });
    await user.click(trigger());
    await user.click(getButton("Outside"));
    expect(listbox()).toBeNull();
    expect(onValueChange).not.toHaveBeenCalled();
    // After a press elsewhere on a page that is not modal, focus stays where the user put it.
    expect(getButton("Outside")).toHaveFocus();
  });

  it("closes on a press outside a modal list and gives focus back to the trigger", async () => {
    const user = userEvent.setup();
    await renderInto(Example);
    await user.click(trigger());
    await user.click(document.body);
    expect(listbox()).toBeNull();
    await vi.waitFor(() => expect(trigger()).toHaveFocus());
  });

  it("does not close when closeOnInteractOutside is false or on Escape with closeOnEscape false", async () => {
    const user = userEvent.setup();
    await renderInto(Example, {
      modal: false,
      closeOnInteractOutside: false,
      closeOnEscape: false,
    });
    await user.click(trigger());
    await user.click(getButton("Outside"));
    await user.keyboard("{Escape}");
    expect(listbox()).not.toBeNull();
  });

  it("returns focus to the trigger after a choice made with the keyboard", async () => {
    const user = userEvent.setup();
    await renderInto(Example);
    await focusTrigger();
    await user.keyboard("{Enter}{ArrowDown}{Enter}");
    expect(listbox()).toBeNull();
    expect(trigger()).toHaveFocus();
  });
});

describe("Select typeahead", () => {
  it("highlights the next item whose text starts with what was typed in the open list", async () => {
    const user = userEvent.setup();
    await renderInto(Example, { defaultValue: "apple" });
    await user.click(trigger());
    await user.keyboard("p");
    expect(item("Plum")).toHaveFocus();
    await endSearch();
    await user.keyboard("c");
    expect(item("Cherry")).toHaveFocus();
  });

  it("extends the search with characters typed in quick succession", async () => {
    const user = userEvent.setup();
    await renderInto(Example, { defaultValue: "apple" });
    await user.click(trigger());
    await user.keyboard("cr");
    expect(item("Cranberry")).toHaveFocus();
  });

  it("matches the textValue of an item instead of its text", async () => {
    const user = userEvent.setup();
    await openSelect(() => [
      h(SelectItem, { value: "a", textValue: "Zebra" }, () =>
        h(SelectItemText, null, () => "Alpha"),
      ),
      h(SelectItem, { value: "b" }, () => h(SelectItemText, null, () => "Beta")),
    ]);
    await settle();
    await user.keyboard("z");
    expect(item("Alpha")).toHaveFocus();
  });

  it("selects by label on the closed trigger when items is set, without opening", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    await renderInto(Example, { items: fruitItems, onValueChange });
    await focusTrigger();
    await user.keyboard("pl");
    expect(onValueChange).toHaveBeenCalledWith("plum");
    expect(value()).toHaveTextContent("Plum");
    expect(hiddenInput()).toHaveValue("plum");
    expect(listbox()).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it("skips a disabled option of items on the closed trigger", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    await renderInto(Example, { items: fruitItems, onValueChange });
    await focusTrigger();
    await user.keyboard("b");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("blueberry");
  });

  it("does nothing on the closed trigger without items", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    await renderInto(Example, { onValueChange });
    await focusTrigger();
    await user.keyboard("p");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(listbox()).toBeNull();
  });

  it("keeps Space out of the list while a search on the closed trigger is in progress", async () => {
    const user = userEvent.setup();
    await renderInto(Example, {
      items: [
        { value: "sa", label: "Sao Paulo" },
        { value: "sf", label: "San Francisco" },
      ],
    });
    await focusTrigger();
    await user.keyboard("sa");
    await user.keyboard(" ");
    expect(listbox()).toBeNull();
  });
});

describe("Select disabled and read-only", () => {
  it("does not open, leaves the tab order, and is left out of the form while disabled", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    await renderTree(() =>
      h("form", { "aria-label": "Order" }, [
        h(Example, { name: "fruit", defaultValue: "apple", disabled: true, onOpenChange }),
      ]),
    );
    expect(trigger()).toBeDisabled();
    expect(trigger()).toHaveAttribute("data-disabled", "");
    expect(hiddenInput()).toBeDisabled();
    await user.click(trigger());
    await user.tab();
    expect(trigger()).not.toHaveFocus();
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(listbox()).toBeNull();
    expect(new FormData(document.querySelector("form")!).getAll("fruit")).toEqual([]);
  });

  it("opens and closes while read-only, but a choice only closes the list", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    await renderInto(Example, {
      readOnly: true,
      defaultValue: "apple",
      items: fruitItems,
      onValueChange,
    });
    expect(trigger()).toHaveAttribute("aria-readonly", "true");
    await user.click(trigger());
    expect(listbox()).not.toBeNull();
    await user.click(item("Plum"));
    expect(listbox()).toBeNull();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(value()).toHaveTextContent("Apple");
    expect(hiddenInput()).toHaveValue("apple");
    await focusTrigger();
    await user.keyboard("pl");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(value()).toHaveTextContent("Apple");
  });

  it("locks the page scroll and makes everything outside the list inert while modal", async () => {
    const user = userEvent.setup();
    const { container } = await renderInto(Example);
    await user.click(trigger());
    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(container.querySelector("button")?.closest("[inert]")).not.toBeNull();
    expect(trigger().closest("[inert]")).not.toBeNull();
    expect(trigger().closest('[aria-hidden="true"]')).not.toBeNull();
    expect(getByRole("listbox").closest("[inert]")).toBeNull();
    expect(getByRole("listbox").closest('[aria-hidden="true"]')).toBeNull();
    await user.keyboard("{Escape}");
    expect(document.documentElement.style.overflow).toBe("");
    expect(document.querySelector("[inert]")).toBeNull();
    expect(trigger().closest('[aria-hidden="true"]')).toBeNull();
  });

  it("leaves the page scrollable and interactive while not modal", async () => {
    const user = userEvent.setup();
    await renderInto(Example, { modal: false });
    await user.click(trigger());
    expect(document.documentElement.style.overflow).toBe("");
    expect(document.querySelector("[inert]")).toBeNull();
    expect(getButton("Outside")).toBeEnabled();
  });

  it("has no axe violations open while not modal", async () => {
    const user = userEvent.setup();
    await renderInto(Example, { modal: false, defaultValue: "apple" });
    await user.click(trigger());
    await settle();
    await expectNoAxeViolations(document.body);
  });
});

describe("Select composition with as", () => {
  it("renders the trigger as another element and keeps the hidden input after it", async () => {
    const user = userEvent.setup();
    await renderTree(() =>
      h(
        SelectRoot,
        { id: "fruit", name: "fruit", defaultValue: "apple", items: fruitItems },
        () => [
          h(SelectTrigger, { as: "div", tabindex: 0, "aria-label": "Fruit" }, () => h(SelectValue)),
          h(SelectPortal, null, () =>
            h(SelectPositioner, null, () =>
              h(SelectContent, null, () =>
                h(SelectItem, { value: "apple" }, () => h(SelectItemText, null, () => "Apple")),
              ),
            ),
          ),
        ],
      ),
    );
    expect(trigger().tagName).toBe("DIV");
    expect(trigger()).toHaveAttribute("role", "combobox");
    expect(trigger()).not.toHaveAttribute("type");
    expect(trigger().nextElementSibling).toBe(hiddenInput());
    expect(value()).toHaveTextContent("Apple");
    await user.click(trigger());
    expect(listbox()).not.toBeNull();
  });

  it("renders an item as another element and keeps its handlers", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    await renderTree(() =>
      h(SelectRoot, { defaultOpen: true, onValueChange }, () => [
        h(SelectTrigger, { "aria-label": "Fruit" }),
        h(SelectPortal, null, () =>
          h(SelectPositioner, null, () =>
            h(SelectContent, null, () =>
              h(SelectItem, { value: "apple", as: "li", "data-custom": "" }, () =>
                h(SelectItemText, null, () => "Apple"),
              ),
            ),
          ),
        ),
      ]),
    );
    const apple = item("Apple");
    expect(apple.tagName).toBe("LI");
    expect(apple).toHaveAttribute("data-custom", "");
    expect(apple).toHaveAttribute("data-slot", "item");
    await user.click(apple);
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("apple");
  });

  it("forwards host attributes and refs of the parts", async () => {
    const triggerRef = ref<ComponentPublicInstance | null>(null);
    const contentRef = ref<ComponentPublicInstance | null>(null);
    const itemRef = ref<ComponentPublicInstance | null>(null);
    await renderTree(() =>
      h(SelectRoot, { defaultOpen: true }, () => [
        h(SelectTrigger, {
          "aria-label": "Fruit",
          "data-testid": "trigger",
          class: "trigger",
          ref: triggerRef,
        }),
        h(SelectPortal, null, () =>
          h(SelectPositioner, { "data-testid": "positioner" }, () =>
            h(SelectContent, { "data-testid": "content", class: "panel", ref: contentRef }, () =>
              h(SelectItem, { value: "a", ref: itemRef, class: "row" }, () => "A"),
            ),
          ),
        ),
      ]),
    );
    await settle();
    expect(document.querySelector('[data-testid="trigger"]')).toBe(trigger());
    expect(trigger()).toHaveClass("trigger");
    // The trigger renders two nodes, so its instance has no single element to point at.
    expect(triggerRef.value).not.toBeNull();
    expect(contentRef.value?.$el).toBe(document.querySelector('[data-testid="content"]'));
    expect(contentRef.value?.$el).toBe(getByRole("listbox"));
    expect(contentRef.value?.$el).toHaveClass("panel");
    expect(document.querySelector('[data-testid="positioner"]')).toBe(
      getByRole("listbox").parentElement,
    );
    expect(itemRef.value?.$el).toBe(item("A"));
    expect(itemRef.value?.$el).toHaveClass("row");
  });

  it("runs the consumer's handlers next to the select's", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    await renderInto(Example, { triggerProps: { onClick } });
    await user.click(trigger());
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(listbox()).not.toBeNull();
  });

  it("lets an aria-label of the consumer win over the label the field gives the trigger", async () => {
    await renderInto(Example, { triggerProps: { "aria-label": "Mine" } });
    expect(trigger()).toHaveAttribute("aria-label", "Mine");
  });
});

describe("Select cleanup", () => {
  it("leaves no inert marks, scroll lock, or portal behind when it unmounts while open", async () => {
    const user = userEvent.setup();
    const { container, unmount } = await renderInto(Example);
    await user.click(trigger());
    expect(document.documentElement.style.overflow).toBe("hidden");
    unmount();
    expect(document.documentElement.style.overflow).toBe("");
    expect(document.querySelector("[inert]")).toBeNull();
    expect(document.querySelector("[aria-hidden]")).toBeNull();
    expect(container.querySelector("[data-scope]")).toBeNull();
    expect(document.body.querySelector("[data-scope]")).toBeNull();
  });

  it("removes every document listener it added when it unmounts while open", async () => {
    const user = userEvent.setup();
    const { unmount } = await renderInto(Example);
    const added: Array<[string, unknown]> = [];
    const removed: Array<[string, unknown]> = [];
    const add = vi.spyOn(document, "addEventListener").mockImplementation(function (
      this: Document,
      ...args: Parameters<Document["addEventListener"]>
    ) {
      added.push([args[0], args[1]]);
      return EventTarget.prototype.addEventListener.apply(this, args);
    });
    const remove = vi.spyOn(document, "removeEventListener").mockImplementation(function (
      this: Document,
      ...args: Parameters<Document["removeEventListener"]>
    ) {
      removed.push([args[0], args[1]]);
      return EventTarget.prototype.removeEventListener.apply(this, args);
    });
    await user.click(trigger());
    expect(added.length).toBeGreaterThan(0);
    unmount();
    for (const entry of added) {
      expect(removed, `${entry[0]} listener is removed`).toContainEqual(entry);
    }
    add.mockRestore();
    remove.mockRestore();
  });

  it("leaves no timer behind when it unmounts in the middle of a typeahead search", async () => {
    const { unmount } = await renderInto(Example);
    vi.useFakeTimers();
    const pending = new Set<unknown>();
    const { setTimeout: realSet, clearTimeout: realClear } = globalThis;
    // jsdom schedules a zero-delay timer of its own when an element takes focus, so only the
    // timers that have a delay (the typeahead session) are followed.
    globalThis.setTimeout = ((handler: () => void, delay?: number) => {
      const id = realSet(() => {
        pending.delete(id);
        handler();
      }, delay);
      if (delay) pending.add(id);
      return id;
    }) as typeof setTimeout;
    globalThis.clearTimeout = ((id: Parameters<typeof clearTimeout>[0]) => {
      pending.delete(id);
      realClear(id);
    }) as typeof clearTimeout;
    try {
      trigger().click();
      await settle();
      getByRole("listbox").dispatchEvent(
        new KeyboardEvent("keydown", { key: "p", bubbles: true, cancelable: true }),
      );
      expect(pending.size).toBe(1);
      unmount();
      expect(pending.size).toBe(0);
    } finally {
      globalThis.setTimeout = realSet;
      globalThis.clearTimeout = realClear;
      vi.useRealTimers();
    }
  });

  it("stops listening for a press outside once it closed", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    await renderInto(Example, { modal: false, onOpenChange });
    await user.click(trigger());
    await user.keyboard("{Escape}");
    onOpenChange.mockClear();
    await user.click(getButton("Outside"));
    await user.keyboard("{Escape}");
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("keeps the effects running across re-renders of the content", async () => {
    const user = userEvent.setup();
    const count = ref(0);
    await openSelect(() => [
      h(SelectItem, { value: "a" }, () => h(SelectItemText, null, () => `A ${count.value}`)),
    ]);
    await settle();
    count.value += 1;
    await settle();
    await user.hover(item("A 1"));
    // Restarted effects would unlock and lock the scroll again; the lock must have held.
    expect(document.documentElement.style.overflow).toBe("hidden");
    await user.keyboard("{Escape}");
    expect(document.documentElement.style.overflow).toBe("");
  });
});

describe("Select remounting", () => {
  it("opens, navigates, chooses, and cleans up when it is mounted and unmounted twice", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    for (let round = 0; round < 2; round += 1) {
      const { unmount } = await renderInto(Example, { name: "fruit", onValueChange });
      await focusTrigger();
      await user.keyboard("{Enter}");
      expect(item("Apple")).toHaveFocus();
      await user.keyboard("{ArrowDown}{Enter}");
      expect(onValueChange).toHaveBeenLastCalledWith("cherry");
      expect(listbox()).toBeNull();
      expect(trigger()).toHaveFocus();
      expect(hiddenInput()).toHaveValue("cherry");
      expect(document.documentElement.style.overflow).toBe("");
      await user.click(trigger());
      unmount();
      expect(document.documentElement.style.overflow).toBe("");
      expect(document.querySelector("[inert]")).toBeNull();
    }
    expect(onValueChange).toHaveBeenCalledTimes(2);
  });
});
