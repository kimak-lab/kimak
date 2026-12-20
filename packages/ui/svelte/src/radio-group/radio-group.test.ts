import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import {
  RadioGroupIndicator as RadioGroupIndicatorPart,
  RadioGroupRoot as RadioGroupRootPart,
} from "@kimak/headless-svelte/radio-group";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { describe, expect, it, vi } from "vitest";
import BoundExample from "./__fixtures__/bound-example.svelte";
import Example from "./__fixtures__/example.svelte";
import FieldExample from "./__fixtures__/field-example.svelte";
import HostExample from "./__fixtures__/host-example.svelte";
import LabelExample from "./__fixtures__/label-example.svelte";
import MarkExample from "./__fixtures__/mark-example.svelte";
import { RadioGroup, RadioGroupIndicator, RadioGroupItem, RadioGroupRoot } from "./index.js";

const group = () => screen.getByRole("radiogroup");
const item = (name: string) => screen.getByRole("radio", { name });
const indicators = () =>
  document.querySelectorAll('[data-scope="radio-group"][data-slot="indicator"]');
const hiddenInput = (value: string) =>
  document.querySelector<HTMLInputElement>(
    `[data-scope="radio-group"][data-slot="hiddenInput"][value="${value}"]`,
  );

describe("RadioGroup sugar", () => {
  it("exposes the headless parts as flat exports and static members", () => {
    expect(RadioGroup.Root).toBe(RadioGroupRootPart);
    expect(RadioGroup.Item).toBe(RadioGroupItem);
    expect(RadioGroup.Indicator).toBe(RadioGroupIndicatorPart);
    expect(RadioGroupRoot).toBe(RadioGroupRootPart);
    expect(RadioGroupIndicator).toBe(RadioGroupIndicatorPart);
  });

  it("renders each item with its indicator inside and its hidden input after it", async () => {
    const user = userEvent.setup();
    render(Example);
    expect(indicators()).toHaveLength(1);
    expect(item("Default").contains(indicators()[0]!)).toBe(true);
    // Svelte leaves anchors in the indicator: comments and zero-length text nodes. CSS `:empty`,
    // which the recipe keys the drawn dot on, ignores both (jsdom's does not).
    expect(indicators()[0]?.childElementCount).toBe(0);
    expect(indicators()[0]?.textContent).toBe("");
    expect(item("Compact").nextElementSibling).toBe(hiddenInput("compact"));
    await user.click(item("Compact"));
    expect(item("Compact")).toBeChecked();
    expect(item("Compact").contains(indicators()[0]!)).toBe(true);
    expect(hiddenInput("compact")?.checked).toBe(true);
  });

  it("works with a label pointing at the item's id, as in shadcn", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(LabelExample, { onValueChange });
    expect(item("Default")).toBeChecked();
    await user.click(screen.getByText("Compact"));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("compact");
    expect(item("Compact")).toBeChecked();
  });

  it("renders children as the indicator content", () => {
    render(MarkExample);
    expect(indicators()[0]?.firstElementChild).toBe(screen.getByTestId("mark"));
    expect(screen.getByTestId("mark")).toHaveAttribute("data-value", "default");
  });

  it("forwards host attributes to the group and the item, and indicatorProps to the indicator", () => {
    const groupRef = vi.fn();
    const itemRef = vi.fn();
    render(HostExample, { groupRef, itemRef });
    expect(screen.getByTestId("group")).toBe(group());
    expect(group()).toHaveClass("group");
    expect(groupRef).toHaveBeenCalledWith(group());
    expect(item("Default")).toHaveClass("item");
    expect(itemRef).toHaveBeenCalledWith(item("Default"));
    expect(indicators()[0]).toHaveClass("dot");
  });

  it("writes no look attributes of its own", () => {
    render(Example);
    expect(group()).not.toHaveAttribute("data-variant");
    expect(item("Default")).not.toHaveAttribute("data-size");
  });

  it("follows bind:value through the sugar root", async () => {
    const user = userEvent.setup();
    render(BoundExample);
    // The bound variable starts undefined: no item is checked and a click still writes back.
    expect(screen.getByRole("status")).toHaveTextContent("undefined");
    await user.click(item("Default"));
    expect(screen.getByRole("status")).toHaveTextContent("default");
    await user.click(screen.getByRole("button", { name: "Compact from outside" }));
    expect(item("Compact")).toBeChecked();
    expect(item("Default")).not.toBeChecked();
  });

  it("joins a Field as its control", async () => {
    const user = userEvent.setup();
    render(FieldExample, { invalid: true, required: true });
    const radiogroup = screen.getByRole("radiogroup", { name: "Density" });
    expect(radiogroup).toHaveAttribute("aria-invalid", "true");
    expect(radiogroup).toHaveAttribute("aria-required", "true");
    expect(radiogroup).toHaveAccessibleDescription("Applies to every table. Choose a density.");
    await user.click(screen.getByText("Default"));
    expect(item("Default")).toBeChecked();
  });

  it("has no axe violations in a field", async () => {
    const { container } = render(FieldExample, { defaultValue: "default", withMessages: false });
    await expectNoAxeViolations(container);
  });
});
