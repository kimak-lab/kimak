import { fireEvent, render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { tick } from "svelte";
import { describe, expect, it } from "vitest";
import CountedExample from "./__fixtures__/counted-example.svelte";
import ShellCountedExample from "./__fixtures__/shell-counted-example.svelte";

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

describe("ContextMenu render counts", () => {
  it("re-renders only the two items involved when the highlight moves", async () => {
    const user = userEvent.setup();
    const derivations = createDerivations();
    render(CountedExample, { onCompute: derivations.onCompute });
    await fireEvent.contextMenu(screen.getByText("Area"));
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
  });

  it("does not re-render the area, the positioner, or the content when the highlight moves", async () => {
    const user = userEvent.setup();
    const derivations = createDerivations();
    render(ShellCountedExample, { onCompute: derivations.onCompute });
    await fireEvent.contextMenu(screen.getByText("Area"));
    await settle();
    expect(derivations.take()).toEqual(["area", "content", "positioner"]);

    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(item("c")).toHaveFocus();
    await user.hover(item("a"));
    expect(item("a")).toHaveFocus();
    expect(derivations.take()).toEqual([]);
  });
});
