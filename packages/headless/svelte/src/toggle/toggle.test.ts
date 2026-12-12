import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { toggleSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { describe, expect, it, vi } from "vitest";
import AsExample from "./__fixtures__/as-example.svelte";
import BoundExample from "./__fixtures__/bound-example.svelte";
import ControlledExample from "./__fixtures__/controlled-example.svelte";
import DirectionExample from "./__fixtures__/direction-example.svelte";
import Example from "./__fixtures__/example.svelte";
import IconExample from "./__fixtures__/icon-example.svelte";
import Icon from "./__fixtures__/icon.svelte";
import KeptExample from "./__fixtures__/kept-example.svelte";
import PairExample from "./__fixtures__/pair-example.svelte";
import UnsetBoundExample from "./__fixtures__/unset-bound-example.svelte";
import { Toggle, ToggleRoot } from "./index.js";

const toggle = () => screen.getByRole("button", { name: "Bold" });

describe("Toggle", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Toggle).toEqual({ Root: ToggleRoot });
  });

  it("throws when useToggle is used outside its root", () => {
    expect(() => render(Icon)).toThrow("[kimak] Toggle parts must be wrapped in ToggleRoot");
  });

  it("renders a native button with the toggle anatomy", () => {
    render(Example);
    expect(toggle()).toHaveAttribute("data-scope", "toggle");
    expect(toggle()).toHaveAttribute("data-slot", "root");
    expect(toggle()).toHaveAttribute("type", "button");
    expect(toggle()).not.toHaveAttribute("role");
  });

  it.each(toggleSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();
    render(Example, { onPressedChange });
    toggle().focus();
    await press(user, binding);
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
    expect(onPressedChange).toHaveBeenCalledExactlyOnceWith(true);
  });

  it("toggles on click", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(toggle());
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
    await user.click(toggle());
    expect(toggle()).toHaveAttribute("aria-pressed", "false");
  });

  it.each([
    { pressed: true, aria: "true", state: "on" },
    { pressed: false, aria: "false", state: "off" },
  ])("marks pressed=$pressed with aria-pressed=$aria and data-state=$state", (row) => {
    render(Example, { pressed: row.pressed });
    expect(toggle()).toHaveAttribute("aria-pressed", row.aria);
    expect(toggle()).toHaveAttribute("data-state", row.state);
  });

  it("toggles uncontrolled from defaultPressed and reports onPressedChange", async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();
    render(Example, { defaultPressed: true, onPressedChange });
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
    await user.click(toggle());
    expect(toggle()).toHaveAttribute("aria-pressed", "false");
    expect(onPressedChange).toHaveBeenCalledWith(false);
  });

  it("follows the controlled pressed prop", async () => {
    const user = userEvent.setup();
    render(ControlledExample);
    await user.click(toggle());
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("true");
    await user.click(toggle());
    expect(toggle()).toHaveAttribute("aria-pressed", "false");
  });

  // The Svelte form of a parent that keeps its state is a function binding whose getter does not
  // change. A plain `pressed={false}` without a binding is a prop the root may override locally,
  // as with any Svelte bindable prop.
  it("stays unchanged when the controlled parent keeps its state", async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();
    render(KeptExample, { onPressedChange });
    await user.click(toggle());
    expect(onPressedChange).toHaveBeenCalledWith(true);
    expect(toggle()).toHaveAttribute("aria-pressed", "false");
  });

  it("follows a controlled bind:pressed", async () => {
    const user = userEvent.setup();
    render(BoundExample);
    await user.click(toggle());
    expect(screen.getByRole("status")).toHaveTextContent("true");
    await user.click(toggle());
    expect(screen.getByRole("status")).toHaveTextContent("false");
    await user.click(screen.getByRole("button", { name: "Press from outside" }));
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
  });

  it("updates a bind:pressed variable that starts undefined", async () => {
    const user = userEvent.setup();
    render(UnsetBoundExample);
    expect(screen.getByRole("status")).toHaveTextContent("undefined");
    expect(toggle()).toHaveAttribute("aria-pressed", "false");
    await user.click(toggle());
    expect(screen.getByRole("status")).toHaveTextContent("true");
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
    await user.click(toggle());
    expect(screen.getByRole("status")).toHaveTextContent("false");
    expect(toggle()).toHaveAttribute("aria-pressed", "false");
  });

  it("ignores the pointer and the keyboard while disabled", async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();
    render(Example, { disabled: true, onPressedChange });
    expect(toggle()).toBeDisabled();
    expect(toggle()).toHaveAttribute("data-disabled", "");
    await user.click(toggle());
    await user.tab();
    expect(toggle()).not.toHaveFocus();
    expect(onPressedChange).not.toHaveBeenCalled();
  });

  it("re-renders useToggle consumers when the state changes", async () => {
    const user = userEvent.setup();
    render(IconExample);
    expect(screen.getByTestId("icon")).toHaveTextContent("off");
    await user.click(toggle());
    expect(screen.getByTestId("icon")).toHaveTextContent("on");
  });

  it("forwards host attributes, refs, and handlers to the root", async () => {
    const user = userEvent.setup();
    const ref = vi.fn();
    const onclick = vi.fn();
    render(Example, { ref, class: "bold", "data-testid": "root", onclick });
    expect(screen.getByTestId("root")).toBe(toggle());
    expect(toggle()).toHaveClass("bold");
    expect(ref).toHaveBeenCalledWith(toggle());
    await user.click(toggle());
    expect(onclick).toHaveBeenCalledTimes(1);
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
  });

  it("composes onto another element with as", async () => {
    const user = userEvent.setup();
    render(AsExample);
    expect(toggle().tagName).toBe("SPAN");
    expect(toggle()).toHaveAttribute("data-slot", "root");
    // The native button attributes stay on a `<button>`.
    expect(toggle()).not.toHaveAttribute("type");
    await user.click(toggle());
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
  });

  it("writes ltr on the root by default and the dir prop when set", async () => {
    const view = render(Example);
    expect(toggle()).toHaveAttribute("dir", "ltr");
    await view.rerender({ dir: "rtl" });
    expect(toggle()).toHaveAttribute("dir", "rtl");
  });

  it("takes dir from a DirectionProvider", () => {
    render(DirectionExample, { dir: "rtl" });
    expect(toggle()).toHaveAttribute("dir", "rtl");
  });

  it("renders the id prop as the root's id", () => {
    render(Example, { id: "bold" });
    expect(toggle()).toHaveAttribute("id", "bold");
  });

  it("gives each root its own id from $props.id()", () => {
    render(PairExample);
    const first = toggle();
    const second = screen.getByRole("button", { name: "Italic" });
    expect(first.id).toMatch(/^kimak-.+/);
    expect(first.id).not.toContain(":");
    expect(first.id).not.toBe(second.id);
  });

  it("does not re-attach a consumer ref when the toggle re-renders", async () => {
    const user = userEvent.setup();
    const ref = vi.fn();
    render(Example, { ref });
    await user.click(toggle());
    await user.click(toggle());
    expect(ref.mock.calls).toEqual([[toggle()]]);
  });

  it("has no axe violations", async () => {
    const { container } = render(PairExample);
    await expectNoAxeViolations(container);
  });
});
