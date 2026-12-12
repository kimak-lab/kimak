import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ToggleGroupRoot as ToggleGroupRootPart } from "@kimak/headless-react/toggle-group";
import { expectNoAxeViolations } from "@kimak/test-utils";
import {
  ToggleGroup,
  ToggleGroupItem,
  ToggleGroupRoot,
  toggleGroupAttrs,
  toggleGroupItemAttrs,
  type ToggleGroupProps,
} from "./index.js";

function Example(props: Omit<ToggleGroupProps, "children">) {
  return (
    <ToggleGroup aria-label="Text alignment" {...props}>
      <ToggleGroupItem value="left">left</ToggleGroupItem>
      <ToggleGroupItem value="center">center</ToggleGroupItem>
      <ToggleGroupItem value="right" variant="default" size="sm">
        right
      </ToggleGroupItem>
    </ToggleGroup>
  );
}

const group = () => screen.getByRole("group", { name: "Text alignment" });
const item = (name: string) => screen.getByRole("button", { name });

describe("ToggleGroup sugar", () => {
  it("exposes the headless root and the sugar item as flat exports and static members", () => {
    expect(ToggleGroup.Root).toBe(ToggleGroupRootPart);
    expect(ToggleGroupRoot).toBe(ToggleGroupRootPart);
    expect(ToggleGroup.Item).toBe(ToggleGroupItem);
  });

  it("writes no look attributes by default", () => {
    render(<Example />);
    expect(group()).not.toHaveAttribute("data-variant");
    expect(item("left")).not.toHaveAttribute("data-variant");
    expect(item("left")).not.toHaveAttribute("data-size");
  });

  it("writes variant and size on the group and passes them down to every item", () => {
    render(<Example variant="outline" size="lg" />);
    expect(group()).toHaveAttribute("data-variant", "outline");
    expect(group()).toHaveAttribute("data-size", "lg");
    for (const name of ["left", "center"]) {
      expect(item(name)).toHaveAttribute("data-variant", "outline");
      expect(item(name)).toHaveAttribute("data-size", "lg");
    }
  });

  it("lets an item override the group's variant and size", () => {
    render(<Example variant="outline" size="lg" />);
    expect(item("right")).toHaveAttribute("data-variant", "default");
    expect(item("right")).toHaveAttribute("data-size", "sm");
  });

  it("behaves as a toggle group", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Example multiple onValueChange={onValueChange} />);
    await user.click(item("left"));
    await user.keyboard("{ArrowRight} ");
    expect(item("center")).toHaveFocus();
    expect(onValueChange).toHaveBeenLastCalledWith(["left", "center"]);
    expect(item("left")).toHaveAttribute("data-state", "on");
  });

  it("forwards host attributes and refs to the group and the items", () => {
    const groupRef = vi.fn();
    const itemRef = vi.fn();
    render(
      <ToggleGroup aria-label="Text alignment" ref={groupRef} className="group" data-variant="x">
        <ToggleGroupItem value="left" ref={itemRef} className="item">
          left
        </ToggleGroupItem>
      </ToggleGroup>,
    );
    expect(group()).toHaveClass("group");
    expect(group()).toHaveAttribute("data-variant", "x");
    expect(groupRef).toHaveBeenCalledWith(group());
    expect(item("left")).toHaveClass("item");
    expect(itemRef).toHaveBeenCalledWith(item("left"));
  });

  it("emits anatomy selectors and look data attributes from the attrs helpers", () => {
    expect(toggleGroupAttrs({ variant: "outline" })).toEqual({
      "data-scope": "toggle-group",
      "data-slot": "root",
      "data-variant": "outline",
    });
    expect(toggleGroupItemAttrs({ size: "sm" })).toEqual({
      "data-scope": "toggle-group",
      "data-slot": "item",
      "data-size": "sm",
    });
  });

  it("has no axe violations", async () => {
    const { container } = render(<Example variant="outline" defaultValue={["center"]} />);
    await expectNoAxeViolations(container);
  });
});
