// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { resetDismissStack } from "../platform/dismiss.js";
import {
  clickInput,
  flush,
  mountCombobox,
  nodesToItems,
  createComboboxNodes,
  pressKey,
  setText,
  type ComboboxHarness,
  type HarnessOptions,
} from "./__fixtures__/combobox.harness.js";

let mounted: ComboboxHarness | null = null;
let form: HTMLFormElement | null = null;

/** Mounts a combobox inside a form that submits under `fruit`. */
function mount(options: HarnessOptions = {}): ComboboxHarness {
  form = document.createElement("form");
  document.body.append(form);
  mounted = mountCombobox({
    ...options,
    page: options.page ?? form,
    props: { name: "fruit", ...options.props },
  });
  return mounted;
}

const entries = (name = "fruit") => new FormData(form as HTMLFormElement).getAll(name);

afterEach(() => {
  mounted?.destroy();
  mounted = null;
  form = null;
  resetDismissStack();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

describe("trackComboboxInput: submitting", () => {
  it("submits the selected value under the name, and never the text", async () => {
    const combobox = mount({ props: { defaultValue: ["apple"] } });
    expect(entries()).toEqual(["apple"]);
    expect(combobox.input.hasAttribute("name")).toBe(false);
    clickInput(combobox);
    await flush();
    combobox.item("cherry").click();
    expect(entries()).toEqual(["cherry"]);
    expect(combobox.hiddenInput.value).toBe("cherry");
    expect(combobox.text()).toBe("Cherry");
  });

  it("submits an empty value while nothing is selected, as a select without a choice does", () => {
    mount();
    expect(entries()).toEqual([""]);
  });

  it("submits nothing without a name", () => {
    mount({ props: { name: undefined, defaultValue: ["apple"] } });
    expect(entries()).toEqual([]);
  });

  it("does not submit what the user typed but did not choose", async () => {
    const combobox = mount({ props: { defaultValue: ["apple"] } });
    combobox.input.focus();
    setText(combobox, "zz");
    await flush();
    expect(entries()).toEqual(["apple"]);
  });

  it("leaves a disabled combobox out of the form", () => {
    const combobox = mount({ props: { disabled: true, defaultValue: ["apple"] } });
    expect(entries()).toEqual([]);
    expect(combobox.hiddenInput.disabled).toBe(true);
  });

  it("still submits the value of a read-only combobox", () => {
    mount({ props: { readOnly: true, defaultValue: ["apple"] } });
    expect(entries()).toEqual(["apple"]);
  });

  it("submits through the form attribute when it is rendered outside the form", () => {
    form = document.createElement("form");
    form.id = "checkout";
    document.body.append(form);
    const page = document.createElement("div");
    document.body.append(page);
    mounted = mountCombobox({
      page,
      props: { name: "fruit", form: "checkout", defaultValue: ["apple"] },
    });
    expect(mounted.hiddenInput.getAttribute("form")).toBe("checkout");
    expect(entries()).toEqual(["apple"]);
  });

  it("follows a change of the form prop", () => {
    const first = document.createElement("form");
    first.id = "first";
    const second = document.createElement("form");
    second.id = "second";
    document.body.append(first, second);
    const page = document.createElement("div");
    document.body.append(page);
    const onValueChange = vi.fn();
    mounted = mountCombobox({
      page,
      props: { name: "fruit", form: "first", defaultValue: ["apple"], onValueChange },
    });
    mounted.setProps({ form: "second" });
    first.reset();
    return flush().then(() => {
      expect(onValueChange).not.toHaveBeenCalled();
      mounted?.service.send({ type: "SET_VALUE", value: ["plum"] });
      second.reset();
      return flush().then(() => {
        expect(onValueChange).toHaveBeenLastCalledWith(["apple"]);
      });
    });
  });
});

describe("trackComboboxInput: submitting several values", () => {
  it("submits one entry per selected value under the same name", async () => {
    const combobox = mount({ props: { multiple: true, defaultValue: ["apple", "plum"] } });
    expect(entries()).toEqual(["apple", "plum"]);
    expect(combobox.valueInputs().map((input) => input.value)).toEqual(["apple", "plum"]);
    clickInput(combobox);
    await flush();
    combobox.item("cherry").click();
    expect(entries()).toEqual(["apple", "plum", "cherry"]);
    combobox.item("apple").click();
    expect(entries()).toEqual(["plum", "cherry"]);
  });

  it("submits nothing while nothing is selected", () => {
    mount({ props: { multiple: true } });
    expect(entries()).toEqual([]);
  });

  it("keeps the main input out of the submission, and the per-value inputs read-only", () => {
    const combobox = mount({ props: { multiple: true, defaultValue: ["apple"] } });
    expect(combobox.hiddenInput.hasAttribute("name")).toBe(false);
    expect(combobox.valueInputs()[0]?.readOnly).toBe(true);
    expect(combobox.valueInputs()[0]?.getAttribute("name")).toBe("fruit");
  });

  it("leaves a disabled combobox out of the form", () => {
    mount({ props: { multiple: true, disabled: true, defaultValue: ["apple", "plum"] } });
    expect(entries()).toEqual([]);
  });

  it("submits removed values no more after Backspace", () => {
    const combobox = mount({ props: { multiple: true, defaultValue: ["apple", "plum"] } });
    combobox.input.focus();
    pressKey("Backspace");
    expect(entries()).toEqual(["apple"]);
  });
});

describe("trackComboboxInput: validation", () => {
  it("is invalid while required and nothing is selected", () => {
    const combobox = mount({ props: { required: true } });
    expect(combobox.hiddenInput.validity.valueMissing).toBe(true);
    expect((form as HTMLFormElement).checkValidity()).toBe(false);
    expect(combobox.input.required).toBe(false);
  });

  it("is valid once an option is selected, whatever the text says", async () => {
    const combobox = mount({ props: { required: true } });
    clickInput(combobox);
    await flush();
    combobox.item("apple").click();
    expect(combobox.hiddenInput.validity.valueMissing).toBe(false);
    expect((form as HTMLFormElement).checkValidity()).toBe(true);
  });

  it("is invalid again when the selection is cleared", async () => {
    const combobox = mount({ props: { required: true, defaultValue: ["apple"] } });
    expect((form as HTMLFormElement).checkValidity()).toBe(true);
    combobox.clearButton()?.click();
    expect((form as HTMLFormElement).checkValidity()).toBe(false);
  });

  it("is invalid while required with multiple and nothing is selected, and valid with a selection", async () => {
    const combobox = mount({ props: { required: true, multiple: true } });
    expect((form as HTMLFormElement).checkValidity()).toBe(false);
    clickInput(combobox);
    await flush();
    combobox.item("apple").click();
    expect((form as HTMLFormElement).checkValidity()).toBe(true);
    combobox.item("apple").click();
    expect((form as HTMLFormElement).checkValidity()).toBe(false);
  });

  it("is valid with multiple when values were selected before the first render", () => {
    mount({ props: { required: true, multiple: true, defaultValue: ["apple"] } });
    expect((form as HTMLFormElement).checkValidity()).toBe(true);
  });

  it("moves focus to the visible input when native validation focuses the hidden one", () => {
    const combobox = mount({ props: { required: true } });
    combobox.hiddenInput.focus();
    expect(document.activeElement).toBe(combobox.input);
  });

  it("is not required by default", () => {
    const combobox = mount();
    expect(combobox.hiddenInput.required).toBe(false);
    expect((form as HTMLFormElement).checkValidity()).toBe(true);
  });
});

describe("trackComboboxInput: reporting changes", () => {
  it("reports a user choice as native input and change events on the hidden input", async () => {
    const combobox = mount();
    const seen: string[] = [];
    (form as HTMLFormElement).addEventListener("input", (event) => {
      seen.push(`input:${(event.target as HTMLInputElement).value}`);
    });
    (form as HTMLFormElement).addEventListener("change", (event) => {
      seen.push(`change:${(event.target as HTMLInputElement).value}`);
    });
    clickInput(combobox);
    await flush();
    combobox.item("cherry").click();
    expect(seen).toEqual(["input:cherry", "change:cherry"]);
  });

  it("reports Backspace and the clear button the same way", () => {
    const combobox = mount({ props: { multiple: true, defaultValue: ["apple", "plum"] } });
    const onChange = vi.fn();
    (form as HTMLFormElement).addEventListener("change", onChange);
    combobox.input.focus();
    pressKey("Backspace");
    expect(onChange).toHaveBeenCalledTimes(1);
    combobox.clearButton()?.click();
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("reports a choice with multiple, whose main input changes with the selection", async () => {
    const combobox = mount({ props: { multiple: true } });
    const onChange = vi.fn();
    (form as HTMLFormElement).addEventListener("change", onChange);
    clickInput(combobox);
    await flush();
    combobox.item("apple").click();
    combobox.item("plum").click();
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("does not report a change that came from props, setValue, or an unchanged choice", async () => {
    const combobox = mount({ props: { value: ["apple"], onValueChange: vi.fn() } });
    const onChange = vi.fn();
    (form as HTMLFormElement).addEventListener("change", onChange);
    combobox.setProps({ value: ["plum"] });
    combobox.api().setValue(["cherry"]);
    expect(onChange).not.toHaveBeenCalled();
    expect(combobox.hiddenInput.value).toBe("plum");
    expect(entries()).toEqual(["plum"]);
  });

  it("reports a choice a controlled parent refuses, then puts the input back", async () => {
    const combobox = mount({ props: { value: ["apple"], onValueChange: vi.fn() } });
    const values: string[] = [];
    (form as HTMLFormElement).addEventListener("change", (event) => {
      values.push((event.target as HTMLInputElement).value);
    });
    clickInput(combobox);
    await flush();
    combobox.item("plum").click();
    expect(values).toEqual(["plum"]);
    expect(combobox.hiddenInput.value).toBe("apple");
    expect(entries()).toEqual(["apple"]);
  });

  it("mirrors the value onto the hidden input as the parent changes it", () => {
    const combobox = mount({ props: { value: ["apple"] } });
    combobox.setProps({ value: ["plum"] });
    expect(combobox.hiddenInput.value).toBe("plum");
    combobox.setProps({ value: [] });
    expect(combobox.hiddenInput.value).toBe("");
  });

  it("stops reporting and listening once it is stopped", async () => {
    const combobox = mount({ props: { defaultValue: ["apple"] } });
    const onChange = vi.fn();
    const onValueChange = vi.fn();
    combobox.setProps({ onValueChange });
    (form as HTMLFormElement).addEventListener("change", onChange);
    combobox.stopInput();
    clickInput(combobox);
    await flush();
    combobox.item("plum").click();
    expect(onChange).not.toHaveBeenCalled();
    (form as HTMLFormElement).reset();
    await flush();
    expect(onValueChange).toHaveBeenCalledTimes(1);
    combobox.hiddenInput.focus();
    expect(document.activeElement).toBe(combobox.hiddenInput);
  });
});

describe("trackComboboxInput: resetting", () => {
  it("restores the initial value and text when the form is reset, and reports both", async () => {
    const onValueChange = vi.fn();
    const onInputValueChange = vi.fn();
    const items = nodesToItems(createComboboxNodes());
    const combobox = mount({
      props: { defaultValue: ["apple"], items, onValueChange, onInputValueChange },
    });
    clickInput(combobox);
    await flush();
    combobox.item("plum").click();
    expect(combobox.text()).toBe("Plum");
    onValueChange.mockClear();
    onInputValueChange.mockClear();
    (form as HTMLFormElement).reset();
    await flush();
    expect(onValueChange).toHaveBeenCalledWith(["apple"]);
    expect(onInputValueChange).toHaveBeenCalledWith("Apple");
    expect(combobox.api().value).toEqual(["apple"]);
    expect(combobox.text()).toBe("Apple");
    expect(entries()).toEqual(["apple"]);
    expect(combobox.hiddenInput.value).toBe("apple");
  });

  it("restores several values with multiple", async () => {
    const combobox = mount({ props: { multiple: true, defaultValue: ["apple"] } });
    clickInput(combobox);
    await flush();
    combobox.item("plum").click();
    expect(entries()).toEqual(["apple", "plum"]);
    (form as HTMLFormElement).reset();
    await flush();
    expect(entries()).toEqual(["apple"]);
    expect(combobox.api().value).toEqual(["apple"]);
  });

  it("empties what the user typed when the form is reset", async () => {
    const combobox = mount();
    combobox.input.focus();
    setText(combobox, "che");
    await flush();
    (form as HTMLFormElement).reset();
    await flush();
    expect(combobox.text()).toBe("");
    expect(combobox.api().inputValue).toBe("");
  });

  it("puts the value and the text back for a controlled parent that ignores the reset", async () => {
    const combobox = mount({
      props: {
        value: ["apple"],
        inputValue: "Apple",
        onValueChange: vi.fn(),
        onInputValueChange: vi.fn(),
      },
    });
    combobox.input.value = "Zed";
    combobox.hiddenInput.value = "zed";
    (form as HTMLFormElement).reset();
    await flush();
    expect(combobox.hiddenInput.value).toBe("apple");
    expect(combobox.text()).toBe("Apple");
    expect(entries()).toEqual(["apple"]);
  });

  it("shows the label of the value a controlled parent keeps after a form reset", async () => {
    const items = nodesToItems(createComboboxNodes());
    const onInputValueChange = vi.fn();
    const combobox = mount({
      props: { value: ["apple"], items, onValueChange: vi.fn(), onInputValueChange },
    });
    expect(combobox.text()).toBe("Apple");
    combobox.setProps({ value: ["plum"] });
    await flush();
    expect(combobox.text()).toBe("Plum");
    onInputValueChange.mockClear();
    (form as HTMLFormElement).reset();
    await flush();
    // The parent answered the reset with the value it already had.
    expect(combobox.api().value).toEqual(["plum"]);
    expect(combobox.text()).toBe("Plum");
    expect(combobox.input.value).toBe("Plum");
    expect(onInputValueChange).not.toHaveBeenCalledWith("Apple");
  });

  it("shows the label of the kept value after a form reset when the parent also holds the text", async () => {
    const items = nodesToItems(createComboboxNodes());
    const requests: string[] = [];
    // A parent that accepts every text request, as a Svelte root does by writing it back: the
    // machine sees a defined `inputValue` from the first edit on.
    const onInputValueChange = (next: string) => {
      requests.push(next);
      queueMicrotask(() => combobox.setProps({ inputValue: next }));
    };
    const combobox: ComboboxHarness = mount({
      props: {
        value: ["apple"],
        inputValue: "Apple",
        items,
        onValueChange: vi.fn(),
        onInputValueChange,
      },
    });
    combobox.setProps({ value: ["plum"] });
    await flush();
    expect(combobox.text()).toBe("Plum");
    requests.length = 0;
    (form as HTMLFormElement).reset();
    await flush();
    // The parent kept its value, so the text keeps agreeing with it.
    expect(combobox.api().value).toEqual(["plum"]);
    expect(combobox.api().inputValue).toBe("Plum");
    expect(combobox.text()).toBe("Plum");
    expect(requests).not.toContain("Apple");
  });

  it("restores the initial text with a controlled value the parent accepts", async () => {
    const items = nodesToItems(createComboboxNodes());
    const combobox = mount({ props: { value: ["apple"], items, onValueChange: vi.fn() } });
    combobox.setProps({ value: ["plum"] });
    await flush();
    (form as HTMLFormElement).reset();
    combobox.setProps({ value: ["apple"] });
    await flush();
    expect(combobox.text()).toBe("Apple");
  });

  it("does not reset when a listener cancels the reset", async () => {
    const combobox = mount({ props: { defaultValue: ["apple"] } });
    clickInput(combobox);
    await flush();
    combobox.item("plum").click();
    (form as HTMLFormElement).addEventListener("reset", (event) => event.preventDefault());
    (form as HTMLFormElement).reset();
    await flush();
    expect(combobox.api().value).toEqual(["plum"]);
  });

  it("restores the value a controlled combobox was created with", async () => {
    const onValueChange = vi.fn();
    mount({ props: { value: ["apple"], onValueChange } });
    (form as HTMLFormElement).reset();
    await flush();
    // Already at its initial value: nothing to request.
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
