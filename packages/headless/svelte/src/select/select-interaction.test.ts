import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { fireEvent, render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { flushSync } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import AsTriggerExample from "./__fixtures__/as-trigger-example.svelte";
import ClickExample from "./__fixtures__/click-example.svelte";
import CounterExample from "./__fixtures__/counter-example.svelte";
import DelegationExample from "./__fixtures__/delegation-example.svelte";
import EffectExample from "./__fixtures__/effect-example.svelte";
import Example from "./__fixtures__/example.svelte";
import { stubExitAnimation } from "./__fixtures__/exit-animation.js";
import { fruitItems, hiddenInput, settle, trigger } from "./__fixtures__/helpers.js";
import HostExample from "./__fixtures__/host-example.svelte";
import LinkExample from "./__fixtures__/link-example.svelte";
import ServiceExample from "./__fixtures__/service-example.svelte";
import TextValueExample from "./__fixtures__/text-value-example.svelte";
import type { SelectService } from "@kimak/core";

const item = (name: string) => screen.getByRole("option", { name });
const listbox = () => screen.queryByRole("listbox");
const value = () =>
  document.querySelector<HTMLElement>('[data-scope="select"][data-slot="value"]')!;
const focusTrigger = () => flushSync(() => trigger().focus());
/** Waits until a typeahead search has ended, so the next character starts a new one. */
const endSearch = () =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, 520);
  });

describe("Select pointer and focus", () => {
  afterEach(() => {
    delete (Element.prototype as Partial<Element>).getAnimations;
  });

  it("opens with the pointer, focuses the selected item, and highlights it", async () => {
    const user = userEvent.setup();
    render(Example, { defaultValue: "cherry" });
    await user.click(trigger());
    expect(item("Cherry")).toHaveFocus();
    expect(item("Cherry")).toHaveAttribute("data-highlighted", "");
  });

  it("opens with the pointer on the content with nothing highlighted when nothing is selected", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());
    expect(screen.getByRole("listbox")).toHaveFocus();
    expect(document.querySelector("[data-highlighted]")).toBeNull();
  });

  it("opens with the keyboard on the selected item, and on the first enabled one otherwise", async () => {
    const user = userEvent.setup();
    const { unmount } = render(Example, { defaultValue: "cherry" });
    focusTrigger();
    await user.keyboard("{ArrowDown}");
    expect(item("Cherry")).toHaveFocus();
    unmount();
    render(Example);
    focusTrigger();
    await user.keyboard("{ArrowUp}");
    expect(item("Plum")).toHaveFocus();
  });

  it("highlights the item under the pointer and clears the highlight when it leaves", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());
    await user.hover(item("Cherry"));
    expect(item("Cherry")).toHaveFocus();
    expect(item("Cherry")).toHaveAttribute("data-highlighted", "");
    await user.hover(item("Plum"));
    expect(item("Cherry")).not.toHaveAttribute("data-highlighted");
    expect(item("Plum")).toHaveAttribute("data-highlighted", "");
    await user.unhover(item("Plum"));
    expect(document.querySelector("[data-highlighted]")).toBeNull();
    expect(screen.getByRole("listbox")).toHaveFocus();
  });

  it("keeps focus on the trigger when the pointer leaves the chosen item while the list closes", async () => {
    const user = userEvent.setup();
    const exit = stubExitAnimation();
    render(Example);
    await user.click(trigger());
    const cherry = item("Cherry");
    await user.click(cherry);
    // The list stays mounted for its exit animation, with the pointer still over the item.
    expect(listbox()).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveFocus();
    await fireEvent.pointerMove(cherry);
    await fireEvent.pointerLeave(cherry);
    expect(trigger()).toHaveFocus();
    exit.finish();
    await waitFor(() => expect(listbox()).toBeNull());
    expect(trigger()).toHaveFocus();
  });

  it("selects and closes on a click, and moves focus back to the trigger", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(Example, { onValueChange, items: fruitItems });
    await user.click(trigger());
    await user.click(item("Cranberry"));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("cranberry");
    expect(listbox()).toBeNull();
    expect(value()).toHaveTextContent("Cranberry");
    expect(trigger()).toHaveFocus();
  });

  it("does nothing when a disabled item is clicked, hovered, or reached with the keys", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(Example, { defaultValue: "apple", onValueChange });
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
    const onclick = vi.fn();
    render(ClickExample, { onclick });
    await user.click(item("Apple"));
    expect(onclick).not.toHaveBeenCalled();
    await user.click(item("Plum"));
    expect(onclick).toHaveBeenCalledTimes(1);
  });

  it("leaves the value alone on Escape and on Tab, and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(Example, { defaultValue: "apple", onValueChange });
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
    render(Example, { modal: false, onValueChange });
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(listbox()).toBeNull();
    expect(onValueChange).not.toHaveBeenCalled();
    // After a press elsewhere on a page that is not modal, focus stays where the user put it.
    expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
  });

  it("closes on a press outside a modal list and gives focus back to the trigger", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());
    await user.click(document.body);
    expect(listbox()).toBeNull();
    await vi.waitFor(() => expect(trigger()).toHaveFocus());
  });

  it("does not close when closeOnInteractOutside is false or on Escape with closeOnEscape false", async () => {
    const user = userEvent.setup();
    render(Example, { modal: false, closeOnInteractOutside: false, closeOnEscape: false });
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Outside" }));
    await user.keyboard("{Escape}");
    expect(listbox()).not.toBeNull();
  });

  it("returns focus to the trigger after a choice made with the keyboard", async () => {
    const user = userEvent.setup();
    render(Example);
    focusTrigger();
    await user.keyboard("{Enter}{ArrowDown}{Enter}");
    expect(listbox()).toBeNull();
    expect(trigger()).toHaveFocus();
  });
});

