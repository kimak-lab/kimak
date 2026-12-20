// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { identityPropTypes } from "../normalize.js";
import { connectAvatar } from "./avatar.connect.js";
import { trackAvatarFallback, trackAvatarImage } from "./avatar.effects.js";
import { createAvatarMachine } from "./avatar.machine.js";
import type { AvatarProps } from "./avatar.types.js";

const SRC = "https://example.test/me.png";

/** An `<img>` whose `complete` and `naturalWidth` the test controls, registered as the image ref. */
function createImage(
  service: ReturnType<typeof createAvatarMachine>,
  state = { complete: false, naturalWidth: 0 },
) {
  const image = document.createElement("img");
  Object.defineProperty(image, "complete", { get: () => state.complete });
  Object.defineProperty(image, "naturalWidth", { get: () => state.naturalWidth });
  service.ref("image")(image);
  return { image, state };
}

function setup(props: AvatarProps = { id: "me" }) {
  const service = createAvatarMachine(props);
  return {
    service,
    current: () => connectAvatar(service, identityPropTypes),
  };
}

afterEach(() => {
  vi.useRealTimers();
});

describe("trackAvatarImage", () => {
  it("goes loading, then loaded on the load event, and shows the image", () => {
    const { service, current } = setup();
    const { image } = createImage(service);
    trackAvatarImage(service, SRC);
    expect(current().status).toBe("loading");
    expect(current().getRootProps()["data-state"]).toBe("loading");
    expect(current().getImageProps({ src: SRC })["data-state"]).toBe("loading");
    expect(current().getImageProps({ src: SRC }).hidden).toBe(true);

    image.dispatchEvent(new Event("load"));
    expect(current().status).toBe("loaded");
    expect(current().getRootProps()["data-state"]).toBe("loaded");
    expect(current().getFallbackProps()["data-state"]).toBe("loaded");
    const props = current().getImageProps({ src: SRC });
    expect(props["data-state"]).toBe("loaded");
    expect(props.hidden).toBeUndefined();
  });

  it("goes to error on the error event and keeps the image hidden", () => {
    const { service, current } = setup();
    const { image } = createImage(service);
    trackAvatarImage(service, SRC);
    image.dispatchEvent(new Event("error"));
    expect(current().status).toBe("error");
    expect(current().getImageProps({ src: SRC })).toMatchObject({
      "data-state": "error",
      hidden: true,
    });
  });

  it("restarts at loading for a new src and ignores the old src afterwards", () => {
    const { service, current } = setup();
    const { image } = createImage(service);
    const stopFirst = trackAvatarImage(service, SRC);
    image.dispatchEvent(new Event("load"));
    expect(current().status).toBe("loaded");

    stopFirst();
    trackAvatarImage(service, "https://example.test/other.png");
    expect(current().status).toBe("loading");
    expect(service.getSnapshot().context.src).toBe("https://example.test/other.png");

    // A result for the first src that was already on its way must not settle the new one.
    service.send({ type: "IMAGE_RESULT", src: SRC, status: "loaded" });
    expect(current().status).toBe("loading");
    image.dispatchEvent(new Event("error"));
    expect(current().status).toBe("error");
  });

  it("goes back to idle when the src is removed", () => {
    const { service, current } = setup();
    const { image } = createImage(service);
    const stop = trackAvatarImage(service, SRC);
    image.dispatchEvent(new Event("load"));
    stop();
    trackAvatarImage(service, undefined);
    expect(current().status).toBe("idle");
    expect(trackAvatarImage(service, "")).toBeTypeOf("function");
    expect(current().status).toBe("idle");
  });

  it("reports loading when the image element is not registered yet", () => {
    const { service, current } = setup();
    trackAvatarImage(service, SRC)();
    expect(current().status).toBe("loading");
  });

  it("ends up loaded for an image that was already complete when it registered", () => {
    const { service, current } = setup();
    createImage(service, { complete: true, naturalWidth: 96 });
    trackAvatarImage(service, SRC);
    expect(current().status).toBe("loaded");
  });

  it("ends up error for an image that was already complete but broken", () => {
    const { service, current } = setup();
    createImage(service, { complete: true, naturalWidth: 0 });
    trackAvatarImage(service, SRC);
    expect(current().status).toBe("error");
  });

  it("stays loading for an image that is not complete yet", () => {
    const { service, current } = setup();
    createImage(service, { complete: false, naturalWidth: 0 });
    trackAvatarImage(service, SRC);
    expect(current().status).toBe("loading");
  });

  it("removes its listeners on cleanup", () => {
    const { service, current } = setup();
    const { image } = createImage(service);
    const remove = vi.spyOn(image, "removeEventListener");
    const stop = trackAvatarImage(service, SRC);
    stop();
    expect(remove).toHaveBeenCalledWith("load", expect.any(Function));
    expect(remove).toHaveBeenCalledWith("error", expect.any(Function));
    image.dispatchEvent(new Event("load"));
    expect(current().status).toBe("loading");
  });
});

