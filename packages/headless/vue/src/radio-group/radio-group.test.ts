import { flushPromises, mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { machinePropKeys } from "@kimak/core";
import { radioGroupSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import {
  createSSRApp,
  defineComponent,
  h,
  nextTick,
  ref,
  type Component,
  type PropType,
} from "vue";
import { renderToString } from "vue/server-renderer";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DirectionProvider } from "../direction.js";
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "../field/index.js";
import {
  RadioGroup,
  RadioGroupIndicator,
  RadioGroupItem,
  RadioGroupRoot,
  useRadioGroup,
} from "./index.js";

const PLANS = { free: "Free", pro: "Pro", team: "Team" } as const;

/**
 * Three plan items in a form, between a plain button and a submit button, so Tab has somewhere
 * to come from and go, and Enter has a submit button to click. Attributes go to the root.
 */
const Example = defineComponent({
  name: "RadioGroupExample",
  inheritAttrs: false,
  props: {
    disabledItems: { type: Array as PropType<string[]>, default: () => [] },
    onFormSubmit: Function as PropType<(data: FormData) => void>,
  },
  setup(props, { attrs }) {
    return () =>
      h(
        "form",
        {
          "aria-label": "Plan form",
          onSubmit: (event: SubmitEvent) => {
            event.preventDefault();
            props.onFormSubmit?.(new FormData(event.currentTarget as HTMLFormElement));
          },
        },
        [
          h("button", { type: "button" }, "Before"),
          h(RadioGroupRoot, { "aria-label": "Plan", name: "plan", ...attrs }, () =>
            Object.entries(PLANS).map(([value, label]) =>
              h(
                RadioGroupItem,
                {
                  key: value,
                  value,
                  "aria-label": label,
                  disabled: props.disabledItems.includes(value),
                },
                () => h(RadioGroupIndicator),
              ),
            ),
          ),
          h("button", { type: "submit" }, "Submit"),
          h("button", { type: "reset" }, "Reset"),
        ],
      );
  },
});

let unmount: (() => void) | undefined;

function render(component: Component, props: Record<string, unknown> = {}) {
  const wrapper = mount(component, { props, attachTo: document.body });
  unmount = () => wrapper.unmount();
  return wrapper;
}

/** Mounts a render function, like a template, and returns the wrapper. */
function renderTree(tree: () => ReturnType<typeof h> | ReturnType<typeof h>[]) {
  return render(defineComponent({ setup: () => tree }));
}

afterEach(() => {
  unmount?.();
  unmount = undefined;
  vi.restoreAllMocks();
});

function button(name: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("button")).find(
    (node) => node.textContent?.trim() === name,
  );
  if (!match) throw new Error(`No button named ${name}`);
  return match;
}

function byText(text: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("body *")).find(
    (node) => node.children.length === 0 && node.textContent?.trim() === text,
  );
  if (!match) throw new Error(`No element with text ${text}`);
  return match;
}

/** The `<label>` whose text is this, items inside it included. */
function label(text: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("label")).find(
    (node) => node.textContent?.trim() === text,
  );
  if (!match) throw new Error(`No label with text ${text}`);
  return match;
}

const group = () => document.querySelector<HTMLElement>('[role="radiogroup"]') as HTMLElement;
/** The item with this `aria-label`. */
const item = (name: string) =>
  document.querySelector<HTMLElement>(`[role="radio"][aria-label="${name}"]`) as HTMLElement;
/** The item with this value, however it is named. */
const radio = (value: string) =>
  document.querySelector<HTMLElement>(`[role="radio"][data-value="${value}"]`) as HTMLElement;
const checked = () =>
  Array.from(document.querySelectorAll('[role="radio"]'))
    .filter((node) => node.getAttribute("aria-checked") === "true")
    .map((node) => node.getAttribute("data-value"));
const indicators = () =>
  document.querySelectorAll('[data-scope="radio-group"][data-slot="indicator"]');
const hiddenInputs = () => [
  ...document.querySelectorAll<HTMLInputElement>(
    '[data-scope="radio-group"][data-slot="hiddenInput"]',
  ),
];
const hiddenInput = (value: string) => hiddenInputs().find((input) => input.value === value)!;
const form = () => document.querySelector("form") as HTMLFormElement;
const submitted = () => new FormData(form()).getAll("plan");

/** Focuses an element and lets the machine's change reach the DOM. */
async function focus(element: HTMLElement) {
  element.focus();
  await nextTick();
}

/**
 * What each spec keyboard row does, keyed by `<key>:<slot>`: the props of the group, the element
 * that has focus before the key, the one that has focus after it, the checked items afterwards,
 * and how many times the form submits. The group starts with "pro" checked.
 */
