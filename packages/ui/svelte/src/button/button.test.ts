import { ButtonIndicator, ButtonRoot } from "@kimak/headless-svelte";
import { render, screen } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";
import Fixture from "./__fixtures__/button.svelte";
import { Button, buttonAttrs } from "./index.js";

describe("buttonAttrs", () => {
  it("emits anatomy selectors and look data attributes", () => {
    expect(buttonAttrs({ variant: "outline", size: "sm" })).toEqual({
      "data-scope": "button",
      "data-slot": "root",
      "data-variant": "outline",
      "data-size": "sm",
    });
  });
});

describe("Button sugar", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Button.Root).toBe(ButtonRoot);
    expect(Button.Indicator).toBe(ButtonIndicator);
  });

  it("writes look props as data attributes and bundles the indicator", () => {
    render(Fixture, { variant: "outline", size: "sm" });
    const root = screen.getByRole("button", { name: "Save" });
    expect(root).toHaveAttribute("data-variant", "outline");
    expect(root).toHaveAttribute("data-size", "sm");
    expect(root.querySelector('[data-slot="indicator"]')).not.toBeNull();
  });

  it("forwards host attributes and ref to the button", () => {
    const ref = vi.fn();
    render(Fixture, { class: "save", title: "Save the draft", ref });
    const root = screen.getByRole("button", { name: "Save" });
    expect(root).toHaveClass("save");
    expect(root).toHaveAttribute("title", "Save the draft");
    expect(ref).toHaveBeenCalledWith(root);
  });
});
