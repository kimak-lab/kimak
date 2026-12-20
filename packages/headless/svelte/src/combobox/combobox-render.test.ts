import { fireEvent, render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { flushSync } from "svelte";
import { describe, expect, it } from "vitest";
import ChildPartsExample from "./__fixtures__/child-parts-example.svelte";
import ChildTextExample from "./__fixtures__/child-text-example.svelte";
import ChildValueExample from "./__fixtures__/child-value-example.svelte";
import CountedExample from "./__fixtures__/counted-example.svelte";
import DisabledToggleExample from "./__fixtures__/disabled-toggle-example.svelte";
import { hiddenInput, input, settle } from "./__fixtures__/helpers.js";
import NarrowingCountedExample from "./__fixtures__/narrowing-counted-example.svelte";

const item = (name: string) => screen.getByRole("option", { name });
const options = () => screen.queryAllByRole("option").map((option) => option.textContent?.trim());
const focusInput = () => flushSync(() => input().focus());

/**
 * Records the name of every part that derived its props. Each part carries a probe getter that
 * `mergeProps` reads when it merges the consumer's props (more than once per derivation, as the
 * props proxy answers key and descriptor lookups), so the getter fires exactly when the part's
 * props re-derive, and the names are compared as sets. Patches of the element are not a measure:
 * Svelte skips attributes whose values did not change.
 */
function createDerivations() {
  const names: string[] = [];
  return {
    onCompute: (name: string) => names.push(name),
    /** The distinct names that derived since the last call, sorted. */
    take: () => {
      const distinct = [...new Set(names)].sort();
      names.length = 0;
      return distinct;
    },
  };
}

describe("Combobox render counts", () => {
  it("re-renders only the two items involved when the highlight moves", async () => {
    const user = userEvent.setup();
    const derivations = createDerivations();
    render(CountedExample, { defaultOpen: true, onCompute: derivations.onCompute });
    await settle();
    focusInput();
    await settle();
    derivations.take();

    await user.keyboard("{ArrowDown}");
    expect(input()).toHaveAttribute("aria-activedescendant", item("a").id);
    // The input names the highlighted option, so it derives again with the items.
    expect(derivations.take()).toEqual(["a", "input"]);

    await user.keyboard("{ArrowDown}");
    expect(input()).toHaveAttribute("aria-activedescendant", item("b").id);
    expect(derivations.take()).toEqual(["a", "b", "input"]);

    await user.hover(item("d"));
    expect(item("d")).toHaveAttribute("data-highlighted", "");
    expect(derivations.take()).toEqual(["b", "d", "input"]);

    await user.unhover(item("d"));
    expect(derivations.take()).toEqual(["d", "input"]);
  });

  it("does not re-render the control, the buttons, the positioner, the content, the list, or a group when the highlight moves", async () => {
    const user = userEvent.setup();
    const derivations = createDerivations();
    render(CountedExample, { defaultOpen: true, onCompute: derivations.onCompute });
    await settle();
    focusInput();
    await settle();
    derivations.take();

    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(input()).toHaveAttribute("aria-activedescendant", item("c").id);
    await user.hover(item("a"));
    expect(item("a")).toHaveAttribute("data-highlighted", "");
    const derived = derivations.take();
    for (const name of ["control", "trigger", "clear", "positioner", "content", "list", "group"]) {
      expect(derived, name).not.toContain(name);
    }
  });

  it("re-renders the input once for each move of the highlight, because it names the highlighted option", async () => {
    const user = userEvent.setup();
    const derivations = createDerivations();
    render(CountedExample, { defaultOpen: true, onCompute: derivations.onCompute });
    await settle();
    focusInput();
    await settle();
    derivations.take();
    await user.keyboard("{ArrowDown}");
    expect(derivations.take()).toContain("input");
    await user.keyboard("{ArrowDown}");
    expect(derivations.take()).toContain("input");
  });

  it("re-renders the input and the clear button, and not the control, the trigger, the content, or the list, while typing", async () => {
    const user = userEvent.setup();
    const derivations = createDerivations();
    render(CountedExample, { onCompute: derivations.onCompute });
    await user.click(input());
    await settle();
    derivations.take();

    await user.keyboard("a");
    expect(input()).toHaveValue("a");
    await settle();
    const derived = derivations.take();
    expect(derived).toContain("input");
    expect(derived).toContain("clear");
    for (const name of ["control", "trigger", "positioner", "content", "list", "group"]) {
      expect(derived, name).not.toContain(name);
    }

    // The clear button already shows: a second character changes nothing it renders.
    await user.keyboard("b");
    await settle();
    expect(derivations.take()).not.toContain("clear");
  });

  it("re-renders the two items involved and the input when a choice changes the selection", async () => {
    const derivations = createDerivations();
    // The list stays open (`closeOnSelect` off), so the choice shows what it changes.
    render(CountedExample, {
      defaultOpen: true,
      closeOnSelect: false,
      defaultValue: ["a"],
      onCompute: derivations.onCompute,
    });
    await settle();
    derivations.take();

    // `fireEvent`: a real click would first move the highlight, which is another change.
    await fireEvent.click(item("c"));
    await settle();
    const derived = derivations.take();
    expect(derived).toEqual(["a", "c", "input"]);
    expect(input()).toHaveValue("c");
    expect(hiddenInput()).toHaveValue("c");
  });

  it("does not re-render an item that stays in the list when typing narrows it", async () => {
    const user = userEvent.setup();
    const derivations = createDerivations();
    const entries = [
      { value: "apple", label: "Apple" },
      { value: "apricot", label: "Apricot" },
      { value: "avocado", label: "Avocado" },
      { value: "banana", label: "Banana" },
      { value: "cherry", label: "Cherry" },
    ];
    render(NarrowingCountedExample, { onCompute: derivations.onCompute, entries });
    await user.click(input());
    await user.keyboard("a");
    expect(options()).toEqual(["Apple", "Apricot", "Avocado", "Banana"]);
    await settle();
    derivations.take();

    await user.keyboard("p");
    expect(options()).toEqual(["Apple", "Apricot"]);
    await settle();
    // Nothing stays in need of a derivation: the two that stay were not touched, the others left.
    expect(derivations.take()).toEqual([]);

    await user.keyboard("{Backspace}");
    expect(options()).toEqual(["Apple", "Apricot", "Avocado", "Banana"]);
    await settle();
    // Only the options that came back are new; the two that stayed did not derive again.
    expect(derivations.take()).toEqual(["avocado", "banana"]);
  });

  it("renders an item again when its position among the visible options changes", async () => {
    const user = userEvent.setup();
    const derivations = createDerivations();
    const entries = [
      { value: "apple", label: "Apple" },
      { value: "banana", label: "Banana" },
      { value: "cherry", label: "Cherry" },
    ];
    render(NarrowingCountedExample, { onCompute: derivations.onCompute, entries, showIndex: true });
    await user.click(input());
    await settle();
    derivations.take();
    await user.keyboard("r");
    await settle();
    // "Cherry" moved from the third position to the first: its `index` changed.
    expect(options()).toEqual(["Cherry"]);
    expect(item("Cherry")).toHaveAttribute("data-index", "0");
    expect(derivations.take()).toContain("cherry");
  });

  it("re-renders an item when its own props change", async () => {
    const user = userEvent.setup();
    render(DisabledToggleExample);
    await settle();
    expect(item("a")).not.toHaveAttribute("aria-disabled");
    await user.click(screen.getByRole("button", { name: "Disable a" }));
    expect(item("a")).toHaveAttribute("aria-disabled", "true");
    expect(item("a")).toHaveAttribute("data-disabled", "");
  });

  it("updates parts in other components when open is bound", async () => {
    render(ChildPartsExample);
    // `fireEvent`: a real click would also be a press outside the open list, which closes it.
    await fireEvent.click(screen.getByRole("button", { name: "External" }));
    await settle();
    expect(input()).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    await fireEvent.click(screen.getByRole("button", { name: "External" }));
    await settle();
    expect(input()).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("updates an item and the input in other components when the bound value changes", async () => {
    render(ChildValueExample);
    await settle();
    expect(item("a")).toHaveAttribute("aria-selected", "true");
    await fireEvent.click(screen.getByRole("button", { name: "External" }));
    await settle();
    expect(item("a")).toHaveAttribute("aria-selected", "false");
    expect(item("b")).toHaveAttribute("aria-selected", "true");
    expect(input()).toHaveValue("b");
    expect(hiddenInput()).toHaveValue("b");
  });

  it("updates the input in another component when the bound inputValue changes", async () => {
    render(ChildTextExample);
    await settle();
    expect(input()).toHaveValue("one");
    await fireEvent.click(screen.getByRole("button", { name: "External" }));
    await settle();
    expect(input()).toHaveValue("two");
  });
});
