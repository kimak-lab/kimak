import { fireEvent, render, screen } from "@testing-library/svelte";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { tick } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AsExample from "./__fixtures__/as-example.svelte";
import AxeExample from "./__fixtures__/axe-example.svelte";
import Example from "./__fixtures__/example.svelte";
import Orphan from "./__fixtures__/orphan.svelte";
import StatusExample from "./__fixtures__/status-example.svelte";
import { Avatar, AvatarFallback, AvatarImage, AvatarRoot } from "./index.js";

const SRC = "https://example.test/jane.png";
const OTHER = "https://example.test/other.png";

type ImageResult = "loaded" | "error" | "pending";

/**
 * Makes jsdom report what a browser would for each `src`: `complete` and `naturalWidth` of an
 * image that finished loading, failed, or is still on its way. jsdom loads no images itself.
 */
function stubImages(results: Record<string, ImageResult>) {
  const result = (image: HTMLImageElement): ImageResult =>
    results[image.getAttribute("src") ?? ""] ?? "pending";
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockImplementation(function (
    this: HTMLImageElement,
  ) {
    return result(this) !== "pending";
  });
  vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockImplementation(function (
    this: HTMLImageElement,
  ) {
    return result(this) === "loaded" ? 96 : 0;
  });
}

const root = () => screen.getByTestId("root");
const image = () => screen.getByTestId("image") as HTMLImageElement;
const fallback = () => screen.queryByTestId("fallback");

/**
 * `trackAvatarImage` starts a tick after the image mounts (the guide's `$effect` + `tick()`),
 * and the parts render the status it reports one tick later, so a test that reads what it did
 * right after `render` waits for both.
 */
async function tracked() {
  await tick();
  await tick();
}

