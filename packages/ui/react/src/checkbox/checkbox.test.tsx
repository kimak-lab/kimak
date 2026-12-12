import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  CheckboxIndicator as CheckboxIndicatorPart,
  CheckboxRoot as CheckboxRootPart,
} from "@kimak/headless-react/checkbox";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { Field, FieldDescription, FieldError, FieldLabel } from "../field/index.js";
import { Checkbox, CheckboxIndicator, CheckboxRoot, useCheckbox } from "./index.js";

const checkbox = () => screen.getByRole("checkbox");
const indicator = () => document.querySelector('[data-scope="checkbox"][data-slot="indicator"]');
const hiddenInput = () =>
  document.querySelector<HTMLInputElement>('[data-scope="checkbox"][data-slot="hiddenInput"]');

describe("Checkbox sugar", () => {
  it("exposes the headless parts as flat exports and static members", () => {
    expect(Checkbox.Root).toBe(CheckboxRootPart);
    expect(Checkbox.Indicator).toBe(CheckboxIndicatorPart);
    expect(CheckboxRoot).toBe(CheckboxRootPart);
    expect(CheckboxIndicator).toBe(CheckboxIndicatorPart);
  });

  it("renders the root with the indicator inside, and the hidden input", async () => {
    const user = userEvent.setup();
    render(<Checkbox aria-label="Accept terms" name="terms" />);
    expect(indicator()).toBeNull();
    expect(checkbox().nextElementSibling).toBe(hiddenInput());
    await user.click(checkbox());
    expect(checkbox()).toBeChecked();
    expect(checkbox().contains(indicator())).toBe(true);
    expect(indicator()).toBeEmptyDOMElement();
    expect(hiddenInput()?.checked).toBe(true);
  });

  it("renders children as the indicator content", () => {
    function Mark() {
      return <svg data-testid="mark" data-state={String(useCheckbox().checked)} />;
    }
    render(
      <Checkbox aria-label="Accept terms" defaultChecked="indeterminate">
        <Mark />
      </Checkbox>,
    );
    expect(indicator()?.firstElementChild).toBe(screen.getByTestId("mark"));
    expect(screen.getByTestId("mark")).toHaveAttribute("data-state", "indeterminate");
  });

  it("forwards host attributes to the root and indicatorProps to the indicator", () => {
    const ref = vi.fn();
    render(
      <Checkbox
        aria-label="Accept terms"
        ref={ref}
        className="terms"
        data-testid="root"
        defaultChecked
        indicatorProps={{ className: "mark" }}
      />,
    );
    expect(screen.getByTestId("root")).toBe(checkbox());
    expect(checkbox()).toHaveClass("terms");
    expect(ref).toHaveBeenCalledWith(checkbox());
    expect(indicator()).toHaveClass("mark");
  });

  it("joins a Field as its control", async () => {
    const user = userEvent.setup();
    render(
      <Field orientation="horizontal" invalid required>
        <Checkbox name="terms" />
        <FieldLabel>Accept terms</FieldLabel>
        <FieldDescription>You can withdraw at any time.</FieldDescription>
        <FieldError>You must accept the terms.</FieldError>
      </Field>,
    );
    const box = screen.getByRole("checkbox", { name: "Accept terms" });
    expect(box).toHaveAttribute("aria-invalid", "true");
    expect(box).toHaveAttribute("aria-required", "true");
    expect(box).toHaveAccessibleDescription(
      "You can withdraw at any time. You must accept the terms.",
    );
    await user.click(screen.getByText("Accept terms"));
    expect(box).toBeChecked();
  });

  it("has no axe violations in a field", async () => {
    const { container } = render(
      <Field orientation="horizontal">
        <Checkbox name="terms" defaultChecked />
        <FieldLabel>Accept terms</FieldLabel>
      </Field>,
    );
    await expectNoAxeViolations(container);
  });
});