describe("Select typeahead", () => {
  it("highlights the next item whose text starts with what was typed in the open list", async () => {
    const user = userEvent.setup();
    render(Example, { defaultValue: "apple" });
    await user.click(trigger());
    await user.keyboard("p");
    expect(item("Plum")).toHaveFocus();
    await endSearch();
    await user.keyboard("c");
    expect(item("Cherry")).toHaveFocus();
  });

  it("extends the search with characters typed in quick succession", async () => {
    const user = userEvent.setup();
    render(Example, { defaultValue: "apple" });
    await user.click(trigger());
    await user.keyboard("cr");
    expect(item("Cranberry")).toHaveFocus();
  });

  it("matches the textValue of an item instead of its text", async () => {
    const user = userEvent.setup();
    render(TextValueExample);
    await settle();
    await user.keyboard("z");
    expect(item("Alpha")).toHaveFocus();
  });

  it("selects by label on the closed trigger when items is set, without opening", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(Example, { items: fruitItems, onValueChange });
    focusTrigger();
    await user.keyboard("pl");
    expect(onValueChange).toHaveBeenCalledWith("plum");
    expect(value()).toHaveTextContent("Plum");
    await waitFor(() => expect(hiddenInput()).toHaveValue("plum"));
    expect(listbox()).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it("skips a disabled option of items on the closed trigger", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(Example, { items: fruitItems, onValueChange });
    focusTrigger();
    await user.keyboard("b");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("blueberry");
  });

  it("does nothing on the closed trigger without items", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(Example, { onValueChange });
    focusTrigger();
    await user.keyboard("p");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(listbox()).toBeNull();
  });

  it("keeps Space out of the list while a search on the closed trigger is in progress", async () => {
    const user = userEvent.setup();
    render(Example, {
      items: [
        { value: "sa", label: "Sao Paulo" },
        { value: "sf", label: "San Francisco" },
      ],
    });
    focusTrigger();
    await user.keyboard("sa");
    await user.keyboard(" ");
    expect(listbox()).toBeNull();
  });
});

