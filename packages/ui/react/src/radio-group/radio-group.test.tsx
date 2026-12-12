import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  RadioGroupIndicator as RadioGroupIndicatorPart,
  RadioGroupRoot as RadioGroupRootPart,
} from "@kimak/headless-react/radio-group";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { Field, FieldDescription, FieldError, FieldLabel } from "../field/index.js";
import { Label } from "../label/index.js";
import {
  RadioGroup,
  RadioGroupIndicator,
  RadioGroupItem,
  RadioGroupRoot,
  useRadioGroup,
} from "./index.js";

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
    render(
      <RadioGroup aria-label="Density" name="density" defaultValue="default">
        <RadioGroupItem value="default" aria-label="Default" />
        <RadioGroupItem value="compact" aria-label="Compact" />
      </RadioGroup>,
    );
    expect(indicators()).toHaveLength(1);
    expect(item("Default").contains(indicators()[0]!)).toBe(true);
    expect(indicators()[0]).toBeEmptyDOMElement();
    expect(item("Compact").nextElementSibling).toBe(hiddenInput("compact"));
    await user.click(item("Compact"));
    expect(item("Compact")).toBeChecked();
    expect(item("Compact").contains(indicators()[0]!)).toBe(true);
    expect(hiddenInput("compact")?.checked).toBe(true);
  });

  it("works with a label pointing at the item's id, as in shadcn", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <RadioGroup aria-label="Density" defaultValue="default" onValueChange={onValueChange}>
        <RadioGroupItem value="default" id="r1" />
        <Label htmlFor="r1">Default</Label>
        <RadioGroupItem value="compact" id="r2" />
        <Label htmlFor="r2">Compact</Label>
      </RadioGroup>,
    );
    expect(item("Default")).toBeChecked();
    await user.click(screen.getByText("Compact"));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("compact");
    expect(item("Compact")).toBeChecked();
  });

  it("renders children as the indicator content", () => {
    function Mark() {
      return <svg data-testid="mark" data-value={useRadioGroup().value} />;
    }
    render(
      <RadioGroup aria-label="Density" defaultValue="default">
        <RadioGroupItem value="default" aria-label="Default">
          <Mark />
        </RadioGroupItem>
      </RadioGroup>,
    );
    expect(indicators()[0]?.firstElementChild).toBe(screen.getByTestId("mark"));
    expect(screen.getByTestId("mark")).toHaveAttribute("data-value", "default");
  });

  it("forwards host attributes to the group and the item, and indicatorProps to the indicator", () => {
    const groupRef = vi.fn();
    const itemRef = vi.fn();
    render(
      <RadioGroup aria-label="Density" ref={groupRef} className="group" data-testid="group">
        <RadioGroupItem
          value="default"
          aria-label="Default"
          ref={itemRef}
          className="item"
          indicatorProps={{ className: "dot", forceMount: true }}
        />
      </RadioGroup>,
    );
    expect(screen.getByTestId("group")).toBe(group());
    expect(group()).toHaveClass("group");
    expect(groupRef).toHaveBeenCalledWith(group());
    expect(item("Default")).toHaveClass("item");
    expect(itemRef).toHaveBeenCalledWith(item("Default"));
    expect(indicators()[0]).toHaveClass("dot");
  });

  it("writes no look attributes of its own", () => {
    render(
      <RadioGroup aria-label="Density">
        <RadioGroupItem value="default" aria-label="Default" />
      </RadioGroup>,
    );
    expect(group()).not.toHaveAttribute("data-variant");
    expect(item("Default")).not.toHaveAttribute("data-size");
  });

  it("joins a Field as its control", async () => {
    const user = userEvent.setup();
    render(
      <Field invalid required>
        <FieldLabel>Density</FieldLabel>
        <RadioGroup name="density">
          <RadioGroupItem value="default" id="d1" />
          <Label htmlFor="d1">Default</Label>
        </RadioGroup>
        <FieldDescription>Applies to every table.</FieldDescription>
        <FieldError>Choose a density.</FieldError>
      </Field>,
    );
    const radiogroup = screen.getByRole("radiogroup", { name: "Density" });
    expect(radiogroup).toHaveAttribute("aria-invalid", "true");
    expect(radiogroup).toHaveAttribute("aria-required", "true");
    expect(radiogroup).toHaveAccessibleDescription("Applies to every table. Choose a density.");
    await user.click(screen.getByText("Default"));
    expect(item("Default")).toBeChecked();
  });

  it("has no axe violations in a field", async () => {
    const { container } = render(
      <Field>
        <FieldLabel>Density</FieldLabel>
        <RadioGroup name="density" defaultValue="default">
          <RadioGroupItem value="default" id="d1" />
          <Label htmlFor="d1">Default</Label>
          <RadioGroupItem value="compact" id="d2" />
          <Label htmlFor="d2">Compact</Label>
        </RadioGroup>
      </Field>,
    );
    await expectNoAxeViolations(container);
  });
});
