import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  SwitchRoot as SwitchRootPart,
  SwitchThumb as SwitchThumbPart,
} from "@kimak/headless-react/switch";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { Field, FieldDescription, FieldError, FieldLabel } from "../field/index.js";
import { Switch, SwitchRoot, SwitchThumb, switchSizes, useSwitch } from "./index.js";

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
    render(<Switch aria-label="Wi-Fi" name="wifi" />);
    expect(switchRoot().contains(thumb())).toBe(true);
    expect(thumb()).toBeEmptyDOMElement();
    expect(thumb()).toHaveAttribute("data-state", "unchecked");
    expect(switchRoot().nextElementSibling).toBe(hiddenInput());
    await user.click(switchRoot());
    expect(switchRoot()).toBeChecked();
    expect(thumb()).toHaveAttribute("data-state", "checked");
    expect(hiddenInput()?.checked).toBe(true);
  });

  it("writes no data-size by default, for the md look", () => {
    render(<Switch aria-label="Wi-Fi" />);
    expect(switchRoot()).not.toHaveAttribute("data-size");
    expect(switchRoot()).toHaveAttribute("data-scope", "switch");
    expect(switchRoot()).toHaveAttribute("data-slot", "root");
  });

  it.each(switchSizes)("writes size=%s as data-size on the root", (size) => {
    render(<Switch aria-label="Wi-Fi" size={size} />);
    expect(switchRoot()).toHaveAttribute("data-size", size);
  });

  it("lets a data-size attribute passed directly win", () => {
    render(<Switch aria-label="Wi-Fi" size="sm" data-size="md" />);
    expect(switchRoot()).toHaveAttribute("data-size", "md");
  });

  it("renders children as the thumb content", () => {
    function Icon() {
      return <svg data-testid="icon" data-state={String(useSwitch().checked)} />;
    }
    render(
      <Switch aria-label="Dark mode" defaultChecked>
        <Icon />
      </Switch>,
    );
    expect(thumb()?.firstElementChild).toBe(screen.getByTestId("icon"));
    expect(screen.getByTestId("icon")).toHaveAttribute("data-state", "true");
  });

  it("forwards host attributes to the root and thumbProps to the thumb", () => {
    const ref = vi.fn();
    render(
      <Switch
        aria-label="Wi-Fi"
        ref={ref}
        className="wifi"
        data-testid="root"
        defaultChecked
        thumbProps={{ className: "knob" }}
      />,
    );
    expect(screen.getByTestId("root")).toBe(switchRoot());
    expect(switchRoot()).toHaveClass("wifi");
    expect(ref).toHaveBeenCalledWith(switchRoot());
    expect(thumb()).toHaveClass("knob");
  });

  it("joins a Field as its control", async () => {
    const user = userEvent.setup();
    render(
      <Field orientation="horizontal" invalid required>
        <Switch name="wifi" />
        <FieldLabel>Wi-Fi</FieldLabel>
        <FieldDescription>Connect to known networks.</FieldDescription>
        <FieldError>Wi-Fi must stay on.</FieldError>
      </Field>,
    );
    const control = screen.getByRole("switch", { name: "Wi-Fi" });
    expect(control).toHaveAttribute("aria-invalid", "true");
    expect(control).toHaveAttribute("aria-required", "true");
    expect(control).toHaveAccessibleDescription("Connect to known networks. Wi-Fi must stay on.");
    await user.click(screen.getByText("Wi-Fi"));
    expect(control).toBeChecked();
  });

  it("has no axe violations in a field", async () => {
    const { container } = render(
      <Field orientation="horizontal">
        <Switch name="wifi" size="sm" defaultChecked />
        <FieldLabel>Wi-Fi</FieldLabel>
      </Field>,
    );
    await expectNoAxeViolations(container);
  });
});
