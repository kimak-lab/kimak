import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AvatarFallback as AvatarFallbackPart,
  AvatarImage as AvatarImagePart,
  AvatarRoot as AvatarRootPart,
} from "@kimak/headless-react/avatar";
import { expectNoAxeViolations } from "@kimak/test-utils";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  AvatarRoot,
  avatarAttrs,
  avatarSizes,
} from "./index.js";

const SRC = "https://example.test/jane.png";

const root = () => screen.getByTestId("root");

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

  it("renders the avatar root with its parts", () => {
    render(
      <Avatar data-testid="root">
        <AvatarImage src={SRC} alt="Jane Doe" />
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>,
    );
    expect(root().tagName).toBe("SPAN");
    expect(root()).toHaveAttribute("data-scope", "avatar");
    expect(root()).toHaveAttribute("data-slot", "root");
    expect(root()).toHaveAttribute("data-state", "loading");
    expect(screen.getByText("JD")).toHaveAttribute("data-slot", "fallback");
  });

  it("shows the fallback until the image loads, then the image", () => {
    render(
      <Avatar data-testid="root">
        <AvatarImage src={SRC} alt="Jane Doe" data-testid="image" />
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>,
    );
    expect(screen.getByText("JD")).toBeInTheDocument();
    fireEvent.load(screen.getByTestId("image"));
    expect(screen.queryByText("JD")).toBeNull();
    expect(screen.getByRole("img", { name: "Jane Doe" })).toBeInTheDocument();
  });

  it("writes no look attributes by default", () => {
    render(<Avatar data-testid="root" />);
    expect(root()).not.toHaveAttribute("data-size");
  });

  it.each(avatarSizes)("maps the %s size to data-size", (size) => {
    render(<Avatar data-testid="root" size={size} />);
    expect(root()).toHaveAttribute("data-size", size);
  });

  it("lets a host data-size win over size", () => {
    render(<Avatar data-testid="root" size="lg" data-size="sm" />);
    expect(root()).toHaveAttribute("data-size", "sm");
  });

  it("forwards host attributes, refs, and machine props to the root", () => {
    const ref = vi.fn();
    const onStatusChange = vi.fn();
    render(
      <Avatar id="jane" ref={ref} className="ring" title="Jane" onStatusChange={onStatusChange}>
        <AvatarImage src={SRC} alt="Jane Doe" data-testid="image" />
      </Avatar>,
    );
    const element = document.getElementById("jane");
    expect(element).toHaveClass("ring");
    expect(element).toHaveAttribute("title", "Jane");
    expect(ref).toHaveBeenCalledWith(element);
    fireEvent.load(screen.getByTestId("image"));
    expect(onStatusChange.mock.calls).toEqual([["loading"], ["loaded"]]);
  });

  it("emits anatomy selectors and the size from avatarAttrs", () => {
    expect(avatarAttrs({ size: "lg" })).toEqual({
      "data-scope": "avatar",
      "data-slot": "root",
      "data-size": "lg",
    });
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <Avatar size="lg">
        <AvatarImage src={SRC} alt="Jane Doe" data-testid="image" />
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>,
    );
    await expectNoAxeViolations(container);
    fireEvent.load(screen.getByTestId("image"));
    await expectNoAxeViolations(container);
  });
});
