// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import {
  createFieldControlSelector,
  createFieldMachine,
  type FieldControlBinding,
} from "../field/index.js";
import { resetDismissStack } from "../platform/dismiss.js";
import {
  clickInput,
  flush,
  mountCombobox,
  pressKey,
  type ComboboxHarness,
  type HarnessOptions,
} from "./__fixtures__/combobox.harness.js";
import { bindComboboxFieldControl } from "./combobox.field.js";

let mounted: ComboboxHarness | null = null;

function mount(options: HarnessOptions): ComboboxHarness {
  mounted = mountCombobox(options);
  return mounted;
}

const binding: FieldControlBinding = {
  id: "country:control",
  ref: () => {},
  labelId: "country:label",
  describedBy: "country:description",
  disabled: true,
  invalid: true,
  required: true,
  readOnly: false,
};

afterEach(() => {
  mounted?.destroy();
  mounted = null;
  resetDismissStack();
  document.body.innerHTML = "";
});

describe("bindComboboxFieldControl", () => {
  it("returns the props unchanged, and no attributes, outside a field", () => {
    const props = { id: "fruit", required: true };
    const bound = bindComboboxFieldControl(null, props);
    expect(bound.props).toBe(props);
    expect(bound.attrs).toEqual({});
  });

  it("inherits the field's flags, and each flag the combobox sets itself wins", () => {
    const bound = bindComboboxFieldControl(binding, { disabled: false, readOnly: true });
    expect(bound.props).toMatchObject({
      disabled: false,
      invalid: true,
      required: true,
      readOnly: true,
    });
  });

  it("gives the input the field's control id when it has no id of its own", () => {
    const bound = bindComboboxFieldControl(binding, {});
    expect(bound.props.ids).toEqual({ input: "country:control" });
  });

  it("keeps the id the combobox was given as the id of the input", () => {
    const bound = bindComboboxFieldControl(binding, { id: "country" });
    expect(bound.props.id).toBe("country");
    expect(bound.props.ids).toEqual({ input: "country" });
  });

  it("keeps an ids.input the combobox was given, and the other ids", () => {
    const bound = bindComboboxFieldControl(binding, {
      id: "country",
      ids: { input: "my-input", list: "my-list" },
    });
    expect(bound.props.ids).toEqual({ input: "my-input", list: "my-list" });
  });

  it("returns the same ids object for the same input, so the machine sees no prop change", () => {
    const ids = { list: "my-list" };
    const first = bindComboboxFieldControl(binding, { id: "country", ids }).props.ids;
    const second = bindComboboxFieldControl(binding, { id: "country", ids }).props.ids;
    expect(second).toBe(first);
    const noIds = bindComboboxFieldControl(binding, {}).props.ids;
    expect(bindComboboxFieldControl(binding, {}).props.ids).toBe(noIds);
  });

  it("names the list by the field's label and describes the input, which a label's for names", () => {
    const bound = bindComboboxFieldControl(binding, {});
    expect(bound.props.labelledBy).toBe("country:label");
    expect(bound.attrs).toMatchObject({
      "aria-describedby": "country:description",
      ref: binding.ref,
    });
    expect(bound.attrs["aria-labelledby"]).toBeUndefined();
  });

  it("names nothing while the field renders no label", () => {
    const bound = bindComboboxFieldControl({ ...binding, labelId: undefined }, {});
    expect(bound.props.labelledBy).toBeUndefined();
  });

  it("reads the binding of a real field", () => {
    const field = createFieldMachine({ id: "country", invalid: true });
    field.send({ type: "PART_RENDERED", part: "label", rendered: true });
    const selected = createFieldControlSelector(field)(field.getSnapshot());
    expect(bindComboboxFieldControl(selected, {}).props).toMatchObject({
      invalid: true,
      labelledBy: "country:label",
    });
  });
});

