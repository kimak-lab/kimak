import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import DirectionExample from "./__fixtures__/direction-example.svelte";

const button = () => screen.getByRole("button", { name: "Save" });
const trigger = () => screen.getByRole("button", { name: "Settings" });

describe("DirectionProvider", () => {
  it("passes its dir to the components below it", () => {
    render(DirectionExample, { dir: "rtl" });
    expect(button()).toHaveAttribute("dir", "rtl");
    expect(trigger()).toHaveAttribute("dir", "rtl");
  });

  it("updates a Button and a Popover trigger when its dir changes after mount", async () => {
    const view = render(DirectionExample, { dir: "ltr" });
    expect(button()).toHaveAttribute("dir", "ltr");
    expect(trigger()).toHaveAttribute("dir", "ltr");

    await view.rerender({ dir: "rtl" });
    expect(button()).toHaveAttribute("dir", "rtl");
    expect(trigger()).toHaveAttribute("dir", "rtl");
  });

  it("lets a component's own dir win and follows changes to it", async () => {
    const view = render(DirectionExample, { dir: "rtl", buttonDir: "ltr", popoverDir: "ltr" });
    expect(button()).toHaveAttribute("dir", "ltr");
    expect(trigger()).toHaveAttribute("dir", "ltr");

    await view.rerender({ buttonDir: undefined, popoverDir: "rtl" });
    expect(button()).toHaveAttribute("dir", "rtl");
    expect(trigger()).toHaveAttribute("dir", "rtl");
  });
});
