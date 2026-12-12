import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { ToggleGroupRoot as ToggleGroupRootPart } from "@kimak/headless-svelte/toggle-group";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { describe, expect, it, vi } from "vitest";
import BoundExample from "./__fixtures__/bound-example.svelte";
import Example from "./__fixtures__/example.svelte";
import HeadlessRootExample from "./__fixtures__/headless-root-example.svelte";
import HostExample from "./__fixtures__/host-example.svelte";
import LookExample from "./__fixtures__/look-example.svelte";
import {
  ToggleGroup,
  ToggleGroupItem,
  ToggleGroupRoot,
  toggleGroupAttrs,
  toggleGroupItemAttrs,
} from "./index.js";

const group = () => screen.getByRole("group", { name: "Text alignment" });
const item = (name: string) => screen.getByRole("button", { name });

describe("ToggleGroup sugar", () => {
  it("exposes the headless root and the sugar item as flat exports and static members", () => {
    expect(ToggleGroup.Root).toBe(ToggleGroupRootPart);
    expect(ToggleGroupRoot).toBe(ToggleGroupRootPart);
    expect(ToggleGroup.Item).toBe(ToggleGroupItem);
  });

  it("writes no look attributes by default", () => {
    render(Example);
    expect(group()).not.toHaveAttribute("data-variant");
    expect(item("left")).not.toHaveAttribute("data-variant");
    expect(item("left")).not.toHaveAttribute("data-size");
  });

  it("writes variant and size on the group and passes them down to every item", () => {
    render(Example, { variant: "outline", size: "lg" });
    expect(group()).toHaveAttribute("data-variant", "outline");
    expect(group()).toHaveAttribute("data-size", "lg");
    for (const name of ["left", "center"]) {
      expect(item(name)).toHaveAttribute("data-variant", "outline");
      expect(item(name)).toHaveAttribute("data-size", "lg");
    }
  });

  it("lets an item override the group's variant and size", () => {
    render(Example, { variant: "outline", size: "lg" });
    expect(item("right")).toHaveAttribute("data-variant", "default");
    expect(item("right")).toHaveAttribute("data-size", "sm");
  });

  it("passes a changed group look down to the items", async () => {
    const view = render(LookExample, { variant: "outline", size: "lg" });
    await view.rerender({ variant: "default", size: "md" });
    expect(item("left")).toHaveAttribute("data-variant", "default");
    expect(item("left")).toHaveAttribute("data-size", "md");
    expect(item("right")).toHaveAttribute("data-variant", "default");
    expect(item("right")).toHaveAttribute("data-size", "sm");
  });

  it("gives an item inside the headless root only its own look", () => {
    render(HeadlessRootExample);
    expect(item("left")).not.toHaveAttribute("data-variant");
    expect(item("right")).toHaveAttribute("data-variant", "outline");
  });

  it("behaves as a toggle group", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(Example, { multiple: true, onValueChange });
    await user.click(item("left"));
    await user.keyboard("{ArrowRight} ");
    expect(item("center")).toHaveFocus();
    expect(onValueChange).toHaveBeenLastCalledWith(["left", "center"]);
    expect(item("left")).toHaveAttribute("data-state", "on");
  });

  it("follows bind:value through the sugar root", async () => {
    const user = userEvent.setup();
    render(BoundExample);
    // The bound variable starts undefined: no item is on and a click still writes back.
    expect(screen.getByRole("status")).toHaveTextContent("undefined");
    await user.click(item("left"));
    expect(screen.getByRole("status")).toHaveTextContent("left");
    await user.click(screen.getByRole("button", { name: "Align right" }));
    expect(item("right")).toHaveAttribute("aria-pressed", "true");
    expect(item("left")).toHaveAttribute("aria-pressed", "false");
  });

  it("forwards host attributes and refs to the group and the items", () => {
    const groupRef = vi.fn();
    const itemRef = vi.fn();
    render(HostExample, { groupRef, itemRef });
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
    const { container } = render(Example, { variant: "outline", defaultValue: ["center"] });
    await expectNoAxeViolations(container);
  });
});
