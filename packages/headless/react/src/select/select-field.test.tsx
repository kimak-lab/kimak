import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { DialogContent, DialogPortal, DialogRoot, DialogTrigger } from "../dialog/index.js";
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "../field/index.js";
import { Example, Option, fruitItems, hiddenInput, trigger } from "./__fixtures__/example.js";
import {
  SelectContent,
  SelectIcon,
  SelectPortal,
  SelectPositioner,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  type SelectRootProps,
} from "./index.js";

const listbox = () => screen.queryByRole("listbox");
const item = (name: string) => screen.getByRole("option", { name });

/** A field with a label, a description, and an error around a select. */
function FieldExample(
  props: Omit<Parameters<typeof FieldRoot>[0], "children"> & {
    select?: Omit<SelectRootProps, "children">;
  },
) {
  const { select, ...fieldProps } = props;
  return (
    <form aria-label="Order">
      <FieldRoot {...fieldProps}>
        <FieldLabel>Fruit</FieldLabel>
        <SelectRoot name="fruit" items={fruitItems} {...select}>
          <SelectTrigger>
            <SelectValue placeholder="Pick a fruit" />
            <SelectIcon />
          </SelectTrigger>
          <SelectPortal>
            <SelectPositioner>
              <SelectContent>
                <Option value="apple">Apple</Option>
                <Option value="cherry">Cherry</Option>
              </SelectContent>
            </SelectPositioner>
          </SelectPortal>
        </SelectRoot>
        <FieldDescription>Pick the one you like most.</FieldDescription>
        <FieldError>Pick a fruit.</FieldError>
      </FieldRoot>
    </form>
  );
}

describe("Select inside a field", () => {
  it("is named by the field's label, which points at the trigger", () => {
    render(<FieldExample />);
    const label = screen.getByText("Fruit");
    expect(label).toHaveAttribute("for", trigger().id);
    expect(screen.getByRole("combobox", { name: "Fruit" })).toBe(trigger());
    expect(trigger()).toHaveAttribute("aria-labelledby", label.id);
  });

  it("names the listbox with the field's label", async () => {
    const user = userEvent.setup();
    render(<FieldExample />);
    await user.click(trigger());
    expect(screen.getByRole("listbox", { name: "Fruit" })).toBeInTheDocument();
  });

  it("is described by the field's description and, while invalid, its error", () => {
    const { rerender } = render(<FieldExample />);
    expect(trigger()).toHaveAccessibleDescription("Pick the one you like most.");
    rerender(<FieldExample invalid />);
    expect(trigger()).toHaveAccessibleDescription("Pick the one you like most. Pick a fruit.");
  });

  it("inherits disabled, invalid, required, and readOnly from the field", () => {
    render(<FieldExample disabled invalid required readOnly />);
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
    render(
      <FieldExample
        disabled
        invalid
        required
        select={{ disabled: false, invalid: false, required: false }}
      />,
    );
    expect(trigger()).toBeEnabled();
    expect(trigger()).not.toHaveAttribute("aria-invalid");
    expect(trigger()).not.toHaveAttribute("aria-required");
    expect(hiddenInput()).not.toBeRequired();
  });

  it("follows an explicit id on the select: the label points at it", async () => {
    render(<FieldExample select={{ id: "fruit" }} />);
    expect(trigger()).toHaveAttribute("id", "fruit");
    await waitFor(() => expect(screen.getByText("Fruit")).toHaveAttribute("for", "fruit"));
    expect(screen.getByRole("combobox", { name: "Fruit" })).toBe(trigger());
  });

  it("follows an explicit ids.trigger on the select", async () => {
    render(<FieldExample select={{ ids: { trigger: "fruit-button" } }} />);
    expect(trigger()).toHaveAttribute("id", "fruit-button");
    await waitFor(() => expect(screen.getByText("Fruit")).toHaveAttribute("for", "fruit-button"));
  });

  it("focuses the trigger when the label is clicked, without opening the list", async () => {
    // A native select does the same: the label forwards its click to the button, and the select
    // cancels that, so only focus moves.
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { unmount } = render(<FieldExample select={{ onOpenChange }} />);
    await user.click(screen.getByText("Fruit"));
    expect(trigger()).toHaveFocus();
    expect(listbox()).toBeNull();
    expect(onOpenChange).not.toHaveBeenCalled();
    unmount();

    render(<Example onOpenChange={onOpenChange} />);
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
    render(<FieldExample />);
    await user.click(trigger());
    await user.click(item("Cherry"));
    expect(new FormData(screen.getByRole("form") as HTMLFormElement).getAll("fruit")).toEqual([
      "cherry",
    ]);
  });

  it("has no axe violations closed and open", async () => {
    const user = userEvent.setup();
    const { container } = render(<FieldExample invalid />);
    await expectNoAxeViolations(container);
    await user.click(trigger());
    await expectNoAxeViolations(document.body);
  });

  it("does not re-render the field's parts when the select opens", async () => {
    const user = userEvent.setup();
    const onRender = vi.fn();
    render(
      <FieldRoot>
        <FieldLabel render={(props) => (onRender(), (<label {...props} />))}>Fruit</FieldLabel>
        <Example label={null} triggerProps={{ "aria-label": "Fruit" }} />
      </FieldRoot>,
    );
    onRender.mockClear();
    await user.click(trigger());
    expect(onRender).not.toHaveBeenCalled();
  });
});

describe("Select inside a dialog", () => {
  function InDialog({ onValueChange }: { onValueChange?: (value: string) => void }) {
    return (
      <DialogRoot>
        <DialogTrigger>Edit</DialogTrigger>
        <DialogPortal>
          <DialogContent aria-label="Profile">
            <Example onValueChange={onValueChange} />
          </DialogContent>
        </DialogPortal>
      </DialogRoot>
    );
  }

  it("closes the list first on Escape, then the dialog on the next", async () => {
    const user = userEvent.setup();
    render(<InDialog />);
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
    render(<InDialog onValueChange={onValueChange} />);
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
    render(<InDialog />);
    await user.click(screen.getByText("Edit"));
    await user.click(trigger());
    expect(screen.getByRole("listbox")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(item("Apple")).toHaveFocus();
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 30));
    });
    expect(item("Apple")).toHaveFocus();
  });

  it("returns focus to the trigger inside the dialog after a choice", async () => {
    const user = userEvent.setup();
    render(<InDialog />);
    await user.click(screen.getByText("Edit"));
    await user.click(trigger());
    await user.click(item("Cherry"));
    expect(trigger()).toHaveFocus();
    expect(screen.getByRole("dialog", { name: "Profile" }).contains(trigger())).toBe(true);
  });
});
