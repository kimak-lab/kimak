import { expectNoAxeViolations } from "@kimak/test-utils";
import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import A11yFixture from "./__fixtures__/kbd-a11y.svelte";
import GroupFixture from "./__fixtures__/kbd-group.svelte";
import Fixture from "./__fixtures__/kbd.svelte";
import { kbdAttrs, kbdGroupAttrs } from "./index.js";

describe("Kbd", () => {
  it("renders a kbd with the kbd anatomy", () => {
    render(Fixture);
    const key = screen.getByText("Esc");
    expect(key.tagName).toBe("KBD");
    expect(key).toHaveAttribute("data-scope", "kbd");
    expect(key).toHaveAttribute("data-slot", "root");
  });

  it("renders a group of keys inside a kbd", () => {
    render(GroupFixture);
    const group = screen.getByTestId("group");
    expect(group.tagName).toBe("KBD");
    expect(group).toHaveAttribute("data-scope", "kbd");
    expect(group).toHaveAttribute("data-slot", "group");
    expect(group).toHaveTextContent("Ctrl+K");
    expect(screen.getByText("Ctrl").parentElement).toBe(group);
  });

  it("forwards host attributes and class", () => {
    render(Fixture, { id: "close-key", title: "Escape", class: "ms-auto" });
    const key = screen.getByText("Esc");
    expect(key).toHaveAttribute("id", "close-key");
    expect(key).toHaveAttribute("title", "Escape");
    expect(key).toHaveClass("ms-auto");
  });

  it("lets a consumer data-* attribute win", () => {
    render(Fixture, { "data-slot": "key" });
    expect(screen.getByText("Esc")).toHaveAttribute("data-slot", "key");
  });

  it("renders as another element", () => {
    render(Fixture, { label: "⌘", as: "abbr", title: "Command" });
    const key = screen.getByTitle("Command");
    expect(key.tagName).toBe("ABBR");
    expect(key).toHaveAttribute("data-scope", "kbd");
    expect(key).toHaveAttribute("data-slot", "root");
  });

  it("has no axe violations", async () => {
    const { container } = render(A11yFixture);
    await expectNoAxeViolations(container);
  });
});

describe("kbd helpers", () => {
  it("re-exports the spec anatomy helpers", () => {
    expect(kbdAttrs()).toEqual({ "data-scope": "kbd", "data-slot": "root" });
    expect(kbdGroupAttrs()).toEqual({ "data-scope": "kbd", "data-slot": "group" });
  });
});
