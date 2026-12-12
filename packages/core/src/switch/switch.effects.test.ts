// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { identityPropTypes } from "../normalize.js";
import { connectSwitch } from "./switch.connect.js";
import { trackSwitch } from "./switch.effects.js";
import { createSwitchMachine } from "./switch.machine.js";
import type { SwitchProps } from "./switch.types.js";

function flushMicrotasks() {
  return new Promise<void>((resolve) => queueMicrotask(resolve));
}

/**
 * Renders the root and the hidden input inside a real `<form>` the way an adapter would: the
 * hidden input gets the attributes from `getHiddenInputProps()` and both refs are attached.
 */
function mount(props: SwitchProps = {}, options: { inForm?: boolean } = {}) {
  const { inForm = true } = options;
  const service = createSwitchMachine({ id: "wifi", name: "wifi", ...props });
  const api = () => connectSwitch(service, identityPropTypes);
  const container = document.createElement(inForm ? "form" : "div");
  const root = document.createElement("button");
  root.type = "button";
  const input = document.createElement("input");
  const inputProps = api().getHiddenInputProps();
  input.type = "checkbox";
  if (inputProps.name) input.name = inputProps.name as string;
  input.value = inputProps.value as string;
  input.defaultChecked = inputProps.defaultChecked as boolean;
  input.required = Boolean(inputProps.required);
  input.disabled = Boolean(inputProps.disabled);
  container.append(root, input);
  document.body.append(container);
  root.addEventListener("click", () => (api().getRootProps().onClick as () => void)());
  service.ref("root")(root);
  service.ref("hiddenInput")(input);
  const stop = trackSwitch(service);
  return { service, api, container, root, input, stop };
}

function recordEvents(target: EventTarget, types: string[]) {
  const log: Event[] = [];
  for (const type of types) target.addEventListener(type, (event) => log.push(event));
  return log;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("trackSwitch", () => {
  it("mirrors the initial state onto the hidden input", () => {
    const { input } = mount({ defaultChecked: true });
    expect(input.checked).toBe(true);
    expect(input.indeterminate).toBe(false);
  });

  it("submits the value only while checked", () => {
    const { container, root } = mount({ value: "yes" });
    const form = container as HTMLFormElement;
    expect(new FormData(form).get("wifi")).toBeNull();
    root.click();
    expect(new FormData(form).get("wifi")).toBe("yes");
    root.click();
    expect(new FormData(form).get("wifi")).toBeNull();
  });

  it("reports a user toggle with click, input, and change on the hidden input", () => {
    const { container, root, input } = mount();
    const log = recordEvents(container, ["input", "change"]);
    const checkedDuringChange: boolean[] = [];
    container.addEventListener("change", () => checkedDuringChange.push(input.checked));
    root.click();
    expect(log.map((event) => [event.type, event.target])).toEqual([
      ["input", input],
      ["change", input],
    ]);
    expect(checkedDuringChange).toEqual([true]);
  });

  it("mirrors changes through setChecked and props without events", () => {
    const { service, api, container, input } = mount({ checked: false });
    const log = recordEvents(container, ["click", "input", "change"]);
    service.setProps({ id: "wifi", name: "wifi", checked: true });
    service.flush();
    expect(input.checked).toBe(true);
    service.setProps({ id: "wifi", name: "wifi" });
    service.flush();
    api().setChecked(true);
    expect(input.checked).toBe(true);
    api().setChecked(false);
    expect(input.checked).toBe(false);
    expect(log).toEqual([]);
  });

  it("reports a controlled toggle and mirrors the parent's answer", () => {
    const onCheckedChange = vi.fn();
    const { service, container, root, input } = mount({ checked: false, onCheckedChange });
    const changes: boolean[] = [];
    container.addEventListener("change", () => changes.push(input.checked));

    root.click();
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(changes).toEqual([true]);
    // The parent has not answered yet, so the input shows the controlled state again.
    expect(input.checked).toBe(false);

    service.setProps({ id: "wifi", name: "wifi", checked: true, onCheckedChange });
    service.flush();
    expect(input.checked).toBe(true);
  });

  it("restores the hidden input when a controlled parent rejects the toggle", () => {
    const { root, input } = mount({ checked: false });
    root.click();
    expect(input.checked).toBe(false);
  });

  it("does not report ignored toggles while read-only", () => {
    const { container, root, input } = mount({ readOnly: true, defaultChecked: true });
    const log = recordEvents(container, ["input", "change"]);
    root.click();
    expect(log).toEqual([]);
    expect(input.checked).toBe(true);
  });

  it("restores the initial state when the form resets, without change events", async () => {
    const onCheckedChange = vi.fn();
    const { container, root, input, api } = mount({ defaultChecked: true, onCheckedChange });
    const form = container as HTMLFormElement;
    root.click();
    expect(api().checked).toBe(false);
    const log = recordEvents(form, ["change"]);

    form.reset();
    await flushMicrotasks();

    expect(api().checked).toBe(true);
    expect(input.checked).toBe(true);
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    expect(log).toEqual([]);
  });

  it("keeps the controlled state on the hidden input when the parent ignores a form reset", async () => {
    const onCheckedChange = vi.fn();
    const { service, container, input } = mount({ checked: false, onCheckedChange });
    service.setProps({ id: "wifi", name: "wifi", checked: true, onCheckedChange });
    service.flush();
    expect(input.checked).toBe(true);

    (container as HTMLFormElement).reset();
    await flushMicrotasks();

    expect(onCheckedChange).toHaveBeenCalledWith(false);
    expect(input.checked).toBe(true);
    expect(new FormData(container as HTMLFormElement).get("wifi")).toBe("on");
  });

  it("takes part in native validation while required", () => {
    const { container, root, input } = mount({ required: true });
    const form = container as HTMLFormElement;
    expect(form.checkValidity()).toBe(false);
    expect(input.validity.valueMissing).toBe(true);
    root.click();
    expect(form.checkValidity()).toBe(true);
  });

  it("moves focus to the root when the hidden input is focused", () => {
    const { root, input } = mount({ required: true });
    input.focus();
    expect(document.activeElement).toBe(root);
  });

  it("works outside a form and without a hidden input", () => {
    const { root, input } = mount({}, { inForm: false });
    root.click();
    expect(input.checked).toBe(true);
    const service = createSwitchMachine({ id: "loose" });
    expect(() => trackSwitch(service)()).not.toThrow();
  });

  it("stops every effect on cleanup", async () => {
    const { container, root, input, stop, api } = mount({ defaultChecked: true });
    stop();
    const log = recordEvents(container, ["change"]);
    root.click();
    expect(log).toEqual([]);
    expect(input.checked).toBe(true);
    (container as HTMLFormElement).reset();
    await flushMicrotasks();
    expect(api().checked).toBe(false);
    input.focus();
    expect(document.activeElement).toBe(input);
  });
});