describe("combobox inside a field", () => {
  const field = { label: "Fruit", description: "Pick one", error: "Pick a fruit" };

  it("points the label at the input, which keeps the id the combobox was given", async () => {
    const combobox = mount({ field });
    await flush();
    const label = combobox.fieldElements[0] as HTMLLabelElement;
    expect(combobox.input.id).toBe("fruit");
    expect(label.getAttribute("for")).toBe("fruit");
    expect(label.control).toBe(combobox.input);
  });

  it("lets a click on the label reach the input natively, with no rule of its own", async () => {
    const combobox = mount({ field });
    await flush();
    const label = combobox.fieldElements[0] as HTMLLabelElement;
    const click = new MouseEvent("click", { bubbles: true, cancelable: true });
    label.dispatchEvent(click);
    // Nothing cancels the label's activation, as the select's label rule does for its button:
    // the browser forwards the click to the input, which opens the list like a click on it.
    expect(click.defaultPrevented).toBe(false);
    expect(combobox.isOpen()).toBe(true);
  });

  it("gives the input the field's control id when the combobox has no id", async () => {
    const combobox = mount({ props: { id: undefined }, field });
    await flush();
    const label = combobox.fieldElements[0] as HTMLLabelElement;
    expect(combobox.input.id).toBe("field:control");
    expect(label.getAttribute("for")).toBe("field:control");
  });

  it("names the list by the field's label, and the input through the label's for", async () => {
    const combobox = mount({ field });
    const label = combobox.fieldElements[0] as HTMLElement;
    clickInput(combobox);
    await flush();
    expect(combobox.list()?.getAttribute("aria-labelledby")).toBe(label.id);
    expect(combobox.list()?.hasAttribute("aria-label")).toBe(false);
    expect(combobox.input.hasAttribute("aria-labelledby")).toBe(false);
  });

  it("falls back to the aria-label of the list when the field has no label", async () => {
    const combobox = mount({ field: { description: "Pick one" } });
    clickInput(combobox);
    await flush();
    expect(combobox.list()?.hasAttribute("aria-labelledby")).toBe(false);
    expect(combobox.list()?.getAttribute("aria-label")).toBe("Fruits");
  });

  it("describes the input by the description, and by the error while invalid", () => {
    const combobox = mount({ field });
    const [, description, error] = combobox.fieldElements as HTMLElement[];
    expect(combobox.input.getAttribute("aria-describedby")).toBe(description?.id);
    combobox.field?.setProps({ id: "field", invalid: true });
    combobox.field?.flush();
    expect(combobox.input.getAttribute("aria-describedby")).toBe(`${description?.id} ${error?.id}`);
  });

  it("passes invalid down to the input and the control", () => {
    const combobox = mount({ field: { ...field, props: { id: "field", invalid: true } } });
    expect(combobox.input.getAttribute("aria-invalid")).toBe("true");
    expect(combobox.input.hasAttribute("data-invalid")).toBe(true);
    expect(combobox.control.hasAttribute("data-invalid")).toBe(true);
  });

  it("passes disabled down to the input, the buttons, and the hidden input", () => {
    const combobox = mount({
      field: { ...field, props: { id: "field", disabled: true } },
      props: { defaultValue: ["apple"] },
    });
    expect(combobox.input.disabled).toBe(true);
    expect(combobox.input.hasAttribute("data-disabled")).toBe(true);
    expect(combobox.trigger?.disabled).toBe(true);
    expect(combobox.hiddenInput.disabled).toBe(true);
  });

  it("passes required down to the input's aria and the hidden input", () => {
    const combobox = mount({ field: { ...field, props: { id: "field", required: true } } });
    expect(combobox.input.getAttribute("aria-required")).toBe("true");
    expect(combobox.input.hasAttribute("data-required")).toBe(true);
    expect(combobox.hiddenInput.required).toBe(true);
    // The visible input has no native required: its text is not the value.
    expect(combobox.input.required).toBe(false);
  });

  it("passes read-only down to the input and keeps the list closed", () => {
    const combobox = mount({
      field: { ...field, props: { id: "field", readOnly: true } },
      props: { defaultValue: ["apple"] },
    });
    expect(combobox.input.readOnly).toBe(true);
    clickInput(combobox);
    pressKey("ArrowDown");
    expect(combobox.isOpen()).toBe(false);
    expect(combobox.api().value).toEqual(["apple"]);
  });

  it("lets the combobox's own flags win over the field's", () => {
    const combobox = mount({
      field: { ...field, props: { id: "field", disabled: true } },
      props: { disabled: false },
    });
    expect(combobox.input.disabled).toBe(false);
    clickInput(combobox);
    expect(combobox.isOpen()).toBe(true);
  });

  it("follows the field when it changes", () => {
    const combobox = mount({ field });
    expect(combobox.input.hasAttribute("aria-invalid")).toBe(false);
    combobox.field?.setProps({ id: "field", invalid: true, disabled: true });
    combobox.field?.flush();
    expect(combobox.input.getAttribute("aria-invalid")).toBe("true");
    expect(combobox.input.disabled).toBe(true);
  });
});
