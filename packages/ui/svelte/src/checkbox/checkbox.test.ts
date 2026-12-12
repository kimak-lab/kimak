import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import {
  CheckboxIndicator as CheckboxIndicatorPart,
  CheckboxRoot as CheckboxRootPart,
} from "@kimak/headless-svelte/checkbox";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { describe, expect, it, vi } from "vitest";
import BoundCheckbox from "./__fixtures__/bound-checkbox.svelte";
import FieldCheckbox from "./__fixtures__/field-checkbox.svelte";
import MarkCheckbox from "./__fixtures__/mark-checkbox.svelte";
import { Checkbox, CheckboxIndicator, CheckboxRoot } from "./index.js";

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
    render(Checkbox, { "aria-label": "Accept terms", name: "terms" });
    expect(indicator()).toBeNull();
    expect(checkbox().nextElementSibling).toBe(hiddenInput());
    await user.click(checkbox());
    expect(checkbox()).toBeChecked();
    expect(checkbox().contains(indicator())).toBe(true);
    // Svelte leaves anchors in the indicator: comments and zero-length text nodes. CSS `:empty`,
    // which the recipe keys the drawn check and dash on, ignores both (jsdom's does not).
    expect(indicator()?.childElementCount).toBe(0);
    expect(indicator()?.textContent).toBe("");
    expect(hiddenInput()?.checked).toBe(true);
  });

  it("renders children as the indicator content", () => {
    render(MarkCheckbox);
    expect(indicator()?.firstElementChild).toBe(screen.getByTestId("mark"));
    expect(screen.getByTestId("mark")).toHaveAttribute("data-state", "indeterminate");
  });

  it("forwards host attributes to the root and indicatorProps to the indicator", () => {
    const ref = vi.fn();
    render(Checkbox, {
      "aria-label": "Accept terms",
      ref,
      class: "terms",
      "data-testid": "root",
      defaultChecked: true,
      indicatorProps: { class: "mark" },
    });
    expect(screen.getByTestId("root")).toBe(checkbox());
    expect(checkbox()).toHaveClass("terms");
    expect(ref).toHaveBeenCalledWith(checkbox());
    expect(indicator()).toHaveClass("mark");
  });

  it("follows bind:checked through the sugar root", async () => {
    const user = userEvent.setup();
    render(BoundCheckbox);
    await user.click(checkbox());
    expect(screen.getByRole("status")).toHaveTextContent("true");
    await user.click(screen.getByRole("button", { name: "Mark some" }));
    expect(checkbox()).toHaveAttribute("aria-checked", "mixed");
    await user.click(checkbox());
    expect(screen.getByRole("status")).toHaveTextContent("true");
  });

  it("joins a Field as its control", async () => {
    const user = userEvent.setup();
    render(FieldCheckbox, { invalid: true, required: true });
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
    const { container } = render(FieldCheckbox, { defaultChecked: true, withMessages: false });
    await expectNoAxeViolations(container);
  });
});
