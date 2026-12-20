import { machinePropKeys } from "@kimak/core";
import { avatarSpec } from "@kimak/spec";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { mount } from "@vue/test-utils";
import {
  createSSRApp,
  defineComponent,
  h,
  nextTick,
  ref,
  type Component,
  type PropType,
} from "vue";
import { renderToString } from "vue/server-renderer";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Avatar, AvatarFallback, AvatarImage, AvatarRoot, useAvatar } from "./index.js";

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

/**
 * An avatar with an image and a fallback. Attributes go to the root; `src` is the image's
 * (`null` renders an image part without one) and `delayMs` the fallback's.
 */
const Example = defineComponent({
  name: "AvatarExample",
  inheritAttrs: false,
  props: {
    src: { type: String as PropType<string | null>, default: SRC },
    delayMs: Number,
  },
  setup(props, { attrs }) {
    return () =>
      h(AvatarRoot, { "data-testid": "root", ...attrs }, () => [
        h(AvatarImage, { src: props.src ?? undefined, alt: "Jane Doe", "data-testid": "image" }),
        h(AvatarFallback, { delayMs: props.delayMs, "data-testid": "fallback" }, () => "JD"),
      ]);
  },
});

let unmount: (() => void) | undefined;

function render(component: Component, props: Record<string, unknown> = {}) {
  const wrapper = mount(component, { props, attachTo: document.body });
  unmount = () => wrapper.unmount();
  return wrapper;
}

/** Mounts a render function, like a template, and returns the wrapper. */
function renderTree(tree: () => ReturnType<typeof h> | ReturnType<typeof h>[]) {
  return render(defineComponent({ setup: () => tree }));
}

