import userEvent from "@testing-library/user-event";
import { createSSRApp, defineComponent, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getButton,
  getByRole,
  renderInto,
  renderTree,
  settle,
  unmountAll,
} from "../dropdown-menu/__fixtures__/queries.js";
import { Example, hiddenInput, hiddenInputs, input } from "./__fixtures__/example.js";

/** A form that records what it would submit. Attributes go to the combobox. */
const FormExample = defineComponent({
  name: "ComboboxFormExample",
  inheritAttrs: false,
  props: { onSubmit: Function },
  setup(props, { attrs }) {
    return () =>
      h(
        "form",
        {
          "aria-label": "Order",
          onSubmit: (event: Event) => {
            event.preventDefault();
            props.onSubmit?.();
          },
        },
        [h(Example, { name: "fruit", ...attrs }), h("button", { type: "reset" }, "Reset")],
      );
  },
});

const form = () => document.querySelector("form") as HTMLFormElement;
const submitted = () => new FormData(form()).getAll("fruit");
const item = (name: string) => getByRole("option", { name });
const part = (slot: string) =>
  document.querySelector<HTMLElement>(`[data-scope="combobox"][data-slot="${slot}"]`)!;
const trigger = () => part("trigger");

afterEach(() => {
  unmountAll();
  vi.restoreAllMocks();
});