const keyboardOutcome: Record<
  string,
  {
    props?: Record<string, unknown>;
    from: string;
    to: string;
    checked?: string[];
    submits?: number;
  }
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

  it("declares every machine prop from the spec", () => {
    expect(Object.keys(RadioGroupRoot.props)).toEqual(
      expect.arrayContaining([...machinePropKeys(radioGroupSpec)]),
    );
  });

  it("throws when an item is used outside its root", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => mount(RadioGroupItem, { props: { value: "free" } })).toThrow(
      "[kimak] RadioGroup parts must be wrapped in RadioGroupRoot",
    );
  });

  it("throws when an indicator is used outside an item", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() =>
      renderTree(() => h(RadioGroupRoot, { "aria-label": "Plan" }, () => h(RadioGroupIndicator))),
    ).toThrow("[kimak] RadioGroupIndicator must be wrapped in RadioGroupItem");
  });

  it("renders the group, the items, the indicator, and the hidden inputs with the radio group anatomy", () => {
    render(Example, { defaultValue: "pro" });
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
    render(Example);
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

  it("uses the id prop as the root id, and lets ids.root win", async () => {
    const wrapper = render(Example, { id: "plan-group" });
    expect(group()).toHaveAttribute("id", "plan-group");
    await wrapper.setProps({ ids: { root: "plan-root" } });
    expect(group()).toHaveAttribute("id", "plan-root");
  });

  it.each(radioGroupSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const outcome = keyboardOutcome[`${binding.key}:${binding.slot}`]!;
    render(Example, { defaultValue: "pro", onFormSubmit: onSubmit, ...outcome.props });
    await focus(
      outcome.from === "Before" || outcome.from === "Submit"
        ? button(outcome.from)
        : item(outcome.from),
    );
    await press(user, binding);
    expect(
      outcome.to === "Before" || outcome.to === "Submit" ? button(outcome.to) : item(outcome.to),
    ).toHaveFocus();
    if (outcome.checked) expect(checked()).toEqual(outcome.checked);
    expect(onSubmit).toHaveBeenCalledTimes(outcome.submits ?? 0);
  });

  describe("ARIA and data-state", () => {
    it("marks the checked item with aria-checked=true and data-state=checked, the others unchecked", () => {
      render(Example, { defaultValue: "pro" });
      expect(item("Pro")).toHaveAttribute("aria-checked", "true");
      expect(item("Pro")).toHaveAttribute("data-state", "checked");
      for (const name of ["Free", "Team"]) {
        expect(item(name)).toHaveAttribute("aria-checked", "false");
        expect(item(name)).toHaveAttribute("data-state", "unchecked");
      }
    });

    it("checks no item when the value is empty", () => {
      render(Example);
      expect(checked()).toEqual([]);
      expect(hiddenInputs().filter((input) => input.checked)).toEqual([]);
    });

    it("describes the group with a role, an orientation, and no required or read-only flags", () => {
      render(Example);
      expect(group()).toHaveAttribute("data-scope", "radio-group");
      expect(group()).toHaveAttribute("data-slot", "root");
      expect(group()).toHaveAttribute("aria-orientation", "vertical");
      expect(group()).toHaveAttribute("data-orientation", "vertical");
      expect(group()).not.toHaveAttribute("aria-required");
      expect(group()).not.toHaveAttribute("aria-readonly");
      expect(group()).not.toHaveAttribute("aria-invalid");
    });

    it("writes the orientation prop on the group", () => {
      render(Example, { orientation: "horizontal" });
      expect(group()).toHaveAttribute("aria-orientation", "horizontal");
      expect(group()).toHaveAttribute("data-orientation", "horizontal");
    });

    it("renders the indicator only inside the checked item, hidden from assistive technology", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: "pro" });
      expect(indicators()).toHaveLength(1);
      expect(item("Pro").contains(indicators()[0]!)).toBe(true);
      expect(indicators()[0]).toHaveAttribute("aria-hidden", "true");
      expect(indicators()[0]).toHaveAttribute("data-state", "checked");
      await user.click(item("Team"));
      expect(indicators()).toHaveLength(1);
      expect(item("Team").contains(indicators()[0]!)).toBe(true);
    });

    it("keeps the indicator mounted while unchecked with forceMount", () => {
      renderTree(() =>
        h(RadioGroupRoot, { "aria-label": "Plan" }, () =>
          h(RadioGroupItem, { value: "free", "aria-label": "Free" }, () =>
            h(RadioGroupIndicator, { forceMount: true }),
          ),
        ),
      );
      expect(indicators()[0]).toHaveAttribute("data-state", "unchecked");
    });

    it("marks an invalid group with aria-invalid and data-invalid on the group and its items", () => {
      render(Example, { invalid: true });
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
      render(Example, { onValueChange });
      await user.click(item("Free"));
      expect(checked()).toEqual(["free"]);
      await user.click(item("Team"));
      expect(checked()).toEqual(["team"]);
      expect(onValueChange.mock.calls).toEqual([["free"], ["team"]]);
    });

    it("keeps the checked item checked when it is clicked again", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { defaultValue: "pro", onValueChange });
      await user.click(item("Pro"));
      expect(checked()).toEqual(["pro"]);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("does not check an item when it only receives focus", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { onValueChange });
      await focus(button("Before"));
      await user.tab();
      expect(item("Free")).toHaveFocus();
      await focus(item("Team"));
      expect(checked()).toEqual([]);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("moves focus and checks the item an arrow key lands on, reporting it once", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { defaultValue: "free", onValueChange });
      await focus(item("Free"));
      await user.keyboard("{ArrowDown}");
      expect(item("Pro")).toHaveFocus();
      expect(checked()).toEqual(["pro"]);
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("pro");
    });

    it("moves through the items with every arrow key in both orientations", async () => {
      const user = userEvent.setup();
      render(Example, { orientation: "horizontal", defaultValue: "pro" });
      await focus(item("Pro"));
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
      render(Example, { defaultValue: "pro", onValueChange });
      await focus(item("Pro"));
      await user.keyboard(" ");
      expect(checked()).toEqual(["pro"]);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("ignores Home and End", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: "pro" });
      await focus(item("Pro"));
      await user.keyboard("{Home}{End}");
      expect(item("Pro")).toHaveFocus();
      expect(checked()).toEqual(["pro"]);
    });

    it("wraps around at the ends while loop is true", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: "team" });
      await focus(item("Team"));
      await user.keyboard("{ArrowDown}");
      expect(item("Free")).toHaveFocus();
      expect(checked()).toEqual(["free"]);
      await user.keyboard("{ArrowUp}");
      expect(item("Team")).toHaveFocus();
    });

    it("stops at the ends when loop is false", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { loop: false, defaultValue: "team", onValueChange });
      await focus(item("Team"));
      await user.keyboard("{ArrowDown}{ArrowRight}");
      expect(item("Team")).toHaveFocus();
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("skips disabled items", async () => {
      const user = userEvent.setup();
      render(Example, { disabledItems: ["pro"], defaultValue: "free" });
      await focus(item("Free"));
      await user.keyboard("{ArrowDown}");
      expect(item("Team")).toHaveFocus();
      expect(checked()).toEqual(["team"]);
      await user.keyboard("{ArrowUp}");
      expect(item("Free")).toHaveFocus();
    });

    it("mirrors ArrowLeft and ArrowRight in rtl", async () => {
      const user = userEvent.setup();
      render(Example, { dir: "rtl", defaultValue: "pro" });
      await focus(item("Pro"));
      await user.keyboard("{ArrowLeft}");
      expect(item("Team")).toHaveFocus();
      expect(checked()).toEqual(["team"]);
      await user.keyboard("{ArrowRight}{ArrowRight}");
      expect(item("Free")).toHaveFocus();
      expect(checked()).toEqual(["free"]);
    });

    it("takes dir from a DirectionProvider", async () => {
      const user = userEvent.setup();
      renderTree(() =>
        h(DirectionProvider, { dir: "rtl" }, () => h(Example, { defaultValue: "pro" })),
      );
      expect(group()).toHaveAttribute("dir", "rtl");
      await focus(item("Pro"));
      await user.keyboard("{ArrowLeft}");
      expect(item("Team")).toHaveFocus();
    });

    it("moves between its own items only, not those of a nested group", async () => {
      const user = userEvent.setup();
      renderTree(() =>
        h(RadioGroupRoot, { "aria-label": "Outer" }, () => [
          h(RadioGroupItem, { value: "a", "aria-label": "a" }),
          h(RadioGroupRoot, { "aria-label": "Inner" }, () =>
            h(RadioGroupItem, { value: "x", "aria-label": "x" }),
          ),
          h(RadioGroupItem, { value: "b", "aria-label": "b" }),
        ]),
      );
      await focus(item("a"));
      await user.keyboard("{ArrowDown}");
      expect(item("b")).toHaveFocus();
      await user.keyboard("{ArrowDown}");
      expect(item("a")).toHaveFocus();
    });
  });

  describe("controlled and uncontrolled", () => {
    it("checks uncontrolled from defaultValue and reports onValueChange", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { defaultValue: "pro", onValueChange });
      expect(checked()).toEqual(["pro"]);
      await user.click(item("Free"));
      expect(checked()).toEqual(["free"]);
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("free");
    });

    it("follows the controlled value", async () => {
      const user = userEvent.setup();
      const value = ref("pro");
      renderTree(() => [
        h(Example, {
          value: value.value,
          onValueChange: (next: string) => {
            value.value = next;
          },
        }),
        h("output", null, value.value),
      ]);
      await user.click(item("Team"));
      await nextTick();
      expect(checked()).toEqual(["team"]);
      expect(document.querySelector("output")).toHaveTextContent("team");
    });

    it("follows a controlled v-model:value", async () => {
      const user = userEvent.setup();
      const value = ref("pro");
      renderTree(() => [
        h(Example, {
          value: value.value,
          "onUpdate:value": (next: string) => {
            value.value = next;
          },
        }),
        h("output", null, value.value),
      ]);
      await user.click(item("Team"));
      await nextTick();
      expect(document.querySelector("output")).toHaveTextContent("team");
      expect(checked()).toEqual(["team"]);
      expect(hiddenInput("team").checked).toBe(true);
      value.value = "free";
      await nextTick();
      expect(checked()).toEqual(["free"]);
      await vi.waitFor(() => expect(hiddenInput("free").checked).toBe(true));
      expect(hiddenInput("team").checked).toBe(false);
    });

    it("emits update:value and onValueChange once per check", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const onUpdate = vi.fn();
      render(Example, { onValueChange, "onUpdate:value": onUpdate });
      await user.click(item("Free"));
      expect(onUpdate.mock.calls).toEqual([["free"]]);
      expect(onValueChange.mock.calls).toEqual([["free"]]);
    });

    it("stays unchanged when the controlled parent keeps its value", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { value: "pro", onValueChange });
      await user.click(item("Team"));
      expect(onValueChange).toHaveBeenCalledWith("team");
      expect(checked()).toEqual(["pro"]);
      await vi.waitFor(() => expect(hiddenInput("pro").checked).toBe(true));
      expect(hiddenInput("team").checked).toBe(false);
      expect(submitted()).toEqual(["pro"]);
    });

    it("checks no item for an empty controlled value and follows later values", async () => {
      const wrapper = render(Example, { value: "" });
      expect(checked()).toEqual([]);
      await wrapper.setProps({ value: "team" });
      expect(checked()).toEqual(["team"]);
      await vi.waitFor(() => expect(hiddenInput("team").checked).toBe(true));
      await wrapper.setProps({ value: "" });
      expect(checked()).toEqual([]);
      await vi.waitFor(() => expect(submitted()).toEqual([]));
    });

    it("re-renders useRadioGroup consumers when the value changes", async () => {
      const user = userEvent.setup();
      const Summary = defineComponent({
        setup() {
          const getGroup = useRadioGroup();
          return () => h("output", null, getGroup().value || "none");
        },
      });
      renderTree(() =>
        h(RadioGroupRoot, { "aria-label": "Plan" }, () => [
          h(RadioGroupItem, { value: "free", "aria-label": "Free" }),
          h(RadioGroupItem, { value: "pro", "aria-label": "Pro" }),
          h(Summary),
        ]),
      );
      const output = () => document.querySelector("output");
      expect(output()).toHaveTextContent("none");
      await user.click(item("Pro"));
      expect(output()).toHaveTextContent("pro");
    });
  });

  describe("roving tabindex", () => {
    it("is one tab stop: the root while focus is outside, the focused item while inside", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: "pro" });
      expect(group()).toHaveAttribute("tabindex", "0");
      for (const name of ["Free", "Pro", "Team"]) {
        expect(item(name)).toHaveAttribute("tabindex", "-1");
      }
      await focus(item("Pro"));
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
      render(Example, { defaultValue: "team" });
      await focus(button("Before"));
      await user.tab();
      expect(item("Team")).toHaveFocus();
      expect(checked()).toEqual(["team"]);
    });

    it("lands Tab on the first enabled item when none is checked, without checking it", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { disabledItems: ["free"], onValueChange });
      await focus(button("Before"));
      await user.tab();
      expect(item("Pro")).toHaveFocus();
      expect(checked()).toEqual([]);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("lands Shift+Tab from after the group on the checked item", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: "team" });
      await focus(button("Submit"));
      await user.tab({ shift: true });
      expect(item("Team")).toHaveFocus();
    });

    it("forgets the focused item when focus leaves, so Tab lands on the checked item again", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: "pro" });
      await focus(item("Pro"));
      await user.keyboard("{ArrowUp}");
      expect(item("Free")).toHaveFocus();
      await user.tab();
      await user.tab({ shift: true });
      expect(item("Free")).toHaveFocus();
    });

    it("makes the clicked item the tab stop and checks it", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(item("Team"));
      expect(item("Team")).toHaveFocus();
      expect(item("Team")).toHaveAttribute("tabindex", "0");
      expect(checked()).toEqual(["team"]);
    });

    it("returns the tab stop to the root when the focused item is removed", async () => {
      const user = userEvent.setup();
      const values = ref(["free", "pro"]);
      renderTree(() =>
        h(RadioGroupRoot, { "aria-label": "Plan" }, () =>
          values.value.map((value) =>
            h(RadioGroupItem, {
              key: value,
              value,
              "aria-label": value,
              onKeydown: (event: KeyboardEvent) => {
                if (event.key === "Delete") {
                  values.value = values.value.filter((entry) => entry !== value);
                }
              },
            }),
          ),
        ),
      );
      await focus(item("pro"));
      expect(group()).toHaveAttribute("tabindex", "-1");
      await user.keyboard("{Delete}");
      // The ref reports the removal a microtask later.
      await vi.waitFor(() => expect(group()).toHaveAttribute("tabindex", "0"));
    });

    it("forwards focus on the root to the checked item", async () => {
      render(Example, { defaultValue: "team" });
      await focus(group());
      expect(item("Team")).toHaveFocus();
    });
  });

  describe("disabled", () => {
    it("disables every item and leaves the tab order and the form when the group is disabled", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { disabled: true, defaultValue: "pro", onValueChange });
      expect(group()).toHaveAttribute("data-disabled", "");
      expect(group()).toHaveAttribute("tabindex", "-1");
      for (const name of ["Free", "Pro", "Team"]) {
        expect(item(name)).toBeDisabled();
        expect(item(name)).toHaveAttribute("data-disabled", "");
      }
      for (const input of hiddenInputs()) expect(input).toBeDisabled();
      expect(submitted()).toEqual([]);
      await focus(button("Before"));
      await user.tab();
      expect(button("Submit")).toHaveFocus();
      await user.click(item("Free"));
      expect(onValueChange).not.toHaveBeenCalled();
      expect(checked()).toEqual(["pro"]);
    });

    it("ignores clicks on a disabled item and leaves its value out of the form", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { disabledItems: ["pro"], defaultValue: "pro", onValueChange });
      expect(item("Pro")).toBeDisabled();
      expect(item("Pro")).toHaveAttribute("data-disabled", "");
      expect(item("Free")).toBeEnabled();
      expect(hiddenInput("pro")).toBeDisabled();
      expect(submitted()).toEqual([]);
      await user.click(item("Pro"));
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("stays a tab stop on the root when every item is disabled one by one", () => {
      render(Example, { disabledItems: ["free", "pro", "team"] });
      expect(group()).toHaveAttribute("tabindex", "0");
    });
  });

  describe("read-only", () => {
    it("stays focusable but ignores clicks, Space, arrow checks, and label clicks", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      renderTree(() => [
        h("label", { for: "free-radio" }, "Free plan"),
        h(
          RadioGroupRoot,
          { "aria-label": "Plan", readOnly: true, defaultValue: "pro", onValueChange },
          () => [
            h(RadioGroupItem, { value: "free", id: "free-radio" }),
            h(RadioGroupItem, { value: "pro", "aria-label": "Pro" }),
          ],
        ),
      ]);
      expect(group()).toHaveAttribute("aria-readonly", "true");
      expect(group()).toHaveAttribute("data-readonly", "");
      expect(radio("free")).toHaveAccessibleName("Free plan");
      await user.click(radio("free"));
      await user.click(byText("Free plan"));
      expect(radio("free")).toHaveFocus();
      expect(radio("free")).toBeEnabled();
      await press(user, "Space");
      expect(onValueChange).not.toHaveBeenCalled();
      expect(checked()).toEqual(["pro"]);
    });

    it("moves focus with the arrow keys without checking", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { readOnly: true, defaultValue: "pro", onValueChange });
      await focus(item("Pro"));
      await user.keyboard("{ArrowDown}");
      expect(item("Team")).toHaveFocus();
      expect(checked()).toEqual(["pro"]);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("submits the value while read-only", () => {
      render(Example, { readOnly: true, defaultValue: "pro" });
      expect(submitted()).toEqual(["pro"]);
    });
  });

  describe("labelling", () => {
    it("checks once when a label pointing at the item is clicked", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      renderTree(() =>
        h(RadioGroupRoot, { "aria-label": "Plan", onValueChange }, () => [
          h(RadioGroupItem, { value: "free", id: "r-free" }),
          h("label", { for: "r-free" }, "Free plan"),
        ]),
      );
      expect(radio("free")).toHaveAccessibleName("Free plan");
      await user.click(byText("Free plan"));
      expect(onValueChange).toHaveBeenCalledTimes(1);
      expect(radio("free")).toBeChecked();
    });

    it("checks once when a wrapping label is clicked", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      renderTree(() =>
        h(RadioGroupRoot, { "aria-label": "Plan", name: "plan", onValueChange }, () => [
          h("label", null, [h(RadioGroupItem, { value: "free" }), "Free plan"]),
          h("label", null, [h(RadioGroupItem, { value: "pro" }), "Pro plan"]),
        ]),
      );
      expect(radio("free")).toHaveAccessibleName("Free plan");
      await user.click(label("Pro plan"));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("pro");
      expect(radio("pro")).toBeChecked();
      expect(hiddenInput("pro").checked).toBe(true);
    });

    it("checks once when an item inside a wrapping label is clicked", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      renderTree(() =>
        h(RadioGroupRoot, { "aria-label": "Plan", onValueChange }, () =>
          h("label", null, [h(RadioGroupItem, { value: "free" }), "Free plan"]),
        ),
      );
      await user.click(radio("free"));
      expect(onValueChange).toHaveBeenCalledTimes(1);
    });
  });

  describe("form participation", () => {
    it("submits the checked value under the group's name", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      render(Example, { onFormSubmit: onSubmit });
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
      render(Example, { defaultValue: "pro" });
      expect(submitted()).toEqual(["pro"]);
    });

    it("submits nothing without a name", async () => {
      const user = userEvent.setup();
      renderTree(() =>
        h("form", { "aria-label": "Plan form" }, [
          h(RadioGroupRoot, { "aria-label": "Plan" }, () =>
            h(RadioGroupItem, { value: "free", "aria-label": "Free" }),
          ),
        ]),
      );
      await user.click(item("Free"));
      expect([...new FormData(form()).keys()]).toEqual([]);
    });

    it("joins a form by id through the form prop", async () => {
      const user = userEvent.setup();
      renderTree(() => [
        h("form", { id: "signup", "aria-label": "Plan form" }),
        h(RadioGroupRoot, { "aria-label": "Plan", name: "plan", form: "signup" }, () =>
          h(RadioGroupItem, { value: "free", "aria-label": "Free" }),
        ),
      ]);
      await user.click(item("Free"));
      expect(submitted()).toEqual(["free"]);
    });

    it("follows a form prop that changes after mount", async () => {
      const user = userEvent.setup();
      const formId = ref("first");
      renderTree(() => [
        h("form", { id: "first", "aria-label": "First" }, h("button", { type: "reset" }, "1")),
        h("form", { id: "second", "aria-label": "Second" }, h("button", { type: "reset" }, "2")),
        h(
          RadioGroupRoot,
          { "aria-label": "Plan", name: "plan", form: formId.value, defaultValue: "pro" },
          () => [
            h(RadioGroupItem, { value: "free", "aria-label": "Free" }),
            h(RadioGroupItem, { value: "pro", "aria-label": "Pro" }),
          ],
        ),
      ]);
      formId.value = "second";
      await nextTick();
      expect(hiddenInput("pro").form?.id).toBe("second");
      await user.click(item("Free"));
      expect(checked()).toEqual(["free"]);
      // The reset of the old form no longer reaches the group; the new one does.
      await user.click(button("1"));
      await nextTick();
      expect(checked()).toEqual(["free"]);
      await user.click(button("2"));
      await vi.waitFor(() => expect(checked()).toEqual(["pro"]));
    });

    it("restores the initial value when the form resets", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { defaultValue: "pro", onValueChange });
      await user.click(item("Team"));
      expect(checked()).toEqual(["team"]);
      await user.click(button("Reset"));
      await vi.waitFor(() => expect(checked()).toEqual(["pro"]));
      expect(hiddenInput("pro").checked).toBe(true);
      expect(hiddenInput("team").checked).toBe(false);
      expect(submitted()).toEqual(["pro"]);
      expect(onValueChange).toHaveBeenLastCalledWith("pro");
    });

    it("restores an empty initial value when the form resets", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(item("Team"));
      await user.click(button("Reset"));
      await vi.waitFor(() => expect(checked()).toEqual([]));
      expect(submitted()).toEqual([]);
    });

    it("fires native input and change events on the form when the user checks an item", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: "free" });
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
      const wrapper = render(Example, { value: "free" });
      const onChange = vi.fn();
      form().addEventListener("change", onChange);
      await wrapper.setProps({ value: "pro" });
      await wrapper.setProps({ value: "" });
      await user.click(button("Reset"));
      await nextTick();
      expect(checked()).toEqual([]);
      expect(hiddenInputs().filter((input) => input.checked)).toEqual([]);
      expect(onChange).not.toHaveBeenCalled();
    });

    it("reports user checks to the hidden input's onChange", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn((event: Event) => (event.target as HTMLInputElement).value);
      renderTree(() =>
        h(RadioGroupRoot, { "aria-label": "Plan", name: "plan" }, () => [
          h(RadioGroupItem, {
            value: "free",
            "aria-label": "Free",
            hiddenInputProps: { onChange },
          }),
          h(RadioGroupItem, { value: "pro", "aria-label": "Pro", hiddenInputProps: { onChange } }),
        ]),
      );
      await user.click(item("Pro"));
      await user.click(item("Free"));
      expect(onChange.mock.results.map((result) => result.value)).toEqual(["pro", "free"]);
    });

    it("bubbles one click per check to ancestors", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      renderTree(() => h("div", { onClick }, h(Example)));
      await user.click(item("Pro"));
      expect(onClick).toHaveBeenCalledTimes(1);
      expect((onClick.mock.calls[0]?.[0] as Event).target).toBe(item("Pro"));
    });

    it("fails native validation while required and nothing is checked", async () => {
      const user = userEvent.setup();
      render(Example, { required: true });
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
      render(Example, { required: true, onFormSubmit: onSubmit });
      await user.click(button("Submit"));
      expect(onSubmit).not.toHaveBeenCalled();
      await user.click(item("Pro"));
      await user.click(button("Submit"));
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    it("moves focus to the item when validation focuses its hidden input", async () => {
      render(Example, { required: true });
      await nextTick();
      hiddenInput("free").focus();
      expect(item("Free")).toHaveFocus();
    });
  });

  describe("inside a field", () => {
    const FieldExample = defineComponent({
      name: "RadioGroupFieldExample",
      inheritAttrs: false,
      props: {
        group: Object as PropType<Record<string, unknown>>,
      },
      setup(props, { attrs }) {
        return () =>
          h("form", { "aria-label": "Plan form" }, [
            h(FieldRoot, attrs, () => [
              h(FieldLabel, null, () => "Plan"),
              h(RadioGroupRoot, { name: "plan", ...props.group }, () => [
                h(RadioGroupItem, { value: "free", id: "plan-free" }),
                h("label", { for: "plan-free" }, "Free plan"),
                h(RadioGroupItem, { value: "pro", id: "plan-pro" }),
                h("label", { for: "plan-pro" }, "Pro plan"),
              ]),
              h(FieldDescription, null, () => "You can change it later."),
              h(FieldError, null, () => "Choose a plan."),
            ]),
          ]);
      },
    });

    it("is labelled by the field's label with aria-labelledby", async () => {
      render(FieldExample);
      await nextTick();
      expect(group()).toHaveAccessibleName("Plan");
      expect(group()).toHaveAttribute("aria-labelledby", byText("Plan").id);
    });

    it("is labelled by the field's label after server rendering and hydration", async () => {
      const container = document.createElement("div");
      container.innerHTML = await renderToString(createSSRApp(FieldExample));
      document.body.append(container);
      const app = createSSRApp(FieldExample);
      app.mount(container);
      unmount = () => app.unmount();
      await nextTick();
      await flushPromises();
      expect(group()).toHaveAttribute("aria-labelledby", byText("Plan").id);
      expect(group()).toHaveAccessibleName("Plan");
    });

    it("takes the field's control id as the root id", async () => {
      render(FieldExample);
      await nextTick();
      expect(byText("Plan")).toHaveAttribute("for", group().id);
    });

    it("keeps an explicit id on the group, and the label follows it", async () => {
      render(FieldExample, { group: { id: "plan-group" } });
      expect(group()).toHaveAttribute("id", "plan-group");
      await vi.waitFor(() => expect(byText("Plan")).toHaveAttribute("for", "plan-group"));
    });

    it("names each item through its own id and label", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(FieldExample, { group: { onValueChange } });
      await nextTick();
      expect(radio("free")).toHaveAccessibleName("Free plan");
      await user.click(byText("Pro plan"));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("pro");
      expect(radio("pro")).toBeChecked();
    });

    it("is described by the field's description and, while invalid, its error", async () => {
      const wrapper = render(FieldExample);
      await nextTick();
      expect(group()).toHaveAccessibleDescription("You can change it later.");
      await wrapper.setProps({ invalid: true });
      await nextTick();
      expect(group()).toHaveAccessibleDescription("You can change it later. Choose a plan.");
    });

    it("inherits disabled, invalid, required, and readOnly from the field", async () => {
      render(FieldExample, { disabled: true, invalid: true, required: true, readOnly: true });
      await nextTick();
      expect(group()).toHaveAttribute("aria-invalid", "true");
      expect(group()).toHaveAttribute("aria-required", "true");
      expect(group()).toHaveAttribute("aria-readonly", "true");
      for (const attr of ["data-disabled", "data-invalid", "data-required", "data-readonly"]) {
        expect(group()).toHaveAttribute(attr, "");
      }
      expect(radio("free")).toBeDisabled();
      expect(hiddenInput("free")).toBeRequired();
      expect(hiddenInput("free")).toBeDisabled();
    });

    it("lets its own props win over the field's", async () => {
      render(FieldExample, {
        disabled: true,
        invalid: true,
        required: true,
        group: {
          disabled: false,
          invalid: false,
          required: false,
          "aria-describedby": "own-help",
        },
      });
      await nextTick();
      expect(radio("free")).toBeEnabled();
      expect(group()).not.toHaveAttribute("aria-invalid");
      expect(group()).not.toHaveAttribute("aria-required");
      expect(group()).toHaveAttribute("aria-describedby", "own-help");
      expect(hiddenInput("free")).not.toBeRequired();
    });

    it("has no axe violations inside an invalid field", async () => {
      const wrapper = render(FieldExample, { invalid: true, required: true });
      await nextTick();
      await expectNoAxeViolations(wrapper.element as HTMLElement);
    });
  });

  it("composes the root and the items onto other elements with as", async () => {
    // A tag other than `button` drops the native button attributes, so the item keeps its role
    // and roving tabindex from the machine and is activated by the click handler.
    const user = userEvent.setup();
    renderTree(() =>
      h(RadioGroupRoot, { "aria-label": "Plan", as: "section" }, () =>
        h(RadioGroupItem, { value: "free", "aria-label": "Free", as: "span", "data-custom": "" }),
      ),
    );
    expect(group().tagName).toBe("SECTION");
    expect(group()).toHaveAttribute("data-slot", "root");
    expect(item("Free").tagName).toBe("SPAN");
    expect(item("Free")).toHaveAttribute("data-custom", "");
    expect(item("Free")).not.toHaveAttribute("type");
    await user.click(item("Free"));
    expect(item("Free")).toBeChecked();
    expect(item("Free").nextElementSibling).toBe(hiddenInput("free"));
  });

  it("forwards host attributes, refs, and handlers to the root, the items, and the indicator", async () => {
    // In Vue a consumer `ref` on a component receives the component instance; `$el` is its
    // element. The item renders two elements, so its instance has no single element to read.
    const user = userEvent.setup();
    const rootInstance = ref<{ $el: Element } | null>(null);
    const itemInstance = ref<object | null>(null);
    const onClick = vi.fn();
    renderTree(() =>
      h(RadioGroupRoot, { "aria-label": "Plan", ref: rootInstance, class: "plans" }, () =>
        h(
          RadioGroupItem,
          { value: "free", "aria-label": "Free", ref: itemInstance, class: "item", onClick },
          () => h(RadioGroupIndicator, { class: "dot" }),
        ),
      ),
    );
    expect(group()).toHaveClass("plans");
    expect(rootInstance.value?.$el).toBe(group());
    expect(item("Free")).toHaveClass("item");
    expect(itemInstance.value).not.toBeNull();
    await user.click(item("Free"));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(indicators()[0]).toHaveClass("dot");
  });

  it("does not re-attach a consumer ref when the group re-renders", async () => {
    // In Vue a consumer `ref` on an item receives the component instance, and the item renders
    // two elements. Its own element ref is `service.ref("item:…")`, created once. So the check
    // is that the ref is never detached (`null`) or handed another instance, and the button is
    // never replaced, while the group re-renders.
    const user = userEvent.setup();
    const consumerRef = vi.fn();
    renderTree(() =>
      h(RadioGroupRoot, { "aria-label": "Plan" }, () => [
        h(RadioGroupItem, { value: "free", "aria-label": "Free", ref: consumerRef }),
        h(RadioGroupItem, { value: "pro", "aria-label": "Pro" }),
      ]),
    );
    const free = item("Free");
    await user.click(item("Free"));
    await user.click(item("Pro"));
    await user.click(item("Free"));
    expect(item("Free")).toBe(free);
    expect(consumerRef).toHaveBeenCalled();
    const instances = new Set(consumerRef.mock.calls.map(([instance]) => instance as unknown));
    expect(instances.size).toBe(1);
    expect([...instances][0]).not.toBeNull();
  });

  it("re-renders only the items involved when an item is checked or focus moves", async () => {
    // The default slot of an item runs once per render of that item, so it is the item's render
    // counter (Vue has no `<Profiler>`).
    const user = userEvent.setup();
    const renders: string[] = [];
    renderTree(() =>
      h(RadioGroupRoot, { "aria-label": "Letters", name: "letters", defaultValue: "a" }, () =>
        ["a", "b", "c", "d"].map((value) =>
          h(RadioGroupItem, { key: value, value, "aria-label": value }, () => {
            renders.push(value);
            return h(RadioGroupIndicator);
          }),
        ),
      ),
    );
    const rendered = () => [...new Set(renders)].sort();
    expect(rendered()).toEqual(["a", "b", "c", "d"]);

    renders.length = 0;
    await focus(item("b"));
    expect(item("b")).toHaveAttribute("tabindex", "0");
    expect(rendered()).toEqual(["b"]);

    // Focus leaves b and enters c, and c is checked while a is unchecked: d is untouched.
    renders.length = 0;
    await user.keyboard("{ArrowDown}");
    await nextTick();
    expect(item("c")).toHaveFocus();
    expect(checked()).toEqual(["c"]);
    expect(rendered()).toEqual(["a", "b", "c"]);

    // Space on the checked item changes nothing.
    renders.length = 0;
    await user.keyboard(" ");
    await nextTick();
    expect(renders).toEqual([]);
  });

  it("re-renders an item when its own props change", async () => {
    const disabled = ref(false);
    renderTree(() =>
      h(RadioGroupRoot, { "aria-label": "Plan" }, () =>
        h(RadioGroupItem, { value: "free", "aria-label": "Free", disabled: disabled.value }),
      ),
    );
    expect(item("Free")).toBeEnabled();
    disabled.value = true;
    await nextTick();
    expect(item("Free")).toBeDisabled();
    expect(hiddenInput("free")).toBeDisabled();
  });

  it("starts its effects after mount", async () => {
    // `trackRadioGroup` needs the hidden inputs' elements, which do not exist while `setup()`
    // runs. The native change report only works once it has started.
    const user = userEvent.setup();
    render(Example, { defaultValue: "free" });
    await nextTick();
    const onChange = vi.fn();
    form().addEventListener("change", onChange);
    await user.click(item("Pro"));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  describe("hidden inputs", () => {
    it("keeps the state trackRadioGroup wrote when an item re-renders", async () => {
      // Core emits `defaultChecked`, which the Vue normalizer turns into `checked`. Vue patches
      // `checked` only when the vnode's value changes, so a render of an item that does not
      // change its checked state must not write the prop back over the live state.
      const user = userEvent.setup();
      render(Example, { value: "pro" });
      await user.click(item("Team"));
      await nextTick();
      // The controlled parent kept "pro": the input of "team" was set and then set back.
      expect(hiddenInput("pro").checked).toBe(true);
      expect(hiddenInput("team").checked).toBe(false);
      // Focus moves re-render the items involved without changing their checked state.
      await focus(item("Free"));
      await focus(item("Team"));
      expect(hiddenInput("pro").checked).toBe(true);
      expect(hiddenInput("team").checked).toBe(false);
      expect(hiddenInput("free").checked).toBe(false);
      expect(submitted()).toEqual(["pro"]);
    });

    it("never writes the checked prop back over the live state when an item re-renders", async () => {
      // What `trackRadioGroup` does to an input, done by hand: the vnode still says unchecked.
      render(Example, { defaultValue: "pro" });
      hiddenInput("team").checked = true;
      hiddenInput("pro").checked = false;
      await focus(item("Team"));
      await focus(item("Pro"));
      await focus(item("Free"));
      expect(hiddenInput("team").checked).toBe(true);
      expect(hiddenInput("pro").checked).toBe(false);
    });

    it("keeps the checked input of an uncontrolled group in step with its item", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: "pro" });
      expect(hiddenInput("pro").checked).toBe(true);
      await user.click(item("Team"));
      expect(hiddenInput("team").checked).toBe(true);
      expect(hiddenInput("pro").checked).toBe(false);
      await user.click(item("Free"));
      await user.click(item("Team"));
      expect(hiddenInputs().filter((input) => input.checked)).toEqual([hiddenInput("team")]);
    });

    it("does not check the input of an item mounted after the value changed", async () => {
      const user = userEvent.setup();
      const values = ref(["free"]);
      renderTree(() =>
        h(RadioGroupRoot, { "aria-label": "Plan", name: "plan" }, () =>
          values.value.map((value) =>
            h(RadioGroupItem, { key: value, value, "aria-label": value }),
          ),
        ),
      );
      await user.click(item("free"));
      values.value = ["free", "pro"];
      await nextTick();
      expect(hiddenInput("free").checked).toBe(true);
      expect(hiddenInput("pro").checked).toBe(false);
    });
  });

  describe("server rendering", () => {
    it("renders on the server without touching the document, with the root as the tab stop", async () => {
      const html = await renderToString(
        createSSRApp(Example, { id: "plan-group", defaultValue: "pro" }),
      );
      expect(html).toContain('id="plan-group"');
      expect(html).toContain('role="radiogroup"');
      expect(html).toMatch(/role="radiogroup"[^>]*tabindex="0"/);
      expect(html).toMatch(/aria-checked="true"[^>]*data-value="pro"/);
      expect(html).not.toMatch(/data-slot="item"[^>]*tabindex="0"/);
      expect(html).toMatch(/<\/button><input[^>]*data-slot="hiddenInput"/);
    });

    it.each(["free", "pro", ""])(
      "writes the initial state into the server-rendered hidden inputs (defaultValue=%j)",
      async (defaultValue) => {
        // Before hydration (or without JavaScript) the form submits from the static markup.
        const container = document.createElement("div");
        container.innerHTML = await renderToString(createSSRApp(Example, { defaultValue }));
        document.body.append(container);
        expect(submitted()).toEqual(defaultValue === "" ? [] : [defaultValue]);
        expect(hiddenInputs().filter((input) => input.hasAttribute("checked"))).toHaveLength(
          defaultValue === "" ? 0 : 1,
        );
      },
    );

    it("hydrates server markup without mismatch warnings and keeps working", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      const props = { id: "plan-group", defaultValue: "pro", onFormSubmit: onSubmit };
      const container = document.createElement("div");
      container.innerHTML = await renderToString(createSSRApp(Example, props));
      document.body.append(container);
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      const app = createSSRApp(Example, props);
      app.mount(container);
      unmount = () => app.unmount();
      await nextTick();
      expect(warn).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
      expect(submitted()).toEqual(["pro"]);
      await focus(button("Before"));
      await user.tab();
      expect(item("Pro")).toHaveFocus();
      await user.keyboard("{ArrowDown}");
      expect(checked()).toEqual(["team"]);
      expect(submitted()).toEqual(["team"]);
      await user.click(button("Reset"));
      await vi.waitFor(() => expect(checked()).toEqual(["pro"]));
      expect(submitted()).toEqual(["pro"]);
      await user.click(button("Submit"));
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
  });

  it.each([
    { state: "unchecked", props: {} },
    { state: "checked and required", props: { defaultValue: "pro", required: true } },
    { state: "disabled", props: { defaultValue: "pro", disabled: true } },
    { state: "read-only", props: { defaultValue: "pro", readOnly: true } },
  ])("has no axe violations when $state", async ({ props }) => {
    const wrapper = render(Example, props);
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });
});
