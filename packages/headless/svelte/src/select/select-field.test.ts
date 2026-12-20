import { expectNoAxeViolations } from "@kimak/test-utils";
import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import DialogExample from "./__fixtures__/dialog-example.svelte";
import Example from "./__fixtures__/example.svelte";
import FieldCountedExample from "./__fixtures__/field-counted-example.svelte";
import FieldExample from "./__fixtures__/field-example.svelte";
import { hiddenInput, settle, trigger } from "./__fixtures__/helpers.js";
import LateLabelExample from "./__fixtures__/late-label-example.svelte";

const listbox = () => screen.queryByRole("listbox");
const item = (name: string) => screen.getByRole("option", { name });

describe("Select inside a field", () => {
  it("is named by the field's label, which points at the trigger", async () => {
    render(FieldExample);
    await settle();
    const label = screen.getByText("Fruit");
    expect(label).toHaveAttribute("for", trigger().id);
    expect(screen.getByRole("combobox", { name: "Fruit" })).toBe(trigger());
    expect(trigger()).toHaveAttribute("aria-labelledby", label.id);
  });

  it("names the listbox with the field's label", async () => {
    const user = userEvent.setup();
    render(FieldExample);
    await user.click(trigger());
    expect(screen.getByRole("listbox", { name: "Fruit" })).toBeInTheDocument();
  });

  it("names the listbox with a field label that renders after the select did", async () => {
    // A change of the field after mount must reach the machine: the label's id is a machine
    // prop of the select.
    const user = userEvent.setup();
    render(LateLabelExample);
    await settle();
    expect(trigger()).not.toHaveAttribute("aria-labelledby");
    await user.click(screen.getByRole("button", { name: "Add the label" }));
    await settle();
    expect(trigger()).toHaveAttribute("aria-labelledby", screen.getByText("Fruit").id);
    await user.click(trigger());
    await settle();
    expect(screen.getByRole("listbox", { name: "Fruit" })).toBeInTheDocument();
  });

  it("is described by the field's description and, while invalid, its error", async () => {
    const view = render(FieldExample);
    await settle();
    expect(trigger()).toHaveAccessibleDescription("Pick the one you like most.");
    await view.rerender({ invalid: true });
    await settle();
    expect(trigger()).toHaveAccessibleDescription("Pick the one you like most. Pick a fruit.");
    expect(trigger()).toHaveAttribute("aria-invalid", "true");
  });

  it("inherits disabled, invalid, required, and readOnly from the field", () => {
    render(FieldExample, { disabled: true, invalid: true, required: true, readOnly: true });
    expect(trigger()).toBeDisabled();
    expect(trigger()).toHaveAttribute("aria-invalid", "true");
    expect(trigger()).toHaveAttribute("aria-required", "true");
    expect(trigger()).toHaveAttribute("aria-readonly", "true");
    for (const attr of ["data-disabled", "data-invalid", "data-required", "data-readonly"]) {
      expect(trigger()).toHaveAttribute(attr, "");
    }
    expect(hiddenInput()).toBeRequired();
    expect(hiddenInput()).toBeDisabled();
  });

  it("lets its own props win over the field's", () => {
    render(FieldExample, {
      disabled: true,
      invalid: true,
      required: true,
      select: { disabled: false, invalid: false, required: false },
    });
    expect(trigger()).toBeEnabled();
    expect(trigger()).not.toHaveAttribute("aria-invalid");
    expect(trigger()).not.toHaveAttribute("aria-required");
    expect(hiddenInput()).not.toBeRequired();
  });

  it("follows an explicit id on the select: the label points at it", async () => {
    render(FieldExample, { select: { id: "fruit" } });
    expect(trigger()).toHaveAttribute("id", "fruit");
    await waitFor(() => expect(screen.getByText("Fruit")).toHaveAttribute("for", "fruit"));
    expect(screen.getByRole("combobox", { name: "Fruit" })).toBe(trigger());
  });

  it("follows an explicit ids.trigger on the select", async () => {
    render(FieldExample, { select: { ids: { trigger: "fruit-button" } } });
    expect(trigger()).toHaveAttribute("id", "fruit-button");
    await waitFor(() => expect(screen.getByText("Fruit")).toHaveAttribute("for", "fruit-button"));
  });

  it("focuses the trigger when the label is clicked, without opening the list", async () => {
    // A native select does the same: the label forwards its click to the button, and the select
    // cancels that, so only focus moves.
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { unmount } = render(FieldExample, { select: { onOpenChange } });
    await settle();
    await user.click(screen.getByText("Fruit"));
    expect(trigger()).toHaveFocus();
    expect(listbox()).toBeNull();
    expect(onOpenChange).not.toHaveBeenCalled();
    unmount();

    // A plain `<label for>` outside a field.
    render(Example, { onOpenChange });
    await settle();
    await user.click(screen.getByText("Fruit"));
    expect(trigger()).toHaveFocus();
    expect(listbox()).toBeNull();
    expect(onOpenChange).not.toHaveBeenCalled();
    // The trigger itself still opens it.
    await user.click(trigger());
    expect(listbox()).not.toBeNull();
  });

  it("submits the chosen value through the form", async () => {
    const user = userEvent.setup();
    render(FieldExample);
    await user.click(trigger());
    await user.click(item("Cherry"));
    expect(new FormData(screen.getByRole("form") as HTMLFormElement).getAll("fruit")).toEqual([
      "cherry",
    ]);
  });

  it("has no axe violations closed and open", async () => {
    const user = userEvent.setup();
    const { container } = render(FieldExample, { invalid: true });
    await settle();
    await expectNoAxeViolations(container);
    await user.click(trigger());
    await expectNoAxeViolations(document.body);
  });

  it("does not re-render the field's parts when the select opens", async () => {
    const user = userEvent.setup();
    const derived: string[] = [];
    render(FieldCountedExample, { onCompute: (name: string) => derived.push(name) });
    await settle();
    // The probes work: each part derived its props at least once.
    expect([...new Set(derived)].sort()).toEqual(["description", "label"]);
    derived.length = 0;
    await user.click(trigger());
    await settle();
    expect(derived).toEqual([]);
  });
});