describe("onStatusChange", () => {
  it("fires once per change and never for the initial idle", () => {
    const onStatusChange = vi.fn();
    const { service } = setup({ id: "me", onStatusChange });
    const { image } = createImage(service);
    const stop = trackAvatarImage(service, undefined);
    expect(onStatusChange).not.toHaveBeenCalled();
    stop();

    trackAvatarImage(service, SRC);
    expect(onStatusChange).toHaveBeenLastCalledWith("loading");
    image.dispatchEvent(new Event("load"));
    image.dispatchEvent(new Event("load"));
    expect(onStatusChange).toHaveBeenLastCalledWith("loaded");
    expect(onStatusChange.mock.calls).toEqual([["loading"], ["loaded"]]);
  });

  it("fires once, with loaded, for an image that was already complete", () => {
    const onStatusChange = vi.fn();
    const { service } = setup({ id: "me", onStatusChange });
    createImage(service, { complete: true, naturalWidth: 10 });
    trackAvatarImage(service, SRC);
    expect(onStatusChange.mock.calls).toEqual([["loaded"]]);
  });

  it("does not fire when a new src ends in the same status", () => {
    const onStatusChange = vi.fn();
    const { service } = setup({ id: "me", onStatusChange });
    const { state } = createImage(service, { complete: true, naturalWidth: 10 });
    const stop = trackAvatarImage(service, SRC);
    stop();
    state.complete = true;
    trackAvatarImage(service, "https://example.test/other.png");
    expect(onStatusChange.mock.calls).toEqual([["loaded"]]);
  });

  it("reads the latest callback", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { service } = setup({ id: "me", onStatusChange: first });
    service.setProps({ id: "me", onStatusChange: second });
    trackAvatarImage(service, undefined);
    createImage(service);
    trackAvatarImage(service, SRC);
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith("loading");
  });
});

describe("fallback visibility and delay", () => {
  it("is visible while the image is not loaded, with no delay", () => {
    const { service, current } = setup();
    expect(current().isFallbackVisible()).toBe(true);
    createImage(service);
    trackAvatarImage(service, SRC);
    expect(current().isFallbackVisible()).toBe(true);
    expect(current().isFallbackVisible({ delayMs: 0 })).toBe(true);
  });

  it("goes when the image has loaded and comes back after an error", () => {
    const { service, current } = setup();
    const { image } = createImage(service);
    const stop = trackAvatarImage(service, SRC);
    image.dispatchEvent(new Event("load"));
    expect(current().isFallbackVisible()).toBe(false);
    stop();
    trackAvatarImage(service, "https://example.test/broken.png");
    image.dispatchEvent(new Event("error"));
    expect(current().isFallbackVisible()).toBe(true);
  });

  it("waits for delayMs before it shows", () => {
    vi.useFakeTimers();
    const { service, current } = setup();
    trackAvatarFallback(service, 300);
    expect(current().isFallbackVisible({ delayMs: 300 })).toBe(false);
    vi.advanceTimersByTime(299);
    expect(current().isFallbackVisible({ delayMs: 300 })).toBe(false);
    vi.advanceTimersByTime(1);
    expect(current().isFallbackVisible({ delayMs: 300 })).toBe(true);
  });

  it("does not delay once the image has failed", () => {
    vi.useFakeTimers();
    const { service, current } = setup();
    const { image } = createImage(service);
    trackAvatarFallback(service, 300);
    trackAvatarImage(service, SRC);
    expect(current().isFallbackVisible({ delayMs: 300 })).toBe(false);
    image.dispatchEvent(new Event("error"));
    expect(current().isFallbackVisible({ delayMs: 300 })).toBe(true);
  });

  it("never shows after the image has loaded, even when the delay runs out", () => {
    vi.useFakeTimers();
    const { service, current } = setup();
    const { image } = createImage(service);
    trackAvatarFallback(service, 300);
    trackAvatarImage(service, SRC);
    image.dispatchEvent(new Event("load"));
    vi.advanceTimersByTime(1000);
    expect(current().isFallbackVisible({ delayMs: 300 })).toBe(false);
  });

  it("starts no timer for a delay of 0 or less", () => {
    vi.useFakeTimers();
    const { service } = setup();
    trackAvatarFallback(service, 0)();
    trackAvatarFallback(service, -5)();
    trackAvatarFallback(service)();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("stops the timer on cleanup", () => {
    vi.useFakeTimers();
    const { service, current } = setup();
    const stop = trackAvatarFallback(service, 300);
    expect(vi.getTimerCount()).toBe(1);
    stop();
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(1000);
    expect(current().isFallbackVisible({ delayMs: 300 })).toBe(false);
  });

  it("starts the wait over when the effect restarts", () => {
    vi.useFakeTimers();
    const { service, current } = setup();
    const stop = trackAvatarFallback(service, 300);
    vi.advanceTimersByTime(300);
    expect(current().isFallbackVisible({ delayMs: 300 })).toBe(true);
    stop();
    trackAvatarFallback(service, 500);
    expect(current().isFallbackVisible({ delayMs: 500 })).toBe(false);
    vi.advanceTimersByTime(500);
    expect(current().isFallbackVisible({ delayMs: 500 })).toBe(true);
  });

  it("notifies subscribers only for a change", () => {
    const { service } = setup();
    const listener = vi.fn();
    service.subscribe(listener);
    trackAvatarImage(service, undefined);
    expect(listener).not.toHaveBeenCalled();
    service.send({ type: "FALLBACK_DELAY", elapsed: false });
    expect(listener).not.toHaveBeenCalled();
  });
});
