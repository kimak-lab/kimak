// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { identityPropTypes } from "../normalize.js";
import { connectSlider } from "./slider.connect.js";
import { trackSlider } from "./slider.effects.js";
import { createSliderMachine } from "./slider.machine.js";
import type { SliderProps } from "./slider.types.js";

function flushMicrotasks() {
  return new Promise<void>((resolve) => queueMicrotask(resolve));
}

/**
 * Renders the root, the track, one thumb, and one hidden input per value inside a real `<form>`
 * the way an adapter would, with a 200px-wide track at x = 100.
 */
function mount(props: SliderProps = {}) {
  const service = createSliderMachine({ id: "price", name: "price", ...props });
  const api = () => connectSlider(service, identityPropTypes);
  const form = document.createElement("form");
  const root = document.createElement("div");
  const track = document.createElement("div");
  root.append(track);
  root.setAttribute("data-scope", "slider");
  root.setAttribute("data-slot", "root");
  track.getBoundingClientRect = () => new DOMRect(100, 0, 200, 10);
  service.ref("root")(root);
  service.ref("track")(track);
  const thumbs = api().value.map((_, index) => {
    const thumb = document.createElement("span");
    thumb.tabIndex = 0;
    thumb.setAttribute("data-scope", "slider");
    thumb.setAttribute("data-slot", "thumb");
    thumb.setAttribute("data-index", String(index));
    root.append(thumb);
    service.ref(`thumb:${index}`)(thumb);
    return thumb;
  });
  const inputs = api().value.map((_, index) => {
    const props = api().getHiddenInputProps({ index });
    const input = document.createElement("input");
    input.type = "range";
    input.min = String(props.min);
    input.max = String(props.max);
    input.step = "any";
    if (props.name) input.name = props.name as string;
    input.defaultValue = props.defaultValue as string;
    input.disabled = Boolean(props.disabled);
    input.setAttribute("data-scope", "slider");
    input.setAttribute("data-slot", "hiddenInput");
    root.append(input);
    service.ref(`hiddenInput:${index}`)(input);
    return input;
  });
  form.append(root);
  document.body.append(form);
  root.addEventListener("pointerdown", (event) =>
    (api().getRootProps().onPointerDown as (event: PointerEvent) => void)(event),
  );
  const stop = trackSlider(service);
  return { service, api, form, root, thumbs, inputs, stop };
}

