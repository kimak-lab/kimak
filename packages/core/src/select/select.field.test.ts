// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createFieldControlSelector,
  createFieldMachine,
  type FieldControlBinding,
} from "../field/index.js";
import { resetDismissStack } from "../platform/dismiss.js";
import {
  mountSelect,
  openWithPointer,
  type HarnessOptions,
  type SelectHarness,
} from "./__fixtures__/select.harness.js";
import { bindSelectFieldControl } from "./select.field.js";

let mounted: SelectHarness | null = null;

function mount(options: HarnessOptions): SelectHarness {
  mounted = mountSelect(options);
  return mounted;
}

const flushMicrotasks = () => new Promise<void>((resolve) => queueMicrotask(resolve));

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

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  mounted?.destroy();
  mounted = null;
  resetDismissStack();
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
  document.body.innerHTML = "";
  document.body.removeAttribute("style");
  document.documentElement.removeAttribute("style");
});

describe("bindSelectFieldControl", () => {
  it("returns the props unchanged, and no attributes, outside a field", () => {
    const props = { id: "fruit", required: true };
    const bound = bindSelectFieldControl(null, props);
    expect(bound.props).toBe(props);
    expect(bound.attrs).toEqual({});
  });

  it("inherits the field's flags, and each flag the select sets itself wins", () => {
    const bound = bindSelectFieldControl(binding, { disabled: false, readOnly: true });
    expect(bound.props).toMatchObject({
      disabled: false,
      invalid: true,
      required: true,
      readOnly: true,
    });
  });

  it("gives the trigger the field's control id when it has no id of its own", () => {
    const bound = bindSelectFieldControl(binding, {});
    expect(bound.props.ids).toEqual({ trigger: "country:control" });
  });

  it("keeps the id the select was given as the id of the trigger", () => {
    const bound = bindSelectFieldControl(binding, { id: "country" });
    expect(bound.props.id).toBe("country");
    expect(bound.props.ids).toEqual({ trigger: "country" });
  });

  it("keeps an ids.trigger the select was given, and the other ids", () => {
    const bound = bindSelectFieldControl(binding, {
      id: "country",
      ids: { trigger: "my-trigger", content: "my-content" },
    });
    expect(bound.props.ids).toEqual({ trigger: "my-trigger", content: "my-content" });
  });

  it("returns the same ids object for the same input, so the machine sees no prop change", () => {
    const ids = { content: "my-content" };
    const first = bindSelectFieldControl(binding, { id: "country", ids }).props.ids;
    const second = bindSelectFieldControl(binding, { id: "country", ids }).props.ids;
    expect(second).toBe(first);
    const noIds = bindSelectFieldControl(binding, {}).props.ids;
    expect(bindSelectFieldControl(binding, {}).props.ids).toBe(noIds);
  });

  it("names the listbox and the trigger by the field's label, and describes the trigger", () => {
    const bound = bindSelectFieldControl(binding, {});
    expect(bound.props.labelledBy).toBe("country:label");
    expect(bound.attrs).toMatchObject({
      "aria-labelledby": "country:label",
      "aria-describedby": "country:description",
      ref: binding.ref,
    });
  });

  it("names nothing while the field renders no label", () => {
    const bound = bindSelectFieldControl({ ...binding, labelId: undefined }, {});
    expect(bound.props.labelledBy).toBeUndefined();
    expect(bound.attrs["aria-labelledby"]).toBeUndefined();
  });

  it("reads the binding of a real field", () => {
    const field = createFieldMachine({ id: "country", invalid: true });
    field.send({ type: "PART_RENDERED", part: "label", rendered: true });
    const selected = createFieldControlSelector(field)(field.getSnapshot());
    expect(bindSelectFieldControl(selected, {}).props).toMatchObject({
      invalid: true,
      labelledBy: "country:label",
    });
  });
});

