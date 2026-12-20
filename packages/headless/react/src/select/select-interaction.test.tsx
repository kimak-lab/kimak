import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { Example, fruitItems, hiddenInput, trigger } from "./__fixtures__/example.js";
import { stubExitAnimation } from "./__fixtures__/exit-animation.js";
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

const item = (name: string) => screen.getByRole("option", { name });
const listbox = () => screen.queryByRole("listbox");
const value = () =>
  document.querySelector<HTMLElement>('[data-scope="select"][data-slot="value"]')!;
const focusTrigger = () => act(() => trigger().focus());
/** Waits until a typeahead search has ended, so the next character starts a new one. */
const endSearch = () =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 520));
  });

describe("Select pointer and focus", () => {
  afterEach(() => {
    delete (Element.prototype as Partial<Element>).getAnimations;
  });

  it("opens with the pointer, focuses the selected item, and highlights it", async () => {
    const user = userEvent.setup();
    render(<Example defaultValue="cherry" />);
    await user.click(trigger());
    expect(item("Cherry")).toHaveFocus();
    expect(item("Cherry")).toHaveAttribute("data-highlighted", "");
  });

  it("opens with the pointer on the content with nothing highlighted when nothing is selected", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(trigger());
    expect(screen.getByRole("listbox")).toHaveFocus();
    expect(document.querySelector("[data-highlighted]")).toBeNull();
  });

  it("opens with the keyboard on the selected item, and on the first enabled one otherwise", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Example defaultValue="cherry" />);
    focusTrigger();
    await user.keyboard("{ArrowDown}");
    expect(item("Cherry")).toHaveFocus();
    unmount();
    render(<Example />);
    focusTrigger();
    await user.keyboard("{ArrowUp}");
    expect(item("Plum")).toHaveFocus();
  });

  it("highlights the item under the pointer and clears the highlight when it leaves", async () => {
    const user = userEvent.setup();
    render(<Example />);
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
    render(<Example />);
    await user.click(trigger());
    const cherry = item("Cherry");
    await user.click(cherry);
    // The list stays mounted for its exit animation, with the pointer still over the item.
    expect(listbox()).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveFocus();
    fireEvent.pointerMove(cherry);
    fireEvent.pointerLeave(cherry);
    expect(trigger()).toHaveFocus();
    exit.finish();
    await waitFor(() => expect(listbox()).toBeNull());
    expect(trigger()).toHaveFocus();
  });

  it("selects and closes on a click, and moves focus back to the trigger", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Example onValueChange={onValueChange} items={fruitItems} />);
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
    render(<Example defaultValue="apple" onValueChange={onValueChange} />);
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
    render(
      <SelectRoot defaultOpen>
        <SelectTrigger aria-label="Fruit" />
        <SelectPortal>
          <SelectPositioner>
            <SelectContent>
              <SelectItem value="apple" disabled onClick={onClick}>
                <SelectItemText>Apple</SelectItemText>
              </SelectItem>
              <SelectItem value="plum" onClick={onClick}>
                <SelectItemText>Plum</SelectItemText>
              </SelectItem>
            </SelectContent>
          </SelectPositioner>
        </SelectPortal>
      </SelectRoot>,
    );
    await user.click(item("Apple"));
    expect(onClick).not.toHaveBeenCalled();
    await user.click(item("Plum"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("leaves the value alone on Escape and on Tab, and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Example defaultValue="apple" onValueChange={onValueChange} />);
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
    render(<Example modal={false} onValueChange={onValueChange} />);
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(listbox()).toBeNull();
    expect(onValueChange).not.toHaveBeenCalled();
    // After a press elsewhere on a page that is not modal, focus stays where the user put it.
    expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
  });

  it("closes on a press outside a modal list and gives focus back to the trigger", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(trigger());
    await user.click(document.body);
    expect(listbox()).toBeNull();
    await vi.waitFor(() => expect(trigger()).toHaveFocus());
  });

  it("does not close when closeOnInteractOutside is false or on Escape with closeOnEscape false", async () => {
    const user = userEvent.setup();
    render(<Example modal={false} closeOnInteractOutside={false} closeOnEscape={false} />);
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Outside" }));
    await user.keyboard("{Escape}");
    expect(listbox()).not.toBeNull();
  });

  it("returns focus to the trigger after a choice made with the keyboard", async () => {
    const user = userEvent.setup();
    render(<Example />);
    focusTrigger();
    await user.keyboard("{Enter}{ArrowDown}{Enter}");
    expect(listbox()).toBeNull();
    expect(trigger()).toHaveFocus();
  });
});

