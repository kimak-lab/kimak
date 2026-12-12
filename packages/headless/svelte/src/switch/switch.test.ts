import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { switchSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { tick } from "svelte";
import { describe, expect, it, vi } from "vitest";
import AsExample from "./__fixtures__/as-example.svelte";
import BoundExample from "./__fixtures__/bound-example.svelte";
import BubbleExample from "./__fixtures__/bubble-example.svelte";
import ControlledExample from "./__fixtures__/controlled-example.svelte";
import DirectionExample from "./__fixtures__/direction-example.svelte";
import Example from "./__fixtures__/example.svelte";
import FieldExample from "./__fixtures__/field-example.svelte";
import FormExample from "./__fixtures__/form-example.svelte";
import FormIdExample from "./__fixtures__/form-id-example.svelte";
import HostExample from "./__fixtures__/host-example.svelte";
import IconExample from "./__fixtures__/icon-example.svelte";
import KeptExample from "./__fixtures__/kept-example.svelte";
import LabelForExample from "./__fixtures__/label-for-example.svelte";
import MarkExample from "./__fixtures__/mark-example.svelte";
import ThumbAsExample from "./__fixtures__/thumb-as-example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";
import UnsetBoundExample from "./__fixtures__/unset-bound-example.svelte";
import WrappingLabelExample from "./__fixtures__/wrapping-label-example.svelte";
import { Switch, SwitchRoot, SwitchThumb } from "./index.js";

const switchRoot = () => screen.getByRole("switch");
const thumb = () => document.querySelector('[data-scope="switch"][data-slot="thumb"]');
const hiddenInput = () =>
  document.querySelector<HTMLInputElement>('[data-scope="switch"][data-slot="hiddenInput"]')!;
const form = (name = "Settings") => screen.getByRole("form", { name }) as HTMLFormElement;
const submitted = (name?: string) => new FormData(form(name)).getAll("wifi");

/**
 * `trackSwitch` starts a tick after the root mounts (the guide's `$effect` + `tick()`), so a test
 * that reads what it does right after `render` waits for that tick first.
 */
const tracked = () => tick();

/** What each spec keyboard row does to a switch that is off. */
const keyboardOutcome: Record<string, boolean> = { Space: true, Enter: true };

describe("Switch", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Switch).toEqual({ Root: SwitchRoot, Thumb: SwitchThumb });
  });

  it("throws when a part is used outside its root", () => {
    expect(() => render(SwitchThumb)).toThrow("[kimak] Switch parts must be wrapped in SwitchRoot");
  });

  it("renders the root, the thumb, and the hidden input with the switch anatomy", () => {
    render(Example);
    const parts = document.querySelectorAll('[data-scope="switch"]');
    expect([...parts].map((part) => [part.tagName, part.getAttribute("data-slot")])).toEqual([
      ["BUTTON", "root"],
      ["SPAN", "thumb"],
      ["INPUT", "hiddenInput"],
    ]);
    expect(switchRoot()).toHaveAttribute("type", "button");
  });

  it("renders the hidden input right after the root, outside it", () => {
    render(Example);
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
    render(Example, { onCheckedChange });
    switchRoot().focus();
    await press(user, binding);
    const toggles = keyboardOutcome[binding.code];
    expect(switchRoot()).toHaveAttribute("aria-checked", String(Boolean(toggles)));
    expect(onCheckedChange).toHaveBeenCalledTimes(toggles ? 1 : 0);
  });

  it("does not submit the form on Enter", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
    render(FormExample);
    form().addEventListener("submit", onSubmit);
    switchRoot().focus();
    await user.keyboard("{Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("toggles on click", async () => {
    const user = userEvent.setup();
    render(Example);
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
      render(Example, { checked });
      expect(switchRoot()).toHaveAttribute("aria-checked", aria);
      expect(switchRoot()).toHaveAttribute("data-state", state);
      expect(thumb()).toHaveAttribute("data-state", state);
    },
  );

  it("mirrors each state onto the hidden input", async () => {
    const view = render(Example, { checked: true });
    expect(hiddenInput().checked).toBe(true);
    await tracked();
    // A controlled change reaches the hidden input in the same flush: the root syncs its props
    // in a pre-effect and `trackSwitch` mirrors on the notification.
    await view.rerender({ checked: false });
    expect(hiddenInput().checked).toBe(false);
    await view.rerender({ checked: true });
    expect(hiddenInput().checked).toBe(true);
  });

  it("renders the thumb in both states, hidden from assistive technology", async () => {
    const user = userEvent.setup();
    render(Example);
    expect(thumb()).toHaveAttribute("data-state", "unchecked");
    expect(thumb()).toHaveAttribute("aria-hidden", "true");
    expect(switchRoot().contains(thumb())).toBe(true);
    await user.click(switchRoot());
    expect(thumb()).toHaveAttribute("data-state", "checked");
  });

  it("keeps an icon in the thumb out of the accessible name", () => {
    render(IconExample);
    expect(screen.getByRole("switch", { name: "Dark mode" })).toBe(switchRoot());
  });

  it("toggles uncontrolled from defaultChecked and reports onCheckedChange", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(Example, { defaultChecked: true, onCheckedChange });
    expect(switchRoot()).toBeChecked();
    await user.click(switchRoot());
    expect(switchRoot()).not.toBeChecked();
    expect(onCheckedChange).toHaveBeenCalledWith(false);
  });

  it("follows the controlled checked prop", async () => {
    const user = userEvent.setup();
    render(ControlledExample);
    expect(switchRoot()).toHaveAttribute("aria-checked", "false");
    await user.click(switchRoot());
    expect(switchRoot()).toBeChecked();
    expect(screen.getByRole("status")).toHaveTextContent("true");
    await user.click(switchRoot());
    expect(switchRoot()).not.toBeChecked();
  });

  // The Svelte form of a parent that keeps its state is a function binding whose getter does not
  // change. A plain `checked={false}` without a binding is a prop the root may override locally,
  // as with any Svelte bindable prop.
  it("stays unchanged when the controlled parent keeps its state", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(KeptExample, { onCheckedChange });
    await user.click(switchRoot());
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(switchRoot()).not.toBeChecked();
    expect(hiddenInput().checked).toBe(false);
    expect(submitted()).toEqual([]);
  });

  it("follows a controlled bind:checked", async () => {
    const user = userEvent.setup();
    render(BoundExample);
    await tracked();
    const onChange = vi.fn();
    form().addEventListener("change", onChange);

    await user.click(switchRoot());
    expect(screen.getByRole("status")).toHaveTextContent("true");
    expect(submitted()).toEqual(["on"]);
    await user.click(switchRoot());
    expect(screen.getByRole("status")).toHaveTextContent("false");
    expect(onChange).toHaveBeenCalledTimes(2);

    // A change from the parent is mirrored silently, like a controlled change.
    await user.click(screen.getByRole("button", { name: "Turn on from outside" }));
    expect(switchRoot()).toBeChecked();
    expect(submitted()).toEqual(["on"]);
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("updates a bind:checked variable that starts undefined", async () => {
    const user = userEvent.setup();
    render(UnsetBoundExample);
    expect(screen.getByRole("status")).toHaveTextContent("undefined");
    expect(switchRoot()).not.toBeChecked();
    await user.click(switchRoot());
    expect(screen.getByRole("status")).toHaveTextContent("true");
    expect(switchRoot()).toBeChecked();
    await user.click(switchRoot());
    expect(screen.getByRole("status")).toHaveTextContent("false");
  });

  it("re-renders useSwitch consumers when the state changes", async () => {
    const user = userEvent.setup();
    render(MarkExample);
    expect(screen.getByTestId("mark")).toHaveTextContent("false");
    await user.click(switchRoot());
    expect(screen.getByTestId("mark")).toHaveTextContent("true");
  });

  describe("direction", () => {
    it("writes ltr on the root by default and the dir prop when set", async () => {
      const view = render(Example);
      expect(switchRoot()).toHaveAttribute("dir", "ltr");
      await view.rerender({ dir: "rtl" });
      expect(switchRoot()).toHaveAttribute("dir", "rtl");
    });

    it("takes the direction from a DirectionProvider", () => {
      render(DirectionExample, { dir: "rtl" });
      expect(switchRoot()).toHaveAttribute("dir", "rtl");
    });
  });

  describe("labelling", () => {
    it("toggles once when a label pointing at the root is clicked", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(LabelForExample, { onCheckedChange });
      // The `id` prop is the root's own id, so `<label for="wifi">` reaches it.
      expect(switchRoot()).toHaveAttribute("id", "wifi");
      expect(screen.getByRole("switch", { name: "Wi-Fi" })).toBe(switchRoot());
      await user.click(screen.getByText("Wi-Fi"));
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
      expect(switchRoot()).toBeChecked();
    });

    it("toggles once when a wrapping label is clicked", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(WrappingLabelExample, { name: "wifi", onCheckedChange });
      expect(screen.getByRole("switch", { name: "Wi-Fi" })).toBe(switchRoot());
      await user.click(screen.getByText("Wi-Fi"));
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
      expect(switchRoot()).toBeChecked();
      expect(hiddenInput().checked).toBe(true);
    });

    it("toggles once when the root inside a wrapping label is clicked", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(WrappingLabelExample, { withThumb: false, onCheckedChange });
      await user.click(switchRoot());
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
      expect(switchRoot()).toBeChecked();
    });
  });

  describe("form participation", () => {
    it("submits the value under its name while checked", async () => {
      const user = userEvent.setup();
      render(FormExample, { value: "yes" });
      expect(submitted()).toEqual([]);
      await user.click(switchRoot());
      expect(submitted()).toEqual(["yes"]);
    });

    it("submits on by default and nothing while unchecked", async () => {
      const user = userEvent.setup();
      render(FormExample, { defaultChecked: true });
      expect(submitted()).toEqual(["on"]);
      await user.click(switchRoot());
      expect(submitted()).toEqual([]);
    });

    it("joins a form by id through the form prop", async () => {
      const user = userEvent.setup();
      render(FormIdExample);
      await user.click(switchRoot());
      expect(submitted()).toEqual(["on"]);
    });

    it("follows a new form id to the form it names", async () => {
      const user = userEvent.setup();
      const view = render(FormIdExample);
      await view.rerender({ form: "profile" });
      await user.click(switchRoot());
      expect(submitted("Profile")).toEqual(["on"]);
      expect(submitted("Settings")).toEqual([]);

      // `trackSwitch` restarted on the new form: its reset restores the switch, the old form's
      // reset no longer does.
      await user.click(screen.getByRole("button", { name: "Reset settings" }));
      await tick();
      expect(switchRoot()).toBeChecked();
      await user.click(screen.getByRole("button", { name: "Reset profile" }));
      await waitFor(() => expect(switchRoot()).not.toBeChecked());
    });

    it("restores the initial state when the form resets", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(FormExample, { defaultChecked: true, onCheckedChange });
      await user.click(switchRoot());
      expect(switchRoot()).not.toBeChecked();
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await waitFor(() => expect(switchRoot()).toBeChecked());
      expect(hiddenInput().checked).toBe(true);
      expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    });

    it("fires a native change event on the form when the user toggles", async () => {
      const user = userEvent.setup();
      render(FormExample);
      const changes: boolean[] = [];
      form().addEventListener("change", (event) => {
        changes.push((event.target as HTMLInputElement).checked);
      });
      await user.click(switchRoot());
      await user.click(switchRoot());
      expect(changes).toEqual([true, false]);
    });

    // Without a binding the root writes the reset back over the `checked` prop locally, as with
    // any Svelte bindable prop, so the hidden input follows the reset to the initial `false`.
    it("does not fire change events for controlled or reset changes", async () => {
      const user = userEvent.setup();
      const view = render(FormExample, { checked: false });
      await tracked();
      const onChange = vi.fn();
      form().addEventListener("change", onChange);
      await view.rerender({ checked: true });
      expect(hiddenInput().checked).toBe(true);
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await waitFor(() => expect(hiddenInput().checked).toBe(false));
      expect(onChange).not.toHaveBeenCalled();
    });

    it("keeps the controlled state on the hidden input when the parent ignores a form reset", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      const view = render(KeptExample, { checked: false, onCheckedChange });
      await tracked();
      await view.rerender({ checked: true, onCheckedChange });
      expect(hiddenInput().checked).toBe(true);
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await waitFor(() => expect(onCheckedChange).toHaveBeenCalledWith(false));
      expect(switchRoot()).toBeChecked();
      expect(hiddenInput().checked).toBe(true);
      expect(submitted()).toEqual(["on"]);
    });

    it("reports user toggles to the hidden input's onChange", async () => {
      const user = userEvent.setup();
      const onchange = vi.fn((event: Event) => (event.target as HTMLInputElement).checked);
      render(FormExample, { hiddenInputProps: { onchange } });
      await user.click(switchRoot());
      await user.click(switchRoot());
      expect(onchange.mock.results.map((result) => result.value)).toEqual([true, false]);
    });

    it("bubbles one click per toggle to ancestors", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(BubbleExample, { onClick });
      await user.click(switchRoot());
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onClick.mock.calls[0]?.[0].target).toBe(switchRoot());
    });

    it("fails native validation while required and unchecked", async () => {
      const user = userEvent.setup();
      render(FormExample, { required: true });
      expect(switchRoot()).toHaveAttribute("aria-required", "true");
      expect(form().checkValidity()).toBe(false);
      expect(hiddenInput().validity.valueMissing).toBe(true);
      await user.click(switchRoot());
      expect(form().checkValidity()).toBe(true);
    });

    it("moves focus to the root when validation focuses the hidden input", async () => {
      render(FormExample, { required: true });
      await tracked();
      hiddenInput().focus();
      expect(switchRoot()).toHaveFocus();
    });
  });

  describe("disabled and read-only", () => {
    it("ignores the pointer and the keyboard while disabled and leaves the value out", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(FormExample, { disabled: true, defaultChecked: true, onCheckedChange });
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
      render(LabelForExample, { readOnly: true, onCheckedChange });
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
      render(FormExample, { readOnly: true, defaultChecked: true });
      expect(submitted()).toEqual(["on"]);
    });

    it("marks an invalid switch with aria-invalid and data-invalid", () => {
      render(Example, { invalid: true });
      expect(switchRoot()).toHaveAttribute("aria-invalid", "true");
      expect(switchRoot()).toHaveAttribute("data-invalid", "");
      expect(thumb()).toHaveAttribute("data-invalid", "");
    });
  });

  describe("inside a field", () => {
    it("takes the field's label and toggles once when it is clicked", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      render(FieldExample, { switchProps: { onCheckedChange } });
      expect(screen.getByRole("switch", { name: "Wi-Fi" })).toBe(switchRoot());
      expect(screen.getByText("Wi-Fi")).toHaveAttribute("for", switchRoot().id);
      await user.click(screen.getByText("Wi-Fi"));
      expect(onCheckedChange).toHaveBeenCalledTimes(1);
      expect(switchRoot()).toBeChecked();
    });

    it("is described by the field's description and, while invalid, its error", async () => {
      const view = render(FieldExample);
      expect(switchRoot()).toHaveAccessibleDescription("Connect to known networks.");
      await view.rerender({ invalid: true });
      expect(switchRoot()).toHaveAccessibleDescription(
        "Connect to known networks. Wi-Fi must stay on.",
      );
    });

    it("inherits disabled, invalid, required, and readOnly from the field", () => {
      render(FieldExample, { disabled: true, invalid: true, required: true, readOnly: true });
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
      render(FieldExample, {
        disabled: true,
        invalid: true,
        required: true,
        switchProps: {
          disabled: false,
          invalid: false,
          required: false,
          "aria-describedby": "own-help",
        },
      });
      expect(switchRoot()).toBeEnabled();
      expect(switchRoot()).not.toHaveAttribute("aria-invalid");
      expect(switchRoot()).not.toHaveAttribute("aria-required");
      expect(switchRoot()).toHaveAttribute("aria-describedby", "own-help");
      expect(hiddenInput()).not.toBeRequired();
    });

    it("the label follows an explicit id on Switch", async () => {
      const user = userEvent.setup();
      render(FieldExample, { switchProps: { id: "wifi" } });
      expect(switchRoot()).toHaveAttribute("id", "wifi");
      await waitFor(() => expect(screen.getByText("Wi-Fi")).toHaveAttribute("for", "wifi"));
      expect(screen.getByRole("switch", { name: "Wi-Fi" })).toBe(switchRoot());
      await user.click(screen.getByText("Wi-Fi"));
      expect(switchRoot()).toBeChecked();
    });

    it("the label follows an explicit ids.root on Switch", async () => {
      render(FieldExample, { switchProps: { ids: { root: "wifi-root" } } });
      expect(switchRoot()).toHaveAttribute("id", "wifi-root");
      await waitFor(() => expect(screen.getByText("Wi-Fi")).toHaveAttribute("for", "wifi-root"));
    });

    it("has no axe violations inside an invalid field", async () => {
      const { container } = render(FieldExample, { invalid: true, required: true });
      await expectNoAxeViolations(container);
    });
  });

  it("composes the root onto another element with as", async () => {
    const user = userEvent.setup();
    render(AsExample);
    const root = screen.getByTestId("custom");
    expect(root.tagName).toBe("SPAN");
    expect(root).toBe(switchRoot());
    expect(root).toHaveAttribute("data-slot", "root");
    // The native button attributes stay on a `<button>`.
    expect(root).not.toHaveAttribute("type");
    await user.click(root);
    expect(root).toBeChecked();
    expect(root.nextElementSibling).toBe(hiddenInput());
  });

  it("composes the thumb onto another element with as", () => {
    render(ThumbAsExample);
    const custom = screen.getByTestId("custom-thumb");
    expect(custom).toBe(thumb());
    expect(custom.tagName).toBe("I");
    expect(custom).toHaveAttribute("data-state", "checked");
  });

  it("forwards host attributes and className to the root and the thumb", () => {
    render(HostExample);
    expect(screen.getByTestId("root")).toHaveClass("track");
    expect(thumb()).toHaveClass("knob");
  });

  it("does not re-attach a consumer ref when the switch re-renders", async () => {
    const user = userEvent.setup();
    const ref = vi.fn();
    render(Example, { ref });
    await user.click(switchRoot());
    await user.click(switchRoot());
    expect(ref.mock.calls).toEqual([[switchRoot()]]);
  });

  it("gives each root its own id from $props.id()", () => {
    render(TwinExample);
    const first = screen.getByRole("switch", { name: "First" });
    const second = screen.getByRole("switch", { name: "Second" });
    expect(first.id).toMatch(/^kimak-.+/);
    expect(first.id).not.toContain(":");
    expect(first.id).not.toBe(second.id);
  });

  it.each([
    { state: "unchecked", checked: false },
    { state: "checked", checked: true },
  ] as const)("has no axe violations when $state", async ({ checked }) => {
    const { container } = render(FormExample, { checked, required: true });
    await expectNoAxeViolations(container);
  });

  it("has no axe violations while read-only and invalid", async () => {
    const { container } = render(FormExample, {
      readOnly: true,
      invalid: true,
      defaultChecked: true,
    });
    await expectNoAxeViolations(container);
  });
});
