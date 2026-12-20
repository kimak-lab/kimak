import { expectNoAxeViolations } from "@kimak/test-utils";
import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import DialogExample from "./__fixtures__/dialog-example.svelte";
import Example from "./__fixtures__/example.svelte";
import FieldCountedExample from "./__fixtures__/field-counted-example.svelte";
import FieldExample from "./__fixtures__/field-example.svelte";
import { hiddenInput, input, settle } from "./__fixtures__/helpers.js";
import LateLabelExample from "./__fixtures__/late-label-example.svelte";

const listbox = () => screen.queryByRole("listbox");
const item = (name: string) => screen.getByRole("option", { name });
const part = (slot: string) =>
  document.querySelector<HTMLElement>(`[data-scope="combobox"][data-slot="${slot}"]`)!;

describe("Combobox inside a field", () => {
  it("is named by the field's label, which points at the input", async () => {
    render(FieldExample);
    await settle();
    const label = screen.getByText("Fruit");
    expect(label).toHaveAttribute("for", input().id);
    expect(screen.getByRole("combobox", { name: "Fruit" })).toBe(input());
  });

  it("names the listbox with the field's label", async () => {
    const user = userEvent.setup();
    render(FieldExample);
    await user.click(input());
    await settle();
    const label = screen.getByText("Fruit");
    expect(screen.getByRole("listbox", { name: "Fruit" })).toHaveAttribute(
      "aria-labelledby",
      label.id,
    );
  });

  it("names the listbox with a field label that renders after the combobox did", async () => {
    // A change of the field after mount must reach the machine: the label's id is a machine
    // prop of the combobox.
    const user = userEvent.setup();
    render(LateLabelExample);
    await settle();
    expect(input()).not.toHaveAccessibleName("Fruit");
    await user.click(screen.getByRole("button", { name: "Add the label" }));
    await settle();
    expect(screen.getByText("Fruit")).toHaveAttribute("for", input().id);
    await user.click(input());
    await settle();
    expect(screen.getByRole("listbox", { name: "Fruit" })).toBeInTheDocument();
  });

  it("is described by the field's description and, while invalid, its error", async () => {
    const view = render(FieldExample);
    await settle();
    expect(input()).toHaveAccessibleDescription("Pick the one you like most.");
    await view.rerender({ invalid: true });
    await settle();
    expect(input()).toHaveAccessibleDescription("Pick the one you like most. Pick a fruit.");
  });

  it("inherits disabled, invalid, required, and readOnly from the field", () => {
    render(FieldExample, { disabled: true, invalid: true, required: true, readOnly: true });
    expect(input()).toBeDisabled();
    expect(input()).toHaveAttribute("aria-invalid", "true");
    expect(input()).toHaveAttribute("aria-required", "true");
    expect(input()).toHaveAttribute("readonly");
    for (const attr of ["data-disabled", "data-invalid", "data-required", "data-readonly"]) {
      expect(input()).toHaveAttribute(attr, "");
      expect(part("control")).toHaveAttribute(attr, "");
    }
    expect(hiddenInput()).toBeRequired();
    expect(hiddenInput()).toBeDisabled();
    expect(part("trigger")).toBeDisabled();
  });

  it("lets its own props win over the field's", () => {
    render(FieldExample, {
      disabled: true,
      invalid: true,
      required: true,
      combobox: { disabled: false, invalid: false, required: false },
    });
    expect(input()).toBeEnabled();
    expect(input()).not.toHaveAttribute("aria-invalid");
    expect(input()).not.toHaveAttribute("aria-required");
    expect(hiddenInput()).not.toBeRequired();
  });

  it("follows an explicit id on the combobox: the label points at it", async () => {
    render(FieldExample, { combobox: { id: "fruit" } });
    expect(input()).toHaveAttribute("id", "fruit");
    await waitFor(() => expect(screen.getByText("Fruit")).toHaveAttribute("for", "fruit"));
    expect(screen.getByRole("combobox", { name: "Fruit" })).toBe(input());
  });

  it("follows an explicit ids.input on the combobox", async () => {
    render(FieldExample, { combobox: { ids: { input: "fruit-text" } } });
    expect(input()).toHaveAttribute("id", "fruit-text");
    await waitFor(() => expect(screen.getByText("Fruit")).toHaveAttribute("for", "fruit-text"));
  });

  it("keeps the ids of the other parts derived from the id of the combobox", async () => {
    const user = userEvent.setup();
    render(FieldExample, { combobox: { id: "fruit" } });
    await user.click(input());
    await settle();
    expect(input()).toHaveAttribute("aria-controls", "fruit:list");
    expect(part("trigger")).toHaveAttribute("id", "fruit:trigger");
    expect(item("Apple")).toHaveAttribute("id", "fruit:item:apple");
  });

  it("focuses the input when the label is clicked", async () => {
    const user = userEvent.setup();
    const { unmount } = render(FieldExample);
    await user.click(screen.getByText("Fruit"));
    expect(input()).toHaveFocus();
    unmount();

    render(Example);
    await user.click(screen.getByText("Fruit"));
    expect(input()).toHaveFocus();
  });

  it("submits the chosen value through the form", async () => {
    const user = userEvent.setup();
    render(FieldExample);
    await user.click(part("trigger"));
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
    await user.click(input());
    await settle();
    await expectNoAxeViolations(document.body);
  });

  it("does not re-render the field's parts when the combobox opens", async () => {
    const user = userEvent.setup();
    const onCompute = vi.fn();
    render(FieldCountedExample, { onCompute });
    await settle();
    onCompute.mockClear();
    await user.click(input());
    await user.keyboard("pl{ArrowDown}");
    await settle();
    expect(onCompute).not.toHaveBeenCalled();
  });
});

