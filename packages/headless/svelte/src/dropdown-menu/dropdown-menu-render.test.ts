import { fireEvent, render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { tick } from "svelte";
import { describe, expect, it } from "vitest";
import ChildCheckboxExample from "./__fixtures__/child-checkbox-example.svelte";
import ChildPartsExample from "./__fixtures__/child-parts-example.svelte";
import CountedExample from "./__fixtures__/counted-example.svelte";
import DisabledToggleExample from "./__fixtures__/disabled-toggle-example.svelte";
import ShellCountedExample from "./__fixtures__/shell-counted-example.svelte";
import SubCountedExample from "./__fixtures__/sub-counted-example.svelte";

const trigger = () => screen.getByText("Actions", { selector: '[data-slot="trigger"]' });
const item = (name: string) => screen.getByRole("menuitem", { name });

/** Lets Svelte flush what a change caused, ids from refs included. */
async function settle() {
  for (let round = 0; round < 3; round += 1) {
    await tick();
    await Promise.resolve();
  }
}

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

describe("DropdownMenu render counts", () => {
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

  it("does not re-render the trigger, the positioner, or the content when the highlight moves", async () => {
    const user = userEvent.setup();
    const derivations = createDerivations();
    render(ShellCountedExample, { onCompute: derivations.onCompute });
    await settle();
    expect(derivations.take()).toEqual(["content", "positioner", "trigger"]);

    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(item("c")).toHaveFocus();
    await user.hover(item("a"));
    expect(item("a")).toHaveFocus();
    expect(derivations.take()).toEqual([]);
  });

  it("does not re-render the items of a menu when a submenu opens or its items are highlighted", async () => {
    const user = userEvent.setup();
    const derivations = createDerivations();
    render(SubCountedExample, { onCompute: derivations.onCompute });
    await settle();
    derivations.take();

    // Highlight "More" and open its submenu: the sub trigger and the new items render, "Copy"
    // and "Paste" do not.
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(item("More")).toHaveFocus();
    derivations.take();
    await user.keyboard("{ArrowRight}");
    await settle();
    expect(item("Save as")).toHaveFocus();
    const opened = derivations.take();
    expect(opened).toContain("more");
    expect(opened).not.toContain("copy");
    expect(opened).not.toContain("paste");

    // Highlights inside the submenu leave the menu around it alone, the sub trigger included.
    await user.keyboard("{ArrowDown}");
    expect(item("Print")).toHaveFocus();
    expect(derivations.take().filter((name) => name !== "save" && name !== "print")).toEqual([]);

    // Closing it with the key gives the highlight back to the sub trigger only.
    await user.keyboard("{ArrowLeft}");
    expect(item("More")).toHaveFocus();
    const closed = derivations.take();
    expect(closed).toContain("more");
    expect(closed).not.toContain("copy");
    expect(closed).not.toContain("paste");
  });

  it("re-renders an item when its own props change", async () => {
    const user = userEvent.setup();
    render(DisabledToggleExample);
    await settle();
    expect(item("a")).not.toHaveAttribute("aria-disabled");
    await user.click(item("Disable a"));
    expect(item("a")).toHaveAttribute("aria-disabled", "true");
    expect(item("a")).toHaveAttribute("data-disabled", "");
  });

  it("updates parts in other components when open is bound", async () => {
    render(ChildPartsExample);
    // `fireEvent`: a real click would also be a press outside the open menu, which closes it.
    await fireEvent.click(screen.getByRole("button", { name: "External" }));
    await settle();
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menu", { name: "Actions" })).toBeInTheDocument();
    await fireEvent.click(screen.getByRole("button", { name: "External" }));
    await settle();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("updates a checkbox item in another component when its state changes", async () => {
    render(ChildCheckboxExample);
    await settle();
    const toolbar = () => screen.getByRole("menuitemcheckbox", { name: "Toolbar" });
    expect(toolbar()).toHaveAttribute("aria-checked", "false");
    await fireEvent.click(screen.getByRole("button", { name: "External" }));
    await settle();
    expect(toolbar()).toHaveAttribute("aria-checked", "true");
  });
});
