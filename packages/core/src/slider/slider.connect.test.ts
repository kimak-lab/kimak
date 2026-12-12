import { describe, expect, it, vi } from "vitest";
import { sliderSpec } from "@kimak/spec";
import { expectConnectContract } from "@kimak/test-utils";
import { identityPropTypes } from "../normalize.js";
import { visuallyHiddenStyle } from "../platform/hidden.js";
import { connectSlider, type SliderApi } from "./slider.connect.js";
import {
  createSliderMachine,
  getSliderClosestThumb,
  getSliderNextValue,
  getSliderRange,
  getSliderThumbBounds,
  selectSliderRootState,
  selectSliderThumbState,
} from "./slider.machine.js";
import type { SliderEvent, SliderProps } from "./slider.types.js";

function api(props: SliderProps = { id: "volume" }) {
  const service = createSliderMachine(props);
  return {
    service,
    current: () => connectSlider(service, identityPropTypes),
    send: (event: SliderEvent) => service.send(event),
  };
}

/** Presses a key on thumb `index` the way an adapter would, and returns the event's spy. */
function pressKey(current: () => SliderApi, index: number, key: string, shiftKey = false) {
  const preventDefault = vi.fn();
  const handler = current().getThumbProps({ index }).onKeyDown as (event: unknown) => void;
  handler({ key, shiftKey, preventDefault });
  return preventDefault;
}

