import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode, useState, type ChangeEvent } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  Example,
  hiddenInput,
  hiddenInputs,
  input,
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
const trigger = () =>
  document.querySelector<HTMLElement>('[data-scope="combobox"][data-slot="trigger"]')!;

describe("Combobox form participation", () => {
  it("renders the hidden input with the name, the value, and nothing a user could reach", () => {
    render(<FormExample defaultValue={["cherry"]} />);
    const hidden = hiddenInput();
    expect(hidden).toHaveAttribute("type", "text");
    expect(hidden).toHaveAttribute("name", "fruit");
    expect(hidden).toHaveValue("cherry");
    expect(hidden).toHaveAttribute("aria-hidden", "true");
    expect(hidden).toHaveAttribute("tabindex", "-1");
    expect(hidden.style.position).toBe("absolute");
  });

  it("never gives the visible input a name, so the text is not submitted", async () => {
    const user = userEvent.setup();
    render(<FormExample />);
    await user.type(input(), "pl");
    expect(input()).not.toHaveAttribute("name");
    expect(submitted()).toEqual([""]);
  });

  it("submits the value under its name", async () => {
    const user = userEvent.setup();
    render(<FormExample />);
    expect(submitted()).toEqual([""]);
    await user.click(trigger());
    await user.click(item("Cherry"));
    expect(submitted()).toEqual(["cherry"]);
  });

  it("submits the default value, and the value of a controlled combobox", () => {
    const { unmount } = render(<FormExample defaultValue={["plum"]} />);
    expect(submitted()).toEqual(["plum"]);
    unmount();
    render(<FormExample value={["apple"]} />);
    expect(submitted()).toEqual(["apple"]);
  });

  it("submits nothing without a name", () => {
    render(
      <form aria-label="Order">
        <Example defaultValue={["apple"]} />
      </form>,
    );
    expect(submitted()).toEqual([]);
  });

  it("submits one entry per selected value under the name with multiple", async () => {
    const user = userEvent.setup();
    render(<FormExample multiple />);
    expect(submitted()).toEqual([]);
    await user.click(trigger());
    await user.click(item("Cherry"));
    await user.click(item("Apple"));
    expect(submitted()).toEqual(["cherry", "apple"]);
    await user.click(item("Cherry"));
    expect(submitted()).toEqual(["apple"]);
  });

  it("gives the main hidden input of a multiple combobox no name, and one named input per value", () => {
    render(<FormExample multiple defaultValue={["apple", "cherry"]} />);
    const [main, ...named] = hiddenInputs();
    expect(main).not.toHaveAttribute("name");
    expect(named.map((element) => element.getAttribute("name"))).toEqual(["fruit", "fruit"]);
    expect(named.map((element) => element.value)).toEqual(["apple", "cherry"]);
    for (const element of named) {
      expect(element).toHaveAttribute("aria-hidden", "true");
      expect(element).toHaveAttribute("tabindex", "-1");
      expect(element).toHaveAttribute("readonly");
      expect(element).not.toHaveAttribute("id");
    }
  });

  it("joins a form by id through the form prop", async () => {
    const user = userEvent.setup();
    render(
      <>
        <form id="order" aria-label="Order" />
        <Example name="fruit" form="order" multiple defaultValue={["apple"]} />
      </>,
    );
    for (const element of hiddenInputs()) expect(element).toHaveAttribute("form", "order");
    await user.click(trigger());
    await user.click(item("Plum"));
    expect(new FormData(form()).getAll("fruit")).toEqual(["apple", "plum"]);
  });

  it("restarts the form lookup when the form prop changes", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <>
        <form id="one" aria-label="One" />
        <form id="two" aria-label="Two" />
        <Example name="fruit" form="one" defaultValue={["apple"]} />
      </>,
    );
    rerender(
      <>
        <form id="one" aria-label="One" />
        <form id="two" aria-label="Two" />
        <Example name="fruit" form="two" defaultValue={["apple"]} />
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
    const { unmount } = render(<FormExample defaultValue={["apple"]} disabled />);
    expect(submitted()).toEqual([]);
    unmount();
    render(<FormExample multiple defaultValue={["apple", "plum"]} disabled />);
    expect(submitted()).toEqual([]);
  });

  it("submits the value while read-only", () => {
    render(<FormExample defaultValue={["apple"]} readOnly />);
    expect(submitted()).toEqual(["apple"]);
  });

  describe("reset", () => {
    it("restores the default value and its text, and reports both", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const onInputValueChange = vi.fn();
      render(
        <FormExample
          defaultValue={["apple"]}
          onValueChange={onValueChange}
          onInputValueChange={onInputValueChange}
        />,
      );
      await user.click(trigger());
      await user.click(item("Plum"));
      expect(submitted()).toEqual(["plum"]);
      expect(input()).toHaveValue("Plum");
      onValueChange.mockClear();
      onInputValueChange.mockClear();
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await waitFor(() => expect(hiddenInput()).toHaveValue("apple"));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["apple"]);
      expect(onInputValueChange).toHaveBeenCalledExactlyOnceWith("Apple");
      expect(input()).toHaveValue("Apple");
    });

    it("restores a combobox without a default to nothing selected and no text", async () => {
      const user = userEvent.setup();
      render(<FormExample />);
      await user.click(trigger());
      await user.click(item("Plum"));
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await waitFor(() => expect(hiddenInput()).toHaveValue(""));
      expect(input()).toHaveValue("");
    });

    it("throws away text the user typed without choosing", async () => {
      const user = userEvent.setup();
      render(<FormExample defaultValue={["apple"]} />);
      await user.type(input(), "xyz", { initialSelectionStart: 5, initialSelectionEnd: 5 });
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await waitFor(() => expect(input()).toHaveValue("Apple"));
    });

    it("restores every default value of a multiple combobox", async () => {
      const user = userEvent.setup();
      render(<FormExample multiple defaultValue={["apple", "cherry"]} />);
      await user.click(trigger());
      await user.click(item("Apple"));
      await user.click(item("Plum"));
      expect(submitted()).toEqual(["cherry", "plum"]);
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await waitFor(() => expect(submitted()).toEqual(["apple", "cherry"]));
    });

    it("keeps the value of a hidden input that stays mounted across a form reset", async () => {
      const user = userEvent.setup();
      render(<FormExample multiple defaultValue={["apple", "cherry"]} />);
      const cherry = () => hiddenInputs().find((element) => element.value === "cherry")!;
      const kept = cherry();
      // A reset that changes no state renders nothing, so nothing could write the value back.
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await act(async () => {});
      expect(submitted()).toEqual(["apple", "cherry"]);
      await user.click(trigger());
      await user.click(item("Apple"));
      await user.click(item("Plum"));
      expect(submitted()).toEqual(["cherry", "plum"]);
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await waitFor(() => expect(submitted()).toEqual(["apple", "cherry"]));
      // The input of a value that was selected before and after is the same element.
      expect(cherry()).toBe(kept);
      expect(kept.getAttribute("value")).toBe("cherry");
    });

    it("keeps the value a controlled parent holds when the form resets", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const { rerender } = render(<FormExample value={["apple"]} onValueChange={onValueChange} />);
      await act(async () =>
        rerender(<FormExample value={["plum"]} onValueChange={onValueChange} />),
      );
      await user.click(screen.getByRole("button", { name: "Reset" }));
      // The reset asks for the value the combobox started with; the parent keeps its own.
      await waitFor(() => expect(onValueChange).toHaveBeenCalledWith(["apple"]));
      await waitFor(() => expect(hiddenInput()).toHaveValue("plum"));
      // The text agrees with the value the parent kept.
      expect(input()).toHaveValue("Plum");
    });
  });

  describe("change events", () => {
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

    it("fires a native change event for every toggle of a multiple combobox", async () => {
      const user = userEvent.setup();
      render(<FormExample multiple />);
      const changes: string[] = [];
      form().addEventListener("change", (event) => {
        changes.push((event.target as HTMLInputElement).value);
      });
      await user.click(trigger());
      await user.click(item("Cherry"));
      await user.click(item("Apple"));
      await user.click(item("Cherry"));
      expect(changes).toEqual(["cherry", "cherry,apple", "apple"]);
    });

    it("does not fire change events for what the user types", async () => {
      const user = userEvent.setup();
      render(<FormExample />);
      const onChange = vi.fn();
      form().addEventListener("change", onChange);
      await user.type(input(), "pl");
      // The input's own `change` fires only when it commits; the form hears the hidden input.
      expect(onChange).not.toHaveBeenCalledWith(expect.objectContaining({ target: hiddenInput() }));
    });

    it("does not fire change events for controlled or reset changes", async () => {
      const user = userEvent.setup();
      const { rerender } = render(<FormExample value={["apple"]} />);
      const onChange = vi.fn();
      form().addEventListener("change", onChange);
      rerender(<FormExample value={["plum"]} />);
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await waitFor(() => expect(hiddenInput()).toHaveValue("plum"));
      expect(onChange).not.toHaveBeenCalled();
    });

    it("fires a native change event when the user clears a single selection", async () => {
      const user = userEvent.setup();
      render(<FormExample defaultValue={["apple"]} />);
      const changes: string[] = [];
      form().addEventListener("change", (event) => {
        changes.push((event.target as HTMLInputElement).value);
      });
      await user.click(screen.getByRole("button", { name: "Clear" }));
      expect(changes).toEqual([""]);
    });
  });

  describe("hiddenInputProps", () => {
    it("reports a choice to the onChange of hiddenInputProps and keeps its other props", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn((event: ChangeEvent<HTMLInputElement>) => event.target.value);
      const ref = vi.fn();
      render(
        <FormExample
          inputProps={{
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
        <FormExample value={["apple"]} inputProps={{ hiddenInputProps: { onChange } }} />,
      );
      rerender(<FormExample value={["plum"]} inputProps={{ hiddenInputProps: { onChange } }} />);
      await waitFor(() => expect(hiddenInput()).toHaveValue("plum"));
      expect(onChange).not.toHaveBeenCalled();
    });

    it("puts a value the parent refuses back on the hidden input after reporting it", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<FormExample value={["apple"]} inputProps={{ hiddenInputProps: { onChange } }} />);
      await user.click(trigger());
      await user.click(item("Cherry"));
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(hiddenInput()).toHaveValue("apple");
    });
  });

  describe("validation", () => {
    it("fails native validation while required and empty, and passes once chosen", async () => {
      const user = userEvent.setup();
      render(<FormExample required />);
      expect(input()).toHaveAttribute("aria-required", "true");
      expect(hiddenInput()).toBeRequired();
      // Only the hidden input validates: the text is not the value.
      expect(input()).not.toHaveAttribute("required");
      expect(form().checkValidity()).toBe(false);
      expect(hiddenInput().validity.valueMissing).toBe(true);
      await user.click(trigger());
      await user.click(item("Cherry"));
      expect(form().checkValidity()).toBe(true);
    });

    it("does not count text as a value", async () => {
      const user = userEvent.setup();
      render(<FormExample required />);
      await user.type(input(), "cherry");
      expect(form().checkValidity()).toBe(false);
    });

    it("fails while a multiple combobox has no value, and passes with one", async () => {
      const user = userEvent.setup();
      render(<FormExample required multiple />);
      expect(form().checkValidity()).toBe(false);
      await user.click(trigger());
      await user.click(item("Cherry"));
      expect(form().checkValidity()).toBe(true);
      await user.click(item("Cherry"));
      expect(form().checkValidity()).toBe(false);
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

    it("moves focus to the visible input when validation focuses the hidden input", () => {
      render(<FormExample required />);
      hiddenInput().focus();
      expect(input()).toHaveFocus();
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

    it("clears the validity when the user clears the selection again", async () => {
      const user = userEvent.setup();
      render(<FormExample required defaultValue={["apple"]} />);
      expect(form().checkValidity()).toBe(true);
      await user.click(screen.getByRole("button", { name: "Clear" }));
      expect(form().checkValidity()).toBe(false);
    });
  });

  it("submits, validates, and resets the same in StrictMode, where effects run twice", async () => {
    const user = userEvent.setup();
    render(
      <StrictMode>
        <FormExample required defaultValue={["apple"]} />
      </StrictMode>,
    );
    expect(form().checkValidity()).toBe(true);
    await user.click(trigger());
    await user.click(item("Plum"));
    expect(submitted()).toEqual(["plum"]);
    await user.click(screen.getByRole("button", { name: "Reset" }));
    await waitFor(() => expect(submitted()).toEqual(["apple"]));
    expect(input()).toHaveValue("Apple");
  });

  it("keeps a form value in step with a controlled combobox that follows its own state", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [current, setCurrent] = useState(["apple"]);
      return <FormExample value={current} onValueChange={setCurrent} />;
    }
    render(<Controlled />);
    await user.click(trigger());
    await user.click(item("Plum"));
    expect(submitted()).toEqual(["plum"]);
  });
});