describe("select inside a field", () => {
  const field = { label: "Fruit", description: "Pick one", error: "Pick a fruit" };

  it("points the label at the trigger, which keeps the id the select was given", async () => {
    const select = mount({ field });
    await flushMicrotasks();
    const label = select.fieldElements[0] as HTMLLabelElement;
    expect(select.trigger.id).toBe("fruit");
    expect(label.getAttribute("for")).toBe("fruit");
    expect(label.tagName).toBe("LABEL");
  });

  it("gives the trigger the field's control id when the select has no id", async () => {
    const select = mount({ props: { id: undefined }, field });
    await flushMicrotasks();
    const label = select.fieldElements[0] as HTMLLabelElement;
    expect(select.trigger.id).toBe("field:control");
    expect(label.getAttribute("for")).toBe("field:control");
  });

  it("names the trigger and the listbox by the field's label", () => {
    const select = mount({ field });
    const label = select.fieldElements[0] as HTMLElement;
    expect(select.trigger.getAttribute("aria-labelledby")).toBe(label.id);
    openWithPointer(select);
    expect(select.content()?.getAttribute("aria-labelledby")).toBe(label.id);
  });

  it("names the listbox by the trigger when the field has no label", () => {
    const select = mount({ field: { description: "Pick one" } });
    openWithPointer(select);
    expect(select.trigger.hasAttribute("aria-labelledby")).toBe(false);
    expect(select.content()?.getAttribute("aria-labelledby")).toBe("fruit");
  });

  it("describes the trigger by the description, and by the error while invalid", () => {
    const select = mount({ field });
    const [, description, error] = select.fieldElements as HTMLElement[];
    expect(select.trigger.getAttribute("aria-describedby")).toBe(description?.id);
    select.field?.setProps({ id: "field", invalid: true });
    select.field?.flush();
    expect(select.trigger.getAttribute("aria-describedby")).toBe(`${description?.id} ${error?.id}`);
  });

  it("passes invalid down to the trigger", () => {
    const select = mount({ field: { ...field, props: { id: "field", invalid: true } } });
    expect(select.trigger.getAttribute("aria-invalid")).toBe("true");
    expect(select.trigger.hasAttribute("data-invalid")).toBe(true);
  });

  it("passes disabled down to the trigger and the hidden input", () => {
    const select = mount({ field: { ...field, props: { id: "field", disabled: true } } });
    expect(select.trigger.hasAttribute("disabled")).toBe(true);
    expect(select.trigger.hasAttribute("data-disabled")).toBe(true);
    expect(select.input.disabled).toBe(true);
  });

  it("passes required down to the trigger and the hidden input", () => {
    const select = mount({ field: { ...field, props: { id: "field", required: true } } });
    expect(select.trigger.getAttribute("aria-required")).toBe("true");
    expect(select.trigger.hasAttribute("data-required")).toBe(true);
    expect(select.input.required).toBe(true);
  });

  it("passes read-only down to the trigger and keeps the value from changing", () => {
    const select = mount({
      field: { ...field, props: { id: "field", readOnly: true } },
      props: { defaultValue: "apple" },
    });
    expect(select.trigger.getAttribute("aria-readonly")).toBe("true");
    openWithPointer(select);
    select.item("cherry").click();
    expect(select.api().value).toBe("apple");
  });

  it("lets the select's own flags win over the field's", () => {
    const select = mount({
      field: { ...field, props: { id: "field", disabled: true } },
      props: { disabled: false },
    });
    expect(select.trigger.hasAttribute("disabled")).toBe(false);
    openWithPointer(select);
    expect(select.isOpen()).toBe(true);
  });

  it("follows the field when it changes", () => {
    const select = mount({ field });
    expect(select.trigger.hasAttribute("aria-invalid")).toBe(false);
    select.field?.setProps({ id: "field", invalid: true, disabled: true });
    select.field?.flush();
    expect(select.trigger.getAttribute("aria-invalid")).toBe("true");
    expect(select.trigger.hasAttribute("disabled")).toBe(true);
  });
});