function pointer(type: string, clientX: number, target: EventTarget = document) {
  const event = new PointerEvent(type, { pointerId: 1, clientX, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
}

function recordEvents(target: EventTarget, types: string[]) {
  const log: string[] = [];
  for (const type of types) target.addEventListener(type, () => log.push(type));
  return log;
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("trackSlider", () => {
  it("mirrors the values onto the hidden inputs", () => {
    const { inputs, form } = mount({ defaultValue: [20, 80] });
    expect(inputs.map((input) => input.value)).toEqual(["20", "80"]);
    expect(new FormData(form).getAll("price[]")).toEqual(["20", "80"]);
  });

  it("reports a user change with bubbling input and change events", () => {
    const { api, form, inputs } = mount({ defaultValue: [20] });
    const log = recordEvents(form, ["input", "change"]);
    (api().getThumbProps().onKeyDown as (event: object) => void)({
      key: "ArrowRight",
      shiftKey: false,
      preventDefault: () => {},
    });
    expect(inputs[0]?.value).toBe("21");
    expect(log).toEqual(["input", "change"]);
  });

  it("mirrors controlled and programmatic changes silently", () => {
    const { api, service, form, inputs } = mount({ value: [20], onValueChange: vi.fn() });
    const log = recordEvents(form, ["input", "change"]);
    service.setProps({ id: "price", name: "price", value: [40] });
    service.flush();
    expect(inputs[0]?.value).toBe("40");
    api().setValue([60]);
    expect(log).toEqual([]);
  });

  it("restores the initial values when the form resets", async () => {
    const onValueChange = vi.fn();
    const { api, form, inputs } = mount({ defaultValue: [20, 80], onValueChange });
    api().setValue([30, 40]);
    expect(inputs.map((input) => input.value)).toEqual(["30", "40"]);
    form.reset();
    await flushMicrotasks();
    expect(api().value).toEqual([20, 80]);
    expect(inputs.map((input) => input.value)).toEqual(["20", "80"]);
    expect(onValueChange).toHaveBeenLastCalledWith([20, 80]);
  });

  it("moves focus to the thumb when its hidden input receives focus", () => {
    const { thumbs, inputs } = mount({ defaultValue: [20, 80] });
    inputs[1]?.focus();
    expect(document.activeElement).toBe(thumbs[1]);
  });

  it("does nothing without a root", () => {
    const service = createSliderMachine({});
    expect(trackSlider(service)).toBeTypeOf("function");
  });
});

describe("slider pointer drag", () => {
  it("moves the closest thumb to the pointer, focuses it, and follows the pointer once per frame", () => {
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      frames.push(callback);
      return frames.length;
    });
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    const { api, root, thumbs } = mount({ defaultValue: [20, 80], onValueChange, onValueCommit });

    const down = pointer("pointerdown", 260, root);
    expect(down.defaultPrevented).toBe(true);
    expect(api().value).toEqual([20, 80]);
    expect(api().dragging).toBe(true);
    expect(document.activeElement).toBe(thumbs[1]);

    pointer("pointermove", 220);
    pointer("pointermove", 240);
    expect(frames).toHaveLength(1);
    expect(api().value).toEqual([20, 80]);
    frames[0]?.(0);
    expect(api().value).toEqual([20, 70]);
    expect(onValueChange).toHaveBeenCalledTimes(1);

    pointer("pointermove", 250);
    pointer("pointerup", 250);
    expect(api().value).toEqual([20, 75]);
    expect(api().dragging).toBe(false);
    expect(onValueCommit).toHaveBeenCalledWith([20, 75]);
  });

  it("measures from the right in rtl and from the bottom when vertical", () => {
    const rtl = mount({ defaultValue: [50], dir: "rtl" });
    pointer("pointerdown", 150, rtl.root);
    expect(rtl.api().value).toEqual([75]);
    pointer("pointerup", 150);
    document.body.innerHTML = "";

    const vertical = mount({ defaultValue: [50], orientation: "vertical" });
    (vertical.root.firstElementChild as HTMLElement).getBoundingClientRect = () =>
      new DOMRect(0, 100, 10, 200);
    vertical.root.dispatchEvent(
      new PointerEvent("pointerdown", { pointerId: 1, clientY: 150, bubbles: true }),
    );
    expect(vertical.api().value).toEqual([75]);
  });

  it("ignores secondary buttons, and the pointer while disabled or read-only", () => {
    const { root, api } = mount({ defaultValue: [50] });
    root.dispatchEvent(
      new PointerEvent("pointerdown", { pointerId: 1, button: 2, clientX: 120, bubbles: true }),
    );
    expect(api().value).toEqual([50]);
    document.body.innerHTML = "";

    for (const flags of [{ disabled: true }, { readOnly: true }]) {
      const mounted = mount({ defaultValue: [50], ...flags });
      const down = pointer("pointerdown", 120, mounted.root);
      expect(mounted.api().value).toEqual([50]);
      expect(down.defaultPrevented).toBe(false);
      mounted.stop();
    }
  });

  it("ends a running drag when the effect stops", () => {
    const onValueCommit = vi.fn();
    const { root, api, stop } = mount({ defaultValue: [50], onValueCommit });
    pointer("pointerdown", 120, root);
    expect(api().dragging).toBe(true);
    stop();
    expect(api().dragging).toBe(false);
    expect(onValueCommit).toHaveBeenCalledWith([10]);
    pointer("pointermove", 300);
    pointer("pointerup", 300);
    expect(api().value).toEqual([10]);
  });
});
