// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { identityPropTypes } from "../normalize.js";
import { connectRadioGroup } from "./radio-group.connect.js";
import { trackRadioGroup } from "./radio-group.effects.js";
import { createRadioGroupMachine } from "./radio-group.machine.js";
import type { RadioGroupProps } from "./radio-group.types.js";

function flushMicrotasks() {
  return new Promise<void>((resolve) => queueMicrotask(resolve));
}

const VALUES = ["free", "pro", "team"];

/**
 * Renders the root, the items, and their hidden inputs inside a real `<form>` the way an adapter
 * would: each hidden input gets the attributes from `getHiddenInputProps()`, sits right after its
 * item, and every ref is attached.
 */
function mount(props: RadioGroupProps = {}, options: { values?: string[] } = {}) {
  const { values = VALUES } = options;
  const service = createRadioGroupMachine({ id: "plan", name: "plan", ...props });
  const api = () => connectRadioGroup(service, identityPropTypes);
  const form = document.createElement("form");
  const root = document.createElement("div");
  (api().getRootProps().ref as (node: HTMLElement) => void)(root);
  const items = new Map<string, { button: HTMLButtonElement; input: HTMLInputElement }>();
  const add = (value: string) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("data-value", value);
    const input = document.createElement("input");
    const inputProps = api().getHiddenInputProps({ value });
    input.type = "radio";
    if (inputProps.name) input.name = inputProps.name as string;
    input.value = inputProps.value as string;
    input.defaultChecked = inputProps.defaultChecked as boolean;
    input.required = Boolean(inputProps.required);
    input.disabled = Boolean(inputProps.disabled);
    root.append(button, input);
    button.addEventListener("click", () =>
      (api().getItemProps({ value }).onClick as (event: unknown) => void)({
        currentTarget: button,
      }),
    );
    (api().getItemProps({ value }).ref as (node: HTMLElement) => void)(button);
    (inputProps.ref as (node: HTMLElement) => void)(input);
    items.set(value, { button, input });
  };
  values.forEach(add);
  form.append(root);
  document.body.append(form);
  const stop = trackRadioGroup(service);
  const item = (value: string) => items.get(value)!;
  const submitted = () => new FormData(form).getAll("plan");
  return { service, api, form, root, item, add, stop, submitted };
}

function recordEvents(target: EventTarget, types: string[]) {
  const log: Event[] = [];
  for (const type of types) target.addEventListener(type, (event) => log.push(event));
  return log;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("trackRadioGroup", () => {
  it("mirrors the initial value onto the hidden inputs", () => {
    const { item, submitted } = mount({ defaultValue: "pro" });
    expect(item("pro").input.checked).toBe(true);
    expect(item("free").input.checked).toBe(false);
    expect(submitted()).toEqual(["pro"]);
  });

  it("submits nothing while no item is checked", () => {
    const { submitted } = mount();
    expect(submitted()).toEqual([]);
  });

  it("submits the checked value after a user check", () => {
    const { item, submitted } = mount({ defaultValue: "free" });
    item("team").button.click();
    expect(submitted()).toEqual(["team"]);
    expect(item("free").input.checked).toBe(false);
  });

  it("reports a user check with click, input, and change on the checked item's input only", () => {
    const { form, item } = mount({ defaultValue: "free" });
    const log = recordEvents(form, ["input", "change"]);
    const checkedDuringChange: boolean[] = [];
    form.addEventListener("change", () => checkedDuringChange.push(item("pro").input.checked));
    item("pro").button.click();
    expect(log.map((event) => [event.type, event.target])).toEqual([
      ["input", item("pro").input],
      ["change", item("pro").input],
    ]);
    expect(checkedDuringChange).toEqual([true]);
  });

  it("does not report a click on the checked item", () => {
    const { form, item } = mount({ defaultValue: "pro" });
    const log = recordEvents(form, ["input", "change"]);
    item("pro").button.click();
    expect(log).toEqual([]);
  });

  it("mirrors changes through setValue and props without events", () => {
    const { service, api, form, item, submitted } = mount({ value: "free" });
    const log = recordEvents(form, ["click", "input", "change"]);
    service.setProps({ id: "plan", name: "plan", value: "team" });
    service.flush();
    expect(submitted()).toEqual(["team"]);
    service.setProps({ id: "plan", name: "plan" });
    service.flush();
    api().setValue("pro");
    expect(item("pro").input.checked).toBe(true);
    api().setValue("");
    expect(submitted()).toEqual([]);
    expect(log).toEqual([]);
  });

  it("reports a controlled check and mirrors the parent's answer", () => {
    const onValueChange = vi.fn();
    const { service, form, item, submitted } = mount({ value: "free", onValueChange });
    const changes: string[] = [];
    form.addEventListener("change", (event) =>
      changes.push((event.target as HTMLInputElement).value),
    );

    item("pro").button.click();
    expect(onValueChange).toHaveBeenCalledWith("pro");
    expect(changes).toEqual(["pro"]);
    // The parent has not answered: the input of the value it keeps is checked again, although
    // checking the reported input unchecked it.
    expect(item("pro").input.checked).toBe(false);
    expect(item("free").input.checked).toBe(true);
    expect(submitted()).toEqual(["free"]);

    service.setProps({ id: "plan", name: "plan", value: "pro", onValueChange });
    service.flush();
    expect(submitted()).toEqual(["pro"]);
  });

  it("checks an input whose item mounts after the value changed", () => {
    const { api, add, item, submitted } = mount({ defaultValue: "free" }, { values: ["free"] });
    api().setValue("late");
    add("late");
    expect(item("late").input.checked).toBe(true);
    expect(submitted()).toEqual(["late"]);
  });

  it("restores the initial value when the form resets, without events", async () => {
    const onValueChange = vi.fn();
    const { form, item, submitted } = mount({ defaultValue: "free", onValueChange });
    item("team").button.click();
    const log = recordEvents(form, ["input", "change"]);
    form.reset();
    await flushMicrotasks();
    expect(submitted()).toEqual(["free"]);
    expect(onValueChange).toHaveBeenLastCalledWith("free");
    expect(log).toEqual([]);
  });

  it("restores an empty initial value on reset", async () => {
    const { form, item, submitted } = mount();
    item("team").button.click();
    form.reset();
    await flushMicrotasks();
    expect(submitted()).toEqual([]);
  });

  it("keeps the controlled value when the parent ignores a reset", async () => {
    const { form, submitted } = mount({ value: "team", onValueChange: () => {} });
    form.reset();
    await flushMicrotasks();
    expect(submitted()).toEqual(["team"]);
  });

  it("validates required with any item checked under a name", () => {
    const { form, item } = mount({ required: true });
    expect(form.checkValidity()).toBe(false);
    item("pro").button.click();
    expect(form.checkValidity()).toBe(true);
  });

  it("stops mirroring and resetting after cleanup", async () => {
    const { service, api, form, item, stop } = mount({ defaultValue: "free" });
    stop();
    api().setValue("pro");
    expect(item("pro").input.checked).toBe(false);
    form.reset();
    await flushMicrotasks();
    expect(service.getSnapshot().context.value).toBe("pro");
  });
});