describe("Combobox form participation", () => {
  it("renders the hidden input with the name, the value, and nothing a user could reach", async () => {
    await renderInto(FormExample, { defaultValue: ["cherry"] });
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
    await renderInto(FormExample);
    await user.type(input(), "pl");
    expect(input()).not.toHaveAttribute("name");
    expect(submitted()).toEqual([""]);
  });

  it("submits the value under its name", async () => {
    const user = userEvent.setup();
    await renderInto(FormExample);
    expect(submitted()).toEqual([""]);
    await user.click(trigger());
    await user.click(item("Cherry"));
    expect(submitted()).toEqual(["cherry"]);
  });

  it("submits the default value, and the value of a controlled combobox", async () => {
    const { unmount } = await renderInto(FormExample, { defaultValue: ["plum"] });
    expect(submitted()).toEqual(["plum"]);
    unmount();
    document.body.innerHTML = "";
    await renderInto(FormExample, { value: ["apple"] });
    expect(submitted()).toEqual(["apple"]);
  });

  it("submits nothing without a name", async () => {
    await renderTree(() =>
      h("form", { "aria-label": "Order" }, h(Example, { defaultValue: ["apple"] })),
    );
    expect(submitted()).toEqual([]);
  });

  it("submits one entry per selected value under the name with multiple", async () => {
    const user = userEvent.setup();
    await renderInto(FormExample, { multiple: true });
    expect(submitted()).toEqual([]);
    await user.click(trigger());
    await user.click(item("Cherry"));
    await user.click(item("Apple"));
    expect(submitted()).toEqual(["cherry", "apple"]);
    await user.click(item("Cherry"));
    expect(submitted()).toEqual(["apple"]);
  });

  it("gives the main hidden input of a multiple combobox no name, and one named input per value", async () => {
    await renderInto(FormExample, { multiple: true, defaultValue: ["apple", "cherry"] });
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
    await renderTree(() => [
      h("form", { id: "order", "aria-label": "Order" }),
      h(Example, { name: "fruit", form: "order", multiple: true, defaultValue: ["apple"] }),
    ]);
    for (const element of hiddenInputs()) expect(element).toHaveAttribute("form", "order");
    await user.click(trigger());
    await user.click(item("Plum"));
    const order = document.querySelector("#order") as HTMLFormElement;
    expect(new FormData(order).getAll("fruit")).toEqual(["apple", "plum"]);
  });

  it("restarts the form lookup when the form prop changes", async () => {
    const user = userEvent.setup();
    const formId = ref("one");
    await renderTree(() => [
      h("form", { id: "one", "aria-label": "One" }),
      h("form", { id: "two", "aria-label": "Two" }),
      h(Example, { name: "fruit", form: formId.value, defaultValue: ["apple"] }),
    ]);
    formId.value = "two";
    await settle();
    expect(hiddenInput().form?.id).toBe("two");
    await user.click(trigger());
    await user.click(item("Plum"));
    const two = document.querySelector("#two") as HTMLFormElement;
    expect(new FormData(two).getAll("fruit")).toEqual(["plum"]);
  });

  it("leaves the value out of the form while disabled", async () => {
    const { unmount } = await renderInto(FormExample, { defaultValue: ["apple"], disabled: true });
    expect(submitted()).toEqual([]);
    unmount();
    document.body.innerHTML = "";
    await renderInto(FormExample, {
      multiple: true,
      defaultValue: ["apple", "plum"],
      disabled: true,
    });
    expect(submitted()).toEqual([]);
  });

  it("submits the value while read-only", async () => {
    await renderInto(FormExample, { defaultValue: ["apple"], readOnly: true });
    expect(submitted()).toEqual(["apple"]);
  });

  describe("reset", () => {
    it("restores the default value and its text, and reports both", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const onInputValueChange = vi.fn();
      await renderInto(FormExample, {
        defaultValue: ["apple"],
        onValueChange,
        onInputValueChange,
      });
      await user.click(trigger());
      await user.click(item("Plum"));
      expect(submitted()).toEqual(["plum"]);
      expect(input()).toHaveValue("Plum");
      onValueChange.mockClear();
      onInputValueChange.mockClear();
      await user.click(getButton("Reset"));
      await vi.waitFor(() => expect(hiddenInput()).toHaveValue("apple"));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["apple"]);
      expect(onInputValueChange).toHaveBeenCalledExactlyOnceWith("Apple");
      expect(input()).toHaveValue("Apple");
    });

    it("restores a combobox without a default to nothing selected and no text", async () => {
      const user = userEvent.setup();
      await renderInto(FormExample);
      await user.click(trigger());
      await user.click(item("Plum"));
      await user.click(getButton("Reset"));
      await vi.waitFor(() => expect(hiddenInput()).toHaveValue(""));
      expect(input()).toHaveValue("");
    });

    it("throws away text the user typed without choosing", async () => {
      const user = userEvent.setup();
      await renderInto(FormExample, { defaultValue: ["apple"] });
      await user.type(input(), "xyz", { initialSelectionStart: 5, initialSelectionEnd: 5 });
      await user.click(getButton("Reset"));
      await vi.waitFor(() => expect(input()).toHaveValue("Apple"));
    });

    it("restores every default value of a multiple combobox", async () => {
      const user = userEvent.setup();
      await renderInto(FormExample, { multiple: true, defaultValue: ["apple", "cherry"] });
      await user.click(trigger());
      await user.click(item("Apple"));
      await user.click(item("Plum"));
      expect(submitted()).toEqual(["cherry", "plum"]);
      await user.click(getButton("Reset"));
      await vi.waitFor(() => expect(submitted()).toEqual(["apple", "cherry"]));
    });

    it("keeps the value of a hidden input that stays mounted across a form reset", async () => {
      const user = userEvent.setup();
      await renderInto(FormExample, { multiple: true, defaultValue: ["apple", "cherry"] });
      const cherry = () => hiddenInputs().find((element) => element.value === "cherry")!;
      const kept = cherry();
      // A reset that changes no state renders nothing, so nothing could write the value back.
      await user.click(getButton("Reset"));
      await settle();
      expect(submitted()).toEqual(["apple", "cherry"]);
      await user.click(trigger());
      await user.click(item("Apple"));
      await user.click(item("Plum"));
      expect(submitted()).toEqual(["cherry", "plum"]);
      await user.click(getButton("Reset"));
      await vi.waitFor(() => expect(submitted()).toEqual(["apple", "cherry"]));
      // The input of a value that was selected before and after is the same element.
      expect(cherry()).toBe(kept);
      expect(kept.getAttribute("value")).toBe("cherry");
    });

    it("keeps the value a controlled parent holds when the form resets", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const { wrapper } = await renderInto(FormExample, { value: ["apple"], onValueChange });
      await wrapper.setProps({ value: ["plum"], onValueChange });
      await settle();
      await user.click(getButton("Reset"));
      // The reset asks for the value the combobox started with; the parent keeps its own.
      await vi.waitFor(() => expect(onValueChange).toHaveBeenCalledWith(["apple"]));
      await vi.waitFor(() => expect(hiddenInput()).toHaveValue("plum"));
      // The text agrees with the value the parent kept.
      expect(input()).toHaveValue("Plum");
    });
  });

  describe("change events", () => {
    it("fires a native change event on the form when the user chooses", async () => {
      const user = userEvent.setup();
      await renderInto(FormExample);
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
      await renderInto(FormExample, { multiple: true });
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
      await renderInto(FormExample);
      const onChange = vi.fn();
      form().addEventListener("change", onChange);
      await user.type(input(), "pl");
      // The input's own `change` fires only when it commits; the form hears the hidden input.
      expect(onChange).not.toHaveBeenCalledWith(expect.objectContaining({ target: hiddenInput() }));
    });

    it("does not fire change events for controlled or reset changes", async () => {
      const user = userEvent.setup();
      const { wrapper } = await renderInto(FormExample, { value: ["apple"] });
      const onChange = vi.fn();
      form().addEventListener("change", onChange);
      await wrapper.setProps({ value: ["plum"] });
      await user.click(getButton("Reset"));
      await vi.waitFor(() => expect(hiddenInput()).toHaveValue("plum"));
      expect(onChange).not.toHaveBeenCalled();
    });

    it("fires a native change event when the user clears a single selection", async () => {
      const user = userEvent.setup();
      await renderInto(FormExample, { defaultValue: ["apple"] });
      const changes: string[] = [];
      form().addEventListener("change", (event) => {
        changes.push((event.target as HTMLInputElement).value);
      });
      await user.click(part("clear"));
      expect(changes).toEqual([""]);
    });
  });

  describe("hiddenInputProps", () => {
    it("reports a choice to the onChange of hiddenInputProps and keeps its other props", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn((event: Event) => (event.target as HTMLInputElement).value);
      const inputRef = vi.fn();
      await renderInto(FormExample, {
        inputProps: {
          hiddenInputProps: { onChange, ref: inputRef, "data-testid": "native" },
        },
      });
      expect(inputRef).toHaveBeenCalledWith(hiddenInput());
      expect(document.querySelector('[data-testid="native"]')).toBe(hiddenInput());
      await user.click(trigger());
      await user.click(item("Cherry"));
      expect(onChange.mock.results.map((result) => result.value)).toEqual(["cherry"]);
    });

    it("extends the styles of the hidden input with a style string of hiddenInputProps", async () => {
      await renderInto(FormExample, {
        inputProps: { hiddenInputProps: { style: "opacity: 0.5" } },
      });
      expect(hiddenInput().style.position).toBe("absolute");
      expect(hiddenInput().style.opacity).toBe("0.5");
    });

    it("does not report a controlled parent's own changes to hiddenInputProps", async () => {
      const onChange = vi.fn();
      const { wrapper } = await renderInto(FormExample, {
        value: ["apple"],
        inputProps: { hiddenInputProps: { onChange } },
      });
      await wrapper.setProps({ value: ["plum"] });
      await vi.waitFor(() => expect(hiddenInput()).toHaveValue("plum"));
      expect(onChange).not.toHaveBeenCalled();
    });

    it("puts a value the parent refuses back on the hidden input after reporting it", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      await renderInto(FormExample, {
        value: ["apple"],
        inputProps: { hiddenInputProps: { onChange } },
      });
      await user.click(trigger());
      await user.click(item("Cherry"));
      await settle();
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(hiddenInput()).toHaveValue("apple");
    });
  });

  describe("validation", () => {
    it("fails native validation while required and empty, and passes once chosen", async () => {
      const user = userEvent.setup();
      await renderInto(FormExample, { required: true });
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
      await renderInto(FormExample, { required: true });
      await user.type(input(), "cherry");
      expect(form().checkValidity()).toBe(false);
    });

    it("fails while a multiple combobox has no value, and passes with one", async () => {
      const user = userEvent.setup();
      await renderInto(FormExample, { required: true, multiple: true });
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
      await renderInto(FormExample, { required: true, onSubmit });
      hiddenInput().addEventListener("invalid", invalid);
      form().requestSubmit();
      expect(onSubmit).not.toHaveBeenCalled();
      expect(invalid).toHaveBeenCalledTimes(1);
    });

    it("moves focus to the visible input when validation focuses the hidden input", async () => {
      await renderInto(FormExample, { required: true });
      hiddenInput().focus();
      expect(input()).toHaveFocus();
    });

    it("submits once a value is chosen", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      await renderInto(FormExample, { required: true, onSubmit });
      await user.click(trigger());
      await user.click(item("Plum"));
      form().requestSubmit();
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    it("clears the validity when the user clears the selection again", async () => {
      const user = userEvent.setup();
      await renderInto(FormExample, { required: true, defaultValue: ["apple"] });
      expect(form().checkValidity()).toBe(true);
      await user.click(part("clear"));
      expect(form().checkValidity()).toBe(false);
    });
  });

  it("submits, validates, and resets the same after an earlier mount and unmount", async () => {
    const user = userEvent.setup();
    const earlier = await renderInto(FormExample, { required: true, defaultValue: ["apple"] });
    earlier.unmount();
    document.body.innerHTML = "";
    await renderInto(FormExample, { required: true, defaultValue: ["apple"] });
    expect(form().checkValidity()).toBe(true);
    await user.click(trigger());
    await user.click(item("Plum"));
    expect(submitted()).toEqual(["plum"]);
    await user.click(getButton("Reset"));
    await vi.waitFor(() => expect(submitted()).toEqual(["apple"]));
    expect(input()).toHaveValue("Apple");
  });

  it("keeps a form value in step with a controlled combobox that follows its own state", async () => {
    const user = userEvent.setup();
    const current = ref(["apple"]);
    await renderTree(() =>
      h(FormExample, {
        value: current.value,
        "onUpdate:value": (next: string[]) => (current.value = next),
      }),
    );
    await user.click(trigger());
    await user.click(item("Plum"));
    await settle();
    expect(current.value).toEqual(["plum"]);
    expect(submitted()).toEqual(["plum"]);
  });

  describe("server rendering", () => {
    it("renders the initial value into the server-rendered hidden inputs", async () => {
      // Before hydration (or without JavaScript) the form submits from the static markup.
      const container = document.createElement("div");
      container.innerHTML = await renderToString(
        createSSRApp(FormExample, { defaultValue: ["cherry"] }),
      );
      document.body.append(container);
      expect(submitted()).toEqual(["cherry"]);
      expect(hiddenInput()).toHaveValue("cherry");
      expect(input()).toHaveValue("Cherry");
    });

    it("renders one hidden input per value into the server-rendered markup with multiple", async () => {
      const container = document.createElement("div");
      container.innerHTML = await renderToString(
        createSSRApp(FormExample, { multiple: true, defaultValue: ["apple", "plum"] }),
      );
      document.body.append(container);
      expect(submitted()).toEqual(["apple", "plum"]);
    });

    it("hydrates server markup without mismatch warnings and keeps working", async () => {
      const user = userEvent.setup();
      const props = { id: "fruit", defaultValue: ["apple"], required: true };
      const container = document.createElement("div");
      container.innerHTML = await renderToString(createSSRApp(FormExample, props));
      document.body.append(container);
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      const app = createSSRApp(FormExample, props);
      app.mount(container);
      await nextTick();
      await settle();
      expect(warn).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
      expect(submitted()).toEqual(["apple"]);
      await user.click(trigger());
      await user.click(item("Plum"));
      expect(submitted()).toEqual(["plum"]);
      expect(hiddenInput()).toHaveValue("plum");
      // The form reset restores the value the server rendered.
      await user.click(getButton("Reset"));
      await vi.waitFor(() => expect(hiddenInput()).toHaveValue("apple"));
      expect(input()).toHaveValue("Apple");
      expect(form().checkValidity()).toBe(true);
      app.unmount();
    });
  });
});