describe("Select inside a dialog", () => {
  it("closes the list first on Escape, then the dialog on the next", async () => {
    const user = userEvent.setup();
    render(DialogExample);
    await user.click(screen.getByText("Edit"));
    await user.click(trigger());
    expect(listbox()).not.toBeNull();
    await user.keyboard("{Escape}");
    expect(listbox()).toBeNull();
    expect(screen.getByRole("dialog", { name: "Profile" })).toBeInTheDocument();
    expect(trigger()).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("keeps the list usable although the modal dialog made the page inert", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(DialogExample, { onValueChange });
    await user.click(screen.getByText("Edit"));
    await user.click(trigger());
    const content = screen.getByRole("listbox");
    expect(content.closest("[inert]")).toBeNull();
    await user.click(item("Plum"));
    expect(onValueChange).toHaveBeenCalledWith("plum");
    expect(listbox()).toBeNull();
    // The dialog is usable again.
    const dialog = screen.getByRole("dialog", { name: "Profile" });
    expect(dialog.closest("[inert]")).toBeNull();
    expect(trigger().closest("[inert]")).toBeNull();
  });

  it("moves focus into the list and keeps it there inside a modal dialog", async () => {
    const user = userEvent.setup();
    render(DialogExample);
    await user.click(screen.getByText("Edit"));
    await user.click(trigger());
    expect(screen.getByRole("listbox")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(item("Apple")).toHaveFocus();
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(item("Apple")).toHaveFocus();
  });

  it("returns focus to the trigger inside the dialog after a choice", async () => {
    const user = userEvent.setup();
    render(DialogExample);
    await user.click(screen.getByText("Edit"));
    await user.click(trigger());
    await user.click(item("Cherry"));
    expect(trigger()).toHaveFocus();
    expect(screen.getByRole("dialog", { name: "Profile" }).contains(trigger())).toBe(true);
  });
});
