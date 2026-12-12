import { expectNoAxeViolations } from "@kimak/test-utils";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Kbd, KbdGroup, kbdAttrs, kbdGroupAttrs } from "./index.js";

describe("Kbd", () => {
  it("renders a kbd with the kbd anatomy", () => {
    render(<Kbd>Esc</Kbd>);
    const key = screen.getByText("Esc");
    expect(key.tagName).toBe("KBD");
    expect(key).toHaveAttribute("data-scope", "kbd");
    expect(key).toHaveAttribute("data-slot", "root");
  });

  it("renders a group of keys inside a kbd", () => {
    render(
      <KbdGroup data-testid="group">
        <Kbd>Ctrl</Kbd>+<Kbd>K</Kbd>
      </KbdGroup>,
    );
    const group = screen.getByTestId("group");
    expect(group.tagName).toBe("KBD");
    expect(group).toHaveAttribute("data-scope", "kbd");
    expect(group).toHaveAttribute("data-slot", "group");
    expect(group).toHaveTextContent("Ctrl+K");
    expect(screen.getByText("Ctrl").parentElement).toBe(group);
  });

  it("forwards host attributes and class", () => {
    render(
      <Kbd id="close-key" title="Escape" className="ms-auto">
        Esc
      </Kbd>,
    );
    const key = screen.getByText("Esc");
    expect(key).toHaveAttribute("id", "close-key");
    expect(key).toHaveAttribute("title", "Escape");
    expect(key).toHaveClass("ms-auto");
  });

  it("lets a consumer data-* attribute win", () => {
    render(<Kbd data-slot="key">Esc</Kbd>);
    expect(screen.getByText("Esc")).toHaveAttribute("data-slot", "key");
  });

  it("renders as another element", () => {
    render(<Kbd render={<abbr title="Command" />}>⌘</Kbd>);
    const key = screen.getByTitle("Command");
    expect(key.tagName).toBe("ABBR");
    expect(key).toHaveAttribute("data-scope", "kbd");
    expect(key).toHaveAttribute("data-slot", "root");
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <p>
        Press <Kbd>Esc</Kbd> to close, or{" "}
        <KbdGroup>
          <Kbd>Ctrl</Kbd>+<Kbd>K</Kbd>
        </KbdGroup>{" "}
        to search.
      </p>,
    );
    await expectNoAxeViolations(container);
  });
});

describe("kbd helpers", () => {
  it("re-exports the spec anatomy helpers", () => {
    expect(kbdAttrs()).toEqual({ "data-scope": "kbd", "data-slot": "root" });
    expect(kbdGroupAttrs()).toEqual({ "data-scope": "kbd", "data-slot": "group" });
  });
});
