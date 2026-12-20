// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetDismissStack } from "../platform/dismiss.js";
import {
  mountSelect,
  openWithPointer,
  type HarnessOptions,
  type SelectHarness,
} from "./__fixtures__/select.harness.js";
import { trackSelectInput } from "./select.input.js";
import { createSelectMachine } from "./select.machine.js";
import { resolveSelectInputValue } from "./select.form.js";

let mounted: SelectHarness | null = null;

/** Mounts the select inside a real `<form>`, as an adapter renders it. */
function mountInForm(options: HarnessOptions = {}) {
  const form = document.createElement("form");
  document.body.append(form);
  mounted = mountSelect({ ...options, page: form });
  return { select: mounted, form };
}

const flushMicrotasks = () => new Promise<void>((resolve) => queueMicrotask(resolve));

function recordEvents(target: EventTarget, types: string[]) {
  const log: Event[] = [];
  for (const type of types) target.addEventListener(type, (event) => log.push(event));
  return log;
}

const items = [
  { value: "apple", label: "Apple" },
  { value: "cherry", label: "Cherry" },
  { value: "plum", label: "Plum" },
];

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

describe("trackSelectInput", () => {
  it("mirrors the initial value onto the hidden input", () => {
    const { select } = mountInForm({ props: { name: "fruit", defaultValue: "cherry" } });
    expect(select.input.value).toBe("cherry");
    expect(select.input.defaultValue).toBe("cherry");
    expect(select.input.type).toBe("text");
    expect(select.input.name).toBe("fruit");
    expect(select.input.hasAttribute("id")).toBe(false);
    expect(select.input.getAttribute("aria-hidden")).toBe("true");
    expect(select.input.tabIndex).toBe(-1);
    expect(select.input.style.position).toBe("absolute");
  });

  it("submits the selected value under the name", () => {
    const { select, form } = mountInForm({ props: { name: "fruit", defaultOpen: true } });
    expect(new FormData(form).get("fruit")).toBe("");
    select.item("cherry").click();
    expect(new FormData(form).get("fruit")).toBe("cherry");
  });

  it("submits nothing without a name", () => {
    const { select, form } = mountInForm({ props: { defaultValue: "cherry" } });
    expect([...new FormData(form).keys()]).toEqual([]);
    expect(select.input.value).toBe("cherry");
  });

  it("leaves the value out of the form while disabled", () => {
    const { select, form } = mountInForm({
      props: { name: "fruit", defaultValue: "cherry", disabled: true },
    });
    expect(select.input.disabled).toBe(true);
    expect(new FormData(form).has("fruit")).toBe(false);
    select.setProps({ disabled: false });
    expect(new FormData(form).get("fruit")).toBe("cherry");
  });

  it("reports a user choice with input and change on the hidden input, once each", () => {
    const { select } = mountInForm({ props: { name: "fruit", defaultOpen: true } });
    const log = recordEvents(select.input, ["click", "input", "change"]);
    select.item("cherry").click();
    expect(log.map((event) => event.type)).toEqual(["input", "change"]);
    expect(log.every((event) => event.bubbles)).toBe(true);
    expect(select.input.value).toBe("cherry");
  });

  it("lets a form listener see the choice through the bubbling change event", () => {
    const { select, form } = mountInForm({ props: { name: "fruit", defaultOpen: true } });
    const onChange = vi.fn((event: Event) => (event.target as HTMLInputElement).value);
    form.addEventListener("change", onChange);
    select.item("plum").click();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.results[0]?.value).toBe("plum");
  });

  it("mirrors changes through setValue and props without events", () => {
    const { select } = mountInForm({ props: { name: "fruit" } });
    const log = recordEvents(select.input, ["input", "change"]);
    select.api().setValue("plum");
    expect(select.input.value).toBe("plum");
    select.setProps({ value: "cherry" });
    expect(select.input.value).toBe("cherry");
    expect(log).toEqual([]);
  });

  it("reports a controlled choice and mirrors the parent's answer", () => {
    const onValueChange = vi.fn();
    const { select } = mountInForm({
      props: { name: "fruit", value: "apple", onValueChange, defaultOpen: true },
    });
    const log = recordEvents(select.input, ["input", "change"]);
    select.item("cherry").click();
    expect(log.map((event) => event.type)).toEqual(["input", "change"]);
    expect(onValueChange).toHaveBeenCalledTimes(1);
    select.setProps({ value: "cherry" });
    expect(select.input.value).toBe("cherry");
  });

  it("restores the hidden input when a controlled parent rejects the choice", () => {
    const { select } = mountInForm({
      props: { name: "fruit", value: "apple", onValueChange: vi.fn(), defaultOpen: true },
    });
    select.item("cherry").click();
    expect(select.input.value).toBe("apple");
  });

  it("does not report a choice while read-only, and keeps the value submitted and validated", () => {
    const { select, form } = mountInForm({
      props: {
        name: "fruit",
        readOnly: true,
        required: true,
        defaultValue: "apple",
        defaultOpen: true,
      },
    });
    const log = recordEvents(select.input, ["input", "change"]);
    select.item("cherry").click();
    expect(log).toEqual([]);
    expect(select.input.value).toBe("apple");
    expect(new FormData(form).get("fruit")).toBe("apple");
    expect(select.input.hasAttribute("readonly")).toBe(false);
    expect(form.checkValidity()).toBe(true);
  });

  it("takes part in native validation while required", () => {
    const { select, form } = mountInForm({
      props: { name: "fruit", required: true, defaultOpen: true },
    });
    expect(select.input.required).toBe(true);
    expect(select.input.validity.valueMissing).toBe(true);
    expect(form.checkValidity()).toBe(false);
    select.item("cherry").click();
    expect(select.input.validity.valueMissing).toBe(false);
    expect(form.checkValidity()).toBe(true);
  });

  it("validates a required select without a name", () => {
    const { form } = mountInForm({ props: { required: true } });
    expect(form.checkValidity()).toBe(false);
  });

  it("does not validate a disabled required select", () => {
    const { form } = mountInForm({ props: { required: true, disabled: true } });
    expect(form.checkValidity()).toBe(true);
  });

  it("moves focus to the trigger when native validation focuses the hidden input", () => {
    const { select } = mountInForm({ props: { name: "fruit", required: true } });
    select.input.focus();
    expect(document.activeElement).toBe(select.trigger);
  });

  describe("form reset", () => {
    it("restores the default value, and reports the change like a change through props", async () => {
      const onValueChange = vi.fn();
      const { select, form } = mountInForm({
        props: { name: "fruit", defaultValue: "apple", onValueChange, defaultOpen: true },
      });
      select.item("cherry").click();
      expect(select.api().value).toBe("cherry");
      onValueChange.mockClear();
      const log = recordEvents(select.input, ["input", "change"]);
      form.reset();
      await flushMicrotasks();
      expect(select.api().value).toBe("apple");
      expect(select.input.value).toBe("apple");
      expect(onValueChange).toHaveBeenCalledWith("apple");
      expect(select.valueElement.textContent).toBe("Apple");
      // A native reset fires no change events.
      expect(log).toEqual([]);
    });

    it("restores an empty value when there was no default", async () => {
      const { select, form } = mountInForm({ props: { name: "fruit", defaultOpen: true } });
      select.item("cherry").click();
      form.reset();
      await flushMicrotasks();
      expect(select.api().value).toBe("");
      expect(select.input.value).toBe("");
      expect(select.trigger.hasAttribute("data-placeholder")).toBe(true);
    });

    it("restores the value a controlled select was created with, and mirrors it when the parent keeps its value", async () => {
      const onValueChange = vi.fn();
      const { select, form } = mountInForm({
        props: { name: "fruit", value: "apple", onValueChange },
      });
      select.setProps({ value: "plum" });
      expect(select.input.value).toBe("plum");
      form.reset();
      await flushMicrotasks();
      expect(onValueChange).toHaveBeenCalledWith("apple");
      // The parent keeps "plum": the input shows what the select shows.
      expect(select.input.value).toBe("plum");
    });

    it("does nothing when a listener cancels the reset", async () => {
      const onValueChange = vi.fn();
      const { select, form } = mountInForm({
        props: { name: "fruit", defaultValue: "apple", onValueChange, defaultOpen: true },
      });
      select.item("cherry").click();
      onValueChange.mockClear();
      form.addEventListener("reset", (event) => event.preventDefault());
      form.reset();
      await flushMicrotasks();
      expect(select.api().value).toBe("cherry");
      expect(onValueChange).not.toHaveBeenCalled();
    });
  });

  describe("form attribute", () => {
    it("joins the form it names, for a select rendered outside it", async () => {
      const form = document.createElement("form");
      form.id = "checkout";
      document.body.append(form);
      const select = mountSelect({
        props: { name: "fruit", form: "checkout", defaultValue: "apple", defaultOpen: true },
      });
      mounted = select;
      expect(select.input.form).toBe(form);
      expect(new FormData(form).get("fruit")).toBe("apple");
      select.item("cherry").click();
      expect(new FormData(form).get("fruit")).toBe("cherry");
      form.reset();
      await flushMicrotasks();
      expect(select.api().value).toBe("apple");
    });

    it("follows a change of the form prop", async () => {
      const first = document.createElement("form");
      first.id = "first";
      const second = document.createElement("form");
      second.id = "second";
      document.body.append(first, second);
      const select = mountSelect({
        props: { name: "fruit", form: "first", defaultValue: "apple", defaultOpen: true },
      });
      mounted = select;
      select.item("cherry").click();
      select.setProps({ form: "second" });
      first.reset();
      await flushMicrotasks();
      expect(select.api().value).toBe("cherry");
      second.reset();
      await flushMicrotasks();
      expect(select.api().value).toBe("apple");
    });
  });

  describe("autofill", () => {
    function fill(select: SelectHarness, text: string) {
      select.input.value = text;
      select.input.dispatchEvent(new Event("input", { bubbles: true }));
      select.input.dispatchEvent(new Event("change", { bubbles: true }));
    }

    it("selects the option whose value a browser filled in", () => {
      const onValueChange = vi.fn();
      const { select } = mountInForm({ props: { name: "fruit", items, onValueChange } });
      fill(select, "cherry");
      expect(select.api().value).toBe("cherry");
      expect(onValueChange).toHaveBeenCalledTimes(1);
      expect(select.valueElement.textContent).toBe("Cherry");
    });

    it("selects the option whose label a browser filled in, ignoring the case", () => {
      const { select } = mountInForm({ props: { name: "fruit", items } });
      fill(select, "PLUM");
      expect(select.api().value).toBe("plum");
      expect(select.input.value).toBe("plum");
    });

    it("puts back a text that is no option", () => {
      const onValueChange = vi.fn();
      const { select } = mountInForm({
        props: { name: "fruit", items, defaultValue: "apple", onValueChange },
      });
      fill(select, "kiwi");
      expect(select.api().value).toBe("apple");
      expect(select.input.value).toBe("apple");
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("puts back a filled text without items", () => {
      const { select } = mountInForm({ props: { name: "fruit", defaultValue: "apple" } });
      fill(select, "cherry");
      expect(select.api().value).toBe("apple");
      expect(select.input.value).toBe("apple");
    });

    it("does not change a read-only select", () => {
      const { select } = mountInForm({
        props: { name: "fruit", items, readOnly: true, defaultValue: "apple" },
      });
      fill(select, "cherry");
      expect(select.api().value).toBe("apple");
      expect(select.input.value).toBe("apple");
    });

    it("reports the filled choice once", () => {
      const { select } = mountInForm({ props: { name: "fruit", items } });
      const log = recordEvents(select.input, ["input", "change"]);
      fill(select, "Cherry");
      // The two events of the browser, and one pair for the value the select adopted.
      expect(log.map((event) => event.type)).toEqual(["input", "change", "input", "change"]);
    });

    it("resolves a text to an option", () => {
      expect(resolveSelectInputValue({ items }, "apple")).toBe("apple");
      expect(resolveSelectInputValue({ items }, " cherry ")).toBe("cherry");
      expect(resolveSelectInputValue({ items }, "")).toBeNull();
      expect(resolveSelectInputValue({}, "apple")).toBeNull();
    });
  });

  it("works without a hidden input", () => {
    const service = createSelectMachine({ id: "fruit" });
    const stop = trackSelectInput(service);
    expect(() => stop()).not.toThrow();
  });

  it("stops every effect on cleanup", async () => {
    const onValueChange = vi.fn();
    const { select, form } = mountInForm({
      props: { name: "fruit", items, defaultValue: "apple", onValueChange },
    });
    select.stopInput();
    select.input.value = "cherry";
    select.input.dispatchEvent(new Event("change", { bubbles: true }));
    select.input.focus();
    form.reset();
    await flushMicrotasks();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(select.api().value).toBe("apple");
    expect(document.activeElement).toBe(select.input);
  });
});

describe("hidden input and the trigger", () => {
  it("keeps the hidden input after the trigger and outside of it", () => {
    const { select } = mountInForm({ props: { name: "fruit" } });
    expect(select.input.previousElementSibling).toBe(select.trigger);
    expect(select.trigger.contains(select.input)).toBe(false);
  });

  it("does not open the list from the hidden input", () => {
    const { select } = mountInForm({ props: { name: "fruit" } });
    select.input.click();
    expect(select.isOpen()).toBe(false);
    openWithPointer(select);
    expect(select.isOpen()).toBe(true);
  });
});

describe("a click on the label", () => {
  /** Dispatches a real, cancelable click and returns it, so a test can see whether it was cancelled. */
  function click(target: Element): MouseEvent {
    const event = new MouseEvent("click", { bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    return event;
  }

  function addLabel(html: string): HTMLLabelElement {
    const label = document.createElement("label");
    label.innerHTML = html;
    document.body.append(label);
    return label;
  }

  it("focuses the trigger and does not open the list when its label is clicked", () => {
    const { select } = mountInForm();
    const label = addLabel("Fruit");
    label.htmlFor = select.trigger.id;
    const event = click(label);
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(select.trigger);
    expect(select.isOpen()).toBe(false);
  });

  it("focuses the trigger for a label that wraps the select", () => {
    const wrapper = document.createElement("label");
    document.body.append(wrapper);
    mounted = mountSelect({ page: wrapper });
    wrapper.prepend("Fruit ");
    click(wrapper);
    expect(document.activeElement).toBe(mounted.trigger);
    expect(mounted.isOpen()).toBe(false);
  });

  it("lets a link inside the label work", () => {
    const { select } = mountInForm();
    const label = addLabel('Fruit <a href="#terms">terms</a>');
    label.htmlFor = select.trigger.id;
    const event = click(label.querySelector("a")!);
    expect(event.defaultPrevented).toBe(false);
    expect(document.activeElement).not.toBe(select.trigger);
    expect(select.isOpen()).toBe(false);
  });

  it("ignores the label of another control", () => {
    const { select } = mountInForm();
    const label = addLabel('Name <input id="name">');
    label.htmlFor = "name";
    const event = click(label);
    expect(event.defaultPrevented).toBe(false);
    expect(document.activeElement).not.toBe(select.trigger);
  });

  it("does nothing for the label of a disabled select", () => {
    const { select } = mountInForm({ props: { disabled: true } });
    const label = addLabel("Fruit");
    label.htmlFor = select.trigger.id;
    const event = click(label);
    expect(event.defaultPrevented).toBe(false);
    expect(document.activeElement).not.toBe(select.trigger);
    expect(select.isOpen()).toBe(false);
  });

  it("still toggles on a click of the trigger and on click()", () => {
    const { select } = mountInForm();
    const label = addLabel("Fruit");
    label.htmlFor = select.trigger.id;
    expect(click(select.trigger).defaultPrevented).toBe(false);
    expect(select.isOpen()).toBe(true);
    select.trigger.click();
    expect(select.isOpen()).toBe(false);
    select.trigger.click();
    expect(select.isOpen()).toBe(true);
  });

  it("removes the label listener on cleanup", () => {
    const { select } = mountInForm();
    const label = addLabel("Fruit");
    label.htmlFor = select.trigger.id;
    expect(click(label).defaultPrevented).toBe(true);
    select.destroy();
    expect(click(label).defaultPrevented).toBe(false);
  });
});