describe("Select typeahead", () => {
  it("highlights the next item whose text starts with what was typed in the open list", async () => {
    const user = userEvent.setup();
    render(<Example defaultValue="apple" />);
    await user.click(trigger());
    await user.keyboard("p");
    expect(item("Plum")).toHaveFocus();
    await endSearch();
    await user.keyboard("c");
    expect(item("Cherry")).toHaveFocus();
  });

  it("extends the search with characters typed in quick succession", async () => {
    const user = userEvent.setup();
    render(<Example defaultValue="apple" />);
    await user.click(trigger());
    await user.keyboard("cr");
    expect(item("Cranberry")).toHaveFocus();
  });

  it("matches the textValue of an item instead of its text", async () => {
    const user = userEvent.setup();
    render(
      <SelectRoot defaultOpen>
        <SelectTrigger aria-label="Fruit" />
        <SelectPortal>
          <SelectPositioner>
            <SelectContent>
              <SelectItem value="a" textValue="Zebra">
                <SelectItemText>Alpha</SelectItemText>
              </SelectItem>
              <SelectItem value="b">
                <SelectItemText>Beta</SelectItemText>
              </SelectItem>
            </SelectContent>
          </SelectPositioner>
        </SelectPortal>
      </SelectRoot>,
    );
    await user.keyboard("z");
    expect(item("Alpha")).toHaveFocus();
  });

  it("selects by label on the closed trigger when items is set, without opening", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Example items={fruitItems} onValueChange={onValueChange} />);
    focusTrigger();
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
    render(<Example items={fruitItems} onValueChange={onValueChange} />);
    focusTrigger();
    await user.keyboard("b");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("blueberry");
  });

  it("does nothing on the closed trigger without items", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Example onValueChange={onValueChange} />);
    focusTrigger();
    await user.keyboard("p");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(listbox()).toBeNull();
  });

  it("keeps Space out of the list while a search on the closed trigger is in progress", async () => {
    const user = userEvent.setup();
    render(
      <Example
        items={[
          { value: "sa", label: "Sao Paulo" },
          { value: "sf", label: "San Francisco" },
        ]}
      />,
    );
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
    render(
      <form aria-label="Order">
        <Example name="fruit" defaultValue="apple" disabled onOpenChange={onOpenChange} />
      </form>,
    );
    expect(trigger()).toBeDisabled();
    expect(trigger()).toHaveAttribute("data-disabled", "");
    expect(hiddenInput()).toBeDisabled();
    await user.click(trigger());
    await user.tab();
    expect(trigger()).not.toHaveFocus();
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(listbox()).toBeNull();
    expect(new FormData(screen.getByRole("form") as HTMLFormElement).getAll("fruit")).toEqual([]);
  });

  it("opens and closes while read-only, but a choice only closes the list", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Example readOnly defaultValue="apple" items={fruitItems} onValueChange={onValueChange} />,
    );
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
    const { container } = render(<Example />);
    await user.click(trigger());
    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(container.querySelector("button")?.closest("[inert]")).not.toBeNull();
    expect(screen.getByRole("listbox").closest("[inert]")).toBeNull();
    await user.keyboard("{Escape}");
    expect(document.documentElement.style.overflow).toBe("");
    expect(document.querySelector("[inert]")).toBeNull();
  });

  it("leaves the page scrollable and interactive while not modal", async () => {
    const user = userEvent.setup();
    render(<Example modal={false} />);
    await user.click(trigger());
    expect(document.documentElement.style.overflow).toBe("");
    expect(document.querySelector("[inert]")).toBeNull();
    expect(screen.getByRole("button", { name: "Outside" })).toBeEnabled();
  });

  it("has no axe violations open while not modal", async () => {
    const user = userEvent.setup();
    render(<Example modal={false} defaultValue="apple" />);
    await user.click(trigger());
    await expectNoAxeViolations(document.body);
  });
});