describe("Combobox inside a dialog", () => {
  it("closes the list first on Escape, then the dialog on the next", async () => {
    const user = userEvent.setup();
    render(DialogExample);
    await user.click(screen.getByText("Edit"));
    await user.click(input());
    expect(listbox()).not.toBeNull();
    await user.keyboard("{Escape}");
    expect(listbox()).toBeNull();
    expect(screen.getByRole("dialog", { name: "Profile" })).toBeInTheDocument();
    expect(input()).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("closes the dialog with the second Escape when the text typed without a choice is gone", async () => {
    const user = userEvent.setup();
    render(DialogExample);
    await user.click(screen.getByText("Edit"));
    await user.type(input(), "pl");
    await user.keyboard("{Escape}");
    expect(listbox()).toBeNull();
    expect(input()).toHaveValue("");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("clears a selection with the second Escape, and closes the dialog only with the third", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(DialogExample, { defaultValue: ["apple"], onValueChange });
    await user.click(screen.getByText("Edit"));
    await user.click(input());
    await user.keyboard("{Escape}");
    expect(listbox()).toBeNull();
    await user.keyboard("{Escape}");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith([]);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("keeps the list usable although the modal dialog made the page inert", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(DialogExample, { onValueChange });
    await user.click(screen.getByText("Edit"));
    await user.click(input());
    const list = screen.getByRole("listbox");
    expect(list.closest("[inert]")).toBeNull();
    await user.click(item("Plum"));
    expect(onValueChange).toHaveBeenCalledWith(["plum"]);
    expect(listbox()).toBeNull();
    // The dialog is usable again.
    const dialog = screen.getByRole("dialog", { name: "Profile" });
    expect(dialog.closest("[inert]")).toBeNull();
    expect(input().closest("[inert]")).toBeNull();
  });

  it("keeps focus in the input while the user types and moves the highlight inside a modal dialog", async () => {
    const user = userEvent.setup();
    render(DialogExample);
    await user.click(screen.getByText("Edit"));
    await user.type(input(), "c");
    expect(input()).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(input()).toHaveAttribute("aria-activedescendant", item("Cranberry").id);
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(input()).toHaveFocus();
    expect(listbox()).not.toBeNull();
  });

  it("keeps focus in the input inside the dialog after a choice", async () => {
    const user = userEvent.setup();
    render(DialogExample);
    await user.click(screen.getByText("Edit"));
    await user.click(part("trigger"));
    await user.click(item("Cherry"));
    expect(input()).toHaveFocus();
    expect(screen.getByRole("dialog", { name: "Profile" }).contains(input())).toBe(true);
  });
});