beforeEach(() => {
  stubImages({});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("Avatar", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Avatar).toEqual({ Root: AvatarRoot, Image: AvatarImage, Fallback: AvatarFallback });
  });

  it("throws when a part or useAvatar is used outside its root", () => {
    const message = "[kimak] Avatar parts must be wrapped in AvatarRoot";
    expect(() => render(Orphan)).toThrow(message);
    expect(() => render(AvatarImage, { src: SRC, alt: "" })).toThrow(message);
    expect(() => render(AvatarFallback)).toThrow(message);
  });

  it("renders the avatar anatomy", () => {
    render(Example, { id: "jane" });
    expect(root().tagName).toBe("SPAN");
    expect(root()).toHaveAttribute("data-scope", "avatar");
    expect(root()).toHaveAttribute("data-slot", "root");
    expect(root()).toHaveAttribute("id", "jane");
    expect(image().tagName).toBe("IMG");
    expect(image()).toHaveAttribute("data-slot", "image");
    expect(image()).toHaveAttribute("id", "jane:image");
    expect(image()).toHaveAttribute("src", SRC);
    expect(image()).toHaveAttribute("alt", "Jane Doe");
    expect(fallback()?.tagName).toBe("SPAN");
    expect(fallback()).toHaveAttribute("data-slot", "fallback");
    expect(fallback()).toHaveAttribute("id", "jane:fallback");
  });

  it("generates a default id and applies ids overrides", () => {
    render(Example, { ids: { image: "photo" } });
    expect(root().id).not.toBe("");
    expect(image()).toHaveAttribute("id", "photo");
    expect(fallback()?.id).toBe(`${root().id}:fallback`);
  });

  describe("loading", () => {
    it("shows the fallback and a hidden image while loading", () => {
      render(Example);
      expect(image()).toHaveAttribute("hidden");
      expect(fallback()).toHaveTextContent("JD");
      expect(screen.queryByRole("img")).toBeNull();
    });

    it("writes the status as data-state on every part", async () => {
      render(Example);
      await tracked();
      expect(root()).toHaveAttribute("data-state", "loading");
      expect(image()).toHaveAttribute("data-state", "loading");
      expect(fallback()).toHaveAttribute("data-state", "loading");

      await fireEvent.load(image());
      expect(root()).toHaveAttribute("data-state", "loaded");
      expect(image()).toHaveAttribute("data-state", "loaded");

      await fireEvent.error(image());
      expect(root()).toHaveAttribute("data-state", "error");
      expect(image()).toHaveAttribute("data-state", "error");
      expect(fallback()).toHaveAttribute("data-state", "error");
    });

    it("shows the image and removes the fallback when the image loads", async () => {
      render(Example);
      await tracked();
      await fireEvent.load(image());
      expect(image()).not.toHaveAttribute("hidden");
      expect(fallback()).toBeNull();
      expect(screen.getByRole("img", { name: "Jane Doe" })).toBe(image());
    });

    it("keeps the image hidden and the fallback after an error", async () => {
      render(Example);
      await tracked();
      await fireEvent.error(image());
      expect(image()).toHaveAttribute("hidden");
      expect(fallback()).toHaveTextContent("JD");
      expect(screen.queryByRole("img")).toBeNull();
    });

    it("renders no image and shows the fallback without a src", async () => {
      render(Example, { src: null });
      await tracked();
      expect(screen.queryByTestId("image")).toBeNull();
      expect(fallback()).toHaveAttribute("data-state", "idle");
      expect(root()).toHaveAttribute("data-state", "idle");
    });

    it("treats an empty src like no src", async () => {
      render(Example, { src: "" });
      await tracked();
      expect(screen.queryByTestId("image")).toBeNull();
      expect(root()).toHaveAttribute("data-state", "idle");
    });

    it("starts loading again when src changes", async () => {
      const { rerender } = render(Example);
      await tracked();
      await fireEvent.load(image());
      expect(fallback()).toBeNull();

      await rerender({ src: OTHER });
      await tracked();
      expect(image()).toHaveAttribute("src", OTHER);
      expect(image()).toHaveAttribute("hidden");
      expect(image()).toHaveAttribute("data-state", "loading");
      expect(root()).toHaveAttribute("data-state", "loading");
      expect(fallback()).toHaveTextContent("JD");

      await fireEvent.load(image());
      expect(root()).toHaveAttribute("data-state", "loaded");
      expect(fallback()).toBeNull();
    });

    it("goes back to idle when the src is removed", async () => {
      const { rerender } = render(Example);
      await tracked();
      await fireEvent.load(image());
      await rerender({ src: null });
      await tracked();
      expect(screen.queryByTestId("image")).toBeNull();
      expect(root()).toHaveAttribute("data-state", "idle");
      expect(fallback()).toHaveTextContent("JD");
    });

    it("is loaded at once for an image that finished before it mounted", async () => {
      stubImages({ [SRC]: "loaded" });
      const onStatusChange = vi.fn();
      render(Example, { onStatusChange });
      await tracked();
      expect(root()).toHaveAttribute("data-state", "loaded");
      expect(image()).not.toHaveAttribute("hidden");
      expect(fallback()).toBeNull();
      expect(onStatusChange.mock.calls).toEqual([["loaded"]]);
    });

    it("is an error at once for an image that failed before it mounted", async () => {
      stubImages({ [SRC]: "error" });
      render(Example);
      await tracked();
      expect(root()).toHaveAttribute("data-state", "error");
      expect(image()).toHaveAttribute("hidden");
      expect(fallback()).toHaveTextContent("JD");
    });
  });

  describe("onStatusChange", () => {
    it("fires once per change", async () => {
      const onStatusChange = vi.fn();
      const { rerender } = render(Example, { onStatusChange });
      await tracked();
      expect(onStatusChange.mock.calls).toEqual([["loading"]]);
      await fireEvent.load(image());
      await fireEvent.load(image());
      expect(onStatusChange.mock.calls).toEqual([["loading"], ["loaded"]]);
      await rerender({ src: OTHER });
      await tracked();
      await fireEvent.error(image());
      expect(onStatusChange.mock.calls).toEqual([["loading"], ["loaded"], ["loading"], ["error"]]);
    });

    it("does not fire for an avatar that never had an image", async () => {
      const onStatusChange = vi.fn();
      render(Example, { src: null, onStatusChange });
      await tracked();
      expect(onStatusChange).not.toHaveBeenCalled();
    });
  });

  describe("delayMs", () => {
    it("shows the fallback after the delay", async () => {
      vi.useFakeTimers();
      render(Example, { delayMs: 400 });
      await tracked();
      expect(fallback()).toBeNull();
      vi.advanceTimersByTime(399);
      await tick();
      expect(fallback()).toBeNull();
      vi.advanceTimersByTime(1);
      await tick();
      expect(fallback()).toHaveTextContent("JD");
    });

    it("never shows the fallback for an image that loads within the delay", async () => {
      vi.useFakeTimers();
      render(Example, { delayMs: 400 });
      await tracked();
      await fireEvent.load(image());
      vi.advanceTimersByTime(1000);
      await tick();
      expect(fallback()).toBeNull();
      expect(image()).not.toHaveAttribute("hidden");
    });

    it("shows the fallback at once when the image fails", async () => {
      vi.useFakeTimers();
      render(Example, { delayMs: 400 });
      await tracked();
      expect(fallback()).toBeNull();
      await fireEvent.error(image());
      expect(fallback()).toHaveTextContent("JD");
    });

    it("shows the fallback at once without delay", async () => {
      render(Example, { delayMs: 0 });
      await tracked();
      expect(fallback()).toHaveTextContent("JD");
    });

    it("starts the wait over when delayMs changes", async () => {
      vi.useFakeTimers();
      const { rerender } = render(Example, { delayMs: 400 });
      await tracked();
      vi.advanceTimersByTime(300);
      await rerender({ delayMs: 500 });
      vi.advanceTimersByTime(499);
      await tick();
      expect(fallback()).toBeNull();
      vi.advanceTimersByTime(1);
      await tick();
      expect(fallback()).toHaveTextContent("JD");
    });

    it("stops the timer when the avatar unmounts", async () => {
      vi.useFakeTimers();
      const { unmount } = render(Example, { delayMs: 400 });
      await tracked();
      expect(vi.getTimerCount()).toBe(1);
      unmount();
      expect(vi.getTimerCount()).toBe(0);
    });
  });

  describe("composition", () => {
    it("composes each part onto another element with as", async () => {
      render(AsExample);
      await tracked();
      expect(root().tagName).toBe("DIV");
      expect(root()).toHaveAttribute("data-slot", "root");
      expect(image()).toHaveAttribute("data-extra");
      expect(image()).toHaveAttribute("data-slot", "image");
      expect(fallback()?.tagName).toBe("B");
      expect(fallback()).toHaveAttribute("data-slot", "fallback");
      await fireEvent.load(image());
      expect(root()).toHaveAttribute("data-state", "loaded");
    });

    it("forwards host attributes, refs, and handlers", async () => {
      const rootRef = vi.fn();
      const imageRef = vi.fn();
      const onload = vi.fn();
      const onerror = vi.fn();
      render(Example, {
        ref: rootRef,
        class: "avatar",
        imageProps: {
          ref: imageRef,
          class: "photo",
          crossorigin: "anonymous",
          loading: "lazy",
          onload,
          onerror,
        },
      });
      await tracked();
      expect(root()).toHaveClass("avatar");
      expect(rootRef).toHaveBeenCalledWith(root());
      expect(imageRef).toHaveBeenCalledWith(image());
      expect(image()).toHaveClass("photo");
      expect(image()).toHaveAttribute("crossorigin", "anonymous");
      expect(image()).toHaveAttribute("loading", "lazy");
      await fireEvent.load(image());
      expect(onload).toHaveBeenCalledTimes(1);
      expect(root()).toHaveAttribute("data-state", "loaded");
      await fireEvent.error(image());
      expect(onerror).toHaveBeenCalledTimes(1);
    });

    it("writes hidden as the boolean attribute and removes it once loaded", async () => {
      render(Example);
      await tracked();
      expect(image().getAttribute("hidden")).toBe("");
      expect(image().hidden).toBe(true);
      await fireEvent.load(image());
      expect(image().hasAttribute("hidden")).toBe(false);
      expect(image().hidden).toBe(false);
      await fireEvent.error(image());
      expect(image().hasAttribute("hidden")).toBe(true);
    });

    it("re-renders useAvatar consumers when the status changes", async () => {
      render(StatusExample);
      await tracked();
      expect(screen.getByRole("status")).toHaveTextContent("loading");
      await fireEvent.load(image());
      expect(screen.getByRole("status")).toHaveTextContent("loaded");
    });
  });

  it("has no axe violations while loading, loaded, and failed", async () => {
    const { container } = render(Example);
    await tracked();
    await expectNoAxeViolations(container);
    await fireEvent.load(image());
    await expectNoAxeViolations(container);
    await fireEvent.error(image());
    await expectNoAxeViolations(container);
  });

  it("has no axe violations for a decorative image and a named root", async () => {
    const { container } = render(AxeExample);
    await tracked();
    await expectNoAxeViolations(container);
  });
});