describe("slider connect", () => {
  it("emits exact spec data-* and aria on every machine part", () => {
    const { current, send } = api({
      id: "volume",
      defaultValue: [40],
      disabled: false,
      readOnly: true,
      invalid: true,
      getAriaValueText: (value) => `${value} percent`,
    });
    // A drag cannot start while read-only, so the contract reads a fresh interactive slider too.
    expectConnectContract(sliderSpec, {
      root: current().getRootProps(),
      track: current().getTrackProps(),
      range: current().getRangeProps(),
      thumb: current().getThumbProps({ index: 0 }),
      hiddenInput: current().getHiddenInputProps({ index: 0 }),
    });
    const dragging = api({ id: "volume", defaultValue: [40] });
    dragging.send({ type: "DRAG_START", percent: 60 });
    expect(dragging.current().getRootProps()["data-dragging"]).toBe("");
    expect(dragging.current().getThumbProps()["data-dragging"]).toBe("");
    send({ type: "DRAG_END" });
  });

  it("renders a thumb with role slider and the value attributes", () => {
    const { current } = api({ id: "volume", defaultValue: [40] });
    expect(current().getThumbProps()).toMatchObject({
      "data-scope": "slider",
      "data-slot": "thumb",
      "data-index": 0,
      "data-orientation": "horizontal",
      id: "volume:thumb:0",
      role: "slider",
      tabIndex: 0,
      "aria-valuenow": 40,
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      "aria-orientation": "horizontal",
    });
    expect(current().getThumbProps()["aria-valuetext"]).toBeUndefined();
    expect(current().getThumbProps()["aria-disabled"]).toBeUndefined();
  });

  it("gives the root the id itself and every other part <id>:<part>", () => {
    const { current } = api({ id: "price", defaultValue: [20, 80] });
    expect(current().getRootProps().id).toBe("price");
    expect(current().getTrackProps().id).toBe("price:track");
    expect(current().getRangeProps().id).toBe("price:range");
    expect(current().getThumbProps({ index: 1 }).id).toBe("price:thumb:1");
    expect(current().getHiddenInputProps({ index: 0 })).not.toHaveProperty("id");
  });

  it("applies ids overrides, with the thumb id as a prefix", () => {
    const { current } = api({ id: "price", ids: { root: "custom", thumb: "knob" } });
    expect(current().getRootProps().id).toBe("custom");
    expect(current().getThumbProps().id).toBe("knob:0");
  });

  it("writes aria-valuetext from getAriaValueText", () => {
    const getAriaValueText = vi.fn((value: number, index: number) => `${index}: ${value}%`);
    const { current } = api({ id: "price", defaultValue: [20, 80], getAriaValueText });
    expect(current().getThumbProps({ index: 1 })["aria-valuetext"]).toBe("1: 80%");
    expect(getAriaValueText).toHaveBeenCalledWith(80, 1);
  });

  it("defaults to one thumb at min", () => {
    const { current } = api({ id: "volume", min: 10, max: 20 });
    expect(current().value).toEqual([10]);
    expect(current().getThumbProps()["aria-valuemin"]).toBe(10);
    expect(current().getThumbProps()["aria-valuemax"]).toBe(20);
  });

  it("snaps and clamps the default value", () => {
    expect(api({ defaultValue: [33.4, 140, -3] }).current().value).toEqual([33, 100, 0]);
    expect(api({ defaultValue: [0.30000000000000004], max: 1, step: 0.1 }).current().value).toEqual(
      [0.3],
    );
  });

  describe("positions", () => {
    it("places a horizontal thumb with a logical inset and centers it", () => {
      const { current } = api({ defaultValue: [25] });
      expect(current().getThumbProps().style).toEqual({
        position: "absolute",
        insetInlineStart: "25%",
        translate: "-50% 0",
      });
    });

    it("mirrors only the centering translate in rtl", () => {
      const { current } = api({ defaultValue: [25], dir: "rtl" });
      expect(current().getThumbProps().style).toEqual({
        position: "absolute",
        insetInlineStart: "25%",
        translate: "50% 0",
      });
      expect(current().getRootProps().dir).toBe("rtl");
    });

    it("places a vertical thumb from the bottom", () => {
      const { current } = api({ defaultValue: [25], orientation: "vertical" });
      expect(current().getThumbProps().style).toEqual({
        position: "absolute",
        insetBlockEnd: "25%",
        translate: "0 50%",
      });
    });

    it("fills the range from the minimum with one thumb", () => {
      const { current } = api({ defaultValue: [30] });
      expect(current().getRangeProps().style).toEqual({
        position: "absolute",
        insetInlineStart: "0%",
        insetInlineEnd: "70%",
      });
    });

    it("fills the range between the first and the last thumb", () => {
      const { current } = api({ defaultValue: [20, 50, 80] });
      expect(current().getRangeProps().style).toEqual({
        position: "absolute",
        insetInlineStart: "20%",
        insetInlineEnd: "20%",
      });
    });

    it("fills a vertical range from the bottom", () => {
      const { current } = api({ defaultValue: [20, 60], orientation: "vertical" });
      expect(current().getRangeProps().style).toEqual({
        position: "absolute",
        insetBlockEnd: "20%",
        insetBlockStart: "40%",
      });
    });

    it("computes positions relative to min and max", () => {
      const { current } = api({ defaultValue: [0], min: -50, max: 50 });
      expect(current().getThumbProps().style).toMatchObject({ insetInlineStart: "50%" });
      expect(current().getValuePercent(25)).toBe(75);
    });
  });

  describe("keyboard", () => {
    it.each([
      ["ArrowRight", false, 51],
      ["ArrowUp", false, 51],
      ["ArrowLeft", false, 49],
      ["ArrowDown", false, 49],
      ["ArrowRight", true, 60],
      ["ArrowLeft", true, 40],
      ["ArrowUp", true, 60],
      ["ArrowDown", true, 40],
      ["PageUp", false, 60],
      ["PageDown", false, 40],
      ["Home", false, 0],
      ["End", false, 100],
    ])("%s (shift: %s) moves the thumb to %d", (key, shift, expected) => {
      const { current } = api({ defaultValue: [50] });
      const preventDefault = pressKey(current, 0, key, shift);
      expect(current().value).toEqual([expected]);
      expect(preventDefault).toHaveBeenCalled();
    });

    it("mirrors ArrowLeft and ArrowRight in rtl when horizontal", () => {
      const { current } = api({ defaultValue: [50], dir: "rtl" });
      pressKey(current, 0, "ArrowRight");
      expect(current().value).toEqual([49]);
      pressKey(current, 0, "ArrowLeft");
      pressKey(current, 0, "ArrowLeft");
      expect(current().value).toEqual([51]);
    });

    it("does not mirror any arrow key when vertical, even in rtl", () => {
      const { current } = api({ defaultValue: [50], dir: "rtl", orientation: "vertical" });
      pressKey(current, 0, "ArrowRight");
      expect(current().value).toEqual([51]);
      pressKey(current, 0, "ArrowUp");
      expect(current().value).toEqual([52]);
      pressKey(current, 0, "ArrowDown");
      pressKey(current, 0, "ArrowLeft");
      expect(current().value).toEqual([50]);
    });

    it("ignores other keys without preventing their default", () => {
      const { current } = api({ defaultValue: [50] });
      const preventDefault = pressKey(current, 0, "Tab");
      expect(preventDefault).not.toHaveBeenCalled();
      expect(current().value).toEqual([50]);
    });

    it("uses largeStep when set, and ten steps otherwise", () => {
      const custom = api({ defaultValue: [50], largeStep: 25 });
      pressKey(custom.current, 0, "PageUp");
      expect(custom.current().value).toEqual([75]);
      const scaled = api({ defaultValue: [0.5], max: 1, step: 0.01 });
      pressKey(scaled.current, 0, "PageUp");
      expect(scaled.current().value).toEqual([0.6]);
    });

    it("snaps a key step to step without float error", () => {
      const { current } = api({ defaultValue: [0.2], max: 1, step: 0.1 });
      pressKey(current, 0, "ArrowRight");
      expect(current().value).toEqual([0.3]);
    });

    it("moves an off-step value to the neighboring step, as a native range input does", () => {
      const onValueChange = vi.fn();
      const { current } = api({ value: [33.4], onValueChange });
      pressKey(current, 0, "ArrowRight");
      expect(onValueChange).toHaveBeenLastCalledWith([34]);
      pressKey(current, 0, "ArrowLeft");
      expect(onValueChange).toHaveBeenLastCalledWith([33]);
    });

    it("always moves by at least one step, even with a tiny largeStep", () => {
      const { current } = api({ defaultValue: [0], step: 10, largeStep: 2 });
      pressKey(current, 0, "PageUp");
      expect(current().value).toEqual([10]);
    });

    it("clamps at min and max", () => {
      const { current } = api({ defaultValue: [99] });
      pressKey(current, 0, "PageUp");
      expect(current().value).toEqual([100]);
      pressKey(current, 0, "Home");
      pressKey(current, 0, "ArrowLeft");
      expect(current().value).toEqual([0]);
    });

    it("keeps max reachable when the range is not a multiple of step", () => {
      const { current } = api({ defaultValue: [0], max: 10, step: 3 });
      pressKey(current, 0, "End");
      expect(current().value).toEqual([10]);
      pressKey(current, 0, "ArrowLeft");
      expect(current().value).toEqual([9]);
    });
  });

  describe("thumbs never cross", () => {
    it("stops a thumb at its neighbor", () => {
      const { current } = api({ defaultValue: [40, 42] });
      pressKey(current, 0, "PageUp");
      expect(current().value).toEqual([42, 42]);
      pressKey(current, 1, "PageDown");
      expect(current().value).toEqual([42, 42]);
    });

    it("moves Home and End to the neighbors, not to min and max", () => {
      const { current } = api({ defaultValue: [20, 50, 80] });
      pressKey(current, 1, "Home");
      expect(current().value).toEqual([20, 20, 80]);
      pressKey(current, 1, "End");
      expect(current().value).toEqual([20, 80, 80]);
    });

    it("keeps minStepsBetweenThumbs steps between neighbors", () => {
      const { current } = api({ defaultValue: [20, 80], step: 5, minStepsBetweenThumbs: 2 });
      pressKey(current, 0, "End");
      expect(current().value).toEqual([70, 80]);
      pressKey(current, 1, "Home");
      pressKey(current, 1, "ArrowLeft");
      expect(current().value).toEqual([70, 80]);
      pressKey(current, 0, "Home");
      pressKey(current, 1, "Home");
      expect(current().value).toEqual([0, 10]);
    });

    it("never moves a thumb against the key when controlled neighbors are too close", () => {
      const onValueChange = vi.fn();
      const { current } = api({ value: [50, 52], minStepsBetweenThumbs: 5, onValueChange });
      pressKey(current, 0, "ArrowRight");
      pressKey(current, 0, "End");
      pressKey(current, 1, "ArrowLeft");
      pressKey(current, 1, "Home");
      expect(onValueChange).not.toHaveBeenCalled();
      pressKey(current, 0, "ArrowLeft");
      expect(onValueChange).toHaveBeenLastCalledWith([47, 52]);
    });
  });

  describe("pointer", () => {
    it("moves the closest thumb to the pointer and drags it", () => {
      const { current, send } = api({ defaultValue: [20, 80] });
      send({ type: "DRAG_START", percent: 70.4 });
      expect(current().value).toEqual([20, 70]);
      expect(current().dragging).toBe(true);
      send({ type: "DRAG_MOVE", percent: 90 });
      expect(current().value).toEqual([20, 90]);
      send({ type: "DRAG_END" });
      expect(current().dragging).toBe(false);
    });

    it("moves the pressed thumb rather than the closest one", () => {
      const { current, send } = api({ defaultValue: [40, 50] });
      send({ type: "DRAG_START", percent: 48, index: 0 });
      expect(current().value).toEqual([48, 50]);
    });

    it("snaps pointer values to step and min", () => {
      const { current, send } = api({ defaultValue: [10], min: 10, max: 30, step: 5 });
      send({ type: "DRAG_START", percent: 40 });
      expect(current().value).toEqual([20]);
      send({ type: "DRAG_MOVE", percent: 130 });
      expect(current().value).toEqual([30]);
    });

    it("stops a dragged thumb at its neighbor", () => {
      const { current, send } = api({ defaultValue: [20, 60], minStepsBetweenThumbs: 10 });
      send({ type: "DRAG_START", percent: 20, index: 0 });
      send({ type: "DRAG_MOVE", percent: 90 });
      expect(current().value).toEqual([50, 60]);
      send({ type: "DRAG_MOVE", percent: 10 });
      expect(current().value).toEqual([10, 60]);
    });

    it("drags whichever of two stacked thumbs can move toward the pointer", () => {
      const right = api({ defaultValue: [50, 50] });
      right.send({ type: "DRAG_START", percent: 50, index: 0 });
      right.send({ type: "DRAG_MOVE", percent: 70 });
      expect(right.current().value).toEqual([50, 70]);
      expect(selectSliderThumbState(right.service.getSnapshot(), 1).dragging).toBe(true);

      const left = api({ defaultValue: [50, 50] });
      left.send({ type: "DRAG_START", percent: 30, index: 1 });
      expect(left.current().value).toEqual([30, 50]);
      expect(left.service.getSnapshot().context.drag?.index).toBe(0);
    });

    it("does not hand a drag over once the dragged thumb has moved", () => {
      const { current, send, service } = api({ defaultValue: [50, 60] });
      send({ type: "DRAG_START", percent: 60, index: 1 });
      send({ type: "DRAG_MOVE", percent: 50 });
      send({ type: "DRAG_MOVE", percent: 20 });
      expect(current().value).toEqual([50, 50]);
      expect(service.getSnapshot().context.drag?.index).toBe(1);
    });

    it("ignores moves without a drag", () => {
      const { service, send } = api({ defaultValue: [20] });
      const before = service.getSnapshot();
      send({ type: "DRAG_MOVE", percent: 80 });
      send({ type: "DRAG_END" });
      expect(service.getSnapshot()).toBe(before);
    });
  });

  describe("controlled and uncontrolled", () => {
    it("changes uncontrolled from defaultValue and reports onValueChange", () => {
      const onValueChange = vi.fn();
      const { current } = api({ defaultValue: [50], onValueChange });
      pressKey(current, 0, "ArrowRight");
      expect(current().value).toEqual([51]);
      expect(onValueChange).toHaveBeenCalledWith([51]);
    });

    it("follows the controlled value and only requests changes", () => {
      const onValueChange = vi.fn();
      const { service, current } = api({ value: [50], onValueChange });
      pressKey(current, 0, "ArrowRight");
      expect(onValueChange).toHaveBeenCalledWith([51]);
      expect(current().value).toEqual([50]);
      service.setProps({ value: [51], onValueChange });
      expect(current().value).toEqual([51]);
    });

    it("does not call onValueChange when the value does not change", () => {
      const onValueChange = vi.fn();
      const { current } = api({ defaultValue: [100], onValueChange });
      pressKey(current, 0, "ArrowRight");
      pressKey(current, 0, "End");
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("requests values with setValue without committing them", () => {
      const onValueChange = vi.fn();
      const onValueCommit = vi.fn();
      const { current } = api({ defaultValue: [10], disabled: true, onValueChange, onValueCommit });
      current().setValue([30]);
      expect(current().value).toEqual([30]);
      expect(onValueChange).toHaveBeenCalledWith([30]);
      expect(onValueCommit).not.toHaveBeenCalled();
    });

    it("restores the initial values on RESET", () => {
      const onValueChange = vi.fn();
      const { current, send } = api({ defaultValue: [10, 90], onValueChange });
      pressKey(current, 0, "End");
      send({ type: "RESET" });
      expect(current().value).toEqual([10, 90]);
      expect(onValueChange).toHaveBeenLastCalledWith([10, 90]);
    });

    it("records user changes only, for the hidden inputs", () => {
      const { service, current, send } = api({ defaultValue: [10] });
      current().setValue([20]);
      expect(service.getSnapshot().context.lastChange).toBeNull();
      pressKey(current, 0, "ArrowRight");
      expect(service.getSnapshot().context.lastChange).toEqual({ value: [21] });
      send({ type: "RESET" });
      expect(service.getSnapshot().context.lastChange).toEqual({ value: [21] });
    });

    it("keeps the same context when nothing changes", () => {
      const { service, current } = api({ defaultValue: [0] });
      const before = service.getSnapshot();
      pressKey(current, 0, "ArrowLeft");
      pressKey(current, 0, "Home");
      current().setValue([0]);
      expect(service.getSnapshot()).toBe(before);
    });
  });

  describe("commit", () => {
    it("commits on every key press that moves a thumb", () => {
      const onValueCommit = vi.fn();
      const { current } = api({ defaultValue: [99], onValueCommit });
      pressKey(current, 0, "ArrowRight");
      pressKey(current, 0, "ArrowRight");
      expect(onValueCommit.mock.calls).toEqual([[[100]]]);
    });

    it("commits once when the pointer is released, with the last value", () => {
      const onValueChange = vi.fn();
      const onValueCommit = vi.fn();
      const { send } = api({ defaultValue: [20], onValueChange, onValueCommit });
      send({ type: "DRAG_START", percent: 30 });
      send({ type: "DRAG_MOVE", percent: 40 });
      send({ type: "DRAG_MOVE", percent: 50 });
      expect(onValueChange).toHaveBeenCalledTimes(3);
      expect(onValueCommit).not.toHaveBeenCalled();
      send({ type: "DRAG_END" });
      expect(onValueCommit.mock.calls).toEqual([[[50]]]);
    });

    it("does not commit a drag that ends where it started", () => {
      const onValueCommit = vi.fn();
      const { send } = api({ defaultValue: [20], onValueCommit });
      send({ type: "DRAG_START", percent: 20 });
      send({ type: "DRAG_MOVE", percent: 60 });
      send({ type: "DRAG_MOVE", percent: 20 });
      send({ type: "DRAG_END" });
      expect(onValueCommit).not.toHaveBeenCalled();
    });

    it("commits the requested value of a controlled drag", () => {
      const onValueCommit = vi.fn();
      const { send } = api({ value: [20], onValueChange: vi.fn(), onValueCommit });
      send({ type: "DRAG_START", percent: 45 });
      send({ type: "DRAG_END" });
      expect(onValueCommit).toHaveBeenCalledWith([45]);
    });
  });

  describe("disabled and read-only", () => {
    it.each([{ disabled: true }, { readOnly: true }])(
      "ignores the pointer and the keys with %o",
      (flags) => {
        const onValueChange = vi.fn();
        const { current, send } = api({ defaultValue: [50], onValueChange, ...flags });
        pressKey(current, 0, "ArrowRight");
        pressKey(current, 0, "End");
        send({ type: "DRAG_START", percent: 10 });
        send({ type: "DRAG_MOVE", percent: 10 });
        expect(current().value).toEqual([50]);
        expect(current().dragging).toBe(false);
        expect(onValueChange).not.toHaveBeenCalled();
      },
    );

    it("takes disabled thumbs out of the tab order and marks every part", () => {
      const { current } = api({ defaultValue: [50], disabled: true });
      expect(current().getThumbProps().tabIndex).toBeUndefined();
      expect(current().getThumbProps()["aria-disabled"]).toBe(true);
      expect(current().getHiddenInputProps({ index: 0 }).disabled).toBe(true);
      for (const props of [
        current().getRootProps(),
        current().getTrackProps(),
        current().getRangeProps(),
        current().getThumbProps(),
      ]) {
        expect(props["data-disabled"]).toBe("");
      }
      expect(current().getRootProps().style).toEqual({ touchAction: undefined });
    });

    it("keeps read-only thumbs focusable and marks them read-only", () => {
      const { current } = api({ defaultValue: [50], readOnly: true });
      expect(current().getThumbProps().tabIndex).toBe(0);
      expect(current().getThumbProps()["aria-readonly"]).toBe(true);
      expect(current().getThumbProps()["data-readonly"]).toBe("");
      expect(current().getRootProps()["data-readonly"]).toBe("");
      expect(current().getHiddenInputProps({ index: 0 }).disabled).toBeUndefined();
    });

    it("prevents the default of handled keys while read-only, so the page does not scroll", () => {
      const { current } = api({ defaultValue: [50], readOnly: true });
      expect(pressKey(current, 0, "ArrowDown")).toHaveBeenCalled();
    });

    it("marks an invalid slider with aria-invalid on the thumbs and data-invalid", () => {
      const { current } = api({ defaultValue: [50], invalid: true });
      expect(current().getThumbProps()["aria-invalid"]).toBe(true);
      expect(current().getThumbProps()["data-invalid"]).toBe("");
      expect(current().getRootProps()["data-invalid"]).toBe("");
    });
  });

  describe("hidden input", () => {
    it("renders a visually hidden range input that carries the initial value", () => {
      const { current } = api({ defaultValue: [30], name: "volume", form: "settings" });
      expect(current().getHiddenInputProps({ index: 0 })).toMatchObject({
        "data-scope": "slider",
        "data-slot": "hiddenInput",
        type: "range",
        name: "volume",
        form: "settings",
        min: 0,
        max: 100,
        step: "any",
        defaultValue: "30",
        tabIndex: -1,
        "aria-hidden": true,
        style: visuallyHiddenStyle,
      });
    });

    it("submits several values as name[]", () => {
      const { current } = api({ defaultValue: [20, 80], name: "price" });
      expect(current().getHiddenInputProps({ index: 0 }).name).toBe("price[]");
      expect(current().getHiddenInputProps({ index: 1 }).defaultValue).toBe("80");
    });

    it("has no name without the name prop", () => {
      expect(api({}).current().getHiddenInputProps({ index: 0 }).name).toBeUndefined();
    });
  });

  describe("slices", () => {
    it("keeps the other thumb's slice equal while one thumb is dragged", () => {
      const { service, send } = api({ defaultValue: [20, 80] });
      const before = selectSliderThumbState(service.getSnapshot(), 1);
      send({ type: "DRAG_START", percent: 30, index: 0 });
      send({ type: "DRAG_MOVE", percent: 40 });
      expect(selectSliderThumbState(service.getSnapshot(), 1)).toEqual(before);
      expect(selectSliderThumbState(service.getSnapshot(), 0)).toMatchObject({
        value: 40,
        dragging: true,
      });
    });

    it("keeps the root slice equal during a drag, after it starts", () => {
      const { service, send } = api({ defaultValue: [20, 80] });
      send({ type: "DRAG_START", percent: 30 });
      const during = selectSliderRootState(service.getSnapshot());
      send({ type: "DRAG_MOVE", percent: 40 });
      expect(selectSliderRootState(service.getSnapshot())).toEqual(during);
      expect(during).toMatchObject({ count: 2, dragging: true });
    });
  });

  it("emits the kernel prop dialect adapters must remap", () => {
    const { current } = api({ defaultValue: [50] });
    expect(current().getRootProps()).toHaveProperty("onPointerDown");
    expect(current().getRootProps()).toHaveProperty("ref");
    expect(current().getThumbProps()).toHaveProperty("onKeyDown");
    expect(current().getThumbProps()).toHaveProperty("tabIndex", 0);
    expect(current().getHiddenInputProps({ index: 0 })).toHaveProperty("defaultValue", "50");
  });
});

describe("slider helpers", () => {
  const range = getSliderRange({});

  it("resolves the defaults", () => {
    expect(range).toEqual({ min: 0, max: 100, step: 1, largeStep: 10, minDistance: 0 });
    expect(getSliderRange({ step: 0.1, minStepsBetweenThumbs: 3 })).toMatchObject({
      largeStep: 1,
      minDistance: 0.3,
    });
  });

  it("narrows a thumb's bounds by its neighbors", () => {
    expect(getSliderThumbBounds([20, 50, 80], 1, range)).toEqual({ lower: 20, upper: 80 });
    expect(getSliderThumbBounds([20, 80], 0, getSliderRange({ minStepsBetweenThumbs: 5 }))).toEqual(
      { lower: 0, upper: 75 },
    );
  });

  it("returns the same array when a thumb does not move", () => {
    const value = [20, 80];
    expect(getSliderNextValue(value, 0, 20.2, range, true)).toBe(value);
    expect(getSliderNextValue(value, 5, 30, range, true)).toBe(value);
  });

  it("picks the closest thumb, and among stacked thumbs the one that can move", () => {
    expect(getSliderClosestThumb([20, 80], 60)).toBe(1);
    expect(getSliderClosestThumb([50, 50], 70)).toBe(1);
    expect(getSliderClosestThumb([50, 50], 30)).toBe(0);
    expect(getSliderClosestThumb([], 30)).toBe(-1);
  });
});
