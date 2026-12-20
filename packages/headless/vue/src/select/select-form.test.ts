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
import { Example, fruitItems, hiddenInput, trigger, value } from "./__fixtures__/example.js";

/** A form that records what it would submit. Attributes go to the select. */
const FormExample = defineComponent({
  name: "SelectFormExample",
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

afterEach(() => {
  unmountAll();
  vi.restoreAllMocks();
});

describe("Select form participation", () => {
  it("renders the hidden input with the name, the value, and nothing a user could reach", async () => {
    await renderInto(FormExample, { defaultValue: "cherry" });
    const input = hiddenInput();
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveAttribute("name", "fruit");
    expect(input).toHaveValue("cherry");
    expect(input).toHaveAttribute("aria-hidden", "true");
    expect(input).toHaveAttribute("tabindex", "-1");
    expect(input.style.position).toBe("absolute");
  });

  it("writes autocomplete on the hidden input", async () => {
    await renderInto(FormExample, { autoComplete: "country" });
    expect(hiddenInput()).toHaveAttribute("autocomplete", "country");
    // Server-rendered markup keeps the attribute too: HTML attribute names are case-insensitive.
    const container = document.createElement("div");
    container.innerHTML = await renderToString(
      createSSRApp(FormExample, { autoComplete: "country" }),
    );
    expect(container.querySelector('[data-slot="hiddenInput"]')).toHaveAttribute(
      "autocomplete",
      "country",
    );
  });

  it("submits the value under its name", async () => {
    const user = userEvent.setup();
    await renderInto(FormExample);
    expect(submitted()).toEqual([""]);
    await user.click(trigger());
    await user.click(item("Cherry"));
    expect(submitted()).toEqual(["cherry"]);
  });

  it("submits the default value, and the value of a controlled select", async () => {
    const { unmount } = await renderInto(FormExample, { defaultValue: "plum" });
    expect(submitted()).toEqual(["plum"]);
    unmount();
    await renderInto(FormExample, { value: "apple" });
    expect(submitted()).toEqual(["apple"]);
  });

  it("submits nothing without a name", async () => {
    await renderTree(() =>
      h("form", { "aria-label": "Order" }, h(Example, { defaultValue: "apple" })),
    );
    expect(submitted()).toEqual([]);
  });

  it("joins a form by id through the form prop", async () => {
    const user = userEvent.setup();
    await renderTree(() => [
      h("form", { id: "order", "aria-label": "Order" }),
      h(Example, { name: "fruit", form: "order" }),
    ]);
    expect(hiddenInput()).toHaveAttribute("form", "order");
    await user.click(trigger());
    await user.click(item("Plum"));
    expect(submitted()).toEqual(["plum"]);
  });

  it("restarts the form lookup when the form prop changes", async () => {
    const user = userEvent.setup();
    const formId = ref("one");
    await renderTree(() => [
      h("form", { id: "one", "aria-label": "One" }),
      h("form", { id: "two", "aria-label": "Two" }),
      h(Example, { name: "fruit", form: formId.value, defaultValue: "apple" }),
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
    await renderInto(FormExample, { defaultValue: "apple", disabled: true });
    expect(submitted()).toEqual([]);
  });

  it("submits the value while read-only", async () => {
    await renderInto(FormExample, { defaultValue: "apple", readOnly: true });
    expect(submitted()).toEqual(["apple"]);
  });

  it("restores the default value and reports it when the form resets", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    await renderInto(FormExample, { defaultValue: "apple", items: fruitItems, onValueChange });
    await user.click(trigger());
    await user.click(item("Plum"));
    expect(submitted()).toEqual(["plum"]);
    onValueChange.mockClear();
    await user.click(getButton("Reset"));
    await vi.waitFor(() => expect(hiddenInput()).toHaveValue("apple"));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("apple");
    expect(value()).toHaveTextContent("Apple");
  });

  it("restores a select without a default to nothing selected on reset", async () => {
    const user = userEvent.setup();
    await renderInto(FormExample, { items: fruitItems });
    await user.click(trigger());
    await user.click(item("Plum"));
    await user.click(getButton("Reset"));
    await vi.waitFor(() => expect(hiddenInput()).toHaveValue(""));
    expect(trigger()).toHaveAttribute("data-placeholder", "");
  });

  it("keeps the value a controlled parent holds when the form resets", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { wrapper } = await renderInto(FormExample, { value: "apple", onValueChange });
    await wrapper.setProps({ value: "plum" });
    await settle();
    await user.click(getButton("Reset"));
    // The reset asks for the value the select started with; the parent keeps its own.
    await vi.waitFor(() => expect(onValueChange).toHaveBeenCalledWith("apple"));
    await vi.waitFor(() => expect(hiddenInput()).toHaveValue("plum"));
  });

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

  it("does not fire change events for controlled or reset changes", async () => {
    const user = userEvent.setup();
    const { wrapper } = await renderInto(FormExample, { value: "apple" });
    const onChange = vi.fn();
    form().addEventListener("change", onChange);
    await wrapper.setProps({ value: "plum" });
    await user.click(getButton("Reset"));
    await vi.waitFor(() => expect(hiddenInput()).toHaveValue("plum"));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("reports a choice to the onChange of hiddenInputProps and keeps its other props", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn((event: Event) => (event.target as HTMLInputElement).value);
    const inputRef = vi.fn();
    await renderInto(FormExample, {
      triggerProps: {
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
      triggerProps: { hiddenInputProps: { style: "opacity: 0.5" } },
    });
    expect(hiddenInput().style.position).toBe("absolute");
    expect(hiddenInput().style.opacity).toBe("0.5");
  });

  it("does not report a controlled parent's own changes to hiddenInputProps", async () => {
    const onChange = vi.fn();
    const { wrapper } = await renderInto(FormExample, {
      value: "apple",
      triggerProps: { hiddenInputProps: { onChange } },
    });
    await wrapper.setProps({ value: "plum" });
    await vi.waitFor(() => expect(hiddenInput()).toHaveValue("plum"));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("puts a value the parent refuses back on the hidden input after reporting it", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    await renderInto(FormExample, {
      value: "apple",
      triggerProps: { hiddenInputProps: { onChange } },
    });
    await user.click(trigger());
    await user.click(item("Cherry"));
    await settle();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(hiddenInput()).toHaveValue("apple");
  });

  it("accepts a value that a browser fills into the hidden input, by value or by label", async () => {
    const onValueChange = vi.fn();
    await renderInto(FormExample, { items: fruitItems, onValueChange });
    const input = hiddenInput();
    // What an autofill does: write the value, then dispatch input and change.
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    set.call(input, "Cherry");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await vi.waitFor(() => expect(onValueChange).toHaveBeenCalledWith("cherry"));
    set.call(input, "not a fruit");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await vi.waitFor(() => expect(input).toHaveValue("cherry"));
  });

  describe("validation", () => {
    it("fails native validation while required and empty, and passes once chosen", async () => {
      const user = userEvent.setup();
      await renderInto(FormExample, { required: true });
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
      await renderInto(FormExample, { required: true, onSubmit });
      hiddenInput().addEventListener("invalid", invalid);
      form().requestSubmit();
      expect(onSubmit).not.toHaveBeenCalled();
      expect(invalid).toHaveBeenCalledTimes(1);
    });

    it("moves focus to the trigger when validation focuses the hidden input", async () => {
      await renderInto(FormExample, { required: true });
      hiddenInput().focus();
      expect(trigger()).toHaveFocus();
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
  });

  it("keeps a form value in step with a controlled select that follows its own state", async () => {
    const user = userEvent.setup();
    const current = ref("apple");
    await renderTree(() =>
      h(FormExample, {
        value: current.value,
        "onUpdate:value": (next: string) => (current.value = next),
      }),
    );
    await user.click(trigger());
    await user.click(item("Plum"));
    await settle();
    expect(current.value).toBe("plum");
    expect(submitted()).toEqual(["plum"]);
  });

  describe("server rendering", () => {
    it("renders the initial value into the server-rendered hidden input", async () => {
      // Before hydration (or without JavaScript) the form submits from the static markup.
      const container = document.createElement("div");
      container.innerHTML = await renderToString(
        createSSRApp(FormExample, { defaultValue: "cherry" }),
      );
      document.body.append(container);
      expect(submitted()).toEqual(["cherry"]);
      expect(hiddenInput()).toHaveValue("cherry");
    });

    it("hydrates server markup without mismatch warnings and keeps working", async () => {
      const user = userEvent.setup();
      const props = { id: "fruit", defaultValue: "apple", items: fruitItems, required: true };
      const container = document.createElement("div");
      container.innerHTML = await renderToString(createSSRApp(FormExample, props));
      document.body.append(container);
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      const app = createSSRApp(FormExample, props);
      app.mount(container);
      await nextTick();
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
      expect(value()).toHaveTextContent("Apple");
      expect(form().checkValidity()).toBe(true);
      app.unmount();
    });
  });
});