describe("Select disabled and read-only", () => {
  it("does not open, leaves the tab order, and is left out of the form while disabled", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(Example, { name: "fruit", defaultValue: "apple", disabled: true, onOpenChange });
    expect(trigger()).toBeDisabled();
    expect(trigger()).toHaveAttribute("data-disabled", "");
    expect(hiddenInput()).toBeDisabled();
    await user.click(trigger());
    await user.tab();
    expect(trigger()).not.toHaveFocus();
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(listbox()).toBeNull();
  });

  it("opens and closes while read-only, but a choice only closes the list", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(Example, { readOnly: true, defaultValue: "apple", items: fruitItems, onValueChange });
    expect(trigger()).toHaveAttribute("aria-readonly", "true");
    await user.click(trigger());
    expect(listbox()).not.toBeNull();
    await user.click(item("Plum"));
    expect(listbox()).toBeNull();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(value()).toHaveTextContent("Apple");
    expect(hiddenInput()).toHaveValue("apple");
    focusTrigger();
    await user.keyboard("pl");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(value()).toHaveTextContent("Apple");
  });

  it("locks the page scroll and makes everything outside the list inert while modal", async () => {
    const user = userEvent.setup();
    const { container } = render(Example);
    await user.click(trigger());
    await settle();
    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(container.querySelector("button")?.closest("[inert]")).not.toBeNull();
    expect(screen.getByRole("listbox").closest("[inert]")).toBeNull();
    // The trigger and the page are hidden from assistive technology, too.
    expect(trigger().closest("[aria-hidden]")).not.toBeNull();
    await user.keyboard("{Escape}");
    expect(document.documentElement.style.overflow).toBe("");
    expect(document.querySelector("[inert]")).toBeNull();
  });

  it("leaves the page scrollable and interactive while not modal", async () => {
    const user = userEvent.setup();
    render(Example, { modal: false });
    await user.click(trigger());
    expect(document.documentElement.style.overflow).toBe("");
    expect(document.querySelector("[inert]")).toBeNull();
    expect(screen.getByRole("button", { name: "Outside" })).toBeEnabled();
  });

  it("has no axe violations open while not modal", async () => {
    const user = userEvent.setup();
    render(Example, { modal: false, defaultValue: "apple" });
    await user.click(trigger());
    await expectNoAxeViolations(document.body);
  });
});

