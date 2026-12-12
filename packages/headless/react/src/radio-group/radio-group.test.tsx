import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Profiler, useState, type ChangeEvent } from "react";
import { describe, expect, it, vi } from "vitest";
import { radioGroupSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { DirectionProvider } from "../direction.js";
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "../field/index.js";
import {
  RadioGroup,
  RadioGroupIndicator,
  RadioGroupItem,
  RadioGroupRoot,
  useRadioGroup,
  type RadioGroupRootProps,
} from "./index.js";

const PLANS = { free: "Free", pro: "Pro", team: "Team" } as const;

interface ExampleProps extends Omit<RadioGroupRootProps, "children"> {
  disabledItems?: string[];
  onFormSubmit?: (data: FormData) => void;
}

/**
 * Three plan items in a form, between a plain button and a submit button, so Tab has somewhere
 * to come from and go, and Enter has a submit button to click.
 */
function Example({ disabledItems = [], onFormSubmit, ...props }: ExampleProps) {
  return (
    <form
      aria-label="Plan form"
      onSubmit={(event) => {
        event.preventDefault();
        onFormSubmit?.(new FormData(event.currentTarget));
      }}
    >
      <button type="button">Before</button>
      <RadioGroupRoot aria-label="Plan" name="plan" {...props}>
        {Object.entries(PLANS).map(([value, label]) => (
          <RadioGroupItem
            key={value}
            value={value}
            aria-label={label}
            disabled={disabledItems.includes(value)}
          >
            <RadioGroupIndicator />
          </RadioGroupItem>
        ))}
      </RadioGroupRoot>
      <button type="submit">Submit</button>
      <button type="reset">Reset</button>
    </form>
  );
}

const button = (name: string) => screen.getByRole("button", { name });
const group = () => screen.getByRole("radiogroup", { name: "Plan" });
const item = (name: string) => screen.getByRole("radio", { name });
const checked = () =>
  screen
    .getAllByRole("radio")
    .filter((radio) => radio.getAttribute("aria-checked") === "true")
    .map((radio) => radio.getAttribute("data-value"));
const indicators = () =>
  document.querySelectorAll('[data-scope="radio-group"][data-slot="indicator"]');
const hiddenInputs = () => [
  ...document.querySelectorAll<HTMLInputElement>(
    '[data-scope="radio-group"][data-slot="hiddenInput"]',
  ),
];
const hiddenInput = (value: string) => hiddenInputs().find((input) => input.value === value)!;
const form = () => screen.getByRole("form") as HTMLFormElement;
const submitted = () => new FormData(form()).getAll("plan");

/**
 * What each spec keyboard row does, keyed by `<key>:<slot>`: the props of the group, the element
 * that has focus before the key, the one that has focus after it, the checked items afterwards,
 * and how many times the form submits. The group starts with "pro" checked.
 */
const keyboardOutcome: Record<
  string,
  { props?: ExampleProps; from: string; to: string; checked?: string[]; submits?: number }
> = {
  "Tab:root": { from: "Before", to: "Pro", checked: ["pro"] },
  "Tab:item": { from: "Pro", to: "Submit" },
  "Shift + Tab:item": { from: "Pro", to: "Before" },
  "Arrow Down:item": { from: "Pro", to: "Team", checked: ["team"] },
  "Arrow Right:item": { from: "Pro", to: "Team", checked: ["team"] },
  "Arrow Up:item": { from: "Pro", to: "Free", checked: ["free"] },
  "Arrow Left:item": { from: "Pro", to: "Free", checked: ["free"] },
  "Space:item": { props: { defaultValue: "" }, from: "Pro", to: "Pro", checked: ["pro"] },
  "Enter:item": {
    props: { defaultValue: "" },
    from: "Pro",
    to: "Pro",
    checked: [],
    submits: 1,
  },
};

describe("RadioGroup", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(RadioGroup).toEqual({
      Root: RadioGroupRoot,
      Item: RadioGroupItem,
      Indicator: RadioGroupIndicator,
    });
  });

  it("throws when an item is used outside its root", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<RadioGroupItem value="free" />)).toThrow(
      "[kimak] RadioGroup parts must be wrapped in RadioGroupRoot",
    );
    vi.restoreAllMocks();
  });

  it("throws when an indicator is used outside an item", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() =>
      render(
        <RadioGroupRoot aria-label="Plan">
          <RadioGroupIndicator />
        </RadioGroupRoot>,
      ),
    ).toThrow("[kimak] RadioGroupIndicator must be wrapped in RadioGroupItem");
    vi.restoreAllMocks();
  });

  it("renders the group, the items, the indicator, and the hidden inputs with the radio group anatomy", () => {
    render(<Example defaultValue="pro" />);
    const parts = document.querySelectorAll('[data-scope="radio-group"]');
    expect([...parts].map((part) => [part.tagName, part.getAttribute("data-slot")])).toEqual([
      ["DIV", "root"],
      ["BUTTON", "item"],
      ["INPUT", "hiddenInput"],
      ["BUTTON", "item"],
      ["SPAN", "indicator"],
      ["INPUT", "hiddenInput"],
      ["BUTTON", "item"],
      ["INPUT", "hiddenInput"],
    ]);
    expect(item("Pro")).toHaveAttribute("type", "button");
    expect(item("Pro")).toHaveAttribute("data-value", "pro");
  });

  it("renders each hidden input right after its item, outside it", () => {
    render(<Example />);
    for (const [value, label] of Object.entries(PLANS)) {
      expect(item(label).nextElementSibling).toBe(hiddenInput(value));
      expect(item(label).contains(hiddenInput(value))).toBe(false);
      expect(hiddenInput(value)).toHaveAttribute("type", "radio");
      expect(hiddenInput(value)).toHaveAttribute("name", "plan");
      expect(hiddenInput(value)).toHaveAttribute("aria-hidden", "true");
      expect(hiddenInput(value)).toHaveAttribute("tabindex", "-1");
      expect(hiddenInput(value)).not.toHaveAttribute("id");
    }
  });

  it("uses the id prop as the root id, and lets ids.root win", () => {
    const { rerender } = render(<Example id="plan-group" />);
    expect(group()).toHaveAttribute("id", "plan-group");
    rerender(<Example id="plan-group" ids={{ root: "plan-root" }} />);
    expect(group()).toHaveAttribute("id", "plan-root");
  });

  it.each(radioGroupSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const outcome = keyboardOutcome[`${binding.key}:${binding.slot}`]!;
    render(<Example defaultValue="pro" onFormSubmit={onSubmit} {...outcome.props} />);
    act(() =>
      (outcome.from === "Before" || outcome.from === "Submit" ? button : item)(
        outcome.from,
      ).focus(),
    );
    await press(user, binding);
    expect(
      (outcome.to === "Before" || outcome.to === "Submit" ? button : item)(outcome.to),
    ).toHaveFocus();
    if (outcome.checked) expect(checked()).toEqual(outcome.checked);
    expect(onSubmit).toHaveBeenCalledTimes(outcome.submits ?? 0);
  });

  describe("ARIA and data-state", () => {
    it("marks the checked item with aria-checked=true and data-state=checked, the others unchecked", () => {
      render(<Example defaultValue="pro" />);
      expect(item("Pro")).toHaveAttribute("aria-checked", "true");
      expect(item("Pro")).toHaveAttribute("data-state", "checked");
      for (const name of ["Free", "Team"]) {
        expect(item(name)).toHaveAttribute("aria-checked", "false");
        expect(item(name)).toHaveAttribute("data-state", "unchecked");
      }
    });

    it("checks no item when the value is empty", () => {
      render(<Example />);
      expect(checked()).toEqual([]);
      expect(hiddenInputs().filter((input) => input.checked)).toEqual([]);
    });

    it("describes the group with a role, an orientation, and no required or read-only flags", () => {
      render(<Example />);
      expect(group()).toHaveAttribute("data-scope", "radio-group");
      expect(group()).toHaveAttribute("data-slot", "root");
      expect(group()).toHaveAttribute("aria-orientation", "vertical");
      expect(group()).toHaveAttribute("data-orientation", "vertical");
      expect(group()).not.toHaveAttribute("aria-required");
      expect(group()).not.toHaveAttribute("aria-readonly");
      expect(group()).not.toHaveAttribute("aria-invalid");
    });

    it("writes the orientation prop on the group", () => {
      render(<Example orientation="horizontal" />);
      expect(group()).toHaveAttribute("aria-orientation", "horizontal");
      expect(group()).toHaveAttribute("data-orientation", "horizontal");
    });

    it("renders the indicator only inside the checked item, hidden from assistive technology", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="pro" />);
      expect(indicators()).toHaveLength(1);
      expect(item("Pro").contains(indicators()[0]!)).toBe(true);
      expect(indicators()[0]).toHaveAttribute("aria-hidden", "true");
      expect(indicators()[0]).toHaveAttribute("data-state", "checked");
      await user.click(item("Team"));
      expect(indicators()).toHaveLength(1);
      expect(item("Team").contains(indicators()[0]!)).toBe(true);
    });

    it("keeps the indicator mounted while unchecked with forceMount", () => {
      render(
        <RadioGroupRoot aria-label="Plan">
          <RadioGroupItem value="free" aria-label="Free">
            <RadioGroupIndicator forceMount />
          </RadioGroupItem>
        </RadioGroupRoot>,
      );
      expect(indicators()[0]).toHaveAttribute("data-state", "unchecked");
    });

    it("marks an invalid group with aria-invalid and data-invalid on the group and its items", () => {
      render(<Example invalid />);
      for (const element of [group(), item("Free"), item("Pro")]) {
        expect(element).toHaveAttribute("aria-invalid", "true");
        expect(element).toHaveAttribute("data-invalid", "");
      }
    });
  });

  describe("checking", () => {
    it("checks one item at a time on click and reports the value", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example onValueChange={onValueChange} />);
      await user.click(item("Free"));
      expect(checked()).toEqual(["free"]);
      await user.click(item("Team"));
      expect(checked()).toEqual(["team"]);
      expect(onValueChange.mock.calls).toEqual([["free"], ["team"]]);
    });

    it("keeps the checked item checked when it is clicked again", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example defaultValue="pro" onValueChange={onValueChange} />);
      await user.click(item("Pro"));
      expect(checked()).toEqual(["pro"]);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("does not check an item when it only receives focus", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example onValueChange={onValueChange} />);
      act(() => button("Before").focus());
      await user.tab();
      expect(item("Free")).toHaveFocus();
      act(() => item("Team").focus());
      expect(checked()).toEqual([]);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("moves focus and checks the item an arrow key lands on, reporting it once", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example defaultValue="free" onValueChange={onValueChange} />);
      act(() => item("Free").focus());
      await user.keyboard("{ArrowDown}");
      expect(item("Pro")).toHaveFocus();
      expect(checked()).toEqual(["pro"]);
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("pro");
    });

    it("moves through the items with every arrow key in both orientations", async () => {
      const user = userEvent.setup();
      render(<Example orientation="horizontal" defaultValue="pro" />);
      act(() => item("Pro").focus());
      await user.keyboard("{ArrowDown}");
      expect(item("Team")).toHaveFocus();
      await user.keyboard("{ArrowUp}{ArrowUp}");
      expect(item("Free")).toHaveFocus();
      await user.keyboard("{ArrowRight}");
      expect(item("Pro")).toHaveFocus();
      expect(checked()).toEqual(["pro"]);
    });

    it("checks the focused item with Space and leaves a checked item checked", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example defaultValue="pro" onValueChange={onValueChange} />);
      act(() => item("Pro").focus());
      await user.keyboard(" ");
      expect(checked()).toEqual(["pro"]);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("ignores Home and End", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="pro" />);
      act(() => item("Pro").focus());
      await user.keyboard("{Home}{End}");
      expect(item("Pro")).toHaveFocus();
      expect(checked()).toEqual(["pro"]);
    });

    it("wraps around at the ends while loop is true", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="team" />);
      act(() => item("Team").focus());
      await user.keyboard("{ArrowDown}");
      expect(item("Free")).toHaveFocus();
      expect(checked()).toEqual(["free"]);
      await user.keyboard("{ArrowUp}");
      expect(item("Team")).toHaveFocus();
    });

    it("stops at the ends when loop is false", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example loop={false} defaultValue="team" onValueChange={onValueChange} />);
      act(() => item("Team").focus());
      await user.keyboard("{ArrowDown}{ArrowRight}");
      expect(item("Team")).toHaveFocus();
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("skips disabled items", async () => {
      const user = userEvent.setup();
      render(<Example disabledItems={["pro"]} defaultValue="free" />);
      act(() => item("Free").focus());
      await user.keyboard("{ArrowDown}");
      expect(item("Team")).toHaveFocus();
      expect(checked()).toEqual(["team"]);
      await user.keyboard("{ArrowUp}");
      expect(item("Free")).toHaveFocus();
    });

    it("mirrors ArrowLeft and ArrowRight in rtl", async () => {
      const user = userEvent.setup();
      render(<Example dir="rtl" defaultValue="pro" />);
      act(() => item("Pro").focus());
      await user.keyboard("{ArrowLeft}");
      expect(item("Team")).toHaveFocus();
      expect(checked()).toEqual(["team"]);
      await user.keyboard("{ArrowRight}{ArrowRight}");
      expect(item("Free")).toHaveFocus();
      expect(checked()).toEqual(["free"]);
    });

    it("takes dir from a DirectionProvider", async () => {
      const user = userEvent.setup();
      render(
        <DirectionProvider dir="rtl">
          <Example defaultValue="pro" />
        </DirectionProvider>,
      );
      expect(group()).toHaveAttribute("dir", "rtl");
      act(() => item("Pro").focus());
      await user.keyboard("{ArrowLeft}");
      expect(item("Team")).toHaveFocus();
    });
  });

  describe("controlled and uncontrolled", () => {
    it("checks uncontrolled from defaultValue and reports onValueChange", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example defaultValue="pro" onValueChange={onValueChange} />);
      expect(checked()).toEqual(["pro"]);
      await user.click(item("Free"));
      expect(checked()).toEqual(["free"]);
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("free");
    });

    it("follows the controlled value", async () => {
      const user = userEvent.setup();
      function Controlled() {
        const [value, setValue] = useState("pro");
        return (
          <>
            <Example value={value} onValueChange={setValue} />
            <output>{value}</output>
          </>
        );
      }
      render(<Controlled />);
      await user.click(item("Team"));
      expect(checked()).toEqual(["team"]);
      expect(screen.getByRole("status")).toHaveTextContent("team");
    });

    it("stays unchanged when the controlled parent keeps its value", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example value="pro" onValueChange={onValueChange} />);
      await user.click(item("Team"));
      expect(onValueChange).toHaveBeenCalledWith("team");
      expect(checked()).toEqual(["pro"]);
      await waitFor(() => expect(hiddenInput("pro").checked).toBe(true));
      expect(submitted()).toEqual(["pro"]);
    });

    it("checks no item for an empty controlled value and follows later values", async () => {
      const { rerender } = render(<Example value="" />);
      expect(checked()).toEqual([]);
      rerender(<Example value="team" />);
      expect(checked()).toEqual(["team"]);
      await waitFor(() => expect(hiddenInput("team").checked).toBe(true));
      rerender(<Example value="" />);
      expect(checked()).toEqual([]);
      await waitFor(() => expect(submitted()).toEqual([]));
    });

    it("re-renders useRadioGroup consumers when the value changes", async () => {
      const user = userEvent.setup();
      function Summary() {
        return <output>{useRadioGroup().value || "none"}</output>;
      }
      render(
        <RadioGroupRoot aria-label="Plan">
          <RadioGroupItem value="free" aria-label="Free" />
          <RadioGroupItem value="pro" aria-label="Pro" />
          <Summary />
        </RadioGroupRoot>,
      );
      expect(screen.getByRole("status")).toHaveTextContent("none");
      await user.click(item("Pro"));
      expect(screen.getByRole("status")).toHaveTextContent("pro");
    });
  });

  describe("roving tabindex", () => {
    it("is one tab stop: the root while focus is outside, the focused item while inside", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="pro" />);
      expect(group()).toHaveAttribute("tabindex", "0");
      for (const name of ["Free", "Pro", "Team"]) {
        expect(item(name)).toHaveAttribute("tabindex", "-1");
      }
      act(() => item("Pro").focus());
      expect(group()).toHaveAttribute("tabindex", "-1");
      expect(item("Pro")).toHaveAttribute("tabindex", "0");
      await user.keyboard("{ArrowDown}");
      expect(item("Pro")).toHaveAttribute("tabindex", "-1");
      expect(item("Team")).toHaveAttribute("tabindex", "0");
      await user.tab();
      expect(button("Submit")).toHaveFocus();
      expect(group()).toHaveAttribute("tabindex", "0");
      expect(item("Team")).toHaveAttribute("tabindex", "-1");
    });

    it("lands Tab on the checked item", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="team" />);
      act(() => button("Before").focus());
      await user.tab();
      expect(item("Team")).toHaveFocus();
      expect(checked()).toEqual(["team"]);
    });

    it("lands Tab on the first enabled item when none is checked, without checking it", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example disabledItems={["free"]} onValueChange={onValueChange} />);
      act(() => button("Before").focus());
      await user.tab();
      expect(item("Pro")).toHaveFocus();
      expect(checked()).toEqual([]);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("lands Shift+Tab from after the group on the checked item", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="team" />);
      act(() => button("Submit").focus());
      await user.tab({ shift: true });
      expect(item("Team")).toHaveFocus();
    });

    it("forgets the focused item when focus leaves, so Tab lands on the checked item again", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="pro" />);
      act(() => item("Pro").focus());
      await user.keyboard("{ArrowUp}");
      expect(item("Free")).toHaveFocus();
      await user.tab();
      await user.tab({ shift: true });
      expect(item("Free")).toHaveFocus();
    });

    it("makes the clicked item the tab stop and checks it", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await user.click(item("Team"));
      expect(item("Team")).toHaveFocus();
      expect(item("Team")).toHaveAttribute("tabindex", "0");
      expect(checked()).toEqual(["team"]);
    });

    it("returns the tab stop to the root when the focused item is removed", async () => {
      const user = userEvent.setup();
      function Removable() {
        const [values, setValues] = useState(["free", "pro"]);
        return (
          <RadioGroupRoot aria-label="Plan">
            {values.map((value) => (
              <RadioGroupItem
                key={value}
                value={value}
                aria-label={value}
                onKeyDown={(event) => {
                  if (event.key === "Delete") setValues((all) => all.filter((v) => v !== value));
                }}
              />
            ))}
          </RadioGroupRoot>
        );
      }
      render(<Removable />);
      act(() => item("pro").focus());
      expect(group()).toHaveAttribute("tabindex", "-1");
      await user.keyboard("{Delete}");
      // The ref reports the removal a microtask later.
      await act(async () => {});
      expect(group()).toHaveAttribute("tabindex", "0");
    });

    it("forwards focus on the root to the checked item", () => {
      render(<Example defaultValue="team" />);
      act(() => group().focus());
      expect(item("Team")).toHaveFocus();
    });
  });

  describe("disabled", () => {
    it("disables every item and leaves the tab order and the form when the group is disabled", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example disabled defaultValue="pro" onValueChange={onValueChange} />);
      expect(group()).toHaveAttribute("data-disabled", "");
      expect(group()).toHaveAttribute("tabindex", "-1");
      for (const name of ["Free", "Pro", "Team"]) {
        expect(item(name)).toBeDisabled();
        expect(item(name)).toHaveAttribute("data-disabled", "");
      }
      for (const input of hiddenInputs()) expect(input).toBeDisabled();
      expect(submitted()).toEqual([]);
      act(() => button("Before").focus());
      await user.tab();
      expect(button("Submit")).toHaveFocus();
      await user.click(item("Free"));
      expect(onValueChange).not.toHaveBeenCalled();
      expect(checked()).toEqual(["pro"]);
    });

    it("ignores clicks on a disabled item and leaves its value out of the form", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example disabledItems={["pro"]} defaultValue="pro" onValueChange={onValueChange} />);
      expect(item("Pro")).toBeDisabled();
      expect(item("Pro")).toHaveAttribute("data-disabled", "");
      expect(item("Free")).toBeEnabled();
      expect(hiddenInput("pro")).toBeDisabled();
      expect(submitted()).toEqual([]);
      await user.click(item("Pro"));
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("stays a tab stop on the root when every item is disabled one by one", () => {
      render(<Example disabledItems={["free", "pro", "team"]} />);
      expect(group()).toHaveAttribute("tabindex", "0");
    });
  });

  describe("read-only", () => {
    it("stays focusable but ignores clicks, Space, arrow checks, and label clicks", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(
        <>
          <label htmlFor="free-radio">Free plan</label>
          <RadioGroupRoot
            aria-label="Plan"
            readOnly
            defaultValue="pro"
            onValueChange={onValueChange}
          >
            <RadioGroupItem value="free" id="free-radio" />
            <RadioGroupItem value="pro" aria-label="Pro" />
          </RadioGroupRoot>
        </>,
      );
      expect(group()).toHaveAttribute("aria-readonly", "true");
      expect(group()).toHaveAttribute("data-readonly", "");
      await user.click(item("Free plan"));
      await user.click(screen.getByText("Free plan"));
      expect(item("Free plan")).toHaveFocus();
      expect(item("Free plan")).toBeEnabled();
      await press(user, "Space");
      expect(onValueChange).not.toHaveBeenCalled();
      expect(checked()).toEqual(["pro"]);
    });

    it("moves focus with the arrow keys without checking", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example readOnly defaultValue="pro" onValueChange={onValueChange} />);
      act(() => item("Pro").focus());
      await user.keyboard("{ArrowDown}");
      expect(item("Team")).toHaveFocus();
      expect(checked()).toEqual(["pro"]);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("submits the value while read-only", () => {
      render(<Example readOnly defaultValue="pro" />);
      expect(submitted()).toEqual(["pro"]);
    });
  });

  describe("labelling", () => {
    it("checks once when a label pointing at the item is clicked", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(
        <RadioGroupRoot aria-label="Plan" onValueChange={onValueChange}>
          <RadioGroupItem value="free" id="r-free" />
          <label htmlFor="r-free">Free plan</label>
        </RadioGroupRoot>,
      );
      expect(screen.getByRole("radio", { name: "Free plan" })).toBe(item("Free plan"));
      await user.click(screen.getByText("Free plan"));
      expect(onValueChange).toHaveBeenCalledTimes(1);
      expect(item("Free plan")).toBeChecked();
    });

    it("checks once when a wrapping label is clicked", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(
        <RadioGroupRoot aria-label="Plan" name="plan" onValueChange={onValueChange}>
          <label>
            <RadioGroupItem value="free" />
            Free plan
          </label>
          <label>
            <RadioGroupItem value="pro" />
            Pro plan
          </label>
        </RadioGroupRoot>,
      );
      expect(screen.getByRole("radio", { name: "Free plan" })).toBeInTheDocument();
      await user.click(screen.getByText("Pro plan"));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("pro");
      expect(item("Pro plan")).toBeChecked();
      expect(hiddenInput("pro").checked).toBe(true);
    });

    it("checks once when an item inside a wrapping label is clicked", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(
        <RadioGroupRoot aria-label="Plan" onValueChange={onValueChange}>
          <label>
            <RadioGroupItem value="free" />
            Free plan
          </label>
        </RadioGroupRoot>,
      );
      await user.click(item("Free plan"));
      expect(onValueChange).toHaveBeenCalledTimes(1);
    });
  });

  describe("form participation", () => {
    it("submits the checked value under the group's name", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      render(<Example onFormSubmit={onSubmit} />);
      expect(submitted()).toEqual([]);
      await user.click(item("Pro"));
      expect(submitted()).toEqual(["pro"]);
      await user.click(item("Team"));
      expect(submitted()).toEqual(["team"]);
      await user.click(button("Submit"));
      expect(onSubmit).toHaveBeenCalledTimes(1);
      expect(onSubmit.mock.calls[0]![0].getAll("plan")).toEqual(["team"]);
    });

    it("submits the defaultValue before any interaction", () => {
      render(<Example defaultValue="pro" />);
      expect(submitted()).toEqual(["pro"]);
    });

    it("submits nothing without a name", async () => {
      const user = userEvent.setup();
      render(
        <form aria-label="Plan form">
          <RadioGroupRoot aria-label="Plan">
            <RadioGroupItem value="free" aria-label="Free" />
          </RadioGroupRoot>
        </form>,
      );
      await user.click(item("Free"));
      expect([...new FormData(form()).keys()]).toEqual([]);
    });

    it("joins a form by id through the form prop", async () => {
      const user = userEvent.setup();
      render(
        <>
          <form id="signup" aria-label="Plan form" />
          <RadioGroupRoot aria-label="Plan" name="plan" form="signup">
            <RadioGroupItem value="free" aria-label="Free" />
          </RadioGroupRoot>
        </>,
      );
      await user.click(item("Free"));
      expect(submitted()).toEqual(["free"]);
    });

    it("restores the initial value when the form resets", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example defaultValue="pro" onValueChange={onValueChange} />);
      await user.click(item("Team"));
      expect(checked()).toEqual(["team"]);
      await user.click(button("Reset"));
      await waitFor(() => expect(checked()).toEqual(["pro"]));
      expect(hiddenInput("pro").checked).toBe(true);
      expect(hiddenInput("team").checked).toBe(false);
      expect(submitted()).toEqual(["pro"]);
      expect(onValueChange).toHaveBeenLastCalledWith("pro");
    });

    it("restores an empty initial value when the form resets", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await user.click(item("Team"));
      await user.click(button("Reset"));
      await waitFor(() => expect(checked()).toEqual([]));
      expect(submitted()).toEqual([]);
    });

    it("fires native input and change events on the form when the user checks an item", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="free" />);
      const inputs: string[] = [];
      const changes: string[] = [];
      form().addEventListener("input", (event) => {
        inputs.push((event.target as HTMLInputElement).value);
      });
      form().addEventListener("change", (event) => {
        changes.push((event.target as HTMLInputElement).value);
      });
      await user.click(item("Pro"));
      await user.click(item("Team"));
      await user.click(item("Team"));
      expect(inputs).toEqual(["pro", "team"]);
      expect(changes).toEqual(["pro", "team"]);
    });

    it("does not fire change events for controlled or reset changes", async () => {
      const user = userEvent.setup();
      const { rerender } = render(<Example value="free" />);
      const onChange = vi.fn();
      form().addEventListener("change", onChange);
      rerender(<Example value="pro" />);
      rerender(<Example value="" />);
      await user.click(button("Reset"));
      await act(async () => {});
      expect(checked()).toEqual([]);
      expect(hiddenInputs().filter((input) => input.checked)).toEqual([]);
      expect(onChange).not.toHaveBeenCalled();
    });

    it("reports user checks to the hidden input's onChange", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn((event: ChangeEvent<HTMLInputElement>) => event.target.value);
      render(
        <RadioGroupRoot aria-label="Plan" name="plan">
          <RadioGroupItem value="free" aria-label="Free" hiddenInputProps={{ onChange }} />
          <RadioGroupItem value="pro" aria-label="Pro" hiddenInputProps={{ onChange }} />
        </RadioGroupRoot>,
      );
      await user.click(item("Pro"));
      await user.click(item("Free"));
      expect(onChange.mock.results.map((result) => result.value)).toEqual(["pro", "free"]);
    });

    it("bubbles one click per check to ancestors", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(
        <div onClick={onClick}>
          <Example />
        </div>,
      );
      await user.click(item("Pro"));
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onClick.mock.calls[0]?.[0].target).toBe(item("Pro"));
    });

    it("fails native validation while required and nothing is checked", async () => {
      const user = userEvent.setup();
      render(<Example required />);
      expect(group()).toHaveAttribute("aria-required", "true");
      expect(group()).toHaveAttribute("data-required", "");
      expect(form().checkValidity()).toBe(false);
      expect(hiddenInput("free").validity.valueMissing).toBe(true);
      await user.click(item("Team"));
      expect(form().checkValidity()).toBe(true);
    });

    it("blocks the submit of a required form until an item is checked", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      render(<Example required onFormSubmit={onSubmit} />);
      await user.click(button("Submit"));
      expect(onSubmit).not.toHaveBeenCalled();
      await user.click(item("Pro"));
      await user.click(button("Submit"));
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    it("moves focus to the item when validation focuses its hidden input", () => {
      render(<Example required />);
      hiddenInput("free").focus();
      expect(item("Free")).toHaveFocus();
    });
  });

  describe("inside a field", () => {
    function FieldExample(
      props: Omit<Parameters<typeof FieldRoot>[0], "children"> & {
        group?: Omit<RadioGroupRootProps, "children">;
      },
    ) {
      const { group: groupProps, ...fieldProps } = props;
      return (
        <form aria-label="Plan form">
          <FieldRoot {...fieldProps}>
            <FieldLabel>Plan</FieldLabel>
            <RadioGroupRoot name="plan" {...groupProps}>
              <RadioGroupItem value="free" id="plan-free" />
              <label htmlFor="plan-free">Free plan</label>
              <RadioGroupItem value="pro" id="plan-pro" />
              <label htmlFor="plan-pro">Pro plan</label>
            </RadioGroupRoot>
            <FieldDescription>You can change it later.</FieldDescription>
            <FieldError>Choose a plan.</FieldError>
          </FieldRoot>
        </form>
      );
    }

    it("is labelled by the field's label with aria-labelledby", () => {
      render(<FieldExample />);
      const radiogroup = screen.getByRole("radiogroup", { name: "Plan" });
      expect(radiogroup).toHaveAttribute("aria-labelledby", screen.getByText("Plan").id);
    });

    it("takes the field's control id as the root id", () => {
      render(<FieldExample />);
      const radiogroup = screen.getByRole("radiogroup");
      expect(screen.getByText("Plan")).toHaveAttribute("for", radiogroup.id);
    });

    it("keeps an explicit id on the group, and the label follows it", async () => {
      render(<FieldExample group={{ id: "plan-group" }} />);
      expect(screen.getByRole("radiogroup")).toHaveAttribute("id", "plan-group");
      await waitFor(() => expect(screen.getByText("Plan")).toHaveAttribute("for", "plan-group"));
    });

    it("names each item through its own id and label", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<FieldExample group={{ onValueChange }} />);
      expect(screen.getByRole("radio", { name: "Free plan" })).toBeInTheDocument();
      await user.click(screen.getByText("Pro plan"));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("pro");
      expect(screen.getByRole("radio", { name: "Pro plan" })).toBeChecked();
    });

    it("is described by the field's description and, while invalid, its error", () => {
      const { rerender } = render(<FieldExample />);
      const radiogroup = () => screen.getByRole("radiogroup");
      expect(radiogroup()).toHaveAccessibleDescription("You can change it later.");
      rerender(<FieldExample invalid />);
      expect(radiogroup()).toHaveAccessibleDescription("You can change it later. Choose a plan.");
    });

    it("inherits disabled, invalid, required, and readOnly from the field", () => {
      render(<FieldExample disabled invalid required readOnly />);
      const radiogroup = screen.getByRole("radiogroup");
      expect(radiogroup).toHaveAttribute("aria-invalid", "true");
      expect(radiogroup).toHaveAttribute("aria-required", "true");
      expect(radiogroup).toHaveAttribute("aria-readonly", "true");
      for (const attr of ["data-disabled", "data-invalid", "data-required", "data-readonly"]) {
        expect(radiogroup).toHaveAttribute(attr, "");
      }
      expect(screen.getByRole("radio", { name: "Free plan" })).toBeDisabled();
      expect(hiddenInput("free")).toBeRequired();
      expect(hiddenInput("free")).toBeDisabled();
    });

    it("lets its own props win over the field's", () => {
      render(
        <FieldExample
          disabled
          invalid
          required
          group={{
            disabled: false,
            invalid: false,
            required: false,
            "aria-describedby": "own-help",
          }}
        />,
      );
      const radiogroup = screen.getByRole("radiogroup");
      expect(screen.getByRole("radio", { name: "Free plan" })).toBeEnabled();
      expect(radiogroup).not.toHaveAttribute("aria-invalid");
      expect(radiogroup).not.toHaveAttribute("aria-required");
      expect(radiogroup).toHaveAttribute("aria-describedby", "own-help");
      expect(hiddenInput("free")).not.toBeRequired();
    });

    it("has no axe violations inside an invalid field", async () => {
      const { container } = render(<FieldExample invalid required />);
      await expectNoAxeViolations(container);
    });
  });

  it("composes the root and the items onto other elements with render", async () => {
    const user = userEvent.setup();
    render(
      <RadioGroupRoot aria-label="Plan" render={<section />}>
        <RadioGroupItem
          value="free"
          aria-label="Free"
          render={(props) => <button {...props} data-custom="" />}
        />
      </RadioGroupRoot>,
    );
    expect(group().tagName).toBe("SECTION");
    expect(group()).toHaveAttribute("data-slot", "root");
    expect(item("Free")).toHaveAttribute("data-custom", "");
    await user.click(item("Free"));
    expect(item("Free")).toBeChecked();
    expect(item("Free").nextElementSibling).toBe(hiddenInput("free"));
  });

  it("forwards host attributes, refs, and handlers to the root, the items, and the indicator", async () => {
    const user = userEvent.setup();
    const rootRef = vi.fn();
    const itemRef = vi.fn();
    const onClick = vi.fn();
    render(
      <RadioGroupRoot aria-label="Plan" ref={rootRef} className="plans">
        <RadioGroupItem
          value="free"
          aria-label="Free"
          ref={itemRef}
          className="item"
          onClick={onClick}
        >
          <RadioGroupIndicator className="dot" />
        </RadioGroupItem>
      </RadioGroupRoot>,
    );
    expect(group()).toHaveClass("plans");
    expect(rootRef).toHaveBeenCalledWith(group());
    expect(item("Free")).toHaveClass("item");
    expect(itemRef).toHaveBeenCalledWith(item("Free"));
    await user.click(item("Free"));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(indicators()[0]).toHaveClass("dot");
  });

  it("does not re-attach a consumer ref when the group re-renders", async () => {
    const user = userEvent.setup();
    const ref = vi.fn();
    render(
      <RadioGroupRoot aria-label="Plan">
        <RadioGroupItem value="free" aria-label="Free" ref={ref} />
        <RadioGroupItem value="pro" aria-label="Pro" />
      </RadioGroupRoot>,
    );
    await user.click(item("Free"));
    await user.click(item("Pro"));
    await user.click(item("Free"));
    expect(ref.mock.calls).toEqual([[item("Free")]]);
  });

  it("re-renders only the items involved when an item is checked or focus moves", async () => {
    const user = userEvent.setup();
    const commits: string[] = [];
    const onRender = (id: string) => commits.push(id);
    render(
      <RadioGroupRoot aria-label="Letters" name="letters" defaultValue="a">
        {["a", "b", "c", "d"].map((value) => (
          <Profiler key={value} id={value} onRender={onRender}>
            <RadioGroupItem value={value} aria-label={value}>
              <RadioGroupIndicator />
            </RadioGroupItem>
          </Profiler>
        ))}
      </RadioGroupRoot>,
    );
    const rendered = () => [...new Set(commits)].sort();

    commits.length = 0;
    act(() => item("b").focus());
    expect(rendered()).toEqual(["b"]);

    // Focus leaves b and enters c, and c is checked while a is unchecked: d is untouched.
    commits.length = 0;
    await user.keyboard("{ArrowDown}");
    expect(item("c")).toHaveFocus();
    expect(checked()).toEqual(["c"]);
    expect(rendered()).toEqual(["a", "b", "c"]);

    // Space on the checked item changes nothing.
    commits.length = 0;
    await user.keyboard(" ");
    expect(commits).toEqual([]);
  });

  it.each([
    { state: "unchecked", props: {} },
    { state: "checked and required", props: { defaultValue: "pro", required: true } },
    { state: "disabled", props: { defaultValue: "pro", disabled: true } },
    { state: "read-only", props: { defaultValue: "pro", readOnly: true } },
  ] satisfies { state: string; props: ExampleProps }[])(
    "has no axe violations when $state",
    async ({ props }) => {
      const { container } = render(<Example {...props} />);
      await expectNoAxeViolations(container);
    },
  );
});
