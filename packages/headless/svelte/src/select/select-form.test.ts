import { fireEvent, render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import FormExample from "./__fixtures__/form-example.svelte";
import FormIdExample from "./__fixtures__/form-id-example.svelte";
import { fruitItems, hiddenInput, settle, trigger } from "./__fixtures__/helpers.js";
import KeptValueExample from "./__fixtures__/kept-value-example.svelte";

const form = () => screen.getByRole("form") as HTMLFormElement;
const submitted = () => new FormData(form()).getAll("fruit");
const item = (name: string) => screen.getByRole("option", { name });

describe("Select form participation", () => {
  it("renders the hidden input with the name, the value, and nothing a user could reach", () => {
    render(FormExample, { defaultValue: "cherry" });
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
    render(FormExample);
    expect(submitted()).toEqual([""]);
    await user.click(trigger());
    await user.click(item("Cherry"));
    expect(submitted()).toEqual(["cherry"]);
  });

  it("submits the default value, and the value of a controlled select", () => {
    const { unmount } = render(FormExample, { defaultValue: "plum" });
    expect(submitted()).toEqual(["plum"]);
    unmount();
    render(FormExample, { value: "apple" });
    expect(submitted()).toEqual(["apple"]);
  });

  it("submits nothing without a name", () => {
    render(FormExample, { defaultValue: "apple", name: undefined });
    expect(hiddenInput()).not.toHaveAttribute("name");
    expect(submitted()).toEqual([]);
  });

  it("passes the autoComplete hint to the hidden input", () => {
    render(FormExample, { autoComplete: "country" });
    expect(hiddenInput()).toHaveAttribute("autocomplete", "country");
  });

  it("joins a form by id through the form prop", async () => {
    const user = userEvent.setup();
    render(FormIdExample);
    expect(hiddenInput()).toHaveAttribute("form", "one");
    await user.click(trigger());
    await user.click(item("Plum"));
    expect(
      new FormData(screen.getByRole("form", { name: "One" }) as HTMLFormElement).getAll("fruit"),
    ).toEqual(["plum"]);
  });

  it("restarts the form lookup when the form prop changes", async () => {
    const user = userEvent.setup();
    const view = render(FormIdExample);
    await settle();
    await view.rerender({ form: "two" });
    await settle();
    expect(hiddenInput().form?.id).toBe("two");
    await user.click(trigger());
    await user.click(item("Plum"));
    expect(
      new FormData(screen.getByRole("form", { name: "Two" }) as HTMLFormElement).getAll("fruit"),
    ).toEqual(["plum"]);
    expect(
      new FormData(screen.getByRole("form", { name: "One" }) as HTMLFormElement).getAll("fruit"),
    ).toEqual([]);
  });

  it("leaves the value out of the form while disabled", () => {
    render(FormExample, { defaultValue: "apple", disabled: true });
    expect(submitted()).toEqual([]);
  });

  it("submits the value while read-only", () => {
    render(FormExample, { defaultValue: "apple", readOnly: true });
    expect(submitted()).toEqual(["apple"]);
  });

  it("restores the default value and reports it when the form resets", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(FormExample, { defaultValue: "apple", items: fruitItems, onValueChange });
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
    render(FormExample, { items: fruitItems });
    await user.click(trigger());
    await user.click(item("Plum"));
    await user.click(screen.getByRole("button", { name: "Reset" }));
    await waitFor(() => expect(hiddenInput()).toHaveValue(""));
    expect(trigger()).toHaveAttribute("data-placeholder", "");
  });

  // The Svelte form of a parent that keeps its own value is a function binding whose getter does
  // not follow the requests: without `bind:` the select keeps its own changes locally.
  it("keeps the value a controlled parent holds when the form resets", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const view = render(KeptValueExample, { inForm: true, kept: "apple", onValueChange });
    await view.rerender({ kept: "plum" });
    await user.click(screen.getByRole("button", { name: "Reset" }));
    // The reset asks for the value the select started with; the parent keeps its own.
    await waitFor(() => expect(onValueChange).toHaveBeenCalledWith("apple"));
    await waitFor(() => expect(hiddenInput()).toHaveValue("plum"));
  });

  it("fires a native change event on the form when the user chooses", async () => {
    const user = userEvent.setup();
    render(FormExample);
    await settle();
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
    // A parent that keeps its own value, as a function binding does.
    const view = render(KeptValueExample, {
      inForm: true,
      kept: "apple",
      onValueChange: () => {},
    });
    await settle();
    const onChange = vi.fn();
    form().addEventListener("change", onChange);
    await view.rerender({ kept: "plum" });
    await user.click(screen.getByRole("button", { name: "Reset" }));
    await waitFor(() => expect(hiddenInput()).toHaveValue("plum"));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("reports a choice to the onChange of hiddenInputProps and keeps its other props", async () => {
    const user = userEvent.setup();
    const onchange = vi.fn((event: Event) => (event.target as HTMLInputElement).value);
    const ref = vi.fn();
    render(FormExample, {
      triggerProps: { hiddenInputProps: { onchange, ref, "data-testid": "native" } },
    });
    expect(ref).toHaveBeenCalledWith(hiddenInput());
    expect(screen.getByTestId("native")).toBe(hiddenInput());
    await user.click(trigger());
    await user.click(item("Cherry"));
    expect(onchange.mock.results.map((result) => result.value)).toEqual(["cherry"]);
  });

  it("does not report a controlled parent's own changes to hiddenInputProps", async () => {
    const onchange = vi.fn();
    const triggerProps = { hiddenInputProps: { onchange } };
    const view = render(FormExample, { value: "apple", triggerProps });
    await settle();
    await view.rerender({ value: "plum", triggerProps });
    await waitFor(() => expect(hiddenInput()).toHaveValue("plum"));
    expect(onchange).not.toHaveBeenCalled();
  });

  it("puts a value the parent refuses back on the hidden input after reporting it", async () => {
    const user = userEvent.setup();
    const onchange = vi.fn();
    render(KeptValueExample, {
      inForm: true,
      onValueChange: () => {},
      triggerProps: { hiddenInputProps: { onchange } },
    });
    await settle();
    await user.click(trigger());
    await user.click(item("Cherry"));
    expect(onchange).toHaveBeenCalledTimes(1);
    expect(hiddenInput()).toHaveValue("apple");
  });

  it("accepts a value that a browser fills into the hidden input, by value or by label", async () => {
    const onValueChange = vi.fn();
    render(FormExample, { items: fruitItems, onValueChange });
    await settle();
    const input = hiddenInput();
    // What an autofill does: write the value, then dispatch input and change.
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    set.call(input, "Cherry");
    await fireEvent(input, new Event("input", { bubbles: true }));
    await waitFor(() => expect(onValueChange).toHaveBeenCalledWith("cherry"));
    set.call(input, "not a fruit");
    await fireEvent(input, new Event("input", { bubbles: true }));
    await waitFor(() => expect(input).toHaveValue("cherry"));
  });

  describe("validation", () => {
    it("fails native validation while required and empty, and passes once chosen", async () => {
      const user = userEvent.setup();
      render(FormExample, { required: true });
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
      render(FormExample, { required: true, onSubmit });
      hiddenInput().addEventListener("invalid", invalid);
      form().requestSubmit();
      expect(onSubmit).not.toHaveBeenCalled();
      expect(invalid).toHaveBeenCalledTimes(1);
    });

    it("moves focus to the trigger when validation focuses the hidden input", async () => {
      render(FormExample, { required: true });
      await settle();
      hiddenInput().focus();
      expect(trigger()).toHaveFocus();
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
  });

  it("keeps a form value in step with a controlled select that follows its own state", async () => {
    const user = userEvent.setup();
    render(FormExample, { value: "apple" });
    await user.click(trigger());
    await user.click(item("Plum"));
    expect(submitted()).toEqual(["plum"]);
  });
});