const byTestId = (id: string) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`);
const root = () => byTestId("root") as HTMLElement;
const image = () => byTestId("image") as HTMLImageElement;
const fallback = () => byTestId("fallback");

/** Dispatches what the browser fires on the `<img>`, then lets Vue render the new status. */
async function fire(type: "load" | "error", target: HTMLElement = image()) {
  target.dispatchEvent(new Event(type));
  await nextTick();
}

beforeEach(() => {
  stubImages({});
});

afterEach(() => {
  unmount?.();
  unmount = undefined;
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("Avatar", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Avatar).toEqual({ Root: AvatarRoot, Image: AvatarImage, Fallback: AvatarFallback });
  });

  it("declares every machine prop from the spec", () => {
    expect(Object.keys(AvatarRoot.props)).toEqual(
      expect.arrayContaining([...machinePropKeys(avatarSpec)]),
    );
  });

  it("throws when a part or useAvatar is used outside its root", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const Orphan = defineComponent({
      setup() {
        useAvatar();
        return () => null;
      },
    });
    const message = "[kimak] Avatar parts must be wrapped in AvatarRoot";
    expect(() => mount(Orphan)).toThrow(message);
    expect(() => mount(AvatarImage, { props: { src: SRC, alt: "" } })).toThrow(message);
    expect(() => mount(AvatarFallback, { slots: { default: () => "JD" } })).toThrow(message);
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
      expect(document.querySelector('[role="img"], img:not([hidden])')).toBeNull();
    });

    it("writes the status as data-state on every part", async () => {
      render(Example);
      // The image reports `loading` after mount, so the root and the fallback follow one tick
      // later.
      await nextTick();
      expect(root()).toHaveAttribute("data-state", "loading");
      expect(image()).toHaveAttribute("data-state", "loading");
      expect(fallback()).toHaveAttribute("data-state", "loading");

      await fire("load");
      expect(root()).toHaveAttribute("data-state", "loaded");
      expect(image()).toHaveAttribute("data-state", "loaded");

      await fire("error");
      expect(root()).toHaveAttribute("data-state", "error");
      expect(image()).toHaveAttribute("data-state", "error");
      expect(fallback()).toHaveAttribute("data-state", "error");
    });

    it("shows the image and removes the fallback when the image loads", async () => {
      render(Example);
      await fire("load");
      expect(image()).not.toHaveAttribute("hidden");
      expect(fallback()).toBeNull();
      expect(document.querySelector('img[alt="Jane Doe"]')).toBe(image());
      expect(image()).toBeVisible();
    });

    it("keeps the image hidden and the fallback after an error", async () => {
      render(Example);
      await fire("error");
      expect(image()).toHaveAttribute("hidden");
      expect(fallback()).toHaveTextContent("JD");
      expect(image()).not.toBeVisible();
    });

    it("renders no image and shows the fallback without a src", () => {
      render(Example, { src: null });
      expect(image()).toBeNull();
      expect(fallback()).toHaveAttribute("data-state", "idle");
      expect(root()).toHaveAttribute("data-state", "idle");
    });

    it("treats an empty src like no src", () => {
      render(Example, { src: "" });
      expect(image()).toBeNull();
      expect(root()).toHaveAttribute("data-state", "idle");
    });

    it("starts loading again when src changes", async () => {
      const wrapper = render(Example);
      await fire("load");
      expect(fallback()).toBeNull();

      await wrapper.setProps({ src: OTHER });
      expect(image()).toHaveAttribute("src", OTHER);
      expect(image()).toHaveAttribute("hidden");
      expect(image()).toHaveAttribute("data-state", "loading");
      expect(root()).toHaveAttribute("data-state", "loading");
      expect(fallback()).toHaveTextContent("JD");

      await fire("load");
      expect(root()).toHaveAttribute("data-state", "loaded");
      expect(fallback()).toBeNull();
    });

    it("goes back to idle when the src is removed", async () => {
      const wrapper = render(Example);
      await fire("load");
      await wrapper.setProps({ src: null });
      expect(image()).toBeNull();
      expect(root()).toHaveAttribute("data-state", "idle");
      expect(fallback()).toHaveTextContent("JD");
    });

    it("is loaded at once for an image that finished before it mounted", async () => {
      stubImages({ [SRC]: "loaded" });
      const onStatusChange = vi.fn();
      render(Example, { onStatusChange });
      await nextTick();
      expect(root()).toHaveAttribute("data-state", "loaded");
      expect(image()).not.toHaveAttribute("hidden");
      expect(fallback()).toBeNull();
      expect(onStatusChange.mock.calls).toEqual([["loaded"]]);
    });

    it("is an error at once for an image that failed before it mounted", async () => {
      stubImages({ [SRC]: "error" });
      render(Example);
      await nextTick();
      expect(root()).toHaveAttribute("data-state", "error");
      expect(image()).toHaveAttribute("hidden");
      expect(fallback()).toHaveTextContent("JD");
    });
  });

  describe("onStatusChange", () => {
    it("fires once per change", async () => {
      const onStatusChange = vi.fn();
      const wrapper = render(Example, { onStatusChange });
      expect(onStatusChange.mock.calls).toEqual([["loading"]]);
      await fire("load");
      await fire("load");
      expect(onStatusChange.mock.calls).toEqual([["loading"], ["loaded"]]);
      await wrapper.setProps({ src: OTHER });
      await fire("error");
      expect(onStatusChange.mock.calls).toEqual([["loading"], ["loaded"], ["loading"], ["error"]]);
    });

    it("does not fire for an avatar that never had an image", () => {
      const onStatusChange = vi.fn();
      render(Example, { src: null, onStatusChange });
      expect(onStatusChange).not.toHaveBeenCalled();
    });
  });

  describe("delayMs", () => {
    it("shows the fallback after the delay", async () => {
      vi.useFakeTimers();
      render(Example, { delayMs: 400 });
      expect(fallback()).toBeNull();
      vi.advanceTimersByTime(399);
      await nextTick();
      expect(fallback()).toBeNull();
      vi.advanceTimersByTime(1);
      await nextTick();
      expect(fallback()).toHaveTextContent("JD");
    });

    it("never shows the fallback for an image that loads within the delay", async () => {
      vi.useFakeTimers();
      render(Example, { delayMs: 400 });
      await fire("load");
      vi.advanceTimersByTime(1000);
      await nextTick();
      expect(fallback()).toBeNull();
      expect(image()).not.toHaveAttribute("hidden");
    });

    it("shows the fallback at once when the image fails", async () => {
      vi.useFakeTimers();
      render(Example, { delayMs: 400 });
      expect(fallback()).toBeNull();
      await fire("error");
      expect(fallback()).toHaveTextContent("JD");
    });

    it("shows the fallback at once without delay", () => {
      render(Example, { delayMs: 0 });
      expect(fallback()).toHaveTextContent("JD");
    });

    it("starts the wait over when delayMs changes", async () => {
      vi.useFakeTimers();
      const wrapper = render(Example, { delayMs: 400 });
      vi.advanceTimersByTime(300);
      await wrapper.setProps({ delayMs: 500 });
      vi.advanceTimersByTime(499);
      await nextTick();
      expect(fallback()).toBeNull();
      vi.advanceTimersByTime(1);
      await nextTick();
      expect(fallback()).toHaveTextContent("JD");
    });

    it("stops the timer when the avatar unmounts", () => {
      vi.useFakeTimers();
      const wrapper = render(Example, { delayMs: 400 });
      expect(vi.getTimerCount()).toBe(1);
      wrapper.unmount();
      expect(vi.getTimerCount()).toBe(0);
    });
  });

  describe("composition", () => {
    it("composes each part onto another element with as", async () => {
      renderTree(() =>
        h(AvatarRoot, { as: "div", "data-testid": "root" }, () => [
          h(AvatarImage, {
            src: SRC,
            alt: "Jane Doe",
            as: "img",
            "data-extra": "",
            "data-testid": "image",
          }),
          h(AvatarFallback, { as: "b", "data-testid": "fallback" }, () => "JD"),
        ]),
      );
      expect(root().tagName).toBe("DIV");
      expect(root()).toHaveAttribute("data-slot", "root");
      expect(image()).toHaveAttribute("data-extra");
      expect(image()).toHaveAttribute("data-slot", "image");
      expect(fallback()?.tagName).toBe("B");
      expect(fallback()).toHaveAttribute("data-slot", "fallback");
      await fire("load");
      expect(root()).toHaveAttribute("data-state", "loaded");
    });

    it("forwards host attributes, refs, and handlers", async () => {
      // In Vue a consumer `ref` on a component receives the component instance; `$el` is the
      // element.
      const rootRef = ref<{ $el: Element } | null>(null);
      const imageRef = ref<{ $el: Element } | null>(null);
      const onLoad = vi.fn();
      const onError = vi.fn();
      renderTree(() =>
        h(AvatarRoot, { ref: rootRef, class: "avatar", "data-testid": "root" }, () =>
          h(AvatarImage, {
            ref: imageRef,
            src: SRC,
            alt: "Jane Doe",
            class: "photo",
            crossorigin: "anonymous",
            loading: "lazy",
            onLoad,
            onError,
            "data-testid": "image",
          }),
        ),
      );
      expect(root()).toHaveClass("avatar");
      expect(rootRef.value?.$el).toBe(root());
      expect(imageRef.value?.$el).toBe(image());
      expect(image()).toHaveClass("photo");
      expect(image()).toHaveAttribute("crossorigin", "anonymous");
      expect(image()).toHaveAttribute("loading", "lazy");
      await fire("load");
      expect(onLoad).toHaveBeenCalledTimes(1);
      expect(root()).toHaveAttribute("data-state", "loaded");
      await fire("error");
      expect(onError).toHaveBeenCalledTimes(1);
    });

    it("writes hidden as the boolean attribute and removes it once loaded", async () => {
      render(Example);
      expect(image().getAttribute("hidden")).toBe("");
      expect(image().hidden).toBe(true);
      await fire("load");
      expect(image().hasAttribute("hidden")).toBe(false);
      expect(image().hidden).toBe(false);
      await fire("error");
      expect(image().hasAttribute("hidden")).toBe(true);
    });

    it("reads the status through the useAvatar getter and follows its changes", async () => {
      const Status = defineComponent({
        setup() {
          const getAvatar = useAvatar();
          return () => h("output", getAvatar().status);
        },
      });
      renderTree(() =>
        h(AvatarRoot, null, () => [
          h(AvatarImage, { src: SRC, alt: "Jane Doe", "data-testid": "image" }),
          h(Status),
        ]),
      );
      const status = () => document.querySelector("output");
      await nextTick();
      expect(status()).toHaveTextContent("loading");
      await fire("load");
      expect(status()).toHaveTextContent("loaded");
    });
  });

  describe("server rendering", () => {
    it("puts the image and the fallback in the HTML, because nothing has loaded on the server", async () => {
      const html = await renderToString(createSSRApp(Example, { id: "jane" }));
      expect(html).toMatch(/<img[^>]*src="https:\/\/example\.test\/jane\.png"/);
      expect(html).toMatch(/<img[^>]*\shidden[\s>]/);
      expect(html).toContain('alt="Jane Doe"');
      expect(html).toContain(">JD</span>");
      expect(html).toContain('data-state="loading"');
    });

    it("leaves the fallback out of the HTML while a delay is set", async () => {
      const html = await renderToString(createSSRApp(Example, { id: "jane", delayMs: 400 }));
      expect(html).toContain("<img");
      expect(html).not.toContain("JD");
    });

    it("renders only the fallback for an avatar without a src", async () => {
      const html = await renderToString(createSSRApp(Example, { id: "jane", src: null }));
      expect(html).not.toContain("<img");
      expect(html).toContain(">JD</span>");
      expect(html).toContain('data-state="idle"');
    });

    async function hydrate(result: ImageResult) {
      const container = document.body.appendChild(document.createElement("div"));
      container.innerHTML = await renderToString(createSSRApp(Example, { id: "jane" }));
      stubImages({ [SRC]: result });
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      const app = createSSRApp(Example, { id: "jane" });
      app.mount(container);
      unmount = () => app.unmount();
      await nextTick();
      return { warn, error };
    }

    it("settles an image that finished before hydration, after server rendering and hydration", async () => {
      const { warn, error } = await hydrate("loaded");
      expect(root()).toHaveAttribute("data-state", "loaded");
      expect(image()).not.toHaveAttribute("hidden");
      expect(fallback()).toBeNull();
      expect(warn).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
    });

    it("settles an image that failed before hydration, after server rendering and hydration", async () => {
      const { warn, error } = await hydrate("error");
      expect(root()).toHaveAttribute("data-state", "error");
      expect(image()).toHaveAttribute("hidden");
      expect(fallback()).toHaveTextContent("JD");
      expect(warn).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
    });

    it("keeps the loading state and follows the load event after hydration", async () => {
      const { warn, error } = await hydrate("pending");
      expect(root()).toHaveAttribute("data-state", "loading");
      expect(image()).toHaveAttribute("hidden");
      await fire("load");
      expect(root()).toHaveAttribute("data-state", "loaded");
      expect(fallback()).toBeNull();
      expect(warn).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
    });
  });

  it("has no axe violations while loading, loaded, and failed", async () => {
    const wrapper = render(Example);
    await expectNoAxeViolations(wrapper.element as HTMLElement);
    await fire("load");
    await expectNoAxeViolations(wrapper.element as HTMLElement);
    await fire("error");
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });

  it("has no axe violations for a decorative image and a named root", async () => {
    const wrapper = renderTree(() =>
      h("div", [
        h(AvatarRoot, { role: "img", "aria-label": "Jane Doe" }, () =>
          h(AvatarFallback, null, () => "JD"),
        ),
        h(AvatarRoot, null, () => [
          h(AvatarImage, { src: SRC, alt: "" }),
          h(AvatarFallback, { "aria-hidden": "true" }, () => "JD"),
        ]),
        h("p", "Jane Doe"),
      ]),
    );
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });
});