describe("Select composition with as", () => {
  it("renders the trigger as another element and keeps the hidden input after it", async () => {
    const user = userEvent.setup();
    render(AsTriggerExample);
    expect(trigger().tagName).toBe("DIV");
    expect(trigger()).toHaveAttribute("role", "combobox");
    // The native button attributes are dropped on another element.
    expect(trigger()).not.toHaveAttribute("type");
    expect(trigger().nextElementSibling).toBe(hiddenInput());
    expect(value()).toHaveTextContent("Apple");
    await user.click(trigger());
    expect(listbox()).not.toBeNull();
  });

  it("renders an item as another element and keeps its handlers", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(AsTriggerExample, { onValueChange });
    await user.click(trigger());
    const apple = item("Apple");
    expect(apple.tagName).toBe("LI");
    expect(apple).toHaveAttribute("data-custom", "");
    expect(apple).toHaveAttribute("data-slot", "item");
    await user.click(apple);
    // The example starts on apple, so the choice only closes the list; the handler of the
    // machine still ran.
    expect(listbox()).toBeNull();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("composes an item onto a link with as and activates it like a click", async () => {
    const user = userEvent.setup();
    const onclick = vi.fn((event: Event) => event.preventDefault());
    render(LinkExample, { onclick });
    await settle();
    const link = item("Docs");
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", "/docs");
    expect(link).toHaveAttribute("data-slot", "item");
    expect(link).toHaveAttribute("role", "option");
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onclick).toHaveBeenCalledTimes(1);
    expect(listbox()).toBeNull();
  });

  it("keeps a disabled item from running an onclick that arrives with as", async () => {
    const user = userEvent.setup();
    const onclick = vi.fn((event: Event) => event.preventDefault());
    render(LinkExample, { onclick, disabled: true });
    await settle();
    await user.click(item("Docs"));
    expect(onclick).not.toHaveBeenCalled();
  });

  it("composes as onto the trigger and drops the native button attributes", () => {
    render(LinkExample, { onclick: () => {} });
    const custom = screen.getByTestId("custom");
    expect(custom.tagName).toBe("A");
    expect(custom).toHaveAttribute("data-slot", "trigger");
    expect(custom).toHaveAttribute("aria-haspopup", "listbox");
    expect(custom).not.toHaveAttribute("type");
    expect(custom.nextElementSibling).toBe(hiddenInput());
  });

  it("forwards host attributes and refs of the parts", () => {
    const onTriggerRef = vi.fn();
    const onContentRef = vi.fn();
    render(HostExample, { onTriggerRef, onContentRef });
    expect(onTriggerRef).toHaveBeenCalledWith(screen.getByTestId("trigger"));
    expect(onContentRef).toHaveBeenCalledWith(screen.getByTestId("content"));
    expect(screen.getByTestId("trigger")).toBe(trigger());
    expect(trigger()).toHaveClass("trigger");
    expect(screen.getByTestId("content")).toHaveClass("content");
    expect(screen.getByTestId("content").parentElement).toHaveClass("positioner");
    expect(item("A")).toHaveClass("item");
  });

  it("runs the consumer's handlers next to the select's", async () => {
    const user = userEvent.setup();
    const onclick = vi.fn();
    render(Example, { triggerProps: { onclick } });
    await user.click(trigger());
    expect(onclick).toHaveBeenCalledTimes(1);
    expect(listbox()).not.toBeNull();
  });
});

describe("Select event delegation", () => {
  // Svelte delegates `click`, `keydown`, and `pointermove` to the root. The machine's handlers
  // find their item by `currentTarget` (its `data-value`) and their content by `currentTarget`,
  // so the element a handler was written on must be what `currentTarget` reads.
  it("passes the element a handler was written on as currentTarget", async () => {
    const user = userEvent.setup();
    const seen = new Map<string, EventTarget | null>();
    render(DelegationExample, {
      onEvent: (name: string, event: Event) => seen.set(name, event.currentTarget),
    });
    await settle();

    await user.hover(item("Apple"));
    expect(seen.get("apple:pointermove")).toBe(item("Apple"));
    expect(seen.get("apple:focus")).toBe(item("Apple"));
    await user.hover(item("Plum"));
    expect(seen.get("apple:pointerleave")).toBe(item("Apple"));
    await user.keyboard("{ArrowUp}");
    expect(seen.get("content:keydown")).toBe(screen.getByRole("listbox", { name: "Fruit" }));
    expect(item("Apple")).toHaveFocus();
    const apple = item("Apple");
    await user.click(apple);
    expect(seen.get("apple:click")).toBe(apple);
  });

  it("highlights the item the pointer moves over and selects the item that was clicked", async () => {
    const user = userEvent.setup();
    render(DelegationExample, { onEvent: () => {} });
    await settle();
    await user.hover(item("Plum"));
    // The machine's own handlers found their item in `data-value` of `currentTarget`.
    expect(item("Plum")).toHaveAttribute("data-highlighted", "");
    expect(item("Plum")).toHaveFocus();
    expect(item("Apple")).not.toHaveAttribute("data-highlighted");
    await user.click(item("Plum"));
    expect(listbox()).toBeNull();
    await waitFor(() => expect(hiddenInput()).toHaveValue("plum"));
  });

  it("selects the highlighted item with Enter, through the content's key handler", async () => {
    const user = userEvent.setup();
    render(DelegationExample, { onEvent: () => {} });
    await settle();
    await user.hover(item("Plum"));
    await user.keyboard("{Enter}");
    expect(listbox()).toBeNull();
    await waitFor(() => expect(hiddenInput()).toHaveValue("plum"));
  });
});

