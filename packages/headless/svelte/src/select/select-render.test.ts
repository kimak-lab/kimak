import { fireEvent, render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import ChildPartsExample from "./__fixtures__/child-parts-example.svelte";
import ChildValueExample from "./__fixtures__/child-value-example.svelte";
import CountedExample from "./__fixtures__/counted-example.svelte";
import DisabledToggleExample from "./__fixtures__/disabled-toggle-example.svelte";
import { settle, trigger } from "./__fixtures__/helpers.js";
import LabelCountedExample from "./__fixtures__/label-counted-example.svelte";
import SelectionCountedExample from "./__fixtures__/selection-counted-example.svelte";
import ShellCountedExample from "./__fixtures__/shell-counted-example.svelte";

const item = (name: string) => screen.getByRole("option", { name });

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

describe("Select render counts", () => {
  it("re-renders only the two items involved when the highlight moves", async () => {
    const user = userEvent.setup();
    const derivations = createDerivations();
    render(CountedExample, { onCompute: derivations.onCompute });
    await settle();
    derivations.take();

    await user.keyboard("{ArrowDown}");
    expect(item("a")).toHaveFocus();
    expect(derivations.take()).toEqual(["a"]);

    await user.keyboard("{ArrowDown}");
    expect(item("b")).toHaveFocus();
    expect(derivations.take()).toEqual(["a", "b"]);

    await user.hover(item("d"));
    expect(item("d")).toHaveFocus();
    expect(derivations.take()).toEqual(["b", "d"]);

    await user.unhover(item("d"));
    expect(derivations.take()).toEqual(["d"]);
  });

  it("does not re-render the trigger, the value, the positioner, or the content when the highlight moves", async () => {
    const user = userEvent.setup();
    const derivations = createDerivations();
    render(ShellCountedExample, { onCompute: derivations.onCompute });
    await settle();
    expect(derivations.take()).toEqual(["content", "group", "positioner", "trigger", "value"]);

    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(item("c")).toHaveFocus();
    await user.hover(item("a"));
    expect(item("a")).toHaveFocus();
    expect(derivations.take()).toEqual([]);
  });

  it("re-renders the two items involved and the value when a choice changes the selection", async () => {
    const derivations = createDerivations();
    render(SelectionCountedExample, { onCompute: derivations.onCompute });
    await settle();
    derivations.take();

    // `fireEvent`: a real click would first move the highlight, which is another change.
    await fireEvent.click(item("c"));
    await settle();
    expect(derivations.take()).toEqual(["a", "c", "value"]);
    expect(screen.getByRole("combobox", { hidden: true })).toHaveTextContent("c");
  });

  it("re-renders the value, not the trigger, when the label changes", async () => {
    const derivations = createDerivations();
    render(LabelCountedExample, { onCompute: derivations.onCompute });
    await settle();
    derivations.take();
    await fireEvent.click(screen.getByRole("button", { name: "Change" }));
    await settle();
    expect(trigger()).toHaveTextContent("Beta");
    expect(derivations.take()).toEqual(["value"]);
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
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    await fireEvent.click(screen.getByRole("button", { name: "External" }));
    await settle();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("updates an item and the value in other components when the bound value changes", async () => {
    render(ChildValueExample);
    await settle();
    expect(item("a")).toHaveAttribute("aria-selected", "true");
    await fireEvent.click(screen.getByRole("button", { name: "External" }));
    await settle();
    expect(item("a")).toHaveAttribute("aria-selected", "false");
    expect(item("b")).toHaveAttribute("aria-selected", "true");
    expect(trigger()).toHaveTextContent("b");
  });
});
