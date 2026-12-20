import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { flushSync } from "svelte";
import { describe, expect, it, vi } from "vitest";
import BoundFormExample from "./__fixtures__/bound-form-example.svelte";
import FormByIdExample from "./__fixtures__/form-by-id-example.svelte";
import FormExample from "./__fixtures__/form-example.svelte";
import { hiddenInput, hiddenInputs, input, settle } from "./__fixtures__/helpers.js";
import KeptValueExample from "./__fixtures__/kept-value-example.svelte";

const form = (name = "Order") => screen.getByRole("form", { name }) as HTMLFormElement;
const submitted = () => new FormData(form()).getAll("fruit");
const item = (name: string) => screen.getByRole("option", { name });
const trigger = () =>
  document.querySelector<HTMLElement>('[data-scope="combobox"][data-slot="trigger"]')!;

describe("Combobox form participation", () => {
  it("renders the hidden input with the name, the value, and nothing a user could reach", () => {
    render(FormExample, { defaultValue: ["cherry"] });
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
    render(FormExample);
    await user.type(input(), "pl");
    expect(input()).not.toHaveAttribute("name");
    expect(submitted()).toEqual([""]);
  });

  it("submits the value under its name", async () => {
    const user = userEvent.setup();
    render(FormExample);
    expect(submitted()).toEqual([""]);
    await user.click(trigger());
    await user.click(item("Cherry"));
    expect(submitted()).toEqual(["cherry"]);
  });

  it("submits the default value, and the value of a controlled combobox", () => {
    const { unmount } = render(FormExample, { defaultValue: ["plum"] });
    expect(submitted()).toEqual(["plum"]);
    unmount();
    render(FormExample, { value: ["apple"] });
    expect(submitted()).toEqual(["apple"]);
  });

  it("submits nothing without a name", () => {
    render(FormExample, { name: undefined, defaultValue: ["apple"] });
    expect(submitted()).toEqual([]);
  });

  it("submits one entry per selected value under the name with multiple", async () => {
    const user = userEvent.setup();
    render(FormExample, { multiple: true });
    expect(submitted()).toEqual([]);
    await user.click(trigger());
    await user.click(item("Cherry"));
    await user.click(item("Apple"));
    expect(submitted()).toEqual(["cherry", "apple"]);
    await user.click(item("Cherry"));
    expect(submitted()).toEqual(["apple"]);
  });

  it("gives the main hidden input of a multiple combobox no name, and one named input per value", () => {
    render(FormExample, { multiple: true, defaultValue: ["apple", "cherry"] });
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
    render(FormByIdExample, { form: "order" });
    for (const element of hiddenInputs()) expect(element).toHaveAttribute("form", "order");
    await user.click(trigger());
    await user.click(item("Plum"));
    expect(new FormData(form("order")).getAll("fruit")).toEqual(["apple", "plum"]);
  });

  it("restarts the form lookup when the form prop changes", async () => {
    const user = userEvent.setup();
    const view = render(FormByIdExample, { form: "one", forms: ["one", "two"] });
    await settle();
    await view.rerender({ form: "two" });
    await settle();
    expect(hiddenInput().form?.id).toBe("two");
    await user.click(trigger());
    await user.click(item("Plum"));
    expect(new FormData(form("two")).getAll("fruit")).toEqual(["apple", "plum"]);
  });

  it("leaves the value out of the form while disabled", () => {
    const { unmount } = render(FormExample, { defaultValue: ["apple"], disabled: true });
    expect(submitted()).toEqual([]);
    unmount();
    render(FormExample, { multiple: true, defaultValue: ["apple", "plum"], disabled: true });
    expect(submitted()).toEqual([]);
  });

  it("submits the value while read-only", () => {
    render(FormExample, { defaultValue: ["apple"], readOnly: true });
    expect(submitted()).toEqual(["apple"]);
  });

  describe("reset", () => {
    it("restores the default value and its text, and reports both", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const onInputValueChange = vi.fn();
      render(FormExample, { defaultValue: ["apple"], onValueChange, onInputValueChange });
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
      render(FormExample);
      await user.click(trigger());
      await user.click(item("Plum"));
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await waitFor(() => expect(hiddenInput()).toHaveValue(""));
      expect(input()).toHaveValue("");
    });

    it("throws away text the user typed without choosing", async () => {
      const user = userEvent.setup();
      render(FormExample, { defaultValue: ["apple"] });
      await user.type(input(), "xyz", { initialSelectionStart: 5, initialSelectionEnd: 5 });
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await waitFor(() => expect(input()).toHaveValue("Apple"));
    });

    it("restores every default value of a multiple combobox", async () => {
      const user = userEvent.setup();
      render(FormExample, { multiple: true, defaultValue: ["apple", "cherry"] });
      await user.click(trigger());
      await user.click(item("Apple"));
      await user.click(item("Plum"));
      expect(submitted()).toEqual(["cherry", "plum"]);
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await waitFor(() => expect(submitted()).toEqual(["apple", "cherry"]));
    });

    // The Svelte form of a parent that keeps its state is a function binding whose getter does
    // not change; the parent moves from one value to another through its own prop.
    it("keeps the value a controlled parent holds when the form resets", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const view = render(KeptValueExample, { onValueChange, inForm: true, kept: ["apple"] });
      await settle();
      await view.rerender({ kept: ["plum"] });
      await settle();
      await user.click(screen.getByRole("button", { name: "Reset" }));
      // The reset asks for the value the combobox started with; the parent keeps its own.
      await waitFor(() => expect(onValueChange).toHaveBeenCalledWith(["apple"]));
      await waitFor(() => expect(hiddenInput()).toHaveValue("plum"));
      // The text agrees with the value the parent kept, although the root writes the text back
      // into its bindable after every edit.
      expect(input()).toHaveValue("Plum");
    });
  });

  describe("change events", () => {
    it("fires a native change event on the form when the user chooses", async () => {
      const user = userEvent.setup();
      render(FormExample);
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
      render(FormExample, { multiple: true });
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
      render(FormExample);
      const onChange = vi.fn();
      form().addEventListener("change", onChange);
      await user.type(input(), "pl");
      // The input's own `change` fires only when it commits; the form hears the hidden input.
      expect(onChange).not.toHaveBeenCalledWith(expect.objectContaining({ target: hiddenInput() }));
    });

    it("does not fire change events for controlled or reset changes", async () => {
      const user = userEvent.setup();
      const view = render(KeptValueExample, {
        onValueChange: vi.fn(),
        inForm: true,
        kept: ["apple"],
      });
      await settle();
      const onChange = vi.fn();
      form().addEventListener("change", onChange);
      await view.rerender({ kept: ["plum"] });
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await waitFor(() => expect(hiddenInput()).toHaveValue("plum"));
      expect(onChange).not.toHaveBeenCalled();
    });

    it("fires a native change event when the user clears a single selection", async () => {
      const user = userEvent.setup();
      render(FormExample, { defaultValue: ["apple"] });
      const changes: string[] = [];
      form().addEventListener("change", (event) => {
        changes.push((event.target as HTMLInputElement).value);
      });
      await user.click(screen.getByRole("button", { name: "Clear" }));
      expect(changes).toEqual([""]);
    });
  });

  describe("hiddenInputProps", () => {
    it("reports a choice to the onchange of hiddenInputProps and keeps its other props", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn((event: Event) => (event.target as HTMLInputElement).value);
      const ref = vi.fn();
      render(FormExample, {
        inputProps: { hiddenInputProps: { onchange: onChange, ref, "data-testid": "native" } },
      });
      expect(ref).toHaveBeenCalledWith(hiddenInput());
      expect(screen.getByTestId("native")).toBe(hiddenInput());
      await user.click(trigger());
      await user.click(item("Cherry"));
      expect(onChange.mock.results.map((result) => result.value)).toEqual(["cherry"]);
    });

    it("does not report a controlled parent's own changes to hiddenInputProps", async () => {
      const onChange = vi.fn();
      const view = render(FormExample, {
        value: ["apple"],
        inputProps: { hiddenInputProps: { onchange: onChange } },
      });
      await settle();
      await view.rerender({ value: ["plum"] });
      await waitFor(() => expect(hiddenInput()).toHaveValue("plum"));
      expect(onChange).not.toHaveBeenCalled();
    });

    // The Svelte form of a parent that keeps its state is a function binding whose getter does
    // not change.
    it("puts a value the parent refuses back on the hidden input after reporting it", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(KeptValueExample, {
        onValueChange: vi.fn(),
        inForm: true,
        inputProps: { hiddenInputProps: { onchange: onChange } },
      });
      await user.click(trigger());
      await user.click(item("Cherry"));
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(hiddenInput()).toHaveValue("apple");
    });
  });

  describe("validation", () => {
    it("fails native validation while required and empty, and passes once chosen", async () => {
      const user = userEvent.setup();
      render(FormExample, { required: true });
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
      render(FormExample, { required: true });
      await user.type(input(), "cherry");
      expect(form().checkValidity()).toBe(false);
    });

    it("fails while a multiple combobox has no value, and passes with one", async () => {
      const user = userEvent.setup();
      render(FormExample, { required: true, multiple: true });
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
      render(FormExample, { required: true, onSubmit });
      hiddenInput().addEventListener("invalid", invalid);
      form().requestSubmit();
      expect(onSubmit).not.toHaveBeenCalled();
      expect(invalid).toHaveBeenCalledTimes(1);
    });

    it("moves focus to the visible input when validation focuses the hidden input", async () => {
      render(FormExample, { required: true });
      await settle();
      flushSync(() => hiddenInput().focus());
      expect(input()).toHaveFocus();
    });

    it("submits once a value is chosen", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      render(FormExample, { required: true, onSubmit });
      await user.click(trigger());
      await user.click(item("Plum"));
      form().requestSubmit();
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    it("clears the validity when the user clears the selection again", async () => {
      const user = userEvent.setup();
      render(FormExample, { required: true, defaultValue: ["apple"] });
      expect(form().checkValidity()).toBe(true);
      await user.click(screen.getByRole("button", { name: "Clear" }));
      expect(form().checkValidity()).toBe(false);
    });
  });

  // The Svelte counterpart of the StrictMode test: a combobox that was mounted, unmounted, and
  // mounted again starts its effects twice, and nothing of the first run may stay behind.
  it("submits, validates, and resets the same after it was mounted twice", async () => {
    const user = userEvent.setup();
    const first = render(FormExample, { required: true, defaultValue: ["apple"] });
    await settle();
    first.unmount();
    render(FormExample, { required: true, defaultValue: ["apple"] });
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
    render(BoundFormExample);
    await user.click(trigger());
    await user.click(item("Plum"));
    expect(submitted()).toEqual(["plum"]);
  });
});
