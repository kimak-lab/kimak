import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { toggleSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { DirectionProvider } from "../direction.js";
import { Toggle, ToggleRoot, useToggle, type ToggleRootProps } from "./index.js";

function Example(props: Omit<ToggleRootProps, "children">) {
  return (
    <ToggleRoot aria-label="Bold" {...props}>
      B
    </ToggleRoot>
  );
}

const toggle = () => screen.getByRole("button", { name: "Bold" });

describe("Toggle", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Toggle).toEqual({ Root: ToggleRoot });
  });

  it("throws when useToggle is used outside its root", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    function Orphan() {
      useToggle();
      return null;
    }
    expect(() => render(<Orphan />)).toThrow("[kimak] Toggle parts must be wrapped in ToggleRoot");
    vi.restoreAllMocks();
  });

  it("renders a native button with the toggle anatomy", () => {
    render(<Example />);
    expect(toggle()).toHaveAttribute("data-scope", "toggle");
    expect(toggle()).toHaveAttribute("data-slot", "root");
    expect(toggle()).toHaveAttribute("type", "button");
    expect(toggle()).not.toHaveAttribute("role");
  });

  it.each(toggleSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();
    render(<Example onPressedChange={onPressedChange} />);
    toggle().focus();
    await press(user, binding);
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
    expect(onPressedChange).toHaveBeenCalledExactlyOnceWith(true);
  });

  it("toggles on click", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(toggle());
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
    await user.click(toggle());
    expect(toggle()).toHaveAttribute("aria-pressed", "false");
  });

  it.each([
    { pressed: true, aria: "true", state: "on" },
    { pressed: false, aria: "false", state: "off" },
  ])("marks pressed=$pressed with aria-pressed=$aria and data-state=$state", (row) => {
    render(<Example pressed={row.pressed} />);
    expect(toggle()).toHaveAttribute("aria-pressed", row.aria);
    expect(toggle()).toHaveAttribute("data-state", row.state);
  });

  it("toggles uncontrolled from defaultPressed and reports onPressedChange", async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();
    render(<Example defaultPressed onPressedChange={onPressedChange} />);
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
    await user.click(toggle());
    expect(toggle()).toHaveAttribute("aria-pressed", "false");
    expect(onPressedChange).toHaveBeenCalledWith(false);
  });

  it("follows the controlled pressed prop", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [pressed, setPressed] = useState(false);
      return (
        <>
          <Example pressed={pressed} onPressedChange={setPressed} />
          <output>{String(pressed)}</output>
        </>
      );
    }
    render(<Controlled />);
    await user.click(toggle());
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("true");
    await user.click(toggle());
    expect(toggle()).toHaveAttribute("aria-pressed", "false");
  });

  it("stays unchanged when the controlled parent keeps its state", async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();
    render(<Example pressed={false} onPressedChange={onPressedChange} />);
    await user.click(toggle());
    expect(onPressedChange).toHaveBeenCalledWith(true);
    expect(toggle()).toHaveAttribute("aria-pressed", "false");
  });

  it("ignores the pointer and the keyboard while disabled", async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();
    render(<Example disabled onPressedChange={onPressedChange} />);
    expect(toggle()).toBeDisabled();
    expect(toggle()).toHaveAttribute("data-disabled", "");
    await user.click(toggle());
    await user.tab();
    expect(toggle()).not.toHaveFocus();
    expect(onPressedChange).not.toHaveBeenCalled();
  });

  it("re-renders useToggle consumers when the state changes", async () => {
    const user = userEvent.setup();
    function Icon() {
      return <span data-testid="icon">{useToggle().pressed ? "on" : "off"}</span>;
    }
    render(
      <ToggleRoot aria-label="Bold">
        <Icon />
      </ToggleRoot>,
    );
    expect(screen.getByTestId("icon")).toHaveTextContent("off");
    await user.click(toggle());
    expect(screen.getByTestId("icon")).toHaveTextContent("on");
  });

  it("forwards host attributes, refs, and handlers to the root", async () => {
    const user = userEvent.setup();
    const ref = vi.fn();
    const onClick = vi.fn();
    render(<Example ref={ref} className="bold" data-testid="root" onClick={onClick} />);
    expect(screen.getByTestId("root")).toBe(toggle());
    expect(toggle()).toHaveClass("bold");
    expect(ref).toHaveBeenCalledWith(toggle());
    await user.click(toggle());
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
  });

  it("composes onto another element with render", async () => {
    const user = userEvent.setup();
    render(<Example render={<span role="button" tabIndex={0} />} />);
    expect(toggle().tagName).toBe("SPAN");
    expect(toggle()).toHaveAttribute("data-slot", "root");
    await user.click(toggle());
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
  });

  it("takes dir from a DirectionProvider", () => {
    render(
      <DirectionProvider dir="rtl">
        <Example />
      </DirectionProvider>,
    );
    expect(toggle()).toHaveAttribute("dir", "rtl");
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <>
        <Example defaultPressed />
        <ToggleRoot aria-label="Italic">I</ToggleRoot>
      </>,
    );
    await expectNoAxeViolations(container);
  });
});
