import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type ChangeEvent } from "react";
import { describe, expect, it, vi } from "vitest";
import { switchSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { DirectionProvider } from "../direction.js";
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "../field/index.js";
import {
  Switch,
  SwitchRoot,
  SwitchThumb,
  useSwitch,
  type SwitchRootProps,
  type SwitchThumbProps,
} from "./index.js";

function Example(props: Omit<SwitchRootProps, "children"> & { thumbProps?: SwitchThumbProps }) {
  const { thumbProps, ...rootProps } = props;
  return (
    <SwitchRoot aria-label="Wi-Fi" {...rootProps}>
      <SwitchThumb {...thumbProps} />
    </SwitchRoot>
  );
}

/** A form that records what it would submit. */
function FormExample(props: Omit<SwitchRootProps, "children">) {
  return (
    <form aria-label="Settings">
      <SwitchRoot aria-label="Wi-Fi" name="wifi" {...props}>
        <SwitchThumb />
      </SwitchRoot>
      <button type="reset">Reset</button>
    </form>
  );
}

const switchRoot = () => screen.getByRole("switch");
const thumb = () => document.querySelector('[data-scope="switch"][data-slot="thumb"]');
const hiddenInput = () =>
  document.querySelector<HTMLInputElement>('[data-scope="switch"][data-slot="hiddenInput"]')!;
const form = () => screen.getByRole("form") as HTMLFormElement;
const submitted = () => new FormData(form()).getAll("wifi");

/** What each spec keyboard row does to a switch that is off. */
const keyboardOutcome: Record<string, boolean> = { Space: true, Enter: true };

describe("Switch", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Switch).toEqual({ Root: SwitchRoot, Thumb: SwitchThumb });
  });

  it("throws when a part is used outside its root", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<SwitchThumb />)).toThrow(
      "[kimak] Switch parts must be wrapped in SwitchRoot",
    );
    vi.restoreAllMocks();
  });

  it("renders the root, the thumb, and the hidden input with the switch anatomy", () => {
    render(<Example />);
    const parts = document.querySelectorAll('[data-scope="switch"]');
    expect([...parts].map((part) => [part.tagName, part.getAttribute("data-slot")])).toEqual([
      ["BUTTON", "root"],
      ["SPAN", "thumb"],
      ["INPUT", "hiddenInput"],
    ]);
    expect(switchRoot()).toHaveAttribute("type", "button");
  });

  it("renders the hidden input right after the root, outside it", () => {
    render(<Example />);
    expect(switchRoot().nextElementSibling).toBe(hiddenInput());
    expect(switchRoot().contains(hiddenInput())).toBe(false);
    expect(hiddenInput()).toHaveAttribute("type", "checkbox");
    expect(hiddenInput()).toHaveAttribute("aria-hidden", "true");
    expect(hiddenInput()).toHaveAttribute("tabindex", "-1");
    expect(hiddenInput()).not.toHaveAttribute("id");
  });

  it.each(switchSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Example onCheckedChange={onCheckedChange} />);
    switchRoot().focus();
    await press(user, binding);
    const toggles = keyboardOutcome[binding.code];
    expect(switchRoot()).toHaveAttribute("aria-checked", String(Boolean(toggles)));
    expect(onCheckedChange).toHaveBeenCalledTimes(toggles ? 1 : 0);
  });

  it("does not submit the form on Enter", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
    render(<FormExample />);
    form().addEventListener("submit", onSubmit);
    switchRoot().focus();
    await user.keyboard("{Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("toggles on click", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(switchRoot());
    expect(switchRoot()).toBeChecked();
    await user.click(switchRoot());
    expect(switchRoot()).not.toBeChecked();
  });

  it.each([
    { checked: true, aria: "true", state: "checked" },
    { checked: false, aria: "false", state: "unchecked" },
  ] as const)(
    "marks the $state state with aria-checked=$aria and data-state=$state",
    ({ checked, aria, state }) => {
      render(<Example checked={checked} />);
      expect(switchRoot()).toHaveAttribute("aria-checked", aria);
      expect(switchRoot()).toHaveAttribute("data-state", state);
      expect(thumb()).toHaveAttribute("data-state", state);
    },
  );

  it("mirrors each state onto the hidden input", async () => {
    const { rerender } = render(<Example checked />);
    expect(hiddenInput().checked).toBe(true);
    // A controlled change reaches the hidden input when the root flushes its props, right
    // after the commit.
    rerender(<Example checked={false} />);
    await waitFor(() => expect(hiddenInput().checked).toBe(false));
    rerender(<Example checked />);
    await waitFor(() => expect(hiddenInput().checked).toBe(true));
  });

  it("renders the thumb in both states, hidden from assistive technology", async () => {
    const user = userEvent.setup();
    render(<Example />);
    expect(thumb()).toHaveAttribute("data-state", "unchecked");
    expect(thumb()).toHaveAttribute("aria-hidden", "true");
    expect(switchRoot().contains(thumb())).toBe(true);
    await user.click(switchRoot());
    expect(thumb()).toHaveAttribute("data-state", "checked");
  });

  it("keeps an icon in the thumb out of the accessible name", () => {
    render(
      <SwitchRoot aria-label="Dark mode">
        <SwitchThumb>Moon</SwitchThumb>
      </SwitchRoot>,
    );
    expect(screen.getByRole("switch", { name: "Dark mode" })).toBe(switchRoot());
  });

  it("toggles uncontrolled from defaultChecked and reports onCheckedChange", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Example defaultChecked onCheckedChange={onCheckedChange} />);
    expect(switchRoot()).toBeChecked();
    await user.click(switchRoot());
    expect(switchRoot()).not.toBeChecked();
    expect(onCheckedChange).toHaveBeenCalledWith(false);
  });

  it("follows the controlled checked prop", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [checked, setChecked] = useState(false);
      return (
        <>
          <Example checked={checked} onCheckedChange={setChecked} />
          <output>{String(checked)}</output>
        </>
      );
    }
    render(<Controlled />);
    expect(switchRoot()).toHaveAttribute("aria-checked", "false");
    await user.click(switchRoot());
    expect(switchRoot()).toBeChecked();
    expect(screen.getByRole("status")).toHaveTextContent("true");
    await user.click(switchRoot());
    expect(switchRoot()).not.toBeChecked();
  });

  it("stays unchanged when the controlled parent keeps its state", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<FormExample checked={false} onCheckedChange={onCheckedChange} />);
    await user.click(switchRoot());
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(switchRoot()).not.toBeChecked();
    await waitFor(() => expect(hiddenInput().checked).toBe(false));
    expect(submitted()).toEqual([]);
  });

  it("re-renders useSwitch consumers when the state changes", async () => {
    const user = userEvent.setup();
    function Mark() {
      const { checked } = useSwitch();
      return <span data-testid="mark">{String(checked)}</span>;
    }
    render(
      <SwitchRoot aria-label="Wi-Fi">
        <SwitchThumb>
          <Mark />
        </SwitchThumb>
      </SwitchRoot>,
    );
    expect(screen.getByTestId("mark")).toHaveTextContent("false");
    await user.click(switchRoot());
    expect(screen.getByTestId("mark")).toHaveTextContent("true");
  });

  describe("direction", () => {
    it("writes ltr on the root by default and the dir prop when set", () => {
      const { rerender } = render(<Example />);
      expect(switchRoot()).toHaveAttribute("dir", "ltr");
      rerender(<Example dir="rtl" />);
      expect(switchRoot()).toHaveAttribute("dir", "rtl");
    });

    it("takes the direction from a DirectionProvider", () => {
      render(
        <DirectionProvider dir="rtl">
          <Example />
        </DirectionProvider>,
      );
      expect(switchRoot()).toHaveAttribute("dir", "rtl");
    });
  });

  describe("labelling", () => {
    it("toggles once when a label pointing at the root is clicked", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(
        <>
          <SwitchRoot id="wifi" ids={{ root: "wifi" }} onCheckedChange={onCheckedChange}>
            <SwitchThumb />
          </SwitchRoot>
          <label htmlFor="wifi">Wi-Fi</label>
        </>,
      );
      expect(screen.getByRole("switch", { name: "Wi-Fi" })).toBe(switchRoot());
      await user.click(screen.getByText("Wi-Fi"));
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
      expect(switchRoot()).toBeChecked();
    });

    it("toggles once when a wrapping label is clicked", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(
        <label>
          <SwitchRoot name="wifi" onCheckedChange={onCheckedChange}>
            <SwitchThumb />
          </SwitchRoot>
          Wi-Fi
        </label>,
      );
      expect(screen.getByRole("switch", { name: "Wi-Fi" })).toBe(switchRoot());
      await user.click(screen.getByText("Wi-Fi"));
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
      expect(switchRoot()).toBeChecked();
      expect(hiddenInput().checked).toBe(true);
    });

    it("toggles once when the root inside a wrapping label is clicked", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(
        <label>
          <SwitchRoot onCheckedChange={onCheckedChange} />
          Wi-Fi
        </label>,
      );
      await user.click(switchRoot());
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
      expect(switchRoot()).toBeChecked();
    });
  });

  describe("form participation", () => {
    it("submits the value under its name while checked", async () => {
      const user = userEvent.setup();
      render(<FormExample value="yes" />);
      expect(submitted()).toEqual([]);
      await user.click(switchRoot());
      expect(submitted()).toEqual(["yes"]);
    });

    it("submits on by default and nothing while unchecked", async () => {
      const user = userEvent.setup();
      render(<FormExample defaultChecked />);
      expect(submitted()).toEqual(["on"]);
      await user.click(switchRoot());
      expect(submitted()).toEqual([]);
    });

    it("joins a form by id through the form prop", async () => {
      const user = userEvent.setup();
      render(
        <>
          <form id="settings" aria-label="Settings" />
          <SwitchRoot aria-label="Wi-Fi" name="wifi" form="settings">
            <SwitchThumb />
          </SwitchRoot>
        </>,
      );
      await user.click(switchRoot());
      expect(submitted()).toEqual(["on"]);
    });

    it("restores the initial state when the form resets", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(<FormExample defaultChecked onCheckedChange={onCheckedChange} />);
      await user.click(switchRoot());
      expect(switchRoot()).not.toBeChecked();
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await waitFor(() => expect(switchRoot()).toBeChecked());
      expect(hiddenInput().checked).toBe(true);
      expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    });

    it("fires a native change event on the form when the user toggles", async () => {
      const user = userEvent.setup();
      render(<FormExample />);
      const changes: boolean[] = [];
      form().addEventListener("change", (event) => {
        changes.push((event.target as HTMLInputElement).checked);
      });
      await user.click(switchRoot());
      await user.click(switchRoot());
      expect(changes).toEqual([true, false]);
    });

    it("does not fire change events for controlled or reset changes", async () => {
      const user = userEvent.setup();
      const { rerender } = render(<FormExample checked={false} />);
      const onChange = vi.fn();
      form().addEventListener("change", onChange);
      rerender(<FormExample checked />);
      await waitFor(() => expect(hiddenInput().checked).toBe(true));
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await waitFor(() => expect(hiddenInput().checked).toBe(true));
      expect(onChange).not.toHaveBeenCalled();
    });

    it("keeps the controlled state on the hidden input when the parent ignores a form reset", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      const { rerender } = render(<FormExample checked={false} />);
      rerender(<FormExample checked onCheckedChange={onCheckedChange} />);
      await waitFor(() => expect(hiddenInput().checked).toBe(true));
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await waitFor(() => expect(onCheckedChange).toHaveBeenCalledWith(false));
      expect(switchRoot()).toBeChecked();
      expect(hiddenInput().checked).toBe(true);
      expect(submitted()).toEqual(["on"]);
    });

    it("reports user toggles to the hidden input's onChange", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn((event: ChangeEvent<HTMLInputElement>) => event.target.checked);
      render(<FormExample hiddenInputProps={{ onChange }} />);
      await user.click(switchRoot());
      await user.click(switchRoot());
      expect(onChange.mock.results.map((result) => result.value)).toEqual([true, false]);
    });

    it("bubbles one click per toggle to ancestors", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(
        <div onClick={onClick}>
          <FormExample />
        </div>,
      );
      await user.click(switchRoot());
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onClick.mock.calls[0]?.[0].target).toBe(switchRoot());
    });

    it("fails native validation while required and unchecked", async () => {
      const user = userEvent.setup();
      render(<FormExample required />);
      expect(switchRoot()).toHaveAttribute("aria-required", "true");
      expect(form().checkValidity()).toBe(false);
      expect(hiddenInput().validity.valueMissing).toBe(true);
      await user.click(switchRoot());
      expect(form().checkValidity()).toBe(true);
    });

    it("moves focus to the root when validation focuses the hidden input", () => {
      render(<FormExample required />);
      hiddenInput().focus();
      expect(switchRoot()).toHaveFocus();
    });
  });

  describe("disabled and read-only", () => {
    it("ignores the pointer and the keyboard while disabled and leaves the value out", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(<FormExample disabled defaultChecked onCheckedChange={onCheckedChange} />);
      expect(switchRoot()).toBeDisabled();
      expect(switchRoot()).toHaveAttribute("data-disabled", "");
      await user.click(switchRoot());
      await user.tab();
      expect(switchRoot()).not.toHaveFocus();
      expect(onCheckedChange).not.toHaveBeenCalled();
      expect(hiddenInput()).toBeDisabled();
      expect(submitted()).toEqual([]);
    });

    it("stays focusable but ignores clicks, Space, Enter, and label clicks while read-only", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(
        <>
          <label htmlFor="wifi">Wi-Fi</label>
          <SwitchRoot ids={{ root: "wifi" }} readOnly onCheckedChange={onCheckedChange}>
            <SwitchThumb />
          </SwitchRoot>
        </>,
      );
      expect(switchRoot()).toHaveAttribute("aria-readonly", "true");
      expect(switchRoot()).toHaveAttribute("data-readonly", "");
      await user.click(switchRoot());
      await user.click(screen.getByText("Wi-Fi"));
      switchRoot().focus();
      expect(switchRoot()).toHaveFocus();
      expect(switchRoot()).toBeEnabled();
      await press(user, "Space");
      await press(user, "Enter");
      expect(onCheckedChange).not.toHaveBeenCalled();
      expect(switchRoot()).not.toBeChecked();
    });

    it("submits the value while read-only", () => {
      render(<FormExample readOnly defaultChecked />);
      expect(submitted()).toEqual(["on"]);
    });

    it("marks an invalid switch with aria-invalid and data-invalid", () => {
      render(<Example invalid />);
      expect(switchRoot()).toHaveAttribute("aria-invalid", "true");
      expect(switchRoot()).toHaveAttribute("data-invalid", "");
      expect(thumb()).toHaveAttribute("data-invalid", "");
    });
  });

  describe("inside a field", () => {
    function FieldExample(
      props: Omit<Parameters<typeof FieldRoot>[0], "children"> & {
        switchProps?: Omit<SwitchRootProps, "children">;
      },
    ) {
      const { switchProps, ...fieldProps } = props;
      return (
        <form aria-label="Settings">
          <FieldRoot {...fieldProps}>
            <SwitchRoot name="wifi" {...switchProps}>
              <SwitchThumb />
            </SwitchRoot>
            <FieldLabel>Wi-Fi</FieldLabel>
            <FieldDescription>Connect to known networks.</FieldDescription>
            <FieldError>Wi-Fi must stay on.</FieldError>
          </FieldRoot>
        </form>
      );
    }

    it("takes the field's label and toggles once when it is clicked", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(<FieldExample switchProps={{ onCheckedChange }} />);
      expect(screen.getByRole("switch", { name: "Wi-Fi" })).toBe(switchRoot());
      expect(screen.getByText("Wi-Fi")).toHaveAttribute("for", switchRoot().id);
      await user.click(screen.getByText("Wi-Fi"));
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
      expect(switchRoot()).toBeChecked();
    });

    it("is described by the field's description and, while invalid, its error", () => {
      const { rerender } = render(<FieldExample />);
      expect(switchRoot()).toHaveAccessibleDescription("Connect to known networks.");
      rerender(<FieldExample invalid />);
      expect(switchRoot()).toHaveAccessibleDescription(
        "Connect to known networks. Wi-Fi must stay on.",
      );
    });

    it("inherits disabled, invalid, required, and readOnly from the field", () => {
      render(<FieldExample disabled invalid required readOnly />);
      expect(switchRoot()).toBeDisabled();
      expect(switchRoot()).toHaveAttribute("aria-invalid", "true");
      expect(switchRoot()).toHaveAttribute("aria-required", "true");
      expect(switchRoot()).toHaveAttribute("aria-readonly", "true");
      for (const attr of ["data-disabled", "data-invalid", "data-required", "data-readonly"]) {
        expect(switchRoot()).toHaveAttribute(attr, "");
      }
      expect(hiddenInput()).toBeRequired();
      expect(hiddenInput()).toBeDisabled();
    });

    it("lets its own props win over the field's", () => {
      render(
        <FieldExample
          disabled
          invalid
          required
          switchProps={{
            disabled: false,
            invalid: false,
            required: false,
            "aria-describedby": "own-help",
          }}
        />,
      );
      expect(switchRoot()).toBeEnabled();
      expect(switchRoot()).not.toHaveAttribute("aria-invalid");
      expect(switchRoot()).not.toHaveAttribute("aria-required");
      expect(switchRoot()).toHaveAttribute("aria-describedby", "own-help");
      expect(hiddenInput()).not.toBeRequired();
    });

    it("the label follows an explicit id on Switch", async () => {
      const user = userEvent.setup();
      render(<FieldExample switchProps={{ id: "wifi" }} />);
      expect(switchRoot()).toHaveAttribute("id", "wifi");
      await waitFor(() => expect(screen.getByText("Wi-Fi")).toHaveAttribute("for", "wifi"));
      expect(screen.getByRole("switch", { name: "Wi-Fi" })).toBe(switchRoot());
      await user.click(screen.getByText("Wi-Fi"));
      expect(switchRoot()).toBeChecked();
    });

    it("the label follows an explicit ids.root on Switch", async () => {
      render(<FieldExample switchProps={{ ids: { root: "wifi-root" } }} />);
      expect(switchRoot()).toHaveAttribute("id", "wifi-root");
      await waitFor(() => expect(screen.getByText("Wi-Fi")).toHaveAttribute("for", "wifi-root"));
    });

    it("has no axe violations inside an invalid field", async () => {
      const { container } = render(<FieldExample invalid required />);
      await expectNoAxeViolations(container);
    });
  });

  it("composes the root onto another element with render", async () => {
    const user = userEvent.setup();
    render(
      <SwitchRoot aria-label="Wi-Fi" render={<button type="button" data-testid="custom" />}>
        <SwitchThumb />
      </SwitchRoot>,
    );
    const root = screen.getByTestId("custom");
    expect(root).toBe(switchRoot());
    expect(root).toHaveAttribute("data-slot", "root");
    await user.click(root);
    expect(root).toBeChecked();
    expect(root.nextElementSibling).toBe(hiddenInput());
  });

  it("composes the thumb onto another element with render", () => {
    render(
      <SwitchRoot aria-label="Wi-Fi" defaultChecked>
        <SwitchThumb render={<i data-testid="custom-thumb" />} />
      </SwitchRoot>,
    );
    const custom = screen.getByTestId("custom-thumb");
    expect(custom).toBe(thumb());
    expect(custom.tagName).toBe("I");
    expect(custom).toHaveAttribute("data-state", "checked");
  });

  it("forwards host attributes and className to the root and the thumb", () => {
    render(
      <SwitchRoot aria-label="Wi-Fi" className="track" data-testid="root" defaultChecked>
        <SwitchThumb className="knob" />
      </SwitchRoot>,
    );
    expect(screen.getByTestId("root")).toHaveClass("track");
    expect(thumb()).toHaveClass("knob");
  });

  it("does not re-attach a consumer ref when the switch re-renders", async () => {
    const user = userEvent.setup();
    const ref = vi.fn();
    render(<Example ref={ref} />);
    await user.click(switchRoot());
    await user.click(switchRoot());
    expect(ref.mock.calls).toEqual([[switchRoot()]]);
  });

  it.each([
    { state: "unchecked", checked: false },
    { state: "checked", checked: true },
  ] as const)("has no axe violations when $state", async ({ checked }) => {
    const { container } = render(<FormExample checked={checked} required />);
    await expectNoAxeViolations(container);
  });

  it("has no axe violations while read-only and invalid", async () => {
    const { container } = render(<FormExample readOnly invalid defaultChecked />);
    await expectNoAxeViolations(container);
  });
});
