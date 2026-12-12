import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import SelectorList from "./__fixtures__/selector-list.svelte";

function renderList() {
  const counts = [0, 0, 0, 0, 0];
  render(SelectorList, {
    onCompute: (index: number) => (counts[index] = (counts[index] ?? 0) + 1),
  });
  return counts;
}

describe("useSelector", () => {
  it("renders each item from its own slice", () => {
    renderList();
    expect(screen.getByTestId("item-0")).toHaveAttribute("data-highlighted");
    expect(screen.getByTestId("item-1")).not.toHaveAttribute("data-highlighted");
  });

  it("recomputes only the items whose slice changed when the highlight moves", async () => {
    const user = userEvent.setup();
    const counts = renderList();
    expect(counts).toEqual([1, 1, 1, 1, 1]);

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByTestId("item-1")).toHaveAttribute("data-highlighted");
    expect(counts).toEqual([2, 2, 1, 1, 1]);

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByTestId("item-2")).toHaveAttribute("data-highlighted");
    expect(counts).toEqual([2, 3, 2, 1, 1]);
  });
});
