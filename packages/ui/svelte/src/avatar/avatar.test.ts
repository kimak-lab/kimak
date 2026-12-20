import { render, screen, fireEvent } from "@testing-library/svelte";
import {
  AvatarFallback as AvatarFallbackPart,
  AvatarImage as AvatarImagePart,
  AvatarRoot as AvatarRootPart,
} from "@kimak/headless-svelte/avatar";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { tick } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import Bare from "./__fixtures__/bare.svelte";
import Fixture from "./__fixtures__/avatar.svelte";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  AvatarRoot,
  avatarAttrs,
  avatarSizes,
} from "./index.js";

const root = () => screen.getByTestId("root");
const image = () => screen.getByTestId("image");

/** The image part reports its status a tick after mount, and the parts render it one tick later. */
async function tracked() {
  await tick();
  await tick();
}

afterEach(() => {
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
    render(Fixture);
    await tracked();
    expect(root().tagName).toBe("SPAN");
    expect(root()).toHaveAttribute("data-scope", "avatar");
    expect(root()).toHaveAttribute("data-slot", "root");
    expect(root()).toHaveAttribute("data-state", "loading");
    expect(screen.getByText("JD")).toHaveAttribute("data-slot", "fallback");
  });

  it("shows the fallback until the image loads, then the image", async () => {
    render(Fixture);
    await tracked();
    expect(screen.getByText("JD")).toBeInTheDocument();
    await fireEvent.load(image());
    expect(screen.queryByText("JD")).toBeNull();
    expect(screen.getByRole("img", { name: "Jane Doe" })).toBeInTheDocument();
  });

  it("writes no look attributes by default", () => {
    render(Bare);
    expect(root()).not.toHaveAttribute("data-size");
  });

  it.each(avatarSizes)("maps the %s size to data-size", (size) => {
    render(Bare, { size });
    expect(root()).toHaveAttribute("data-size", size);
  });

  it("lets a host data-size win over size", () => {
    render(Bare, { size: "lg", "data-size": "sm" });
    expect(root()).toHaveAttribute("data-size", "sm");
  });

  it("forwards host attributes, refs, and machine props to the root", async () => {
    const ref = vi.fn();
    const onStatusChange = vi.fn();
    render(Fixture, { id: "jane", ref, class: "ring", title: "Jane", onStatusChange });
    await tracked();
    const element = document.getElementById("jane");
    expect(element).toBe(root());
    expect(element).toHaveClass("ring");
    expect(element).toHaveAttribute("title", "Jane");
    expect(ref).toHaveBeenCalledWith(element);
    await fireEvent.load(image());
    expect(onStatusChange.mock.calls).toEqual([["loading"], ["loaded"]]);
  });

  it("renders the root as another element with as", () => {
    render(Bare, { as: "div", size: "sm" });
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
    const { container } = render(Fixture, { size: "lg" });
    await tracked();
    await expectNoAxeViolations(container);
    await fireEvent.load(image());
    await expectNoAxeViolations(container);
  });
});
