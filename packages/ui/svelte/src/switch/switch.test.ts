import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import {
  SwitchRoot as SwitchRootPart,
  SwitchThumb as SwitchThumbPart,
} from "@kimak/headless-svelte/switch";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { describe, expect, it, vi } from "vitest";
import BoundSwitch from "./__fixtures__/bound-switch.svelte";
import FieldSwitch from "./__fixtures__/field-switch.svelte";
import IconSwitch from "./__fixtures__/icon-switch.svelte";
import { Switch, SwitchRoot, SwitchThumb, switchSizes } from "./index.js";

const switchRoot = () => screen.getByRole("switch");
const thumb = () => document.querySelector('[data-scope="switch"][data-slot="thumb"]');
const hiddenInput = () =>
  document.querySelector<HTMLInputElement>('[data-scope="switch"][data-slot="hiddenInput"]');

describe("Switch sugar", () => {
  it("exposes the headless parts as flat exports and static members", () => {
    expect(Switch.Root).toBe(SwitchRootPart);
    expect(Switch.Thumb).toBe(SwitchThumbPart);
    expect(SwitchRoot).toBe(SwitchRootPart);
    expect(SwitchThumb).toBe(SwitchThumbPart);
  });

  it("renders the root with the thumb inside, and the hidden input", async () => {
    const user = userEvent.setup();
    render(Switch, { "aria-label": "Wi-Fi", name: "wifi" });
    expect(switchRoot().contains(thumb())).toBe(true);
    // Svelte leaves anchors in the thumb: comments and zero-length text nodes. CSS `:empty`
    // ignores both (jsdom's does not), so check for elements and text instead.
    expect(thumb()?.childElementCount).toBe(0);
    expect(thumb()?.textContent).toBe("");
    expect(thumb()).toHaveAttribute("data-state", "unchecked");
    expect(switchRoot().nextElementSibling).toBe(hiddenInput());
    await user.click(switchRoot());
    expect(switchRoot()).toBeChecked();
    expect(thumb()).toHaveAttribute("data-state", "checked");
    expect(hiddenInput()?.checked).toBe(true);
  });

  it("writes no data-size by default, for the md look", () => {
    render(Switch, { "aria-label": "Wi-Fi" });
    expect(switchRoot()).not.toHaveAttribute("data-size");
    expect(switchRoot()).toHaveAttribute("data-scope", "switch");
    expect(switchRoot()).toHaveAttribute("data-slot", "root");
  });

  it.each(switchSizes)("writes size=%s as data-size on the root", (size) => {
    render(Switch, { "aria-label": "Wi-Fi", size });
    expect(switchRoot()).toHaveAttribute("data-size", size);
  });

  it("lets a data-size attribute passed directly win", () => {
    render(Switch, { "aria-label": "Wi-Fi", size: "sm", "data-size": "md" });
    expect(switchRoot()).toHaveAttribute("data-size", "md");
  });

  it("renders children as the thumb content", () => {
    render(IconSwitch);
    expect(thumb()?.firstElementChild).toBe(screen.getByTestId("icon"));
    expect(screen.getByTestId("icon")).toHaveAttribute("data-state", "true");
  });

  it("forwards host attributes to the root and thumbProps to the thumb", () => {
    const ref = vi.fn();
    render(Switch, {
      "aria-label": "Wi-Fi",
      ref,
      class: "wifi",
      "data-testid": "root",
      defaultChecked: true,
      thumbProps: { class: "knob" },
    });
    expect(screen.getByTestId("root")).toBe(switchRoot());
    expect(switchRoot()).toHaveClass("wifi");
    expect(ref).toHaveBeenCalledWith(switchRoot());
    expect(thumb()).toHaveClass("knob");
  });

  it("follows bind:checked through the sugar root", async () => {
    const user = userEvent.setup();
    render(BoundSwitch);
    // The bound variable starts undefined: the switch starts off and a click still writes back.
    expect(screen.getByRole("status")).toHaveTextContent("undefined");
    await user.click(switchRoot());
    expect(screen.getByRole("status")).toHaveTextContent("true");
    await user.click(screen.getByRole("button", { name: "Turn off" }));
    expect(switchRoot()).not.toBeChecked();
    await user.click(switchRoot());
    expect(screen.getByRole("status")).toHaveTextContent("true");
  });

  it("joins a Field as its control", async () => {
    const user = userEvent.setup();
    render(FieldSwitch, { invalid: true, required: true });
    const control = screen.getByRole("switch", { name: "Wi-Fi" });
    expect(control).toHaveAttribute("aria-invalid", "true");
    expect(control).toHaveAttribute("aria-required", "true");
    expect(control).toHaveAccessibleDescription("Connect to known networks. Wi-Fi must stay on.");
    await user.click(screen.getByText("Wi-Fi"));
    expect(control).toBeChecked();
  });

  it("has no axe violations in a field", async () => {
    const { container } = render(FieldSwitch, {
      size: "sm",
      defaultChecked: true,
      withMessages: false,
    });
    await expectNoAxeViolations(container);
  });
});
