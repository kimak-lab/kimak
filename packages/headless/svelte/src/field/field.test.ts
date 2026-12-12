import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import AsExample from "./__fixtures__/as-example.svelte";
import BindingHarness from "./__fixtures__/binding-harness.svelte";
import BindingProbe from "./__fixtures__/binding-probe.svelte";
import ContentExample from "./__fixtures__/content-example.svelte";
import ControlExample from "./__fixtures__/control-example.svelte";
import Example from "./__fixtures__/example.svelte";
import HostExample from "./__fixtures__/host-example.svelte";
import OverrideExample from "./__fixtures__/override-example.svelte";
import OwnIdExample from "./__fixtures__/own-id-example.svelte";
import RefExample from "./__fixtures__/ref-example.svelte";
import RenderCountExample from "./__fixtures__/render-count-example.svelte";
import StateExample from "./__fixtures__/state-example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";
import {
  Field,
  FieldContent,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldRoot,
} from "./index.js";

const control = () => screen.getByRole("textbox");
const error = () => screen.queryByRole("alert");
const parts = () => document.querySelectorAll('[data-scope="field"]');

describe("Field", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Field).toEqual({
      Root: FieldRoot,
      Label: FieldLabel,
      Control: FieldControl,
      Description: FieldDescription,
      Error: FieldError,
      Content: FieldContent,
    });
  });

  it("throws when a part is used outside its root", () => {
    expect(() => render(FieldLabel)).toThrow("[kimak] Field parts must be wrapped in FieldRoot");
  });

  it("renders every part with the field anatomy", () => {
    render(Example, { invalid: true });
    expect([...parts()].map((part) => [part.tagName, part.getAttribute("data-slot")])).toEqual([
      ["DIV", "root"],
      ["LABEL", "label"],
      ["INPUT", "control"],
      ["P", "description"],
      ["DIV", "error"],
    ]);
  });

  it("groups the label, the description, and the error in FieldContent", () => {
    render(ContentExample);
    const content = screen.getByTestId("content");
    expect(content.tagName).toBe("DIV");
    expect(content).toHaveAttribute("data-scope", "field");
    expect(content).toHaveAttribute("data-slot", "content");
    expect(content).toHaveAttribute("data-invalid", "");
    expect(content).toHaveAttribute("data-disabled", "");
    expect(content).not.toHaveAttribute("role");
    const checkbox = screen.getByRole("checkbox", { name: "Accept terms" });
    expect(checkbox).toHaveAccessibleDescription(
      "You can withdraw at any time. You must accept the terms.",
    );
  });

  it("points the label at the control", () => {
    render(Example);
    expect(screen.getByLabelText("Email")).toBe(control());
    expect(screen.getByText("Email")).toHaveAttribute("for", control().id);
  });

  it("focuses the control when the label is clicked", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(screen.getByText("Email"));
    expect(control()).toHaveFocus();
  });

  it("describes the control by the description", () => {
    render(Example);
    expect(control()).toHaveAccessibleDescription("We never share it.");
  });

  it("omits aria-describedby when no description or error is rendered", () => {
    render(Example, { withDescription: false });
    expect(control()).not.toHaveAttribute("aria-describedby");
  });

  it("renders the error only while invalid", async () => {
    const view = render(Example);
    expect(error()).toBeNull();
    await view.rerender({ invalid: true });
    expect(error()).toHaveTextContent("Enter a valid email.");
    await view.rerender({ invalid: false });
    expect(error()).toBeNull();
  });

  it("describes the control by the error only while invalid", async () => {
    const view = render(Example);
    expect(control()).toHaveAccessibleDescription("We never share it.");
    await view.rerender({ invalid: true });
    expect(control()).toHaveAccessibleDescription("We never share it. Enter a valid email.");
    expect(control().getAttribute("aria-describedby")).toBe(
      `${screen.getByText("We never share it.").id} ${error()?.id}`,
    );
    await view.rerender({ invalid: false });
    expect(control()).toHaveAccessibleDescription("We never share it.");
  });

  it("drops a part from aria-describedby when it unmounts", async () => {
    const view = render(Example);
    expect(control()).toHaveAttribute("aria-describedby");
    await view.rerender({ withDescription: false });
    await waitFor(() => expect(control()).not.toHaveAttribute("aria-describedby"));
  });

  it("keeps the error mounted with forceMount and references it only while invalid", async () => {
    const view = render(Example, { errorProps: { forceMount: true } });
    expect(error()).not.toBeNull();
    expect(control()).toHaveAccessibleDescription("We never share it.");
    await view.rerender({ invalid: true });
    expect(control()).toHaveAccessibleDescription("We never share it. Enter a valid email.");
  });

  it("announces the error with role=alert", () => {
    render(Example, { invalid: true });
    expect(error()).toHaveAttribute("role", "alert");
    expect(error()).toHaveTextContent("Enter a valid email.");
  });

  it("marks the control invalid with aria-invalid and every part with data-invalid", async () => {
    const view = render(Example);
    expect(control()).not.toHaveAttribute("aria-invalid");
    for (const part of parts()) expect(part).not.toHaveAttribute("data-invalid");

    await view.rerender({ invalid: true });
    expect(control()).toHaveAttribute("aria-invalid", "true");
    expect(parts()).toHaveLength(5);
    for (const part of parts()) expect(part).toHaveAttribute("data-invalid", "");
  });

  it("applies disabled, required, and readOnly natively to the control", () => {
    render(Example, { disabled: true, required: true, readOnly: true });
    expect(control()).toBeDisabled();
    expect(control()).toBeRequired();
    expect(control()).toHaveAttribute("readonly");
  });

  // Core emits `readOnly` (the React dialect) and the normalizer passes it through: Svelte maps
  // the key to the `readOnly` property, which reflects as the `readonly` attribute.
  it("reflects readOnly as the native readonly attribute and removes it again", async () => {
    const view = render(Example, { readOnly: true });
    expect((control() as HTMLInputElement).readOnly).toBe(true);
    expect(control()).toHaveAttribute("readonly", "");
    await view.rerender({ readOnly: false });
    expect((control() as HTMLInputElement).readOnly).toBe(false);
    expect(control()).not.toHaveAttribute("readonly");
  });

  it("writes the field state as data attributes on every part", () => {
    render(Example, { invalid: true, disabled: true, required: true, readOnly: true });
    for (const part of parts()) {
      expect(part).toHaveAttribute("data-invalid", "");
      expect(part).toHaveAttribute("data-disabled", "");
      expect(part).toHaveAttribute("data-required", "");
      expect(part).toHaveAttribute("data-readonly", "");
    }
  });

  it("lets the control's own disabled, required, and readOnly win over the field's", () => {
    render(OverrideExample);
    expect(control()).toBeEnabled();
    expect(control()).not.toHaveAttribute("data-disabled");
    expect(control()).not.toHaveAttribute("readonly");
    expect(control()).toBeRequired();
    expect(control()).toHaveAttribute("data-required", "");
  });

  it("applies ids overrides to the parts", () => {
    render(Example, { ids: { control: "email-input", error: "email-error" }, invalid: true });
    expect(control()).toHaveAttribute("id", "email-input");
    expect(screen.getByText("Email")).toHaveAttribute("for", "email-input");
    expect(error()).toHaveAttribute("id", "email-error");
  });

  it("composes the control onto another element with as", () => {
    render(AsExample);
    const bio = screen.getByTestId("bio");
    expect(bio.tagName).toBe("TEXTAREA");
    expect(screen.getByLabelText("Bio")).toBe(bio);
    expect(bio).toHaveAttribute("data-slot", "control");
    expect(bio).toHaveAccessibleDescription("Too long.");
  });

  it("forwards host attributes and class to the parts", () => {
    render(HostExample);
    expect(screen.getByTestId("root")).toHaveClass("field");
    expect(screen.getByText("Email")).toHaveClass("label");
    expect(control()).toHaveClass("input");
    expect(control()).toHaveAttribute("placeholder", "you@example.com");
  });

  it("re-renders useField consumers when the field state changes", async () => {
    const view = render(StateExample);
    expect(screen.getByTestId("state")).toHaveTextContent("valid");
    await view.rerender({ invalid: true });
    expect(screen.getByTestId("state")).toHaveTextContent("invalid");
  });

  it("does not re-attach part refs when the field re-renders", async () => {
    const user = userEvent.setup();
    const labelRef = vi.fn();
    const errorRef = vi.fn();
    render(RefExample, { labelRef, errorRef });
    await user.click(screen.getByRole("button", { name: "Count 0" }));
    await user.click(screen.getByRole("button", { name: "Count 1" }));
    expect(screen.getByText("Email")).toHaveAttribute("data-count", "2");
    expect(labelRef.mock.calls).toEqual([[screen.getByText("Email")]]);
    expect(errorRef.mock.calls).toEqual([[error()]]);
  });

  it("gives each root its own id from $props.id()", () => {
    render(TwinExample);
    const first = screen.getByLabelText("First");
    const second = screen.getByLabelText("Second");
    expect(first.id).toMatch(/^kimak-/);
    expect(first.id).not.toBe(second.id);
  });

  it("has no axe violations when valid", async () => {
    const { container } = render(Example);
    await expectNoAxeViolations(container);
  });

  it("has no axe violations when invalid", async () => {
    const { container } = render(Example, { invalid: true, required: true });
    expect(error()).not.toBeNull();
    await expectNoAxeViolations(container);
  });
});

