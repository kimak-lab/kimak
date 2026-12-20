import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type ChangeEvent } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  Example,
  fruitItems,
  hiddenInput,
  trigger,
  type ExampleProps,
} from "./__fixtures__/example.js";

/** A form that records what it would submit. */
function FormExample(props: ExampleProps & { onSubmit?: () => void }) {
  const { onSubmit, ...rootProps } = props;
  return (
    <form
      aria-label="Order"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.();
      }}
    >
      <Example name="fruit" {...rootProps} />
      <button type="reset">Reset</button>
    </form>
  );
}

const form = () => screen.getByRole("form") as HTMLFormElement;
const submitted = () => new FormData(form()).getAll("fruit");
const item = (name: string) => screen.getByRole("option", { name });

describe("Select form participation", () => {
  it("renders the hidden input with the name, the value, and nothing a user could reach", () => {
    render(<FormExample defaultValue="cherry" />);
    const input = hiddenInput();
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveAttribute("name", "fruit");
    expect(input).toHaveValue("cherry");
    expect(input).toHaveAttribute("aria-hidden", "true");
    expect(input).toHaveAttribute("tabindex", "-1");
    expect(input.style.position).toBe("absolute");
  });

  it("submits the value under its name", async () => {
    const user = userEvent.setup();
    render(<FormExample />);
    expect(submitted()).toEqual([""]);
    await user.click(trigger());
    await user.click(item("Cherry"));
    expect(submitted()).toEqual(["cherry"]);
  });

  it("submits the default value, and the value of a controlled select", () => {
    const { unmount } = render(<FormExample defaultValue="plum" />);
    expect(submitted()).toEqual(["plum"]);
    unmount();
    render(<FormExample value="apple" />);
    expect(submitted()).toEqual(["apple"]);
  });

  it("submits nothing without a name", () => {
    render(
      <form aria-label="Order">
        <Example defaultValue="apple" />
      </form>,
    );
    expect(submitted()).toEqual([]);
  });

  it("joins a form by id through the form prop", async () => {
    const user = userEvent.setup();
    render(
      <>
        <form id="order" aria-label="Order" />
        <Example name="fruit" form="order" />
      </>,
    );
    expect(hiddenInput()).toHaveAttribute("form", "order");
    await user.click(trigger());
    await user.click(item("Plum"));
    expect(submitted()).toEqual(["plum"]);
  });

  it("restarts the form lookup when the form prop changes", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <>
        <form id="one" aria-label="One" />
        <form id="two" aria-label="Two" />
        <Example name="fruit" form="one" defaultValue="apple" />
      </>,
    );
    rerender(
      <>
        <form id="one" aria-label="One" />
        <form id="two" aria-label="Two" />
        <Example name="fruit" form="two" defaultValue="apple" />
      </>,
    );
    expect(hiddenInput().form?.id).toBe("two");
    await user.click(trigger());
    await user.click(item("Plum"));
    expect(
      new FormData(screen.getByRole("form", { name: "Two" }) as HTMLFormElement).getAll("fruit"),
    ).toEqual(["plum"]);
  });

  it("leaves the value out of the form while disabled", () => {
    render(<FormExample defaultValue="apple" disabled />);
    expect(submitted()).toEqual([]);
  });

  it("submits the value while read-only", () => {
    render(<FormExample defaultValue="apple" readOnly />);
    expect(submitted()).toEqual(["apple"]);
  });

  it("restores the default value and reports it when the form resets", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<FormExample defaultValue="apple" items={fruitItems} onValueChange={onValueChange} />);
    await user.click(trigger());
    await user.click(item("Plum"));
    expect(submitted()).toEqual(["plum"]);
    onValueChange.mockClear();
    await user.click(screen.getByRole("button", { name: "Reset" }));
    await waitFor(() => expect(hiddenInput()).toHaveValue("apple"));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("apple");
    expect(document.querySelector('[data-slot="value"]')).toHaveTextContent("Apple");
  });

  it("restores a select without a default to nothing selected on reset", async () => {
    const user = userEvent.setup();
    render(<FormExample items={fruitItems} />);
    await user.click(trigger());
    await user.click(item("Plum"));
    await user.click(screen.getByRole("button", { name: "Reset" }));
    await waitFor(() => expect(hiddenInput()).toHaveValue(""));
    expect(trigger()).toHaveAttribute("data-placeholder", "");
  });

  it("keeps the value a controlled parent holds when the form resets", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(<FormExample value="apple" onValueChange={onValueChange} />);
    await act(async () => rerender(<FormExample value="plum" onValueChange={onValueChange} />));
    await user.click(screen.getByRole("button", { name: "Reset" }));
    // The reset asks for the value the select started with; the parent keeps its own.
    await waitFor(() => expect(onValueChange).toHaveBeenCalledWith("apple"));
    await waitFor(() => expect(hiddenInput()).toHaveValue("plum"));
  });

  it("fires a native change event on the form when the user chooses", async () => {
    const user = userEvent.setup();
    render(<FormExample />);
    const changes: string[] = [];
    form().addEventListener("change", (event) => {
      changes.push((event.target as HTMLInputElement).value);
    });
    await user.click(trigger());
    await user.click(item("Cherry"));
    await user.click(trigger());
    await user.click(item("Plum"));
    expect(changes).toEqual(["cherry", "plum"]);
  });

  it("does not fire change events for controlled or reset changes", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<FormExample value="apple" />);
    const onChange = vi.fn();
    form().addEventListener("change", onChange);
    rerender(<FormExample value="plum" />);
    await user.click(screen.getByRole("button", { name: "Reset" }));
    await waitFor(() => expect(hiddenInput()).toHaveValue("plum"));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("reports a choice to the onChange of hiddenInputProps and keeps its other props", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn((event: ChangeEvent<HTMLInputElement>) => event.target.value);
    const ref = vi.fn();
    render(
      <FormExample
        triggerProps={{
          hiddenInputProps: { onChange, ref, ...{ "data-testid": "native" } },
        }}
      />,
    );
    expect(ref).toHaveBeenCalledWith(hiddenInput());
    expect(screen.getByTestId("native")).toBe(hiddenInput());
    await user.click(trigger());
    await user.click(item("Cherry"));
    expect(onChange.mock.results.map((result) => result.value)).toEqual(["cherry"]);
  });

  it("does not report a controlled parent's own changes to hiddenInputProps", async () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <FormExample value="apple" triggerProps={{ hiddenInputProps: { onChange } }} />,
    );
    rerender(<FormExample value="plum" triggerProps={{ hiddenInputProps: { onChange } }} />);
    await waitFor(() => expect(hiddenInput()).toHaveValue("plum"));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("puts a value the parent refuses back on the hidden input after reporting it", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<FormExample value="apple" triggerProps={{ hiddenInputProps: { onChange } }} />);
    await user.click(trigger());
    await user.click(item("Cherry"));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(hiddenInput()).toHaveValue("apple");
  });

  it("accepts a value that a browser fills into the hidden input, by value or by label", async () => {
    const onValueChange = vi.fn();
    render(<FormExample items={fruitItems} onValueChange={onValueChange} />);
    const input = hiddenInput();
    // What an autofill does: write the value, then dispatch input and change.
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    set.call(input, "Cherry");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await waitFor(() => expect(onValueChange).toHaveBeenCalledWith("cherry"));
    set.call(input, "not a fruit");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await waitFor(() => expect(input).toHaveValue("cherry"));
  });

  describe("validation", () => {
    it("fails native validation while required and empty, and passes once chosen", async () => {
      const user = userEvent.setup();
      render(<FormExample required />);
      expect(trigger()).toHaveAttribute("aria-required", "true");
      expect(hiddenInput()).toBeRequired();
      expect(form().checkValidity()).toBe(false);
      expect(hiddenInput().validity.valueMissing).toBe(true);
      await user.click(trigger());
      await user.click(item("Cherry"));
      expect(form().checkValidity()).toBe(true);
    });

    it("blocks the submission while required and empty", async () => {
      const onSubmit = vi.fn();
      const invalid = vi.fn();
      render(<FormExample required onSubmit={onSubmit} />);
      hiddenInput().addEventListener("invalid", invalid);
      form().requestSubmit();
      expect(onSubmit).not.toHaveBeenCalled();
      expect(invalid).toHaveBeenCalledTimes(1);
    });

    it("moves focus to the trigger when validation focuses the hidden input", () => {
      render(<FormExample required />);
      hiddenInput().focus();
      expect(trigger()).toHaveFocus();
    });

    it("submits once a value is chosen", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      render(<FormExample required onSubmit={onSubmit} />);
      await user.click(trigger());
      await user.click(item("Plum"));
      form().requestSubmit();
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
  });

  it("keeps a form value in step with a controlled select that follows its own state", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [current, setCurrent] = useState("apple");
      return <FormExample value={current} onValueChange={setCurrent} />;
    }
    render(<Controlled />);
    await user.click(trigger());
    await user.click(item("Plum"));
    expect(submitted()).toEqual(["plum"]);
  });
});
