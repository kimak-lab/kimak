// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { trackCollapsibleContent } from "./collapsible.effects.js";

const HEIGHT = "--kimak-collapsible-content-height";
const WIDTH = "--kimak-collapsible-content-width";

/** An element whose layout sizes are fixed by the test, since jsdom has no layout. */
function mount(size: { height: number; width: number } = { height: 120, width: 300 }) {
  const content = document.createElement("div");
  content.dataset.state = "open";
  document.body.append(content);
  const current = { ...size };
  Object.defineProperty(content, "scrollHeight", { configurable: true, get: () => current.height });
  Object.defineProperty(content, "scrollWidth", { configurable: true, get: () => current.width });
  return { content, size: current };
}

/** A ResizeObserver that lets the test fire its callback. */
function stubResizeObserver() {
  const instances: { callback: () => void; observe: Mock; disconnect: Mock }[] = [];
  type Mock = ReturnType<typeof vi.fn>;
  class FakeResizeObserver {
    observe = vi.fn();
    disconnect = vi.fn();
    constructor(public callback: () => void) {
      instances.push(this);
    }
  }
  vi.stubGlobal("ResizeObserver", FakeResizeObserver);
  return instances;
}

const flushMutations = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("trackCollapsibleContent", () => {
  it("writes the natural height and width as inline custom properties", () => {
    const { content } = mount({ height: 120, width: 300 });
    trackCollapsibleContent(content);
    expect(content.style.getPropertyValue(HEIGHT)).toBe("120px");
    expect(content.style.getPropertyValue(WIDTH)).toBe("300px");
  });

  it("writes to custom variable names", () => {
    const { content } = mount();
    trackCollapsibleContent(content, { heightVar: "--panel-height", widthVar: "--panel-width" });
    expect(content.style.getPropertyValue("--panel-height")).toBe("120px");
    expect(content.style.getPropertyValue("--panel-width")).toBe("300px");
    expect(content.style.getPropertyValue(HEIGHT)).toBe("");
    expect(content.style.getPropertyValue(WIDTH)).toBe("");
  });

  it("ignores a measurement without layout and keeps the last size", () => {
    const { content, size } = mount({ height: 0, width: 0 });
    const stop = trackCollapsibleContent(content);
    expect(content.style.getPropertyValue(HEIGHT)).toBe("");

    size.height = 80;
    size.width = 200;
    content.setAttribute("data-state", "closed");
    return flushMutations().then(() => {
      expect(content.style.getPropertyValue(HEIGHT)).toBe("80px");
      size.height = 0;
      size.width = 0;
      content.setAttribute("hidden", "");
      return flushMutations().then(() => {
        expect(content.style.getPropertyValue(HEIGHT)).toBe("80px");
        expect(content.style.getPropertyValue(WIDTH)).toBe("200px");
        stop();
      });
    });
  });

  it("measures again when the ResizeObserver reports a new size", () => {
    const observers = stubResizeObserver();
    const { content, size } = mount();
    trackCollapsibleContent(content);
    expect(observers).toHaveLength(1);
    expect(observers[0]?.observe).toHaveBeenCalledWith(content);

    size.height = 200;
    observers[0]?.callback();
    expect(content.style.getPropertyValue(HEIGHT)).toBe("200px");
    expect(content.style.getPropertyValue(WIDTH)).toBe("300px");
  });

  it("measures again when the open state changes", async () => {
    const { content, size } = mount();
    trackCollapsibleContent(content);
    size.height = 150;
    content.setAttribute("data-state", "closed");
    await flushMutations();
    expect(content.style.getPropertyValue(HEIGHT)).toBe("150px");
  });

  it("writes a variable only when its value changed", () => {
    const observers = stubResizeObserver();
    const { content } = mount();
    const setProperty = vi.spyOn(content.style, "setProperty");
    trackCollapsibleContent(content);
    expect(setProperty).toHaveBeenCalledTimes(2);
    observers[0]?.callback();
    observers[0]?.callback();
    expect(setProperty).toHaveBeenCalledTimes(2);
  });

  it("removes the variables and disconnects the observer on cleanup", async () => {
    const observers = stubResizeObserver();
    const { content, size } = mount();
    const stop = trackCollapsibleContent(content);
    stop();
    expect(content.style.getPropertyValue(HEIGHT)).toBe("");
    expect(content.style.getPropertyValue(WIDTH)).toBe("");
    expect(observers[0]?.disconnect).toHaveBeenCalledTimes(1);

    size.height = 10;
    content.setAttribute("data-state", "closed");
    await flushMutations();
    expect(content.style.getPropertyValue(HEIGHT)).toBe("");
  });

  it("keeps the inline styles the consumer wrote", () => {
    const { content } = mount();
    content.style.color = "red";
    const stop = trackCollapsibleContent(content);
    stop();
    expect(content.style.color).toBe("red");
  });

  it("does not throw without ResizeObserver, MutationObserver, or layout", () => {
    vi.stubGlobal("ResizeObserver", undefined);
    vi.stubGlobal("MutationObserver", undefined);
    const content = document.createElement("div");
    expect(() => trackCollapsibleContent(content)()).not.toThrow();

    const { content: sized } = mount();
    const stop = trackCollapsibleContent(sized, { suppressInitialAnimation: true });
    expect(sized.style.getPropertyValue(HEIGHT)).toBe("120px");
    expect(sized.style.getPropertyValue("animation-name")).toBe("");
    expect(() => stop()).not.toThrow();
  });

  describe("suppressInitialAnimation", () => {
    it("does not touch the animation by default", () => {
      const { content } = mount();
      trackCollapsibleContent(content);
      expect(content.style.getPropertyValue("animation-name")).toBe("");
      expect(content.style.getPropertyValue("transition-duration")).toBe("");
    });

    it("switches the animation and transition off until the first state change", async () => {
      const { content } = mount();
      trackCollapsibleContent(content, { suppressInitialAnimation: true });
      expect(content.style.getPropertyValue("animation-name")).toBe("none");
      expect(content.style.getPropertyValue("transition-duration")).toBe("0s");

      // A resize is not a state change: the animation must stay off.
      content.setAttribute("hidden", "until-found");
      content.removeAttribute("hidden");
      await flushMutations();
      expect(content.style.getPropertyValue("animation-name")).toBe("none");

      content.setAttribute("data-state", "closed");
      await flushMutations();
      expect(content.style.getPropertyValue("animation-name")).toBe("");
      expect(content.style.getPropertyValue("transition-duration")).toBe("");
    });

    it("puts back the animation the element had inline", async () => {
      const { content } = mount();
      content.style.setProperty("animation-name", "fade");
      content.style.setProperty("transition-duration", "2s");
      trackCollapsibleContent(content, { suppressInitialAnimation: true });
      expect(content.style.getPropertyValue("animation-name")).toBe("none");

      content.setAttribute("data-state", "closed");
      await flushMutations();
      expect(content.style.getPropertyValue("animation-name")).toBe("fade");
      expect(content.style.getPropertyValue("transition-duration")).toBe("2s");
    });

    it("puts the animation back on cleanup", () => {
      const { content } = mount();
      const stop = trackCollapsibleContent(content, { suppressInitialAnimation: true });
      stop();
      expect(content.style.getPropertyValue("animation-name")).toBe("");
      expect(content.style.getPropertyValue("transition-duration")).toBe("");
    });
  });
});