describe("Field control binding", () => {
  const fake = () => screen.getByRole("checkbox", { name: "Accept terms" });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns null outside a field", () => {
    render(BindingProbe);
    expect(screen.getByTestId("binding")).toHaveTextContent("null");
  });

  it("gives a custom control the id the label points at", () => {
    render(ControlExample);
    expect(fake().tagName).toBe("BUTTON");
    expect(screen.getByText("Accept terms")).toHaveAttribute("for", fake().id);
  });

  it("activates a custom button control from the label", async () => {
    const user = userEvent.setup();
    const onclick = vi.fn();
    render(ControlExample, { control: { onclick } });
    await user.click(screen.getByText("Accept terms"));
    expect(onclick).toHaveBeenCalledTimes(1);
  });

  it("describes a custom control by the field's description and error", async () => {
    const view = render(ControlExample);
    expect(fake()).toHaveAccessibleDescription("You can withdraw at any time.");
    await view.rerender({ invalid: true });
    expect(fake()).toHaveAccessibleDescription(
      "You can withdraw at any time. You must accept the terms.",
    );
  });

  it("inherits disabled, invalid, required, and readOnly from the field", () => {
    render(ControlExample, { disabled: true, invalid: true, required: true, readOnly: true });
    expect(fake()).toBeDisabled();
    expect(fake()).toHaveAttribute("aria-invalid", "true");
    expect(fake()).toHaveAttribute("aria-required", "true");
    expect(fake()).toHaveAttribute("aria-readonly", "true");
    expect(fake()).toHaveAttribute("data-invalid", "");
  });

  it("lets explicit control props win over the field", () => {
    render(ControlExample, {
      disabled: true,
      invalid: true,
      control: { disabled: false, invalid: false, "aria-describedby": "own-help" },
    });
    expect(fake()).toBeEnabled();
    expect(fake()).not.toHaveAttribute("aria-invalid");
    expect(fake()).toHaveAttribute("aria-describedby", "own-help");
  });

  it("names a non-labelable control with aria-labelledby", () => {
    render(ControlExample, { label: "Plan", withMessages: false, control: { labelable: false } });
    const group = screen.getByRole("radiogroup", { name: "Plan" });
    expect(group).toHaveAttribute("aria-labelledby", screen.getByText("Plan").id);
  });

  it("re-renders a joined control only when the binding changes", async () => {
    const onCompute = vi.fn();
    const view = render(BindingHarness, { dir: "ltr", invalid: false, onCompute });
    const settled = onCompute.mock.calls.length;

    await view.rerender({ dir: "rtl" });
    expect(screen.getByText("Accept terms").closest("[dir]")).toHaveAttribute("dir", "rtl");
    expect(onCompute).toHaveBeenCalledTimes(settled);

    await view.rerender({ invalid: true });
    expect(fake()).toHaveAttribute("aria-invalid", "true");
    expect(onCompute.mock.calls.length).toBeGreaterThan(settled);
  });

  it("has no axe violations with a custom control", async () => {
    const { container } = render(ControlExample, { invalid: true, required: true });
    await expectNoAxeViolations(container);
  });
});

