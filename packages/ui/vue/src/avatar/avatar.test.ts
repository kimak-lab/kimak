import {
  AvatarFallback as AvatarFallbackPart,
  AvatarImage as AvatarImagePart,
  AvatarRoot as AvatarRootPart,
} from "@kimak/headless-vue/avatar";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  AvatarRoot,
  avatarAttrs,
  avatarSizes,
} from "./index.js";

const SRC = "https://example.test/jane.png";

let unmount: (() => void) | undefined;

/** Mounts a render function, like a template, and returns the wrapper. */
function render(tree: () => ReturnType<typeof h> | ReturnType<typeof h>[]) {
  const wrapper = mount(defineComponent({ setup: () => tree }), { attachTo: document.body });
  unmount = () => wrapper.unmount();
  return wrapper;
}

const byTestId = (id: string) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`);
const root = () => byTestId("root") as HTMLElement;

afterEach(() => {
  unmount?.();
  unmount = undefined;
  vi.restoreAllMocks();
});

describe("Avatar sugar", () => {
  it("exposes the headless parts as flat exports and static members", () => {
    expect(Avatar.Root).toBe(AvatarRootPart);
    expect(Avatar.Image).toBe(AvatarImagePart);
    expect(Avatar.Fallback).toBe(AvatarFallbackPart);
    expect(AvatarRoot).toBe(AvatarRootPart);
    expect(AvatarImage).toBe(AvatarImagePart);
    expect(AvatarFallback).toBe(AvatarFallbackPart);
  });

  it("renders the avatar root with its parts", async () => {
    render(() =>
      h(Avatar, { "data-testid": "root" }, () => [
        h(AvatarImage, { src: SRC, alt: "Jane Doe" }),
        h(AvatarFallback, null, () => "JD"),
      ]),
    );
    await nextTick();
    expect(root().tagName).toBe("SPAN");
    expect(root()).toHaveAttribute("data-scope", "avatar");
    expect(root()).toHaveAttribute("data-slot", "root");
    expect(root()).toHaveAttribute("data-state", "loading");
    expect(document.body).toHaveTextContent("JD");
    expect(root().querySelector("[data-slot='fallback']")).toHaveTextContent("JD");
  });

  it("shows the fallback until the image loads, then the image", async () => {
    render(() =>
      h(Avatar, { "data-testid": "root" }, () => [
        h(AvatarImage, { src: SRC, alt: "Jane Doe", "data-testid": "image" }),
        h(AvatarFallback, null, () => "JD"),
      ]),
    );
    expect(root()).toHaveTextContent("JD");
    byTestId("image")?.dispatchEvent(new Event("load"));
    await nextTick();
    expect(root()).not.toHaveTextContent("JD");
    expect(byTestId("image")).toBeVisible();
    expect(root().querySelector("img[alt='Jane Doe']")).not.toBeNull();
  });

  it("writes no look attributes by default", () => {
    render(() => h(Avatar, { "data-testid": "root" }));
    expect(root()).not.toHaveAttribute("data-size");
  });

  it.each(avatarSizes)("maps the %s size to data-size", (size) => {
    render(() => h(Avatar, { "data-testid": "root", size }));
    expect(root()).toHaveAttribute("data-size", size);
  });

  it("lets a host data-size win over size", () => {
    render(() => h(Avatar, { "data-testid": "root", size: "lg", "data-size": "sm" }));
    expect(root()).toHaveAttribute("data-size", "sm");
  });

  it("forwards host attributes, refs, and machine props to the root", async () => {
    // In Vue a consumer `ref` on a component receives the component instance; `$el` is the span.
    const instance = ref<{ $el: Element } | null>(null);
    const onStatusChange = vi.fn();
    render(() =>
      h(Avatar, { id: "jane", ref: instance, class: "ring", title: "Jane", onStatusChange }, () =>
        h(AvatarImage, { src: SRC, alt: "Jane Doe", "data-testid": "image" }),
      ),
    );
    const element = document.getElementById("jane");
    expect(element).toHaveClass("ring");
    expect(element).toHaveAttribute("title", "Jane");
    expect(instance.value?.$el).toBe(element);
    byTestId("image")?.dispatchEvent(new Event("load"));
    await nextTick();
    expect(onStatusChange.mock.calls).toEqual([["loading"], ["loaded"]]);
  });

  it("renders the root as another element with as", () => {
    render(() => h(Avatar, { "data-testid": "root", as: "div", size: "sm" }));
    expect(root().tagName).toBe("DIV");
    expect(root()).toHaveAttribute("data-size", "sm");
  });

  it("emits anatomy selectors and the size from avatarAttrs", () => {
    expect(avatarAttrs({ size: "lg" })).toEqual({
      "data-scope": "avatar",
      "data-slot": "root",
      "data-size": "lg",
    });
  });

  it("has no axe violations", async () => {
    const wrapper = render(() =>
      h(Avatar, { size: "lg" }, () => [
        h(AvatarImage, { src: SRC, alt: "Jane Doe", "data-testid": "image" }),
        h(AvatarFallback, null, () => "JD"),
      ]),
    );
    await expectNoAxeViolations(wrapper.element as HTMLElement);
    byTestId("image")?.dispatchEvent(new Event("load"));
    await nextTick();
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });
});
