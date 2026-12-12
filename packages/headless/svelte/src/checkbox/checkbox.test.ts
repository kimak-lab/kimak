import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { checkboxSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { tick } from "svelte";
import { describe, expect, it, vi } from "vitest";
import AsExample from "./__fixtures__/as-example.svelte";
import BoundExample from "./__fixtures__/bound-example.svelte";
import BubbleExample from "./__fixtures__/bubble-example.svelte";
import ControlledExample from "./__fixtures__/controlled-example.svelte";
import Example from "./__fixtures__/example.svelte";
import FieldExample from "./__fixtures__/field-example.svelte";
import FormExample from "./__fixtures__/form-example.svelte";
import FormIdExample from "./__fixtures__/form-id-example.svelte";
import HostExample from "./__fixtures__/host-example.svelte";
import KeptExample from "./__fixtures__/kept-example.svelte";
import LabelForExample from "./__fixtures__/label-for-example.svelte";
import MarkExample from "./__fixtures__/mark-example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";
import UnboundExample from "./__fixtures__/unbound-example.svelte";
import WrappingLabelExample from "./__fixtures__/wrapping-label-example.svelte";
import { Checkbox, CheckboxIndicator, CheckboxRoot } from "./index.js";

const checkbox = () => screen.getByRole("checkbox");
const indicator = () => document.querySelector('[data-scope="checkbox"][data-slot="indicator"]');
const hiddenInput = () =>
  document.querySelector<HTMLInputElement>('[data-scope="checkbox"][data-slot="hiddenInput"]')!;
const form = (name = "Signup") => screen.getByRole("form", { name }) as HTMLFormElement;
const submitted = (name?: string) => new FormData(form(name)).getAll("terms");

/**
 * `trackCheckbox` starts a tick after the root mounts (the guide's `$effect` + `tick()`), so a
 * test that reads what it does right after `render` waits for that tick first.
 */
const tracked = () => tick();

/** What each spec keyboard row does to an unchecked checkbox. */
const keyboardOutcome: Record<string, boolean> = { Space: true, Enter: false };

describe("Checkbox", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Checkbox).toEqual({ Root: CheckboxRoot, Indicator: CheckboxIndicator });
  });

  it("throws when a part is used outside its root", () => {
    expect(() => render(CheckboxIndicator)).toThrow(
      "[kimak] Checkbox parts must be wrapped in CheckboxRoot",
    );
  });

  it("renders the root, the indicator, and the hidden input with the checkbox anatomy", () => {
    render(Example, { defaultChecked: true });
    const parts = document.querySelectorAll('[data-scope="checkbox"]');
    expect([...parts].map((part) => [part.tagName, part.getAttribute("data-slot")])).toEqual([
      ["BUTTON", "root"],
      ["SPAN", "indicator"],
      ["INPUT", "hiddenInput"],
    ]);
    expect(checkbox()).toHaveAttribute("type", "button");
  });

  it("renders the hidden input right after the root, outside it", () => {
    render(Example);
    expect(checkbox().nextElementSibling).toBe(hiddenInput());
    expect(checkbox().contains(hiddenInput())).toBe(false);
    expect(hiddenInput()).toHaveAttribute("type", "checkbox");
    expect(hiddenInput()).toHaveAttribute("aria-hidden", "true");
    expect(hiddenInput()).toHaveAttribute("tabindex", "-1");
    expect(hiddenInput()).not.toHaveAttribute("id");
  });

  it.each(checkboxSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(Example, { onCheckedChange });
    checkbox().focus();
    await press(user, binding);
    const toggles = keyboardOutcome[binding.code];
    expect(checkbox()).toHaveAttribute("aria-checked", String(Boolean(toggles)));
    expect(onCheckedChange).toHaveBeenCalledTimes(toggles ? 1 : 0);
  });

  it("does not submit the form on Enter", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
    render(FormExample);
    form().addEventListener("submit", onSubmit);
    checkbox().focus();
    await user.keyboard("{Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("toggles on click", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(checkbox());
    expect(checkbox()).toBeChecked();
    await user.click(checkbox());
    expect(checkbox()).not.toBeChecked();
  });

  it.each([
    { checked: true, aria: "true", state: "checked" },
    { checked: false, aria: "false", state: "unchecked" },
    { checked: "indeterminate", aria: "mixed", state: "indeterminate" },
  ] as const)(
    "marks the $state state with aria-checked=$aria and data-state=$state",
    ({ checked, aria, state }) => {
      render(Example, { checked, indicatorProps: { forceMount: true } });
      expect(checkbox()).toHaveAttribute("aria-checked", aria);
      expect(checkbox()).toHaveAttribute("data-state", state);
      expect(indicator()).toHaveAttribute("data-state", state);
    },
  );

  it("mirrors each state onto the hidden input", async () => {
    const view = render(Example, { checked: true });
    expect(hiddenInput().checked).toBe(true);
    await tracked();
    // A controlled change reaches the hidden input in the same flush: the root syncs its props
    // in a pre-effect and `trackCheckbox` mirrors on the notification.
    await view.rerender({ checked: "indeterminate" });
    expect(hiddenInput().indeterminate).toBe(true);
    expect(hiddenInput().checked).toBe(false);
    await view.rerender({ checked: false });
    expect(hiddenInput().indeterminate).toBe(false);
    expect(hiddenInput().checked).toBe(false);
  });

  it("renders the indicator only while checked or indeterminate", async () => {
    const user = userEvent.setup();
    const view = render(Example);
    expect(indicator()).toBeNull();
    await user.click(checkbox());
    expect(indicator()).toHaveAttribute("aria-hidden", "true");
    await view.rerender({ checked: "indeterminate" });
    expect(indicator()).not.toBeNull();
  });

  it("keeps the indicator mounted with forceMount", () => {
    render(Example, { indicatorProps: { forceMount: true } });
    expect(indicator()).toHaveAttribute("data-state", "unchecked");
  });

  it("checks an indeterminate checkbox when activated", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(Example, { defaultChecked: "indeterminate", onCheckedChange });
    await user.click(checkbox());
    expect(checkbox()).toHaveAttribute("aria-checked", "true");
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("toggles uncontrolled from defaultChecked and reports onCheckedChange", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(Example, { defaultChecked: true, onCheckedChange });
    expect(checkbox()).toBeChecked();
    await user.click(checkbox());
    expect(checkbox()).not.toBeChecked();
    expect(onCheckedChange).toHaveBeenCalledWith(false);
  });

  it("follows the controlled checked prop", async () => {
    const user = userEvent.setup();
    render(ControlledExample);
    expect(checkbox()).toHaveAttribute("aria-checked", "mixed");
    await user.click(checkbox());
    expect(checkbox()).toBeChecked();
    expect(screen.getByRole("status")).toHaveTextContent("true");
    await user.click(checkbox());
    expect(checkbox()).not.toBeChecked();
  });

  // The Svelte form of a parent that keeps its state is a function binding whose getter does not
  // change. A plain `checked={false}` without a binding is a prop the root may override locally,
  // as with any Svelte bindable prop.
  it("stays unchanged when the controlled parent keeps its state", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(KeptExample, { onCheckedChange });
    await user.click(checkbox());
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(checkbox()).not.toBeChecked();
    expect(hiddenInput().checked).toBe(false);
    expect(submitted()).toEqual([]);
  });

  it("follows a controlled bind:checked", async () => {
    const user = userEvent.setup();
    render(BoundExample);
    await tracked();
    const onChange = vi.fn();
    form().addEventListener("change", onChange);

    await user.click(checkbox());
    expect(screen.getByRole("status")).toHaveTextContent("true");
    expect(submitted()).toEqual(["on"]);
    await user.click(checkbox());
    expect(screen.getByRole("status")).toHaveTextContent("false");
    expect(onChange).toHaveBeenCalledTimes(2);

    // A change from the parent is mirrored silently, like a controlled change.
    await user.click(screen.getByRole("button", { name: "Check from outside" }));
    expect(checkbox()).toBeChecked();
    expect(submitted()).toEqual(["on"]);
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("updates a bind:checked variable that starts undefined", async () => {
    const user = userEvent.setup();
    render(UnboundExample);
    expect(screen.getByRole("status")).toHaveTextContent("undefined");
    expect(checkbox()).not.toBeChecked();
    await user.click(checkbox());
    expect(screen.getByRole("status")).toHaveTextContent("true");
    expect(checkbox()).toBeChecked();
    await user.click(checkbox());
    expect(screen.getByRole("status")).toHaveTextContent("false");
  });

  it("re-renders useCheckbox consumers when the state changes", async () => {
    const user = userEvent.setup();
    render(MarkExample);
    expect(screen.getByTestId("mark")).toHaveTextContent("-");
    await user.click(checkbox());
    expect(screen.getByTestId("mark")).toHaveTextContent("true");
  });

  describe("labelling", () => {
    it("toggles once when a label pointing at the root is clicked", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(LabelForExample, { id: "terms", onCheckedChange });
      expect(screen.getByRole("checkbox", { name: "Accept terms" })).toBe(checkbox());
      await user.click(screen.getByText("Accept terms"));
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
      expect(checkbox()).toBeChecked();
    });

    it("toggles once when a wrapping label is clicked", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(WrappingLabelExample, { name: "terms", onCheckedChange });
      expect(screen.getByRole("checkbox", { name: "Accept terms" })).toBe(checkbox());
      await user.click(screen.getByText("Accept terms"));
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
      expect(checkbox()).toBeChecked();
      expect(hiddenInput().checked).toBe(true);
    });

    it("toggles once when the root inside a wrapping label is clicked", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(WrappingLabelExample, { withIndicator: false, onCheckedChange });
      await user.click(checkbox());
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
      expect(checkbox()).toBeChecked();
    });
  });

  describe("form participation", () => {
    it("submits the value under its name while checked", async () => {
      const user = userEvent.setup();
      render(FormExample, { value: "yes" });
      expect(submitted()).toEqual([]);
      await user.click(checkbox());
      expect(submitted()).toEqual(["yes"]);
    });

    it("submits on by default and nothing while unchecked or indeterminate", async () => {
      const user = userEvent.setup();
      const view = render(FormExample, { defaultChecked: true });
      expect(submitted()).toEqual(["on"]);
      await user.click(checkbox());
      expect(submitted()).toEqual([]);
      await view.rerender({ checked: "indeterminate" });
      expect(submitted()).toEqual([]);
    });

    it("joins a form by id through the form prop", async () => {
      const user = userEvent.setup();
      render(FormIdExample);
      await user.click(checkbox());
      expect(submitted()).toEqual(["on"]);
    });

    it("follows a new form id to the form it names", async () => {
      const user = userEvent.setup();
      const view = render(FormIdExample);
      await view.rerender({ form: "survey" });
      await user.click(checkbox());
      expect(submitted("Survey")).toEqual(["on"]);
      expect(submitted("Signup")).toEqual([]);

      // `trackCheckbox` restarted on the new form: its reset restores the checkbox, the old
      // form's reset no longer does.
      await user.click(screen.getByRole("button", { name: "Reset signup" }));
      await tick();
      expect(checkbox()).toBeChecked();
      await user.click(screen.getByRole("button", { name: "Reset survey" }));
      await waitFor(() => expect(checkbox()).not.toBeChecked());
    });

    it("restores the initial state when the form resets", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(FormExample, { defaultChecked: "indeterminate", onCheckedChange });
      await user.click(checkbox());
      expect(checkbox()).toBeChecked();
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await waitFor(() => expect(checkbox()).toHaveAttribute("aria-checked", "mixed"));
      expect(hiddenInput().indeterminate).toBe(true);
      expect(onCheckedChange).toHaveBeenLastCalledWith("indeterminate");
    });

    it("fires a native change event on the form when the user toggles", async () => {
      const user = userEvent.setup();
      render(FormExample);
      const changes: boolean[] = [];
      form().addEventListener("change", (event) => {
        changes.push((event.target as HTMLInputElement).checked);
      });
      await user.click(checkbox());
      await user.click(checkbox());
      expect(changes).toEqual([true, false]);
    });

    it("does not fire change events for controlled or reset changes", async () => {
      const user = userEvent.setup();
      const view = render(FormExample, { checked: false });
      await tracked();
      const onChange = vi.fn();
      form().addEventListener("change", onChange);
      await view.rerender({ checked: true });
      expect(hiddenInput().checked).toBe(true);
      await view.rerender({ checked: "indeterminate" });
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await waitFor(() => expect(hiddenInput().checked).toBe(false));
      expect(onChange).not.toHaveBeenCalled();
    });

    it("reports user toggles to the hidden input's onChange", async () => {
      const user = userEvent.setup();
      const onchange = vi.fn((event: Event) => (event.target as HTMLInputElement).checked);
      render(FormExample, { hiddenInputProps: { onchange } });
      await user.click(checkbox());
      await user.click(checkbox());
      expect(onchange.mock.results.map((result) => result.value)).toEqual([true, false]);
    });

    it("bubbles one click per toggle to ancestors", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(BubbleExample, { onClick });
      await user.click(checkbox());
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onClick.mock.calls[0]?.[0].target).toBe(checkbox());
    });

    it("fails native validation while required and unchecked", async () => {
      const user = userEvent.setup();
      render(FormExample, { required: true });
      expect(checkbox()).toHaveAttribute("aria-required", "true");
      expect(form().checkValidity()).toBe(false);
      expect(hiddenInput().validity.valueMissing).toBe(true);
      await user.click(checkbox());
      expect(form().checkValidity()).toBe(true);
    });

    it("moves focus to the root when validation focuses the hidden input", async () => {
      render(FormExample, { required: true });
      await tracked();
      hiddenInput().focus();
      expect(checkbox()).toHaveFocus();
    });
  });

  describe("disabled and read-only", () => {
    it("ignores the pointer and the keyboard while disabled and leaves the value out", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(FormExample, { disabled: true, defaultChecked: true, onCheckedChange });
      expect(checkbox()).toBeDisabled();
      expect(checkbox()).toHaveAttribute("data-disabled", "");
      await user.click(checkbox());
      await user.tab();
      expect(checkbox()).not.toHaveFocus();
      expect(onCheckedChange).not.toHaveBeenCalled();
      expect(hiddenInput()).toBeDisabled();
      expect(submitted()).toEqual([]);
    });

    it("stays focusable but ignores clicks, Space, and label clicks while read-only", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(LabelForExample, { readOnly: true, onCheckedChange });
      expect(checkbox()).toHaveAttribute("aria-readonly", "true");
      expect(checkbox()).toHaveAttribute("data-readonly", "");
      await user.click(checkbox());
      await user.click(screen.getByText("Accept terms"));
      checkbox().focus();
      expect(checkbox()).toHaveFocus();
      expect(checkbox()).toBeEnabled();
      await press(user, "Space");
      expect(onCheckedChange).not.toHaveBeenCalled();
      expect(checkbox()).not.toBeChecked();
    });

    it("submits the value while read-only", () => {
      render(FormExample, { readOnly: true, defaultChecked: true });
      expect(submitted()).toEqual(["on"]);
    });

    it("marks an invalid checkbox with aria-invalid and data-invalid", () => {
      render(Example, { invalid: true });
      expect(checkbox()).toHaveAttribute("aria-invalid", "true");
      expect(checkbox()).toHaveAttribute("data-invalid", "");
    });
  });

  describe("inside a field", () => {
    it("takes the field's label and toggles once when it is clicked", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(FieldExample, { checkbox: { onCheckedChange } });
      expect(screen.getByRole("checkbox", { name: "Accept terms" })).toBe(checkbox());
      expect(screen.getByText("Accept terms")).toHaveAttribute("for", checkbox().id);
      await user.click(screen.getByText("Accept terms"));
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
      expect(checkbox()).toBeChecked();
    });

    it("is described by the field's description and, while invalid, its error", async () => {
      const view = render(FieldExample);
      expect(checkbox()).toHaveAccessibleDescription("You can withdraw at any time.");
      await view.rerender({ invalid: true });
      expect(checkbox()).toHaveAccessibleDescription(
        "You can withdraw at any time. You must accept the terms.",
      );
    });

    it("inherits disabled, invalid, required, and readOnly from the field", () => {
      render(FieldExample, { disabled: true, invalid: true, required: true, readOnly: true });
      expect(checkbox()).toBeDisabled();
      expect(checkbox()).toHaveAttribute("aria-invalid", "true");
      expect(checkbox()).toHaveAttribute("aria-required", "true");
      expect(checkbox()).toHaveAttribute("aria-readonly", "true");
      for (const attr of ["data-disabled", "data-invalid", "data-required", "data-readonly"]) {
        expect(checkbox()).toHaveAttribute(attr, "");
      }
      expect(hiddenInput()).toBeRequired();
      expect(hiddenInput()).toBeDisabled();
    });

    it("lets its own props win over the field's", () => {
      render(FieldExample, {
        disabled: true,
        invalid: true,
        required: true,
        checkbox: {
          disabled: false,
          invalid: false,
          required: false,
          "aria-describedby": "own-help",
        },
      });
      expect(checkbox()).toBeEnabled();
      expect(checkbox()).not.toHaveAttribute("aria-invalid");
      expect(checkbox()).not.toHaveAttribute("aria-required");
      expect(checkbox()).toHaveAttribute("aria-describedby", "own-help");
      expect(hiddenInput()).not.toBeRequired();
    });

    it("the label follows an explicit id on Checkbox", async () => {
      const user = userEvent.setup();
      render(FieldExample, { checkbox: { id: "terms" } });
      expect(checkbox()).toHaveAttribute("id", "terms");
      await waitFor(() => expect(screen.getByText("Accept terms")).toHaveAttribute("for", "terms"));
      expect(screen.getByRole("checkbox", { name: "Accept terms" })).toBe(checkbox());
      await user.click(screen.getByText("Accept terms"));
      expect(checkbox()).toBeChecked();
    });

    it("the label follows an explicit ids.root on Checkbox", async () => {
      render(FieldExample, { checkbox: { ids: { root: "terms-root" } } });
      expect(checkbox()).toHaveAttribute("id", "terms-root");
      await waitFor(() =>
        expect(screen.getByText("Accept terms")).toHaveAttribute("for", "terms-root"),
      );
    });

    it("has no axe violations inside an invalid field", async () => {
      const { container } = render(FieldExample, { invalid: true, required: true });
      await expectNoAxeViolations(container);
    });
  });

  it("composes the root onto another element with as", async () => {
    const user = userEvent.setup();
    render(AsExample);
    const root = screen.getByTestId("custom");
    expect(root.tagName).toBe("SPAN");
    expect(root).toBe(checkbox());
    expect(root).toHaveAttribute("data-slot", "root");
    // The native button attributes stay on a `<button>`.
    expect(root).not.toHaveAttribute("type");
    await user.click(root);
    expect(root).toBeChecked();
    expect(root.nextElementSibling).toBe(hiddenInput());
  });

  it("forwards host attributes and className to the root and the indicator", () => {
    render(HostExample);
    expect(screen.getByTestId("root")).toHaveClass("box");
    expect(indicator()).toHaveClass("mark");
  });

  it("does not re-attach a consumer ref when the checkbox re-renders", async () => {
    const user = userEvent.setup();
    const ref = vi.fn();
    render(Example, { ref });
    await user.click(checkbox());
    await user.click(checkbox());
    expect(ref.mock.calls).toEqual([[checkbox()]]);
  });

  it("gives each root its own id from $props.id()", () => {
    render(TwinExample);
    const first = screen.getByRole("checkbox", { name: "First" });
    const second = screen.getByRole("checkbox", { name: "Second" });
    expect(first.id).toMatch(/^kimak-.+/);
    expect(first.id).not.toContain(":");
    expect(first.id).not.toBe(second.id);
  });

  it.each([
    { state: "unchecked", checked: false },
    { state: "checked", checked: true },
    { state: "indeterminate", checked: "indeterminate" },
  ] as const)("has no axe violations when $state", async ({ checked }) => {
    const { container } = render(FormExample, { checked, required: true });
    await expectNoAxeViolations(container);
  });
});