describe("Select cleanup", () => {
  it("leaves no inert marks, scroll lock, or portal behind when it unmounts while open", async () => {
    const user = userEvent.setup();
    const { container, unmount } = render(Example);
    await user.click(trigger());
    expect(document.documentElement.style.overflow).toBe("hidden");
    unmount();
    expect(document.documentElement.style.overflow).toBe("");
    expect(document.querySelector("[inert]")).toBeNull();
    expect(document.querySelector("[aria-hidden]")).toBeNull();
    expect(container.innerHTML).toBe("");
    expect(document.body.querySelector("[data-scope]")).toBeNull();
  });

  it("removes every document listener it added when it unmounts while open", async () => {
    const user = userEvent.setup();
    const { unmount } = render(Example);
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
      const { unmount } = render(Example);
      await fireEvent.click(trigger());
      await settle();
      await fireEvent.keyDown(screen.getByRole("listbox"), { key: "p" });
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
    render(Example, { modal: false, onOpenChange });
    await user.click(trigger());
    await user.keyboard("{Escape}");
    onOpenChange.mockClear();
    await user.click(screen.getByRole("button", { name: "Outside" }));
    await user.keyboard("{Escape}");
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("keeps the effects running across re-renders of the content", async () => {
    const user = userEvent.setup();
    render(CounterExample);
    await settle();
    await user.hover(item("A 0"));
    await user.click(screen.getByRole("button", { name: "Count" }));
    expect(item("A 1")).toBeInTheDocument();
    // Restarted effects would unlock and lock the scroll again; the lock must have held.
    expect(document.documentElement.style.overflow).toBe("hidden");
    await user.keyboard("{Escape}");
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("does not make an effect that sends events to the select depend on it", async () => {
    const user = userEvent.setup();
    const onRun = vi.fn();
    // The machine tells its subscribers while the sender's effect runs: core reads the snapshot
    // there. That read must not subscribe the effect to the select.
    render(EffectExample, { onRun });
    await settle();
    expect(listbox()).not.toBeNull();
    expect(onRun).toHaveBeenCalledTimes(1);

    await user.keyboard("{ArrowDown}{Escape}");
    await settle();
    expect(listbox()).toBeNull();
    expect(onRun).toHaveBeenCalledTimes(1);
  });

  it("gives the parts one service object per select", async () => {
    let root: SelectService | undefined;
    let inner: SelectService | undefined;
    let other: SelectService | undefined;
    render(ServiceExample, {
      onService: (next: SelectService) => (root = next),
      onInnerService: (next: SelectService) => (inner = next),
      onOtherService: (next: SelectService) => (other = next),
    });
    await settle();
    expect(root).toBeDefined();
    expect(inner).toBe(root);
    expect(other).not.toBe(root);
    expect(root?.refs.trigger).toBe(document.querySelector('[aria-label="Fruit"]'));
    expect(root?.refs.hiddenInput).toBe(hiddenInput());
    expect(root?.refs.trigger).not.toBe(other?.refs.trigger);
  });
});

describe("Select remounting", () => {
  it("opens, navigates, chooses, and cleans up, mounted twice in a row", async () => {
    const user = userEvent.setup();
    for (let round = 0; round < 2; round += 1) {
      const onValueChange = vi.fn();
      const { unmount } = render(Example, { name: "fruit", onValueChange });
      focusTrigger();
      await user.keyboard("{Enter}");
      expect(item("Apple")).toHaveFocus();
      await user.keyboard("{ArrowDown}{Enter}");
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("cherry");
      expect(listbox()).toBeNull();
      expect(trigger()).toHaveFocus();
      await waitFor(() => expect(hiddenInput()).toHaveValue("cherry"));
      expect(document.documentElement.style.overflow).toBe("");
      await user.click(trigger());
      unmount();
      expect(document.documentElement.style.overflow).toBe("");
      expect(document.querySelector("[inert]")).toBeNull();
    }
  });
});
