// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getHiddenCheckableInputProps,
  setInputChecked,
  setInputValue,
  trackCheckableInput,
  trackFormReset,
} from "./form.js";

function flushMicrotasks() {
  return new Promise<void>((resolve) => queueMicrotask(resolve));
}

function recordEvents(target: EventTarget, types: string[]) {
  const log: Event[] = [];
  for (const type of types) target.addEventListener(type, (event) => log.push(event));
  return log;
}

/**
 * Mimics React's value tracker: an own `checked` / `value` property on the instance that
 * remembers the last value written through it.
 */
function trackLikeReact<T extends HTMLElement>(element: T, key: "checked" | "value") {
  const descriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), key)!;
  const tracked: unknown[] = [];
  Object.defineProperty(element, key, {
    configurable: true,
    get() {
      return descriptor.get!.call(this);
    },
    set(value: unknown) {
      tracked.push(value);
      descriptor.set!.call(this, value);
    },
  });
  return tracked;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("trackFormReset", () => {
  it("runs onReset after the owning form resets its controls", async () => {
    document.body.innerHTML = `<form><input type="checkbox" checked></form>`;
    const form = document.querySelector("form")!;
    const input = document.querySelector("input")!;
    let checkedSeen: boolean | undefined;
    trackFormReset(input, () => {
      checkedSeen = input.checked;
    });

    input.checked = false;
    form.reset();
    expect(checkedSeen).toBeUndefined();
    await flushMicrotasks();
    expect(checkedSeen).toBe(true);
  });

  it("finds the form through the closest ancestor for elements without a form property", async () => {
    document.body.innerHTML = `<form><div><button type="button" role="checkbox"></button><span></span></div></form>`;
    const onReset = vi.fn();
    trackFormReset(document.querySelector("span"), onReset);
    document.querySelector("form")!.reset();
    await flushMicrotasks();
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it("follows the form attribute to a form elsewhere in the document", async () => {
    document.body.innerHTML = `<form id="settings"></form><div><input id="hidden" form="settings"></div>`;
    const onReset = vi.fn();
    trackFormReset(document.querySelector<HTMLInputElement>("#hidden"), onReset);
    document.querySelector("form")!.reset();
    await flushMicrotasks();
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it("does not fall back to the ancestor form when the form attribute names no form", async () => {
    document.body.innerHTML = `<form><input form="missing"></form>`;
    const onReset = vi.fn();
    trackFormReset(document.querySelector("input"), onReset);
    document.querySelector("form")!.reset();
    await flushMicrotasks();
    expect(onReset).not.toHaveBeenCalled();
  });

  it("skips onReset when a listener cancels the reset", async () => {
    document.body.innerHTML = `<form><input></form>`;
    const form = document.querySelector("form")!;
    const onReset = vi.fn();
    trackFormReset(document.querySelector("input"), onReset);
    // Registered after the tracker, so the tracker cannot see the cancel synchronously.
    form.addEventListener("reset", (event) => event.preventDefault());
    form.reset();
    await flushMicrotasks();
    expect(onReset).not.toHaveBeenCalled();
  });

  it("cleanup stops listening, even with a reset already in flight", async () => {
    document.body.innerHTML = `<form><input></form>`;
    const form = document.querySelector("form")!;
    const onReset = vi.fn();
    const cleanup = trackFormReset(document.querySelector("input"), onReset);

    form.reset();
    cleanup();
    await flushMicrotasks();
    form.reset();
    await flushMicrotasks();
    expect(onReset).not.toHaveBeenCalled();
  });

  it("returns a no-op cleanup for a null control or a control outside any form", () => {
    const onReset = vi.fn();
    expect(() => trackFormReset(null, onReset)()).not.toThrow();
    expect(() => trackFormReset(undefined, onReset)()).not.toThrow();
    const loose = document.createElement("input");
    document.body.append(loose);
    expect(() => trackFormReset(loose, onReset)()).not.toThrow();
    expect(onReset).not.toHaveBeenCalled();
  });
});

describe("setInputChecked", () => {
  it("sets checked and dispatches bubbling click, input, and change in that order", () => {
    document.body.innerHTML = `<form><input type="checkbox"></form>`;
    const form = document.querySelector("form")!;
    const input = document.querySelector("input")!;
    const log = recordEvents(form, ["click", "input", "change"]);

    setInputChecked(input, true);

    expect(input.checked).toBe(true);
    expect(log.map((event) => event.type)).toEqual(["click", "input", "change"]);
    expect(log.every((event) => event.bubbles && event.target === input)).toBe(true);
  });

  it("does not let the click toggle the input a second time", () => {
    document.body.innerHTML = `<input type="checkbox">`;
    const input = document.querySelector("input")!;
    let clickEvent: Event | undefined;
    input.addEventListener("click", (event) => {
      clickEvent = event;
    });

    setInputChecked(input, true);
    expect(input.checked).toBe(true);
    expect(clickEvent).toBeDefined();
    expect(clickEvent).not.toBeInstanceOf(MouseEvent);

    setInputChecked(input, false);
    expect(input.checked).toBe(false);
  });

  it("writes through the prototype setter, not an instance tracker", () => {
    document.body.innerHTML = `<input type="checkbox">`;
    const input = document.querySelector("input")!;
    const tracked = trackLikeReact(input, "checked");

    let checkedDuringClick: boolean | undefined;
    input.addEventListener("click", () => {
      checkedDuringClick = input.checked;
    });
    setInputChecked(input, true);

    expect(tracked).toEqual([]);
    expect(input.checked).toBe(true);
    expect(checkedDuringClick).toBe(true);
  });

  it("unchecks the other radios of the group", () => {
    document.body.innerHTML = `
      <form>
        <input type="radio" name="size" value="s" checked>
        <input type="radio" name="size" value="m">
      </form>`;
    const [small, medium] = document.querySelectorAll("input");
    const log = recordEvents(document.querySelector("form")!, ["click", "input", "change"]);

    setInputChecked(medium!, true);

    expect(medium!.checked).toBe(true);
    expect(small!.checked).toBe(false);
    expect(log.map((event) => event.type)).toEqual(["click", "input", "change"]);
  });

  it("does nothing when checked already matches", () => {
    document.body.innerHTML = `<input type="checkbox" checked>`;
    const input = document.querySelector("input")!;
    const log = recordEvents(input, ["click", "input", "change"]);
    setInputChecked(input, true);
    expect(log).toEqual([]);
    expect(input.checked).toBe(true);
  });
});

describe("setInputValue", () => {
  it("sets value and dispatches bubbling input and change", () => {
    document.body.innerHTML = `<form><input type="hidden" value="1"></form>`;
    const form = document.querySelector("form")!;
    const input = document.querySelector("input")!;
    const log = recordEvents(form, ["click", "input", "change"]);

    setInputValue(input, "4");

    expect(input.value).toBe("4");
    expect(log.map((event) => event.type)).toEqual(["input", "change"]);
    expect(log.every((event) => event.bubbles && event.target === input)).toBe(true);
  });

  it("writes through the prototype setter, not an instance tracker", () => {
    document.body.innerHTML = `<input value="a">`;
    const input = document.querySelector("input")!;
    const tracked = trackLikeReact(input, "value");
    setInputValue(input, "b");
    expect(tracked).toEqual([]);
    expect(input.value).toBe("b");
  });

  it("sets the value of a select and a textarea", () => {
    document.body.innerHTML = `
      <select><option value="a">A</option><option value="b">B</option></select>
      <textarea></textarea>`;
    const select = document.querySelector("select")!;
    const textarea = document.querySelector("textarea")!;
    const selectLog = recordEvents(select, ["input", "change"]);

    setInputValue(select, "b");
    setInputValue(textarea, "hello");

    expect(select.value).toBe("b");
    expect(textarea.value).toBe("hello");
    expect(selectLog.map((event) => event.type)).toEqual(["input", "change"]);
  });

  it("does nothing when the value already matches", () => {
    document.body.innerHTML = `<input value="same">`;
    const input = document.querySelector("input")!;
    const log = recordEvents(input, ["input", "change"]);
    setInputValue(input, "same");
    expect(log).toEqual([]);
  });

  it("lets a form serialize the new value", () => {
    document.body.innerHTML = `<form><input type="hidden" name="volume" value="10"></form>`;
    const form = document.querySelector("form")!;
    setInputValue(document.querySelector("input")!, "30");
    expect(new FormData(form).get("volume")).toBe("30");
  });
});

describe("trackCheckableInput", () => {
  /** A minimal stand-in for a machine: state, the last user toggle, and subscribers. */
  function createControl(initial: { checked: boolean; controlled?: boolean }) {
    document.body.innerHTML = `
      <form>
        <button type="button" id="control"></button>
        <input type="checkbox" name="terms" ${initial.checked ? "checked" : ""}>
      </form>`;
    const form = document.querySelector("form")!;
    const input = document.querySelector("input")!;
    const control = document.querySelector<HTMLButtonElement>("#control")!;
    const listeners = new Set<() => void>();
    const state = {
      checked: initial.checked,
      lastToggle: null as { checked: boolean } | null,
    };
    const notify = () => listeners.forEach((listener) => listener());
    const onReset = vi.fn(() => {
      // A controlled parent keeps its value: nothing changes and nobody is notified.
      if (initial.controlled) return;
      state.checked = initial.checked;
      notify();
    });
    const stop = trackCheckableInput({
      input,
      getControl: () => control,
      subscribe: (listener) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
      getChecked: () => state.checked,
      getLastToggle: () => state.lastToggle,
      onReset,
    });
    return {
      form,
      input,
      control,
      onReset,
      stop,
      /** What a user toggle does: record it, change the state, notify. */
      toggle(checked: boolean) {
        state.lastToggle = { checked };
        state.checked = checked;
        notify();
      },
      /** What a prop or a setter does: change the state without a recorded toggle. */
      set(checked: boolean) {
        state.checked = checked;
        notify();
      },
    };
  }

  it("mirrors the state onto the input when it starts and on every change", () => {
    const { input, form, set } = createControl({ checked: true });
    expect(input.checked).toBe(true);
    expect(new FormData(form).get("terms")).toBe("on");
    set(false);
    expect(input.checked).toBe(false);
    expect(new FormData(form).has("terms")).toBe(false);
  });

  it("reports a user toggle with click, input, and change, and stays silent otherwise", () => {
    const { input, toggle, set } = createControl({ checked: false });
    const log = recordEvents(input, ["click", "input", "change"]);
    set(true);
    expect(log).toEqual([]);
    toggle(false);
    expect(log.map((event) => event.type)).toEqual(["click", "input", "change"]);
    expect(input.checked).toBe(false);
  });

  it("restores the state after a form reset", async () => {
    const { form, input, onReset, toggle } = createControl({ checked: false });
    toggle(true);
    form.reset();
    await flushMicrotasks();
    expect(onReset).toHaveBeenCalledTimes(1);
    expect(input.checked).toBe(false);
  });

  it("keeps the state on the input when a reset changes nothing", async () => {
    const { form, input, set } = createControl({ checked: false, controlled: true });
    set(true);
    // The native reset puts the input back to its default (unchecked), while the controlled
    // state stays checked and no one is notified.
    form.reset();
    await flushMicrotasks();
    expect(input.checked).toBe(true);
    expect(new FormData(form).get("terms")).toBe("on");
  });

  it("moves focus to the control when the hidden input is focused", () => {
    const { input, control } = createControl({ checked: false });
    input.focus();
    expect(document.activeElement).toBe(control);
  });

  it("stops every effect on cleanup", async () => {
    const { form, input, control, onReset, stop, set } = createControl({ checked: false });
    stop();
    set(true);
    expect(input.checked).toBe(false);
    form.reset();
    await flushMicrotasks();
    expect(onReset).not.toHaveBeenCalled();
    input.focus();
    expect(document.activeElement).not.toBe(control);
  });
});

describe("getHiddenCheckableInputProps", () => {
  const ref = () => undefined;
  const base = {
    name: "terms",
    value: "on",
    form: undefined,
    required: false,
    disabled: false,
    initialChecked: true,
    ref,
  };

  it("describes a hidden native checkbox that carries the form value", () => {
    const props = getHiddenCheckableInputProps(base);
    expect(props).toMatchObject({
      type: "checkbox",
      name: "terms",
      value: "on",
      defaultChecked: true,
      tabIndex: -1,
      "aria-hidden": true,
      ref,
    });
    expect(props.style).toMatchObject({ position: "absolute", width: "1px" });
    expect(props).not.toHaveProperty("id");
    expect(props).not.toHaveProperty("checked");
  });

  it("writes required and disabled only when set, and supports radio", () => {
    expect(getHiddenCheckableInputProps(base)).toMatchObject({
      required: undefined,
      disabled: undefined,
    });
    expect(
      getHiddenCheckableInputProps({ ...base, type: "radio", required: true, disabled: true }),
    ).toMatchObject({ type: "radio", required: true, disabled: true });
  });

  it("stops the synthetic click from reaching ancestors a second time", () => {
    const stopPropagation = vi.fn();
    const onClick = getHiddenCheckableInputProps(base).onClick as (event: {
      stopPropagation: () => void;
    }) => void;
    onClick({ stopPropagation });
    expect(stopPropagation).toHaveBeenCalledTimes(1);
  });
});