describe("Select composition with render", () => {
  it("renders the trigger as another element and keeps the hidden input after it", async () => {
    const user = userEvent.setup();
    render(
      <SelectRoot id="fruit" name="fruit" defaultValue="apple" items={fruitItems}>
        <SelectTrigger render={<div tabIndex={0} />} aria-label="Fruit">
          <SelectValue />
        </SelectTrigger>
        <SelectPortal>
          <SelectPositioner>
            <SelectContent>
              <SelectItem value="apple">
                <SelectItemText>Apple</SelectItemText>
              </SelectItem>
            </SelectContent>
          </SelectPositioner>
        </SelectPortal>
      </SelectRoot>,
    );
    expect(trigger().tagName).toBe("DIV");
    expect(trigger()).toHaveAttribute("role", "combobox");
    expect(trigger().nextElementSibling).toBe(hiddenInput());
    expect(value()).toHaveTextContent("Apple");
    await user.click(trigger());
    expect(listbox()).not.toBeNull();
  });

  it("renders an item as another element and keeps its handlers", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <SelectRoot defaultOpen onValueChange={onValueChange}>
        <SelectTrigger aria-label="Fruit" />
        <SelectPortal>
          <SelectPositioner>
            <SelectContent>
              <SelectItem value="apple" render={<li data-custom="" />}>
                <SelectItemText>Apple</SelectItemText>
              </SelectItem>
            </SelectContent>
          </SelectPositioner>
        </SelectPortal>
      </SelectRoot>,
    );
    const apple = item("Apple");
    expect(apple.tagName).toBe("LI");
    expect(apple).toHaveAttribute("data-custom", "");
    expect(apple).toHaveAttribute("data-slot", "item");
    await user.click(apple);
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("apple");
  });

  it("forwards host attributes and refs of the parts", () => {
    const triggerRef = vi.fn();
    const contentRef = vi.fn();
    render(
      <SelectRoot defaultOpen>
        <SelectTrigger aria-label="Fruit" data-testid="trigger" ref={triggerRef} />
        <SelectPortal>
          <SelectPositioner>
            <SelectContent data-testid="content" ref={contentRef} />
          </SelectPositioner>
        </SelectPortal>
      </SelectRoot>,
    );
    expect(triggerRef).toHaveBeenCalledWith(screen.getByTestId("trigger"));
    expect(contentRef).toHaveBeenCalledWith(screen.getByTestId("content"));
    expect(screen.getByTestId("trigger")).toBe(trigger());
  });

  it("runs the consumer's handlers next to the select's", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Example triggerProps={{ onClick }} />);
    await user.click(trigger());
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(listbox()).not.toBeNull();
  });
});

describe("Select cleanup", () => {
  it("leaves no inert marks, scroll lock, or portal behind when it unmounts while open", async () => {
    const user = userEvent.setup();
    const { container, unmount } = render(<Example />);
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
    const { unmount } = render(<Example />);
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

  it("leaves no timer behind when it unmounts in the middle of a typeahead search", () => {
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
      const { unmount } = render(<Example />);
      fireEvent.click(trigger());
      fireEvent.keyDown(screen.getByRole("listbox"), { key: "p" });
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
    render(<Example modal={false} onOpenChange={onOpenChange} />);
    await user.click(trigger());
    await user.keyboard("{Escape}");
    onOpenChange.mockClear();
    await user.click(screen.getByRole("button", { name: "Outside" }));
    await user.keyboard("{Escape}");
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("keeps the effects running across re-renders of the content", async () => {
    const user = userEvent.setup();
    function Counter() {
      return (
        <SelectRoot defaultOpen>
          <SelectTrigger aria-label="Fruit" />
          <SelectPortal>
            <SelectPositioner>
              <SelectContent>
                <SelectItem value="a">
                  <SelectItemText>A</SelectItemText>
                </SelectItem>
              </SelectContent>
            </SelectPositioner>
          </SelectPortal>
        </SelectRoot>
      );
    }
    const { rerender } = render(<Counter />);
    rerender(<Counter />);
    await user.hover(item("A"));
    // Restarted effects would unlock and lock the scroll again; the lock must have held.
    expect(document.documentElement.style.overflow).toBe("hidden");
    await user.keyboard("{Escape}");
    expect(document.documentElement.style.overflow).toBe("");
  });
});

describe("Select in StrictMode", () => {
  it("opens, navigates, chooses, and cleans up when every effect runs twice", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { unmount } = render(
      <StrictMode>
        <Example name="fruit" onValueChange={onValueChange} />
      </StrictMode>,
    );
    focusTrigger();
    await user.keyboard("{Enter}");
    expect(item("Apple")).toHaveFocus();
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("cherry");
    expect(listbox()).toBeNull();
    expect(trigger()).toHaveFocus();
    expect(hiddenInput()).toHaveValue("cherry");
    expect(document.documentElement.style.overflow).toBe("");
    await user.click(trigger());
    unmount();
    expect(document.documentElement.style.overflow).toBe("");
    expect(document.querySelector("[inert]")).toBeNull();
  });
});