describe("Field label and the control's own id", () => {
  const label = () => screen.getByText("Email");

  it("the label follows an explicit id on FieldControl", async () => {
    render(OwnIdExample, { id: "email" });
    expect(control()).toHaveAttribute("id", "email");
    await waitFor(() => expect(label()).toHaveAttribute("for", "email"));
    expect(screen.getByLabelText("Email")).toBe(control());
  });

  it("the label follows an explicit id on a custom control", async () => {
    render(OwnIdExample, { id: "terms", custom: true });
    expect(screen.getByRole("checkbox")).toHaveAttribute("id", "terms");
    await waitFor(() => expect(label()).toHaveAttribute("for", "terms"));
  });

  it("the label follows a change of the control's id", async () => {
    const { rerender } = render(OwnIdExample, { id: "email" });
    await waitFor(() => expect(label()).toHaveAttribute("for", "email"));
    await rerender({ id: "work-email" });
    await waitFor(() => expect(label()).toHaveAttribute("for", "work-email"));
    expect(screen.getByLabelText("Email")).toBe(control());
  });

  it("an explicit for on the label wins", async () => {
    render(OwnIdExample, { id: "email", labelFor: "elsewhere" });
    await Promise.resolve();
    expect(label()).toHaveAttribute("for", "elsewhere");
  });

  it("the common case renders once", async () => {
    const common = vi.fn();
    const explicit = vi.fn();
    render(RenderCountExample, { onCommon: common, onExplicit: explicit });
    await waitFor(() => expect(explicit).toHaveBeenLastCalledWith("name"));
    expect(common).toHaveBeenCalledTimes(1);
    // An explicit id costs one more render, after the control has mounted.
    expect(explicit).toHaveBeenCalledTimes(2);
  });
});
