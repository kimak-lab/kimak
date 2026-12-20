import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { accordionSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { flushSync, tick } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import AsExample from "./__fixtures__/as-example.svelte";
import AxeExample from "./__fixtures__/axe-example.svelte";
import BoundExample from "./__fixtures__/bound-example.svelte";
import CountedExample from "./__fixtures__/counted-example.svelte";
import DirectionExample from "./__fixtures__/direction-example.svelte";
import Example from "./__fixtures__/example.svelte";
import FocusableExample from "./__fixtures__/focusable-example.svelte";
import GrowingExample from "./__fixtures__/growing-example.svelte";
import HostExample from "./__fixtures__/host-example.svelte";
import KeptExample from "./__fixtures__/kept-example.svelte";
import MisplacedExample from "./__fixtures__/misplaced-example.svelte";
import NestedExample from "./__fixtures__/nested-example.svelte";
import NestedKeysExample from "./__fixtures__/nested-keys-example.svelte";
import OddValueExample from "./__fixtures__/odd-value-example.svelte";
import OpenerExample from "./__fixtures__/opener-example.svelte";
import RemovableExample from "./__fixtures__/removable-example.svelte";
import RemovableTriggerExample from "./__fixtures__/removable-trigger-example.svelte";
import SummaryExample from "./__fixtures__/summary-example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";
import UnsetBoundExample from "./__fixtures__/unset-bound-example.svelte";
import {
  Accordion,
  AccordionBody,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionRoot,
  AccordionTrigger,
} from "./index.js";
import type { AccordionRootProps } from "./types.js";

// The root has no consumer prop a probe could read once per derivation (`splitProps` copies them),
// so the test counts how often the root asks core for its props: every derivation of the root's
// props goes through `normalizeProps.element` with `data-slot="root"`.
const derived = vi.hoisted(() => ({ roots: 0 }));
vi.mock("../normalize-props.js", async (importOriginal) => {
  const original = await importOriginal<typeof import("../normalize-props.js")>();
  return {
    ...original,
    normalizeProps: {
      ...original.normalizeProps,
      element: (props: Record<string, unknown>) => {
        if (props["data-slot"] === "root") derived.roots += 1;
        return original.normalizeProps.element(props);
      },
    },
  };
});

const HEIGHT = "--kimak-accordion-content-height";
const WIDTH = "--kimak-accordion-content-width";

type ExampleProps = Omit<AccordionRootProps, "children"> & {
  disabledItems?: string[];
  forceMountContent?: boolean;
};

const labels = { shipping: "Shipping", returns: "Returns", support: "Support" } as const;

const trigger = (name: string) => screen.getByRole("button", { name });
const region = (name: string) => screen.getByRole("region", { name });
const regions = () => screen.queryAllByRole("region");
const root = () =>
  document.querySelector<HTMLElement>('[data-scope="accordion"][data-slot="root"]')!;
const part = (slot: string, index = 0) =>
  document.querySelectorAll<HTMLElement>(`[data-scope="accordion"][data-slot="${slot}"]`)[index]!;
const expanded = () =>
  screen
    .queryAllByRole("button", { expanded: true })
    .filter((button) => button.getAttribute("data-slot") === "trigger")
    .map((button) => button.textContent);

/**
 * Focuses `element` and flushes the update, as React's `act` does: Tab reads the tab stops from
 * the DOM, so they must be written before the next key.
 */
const focus = (element: HTMLElement) => flushSync(() => element.focus());

/**
 * Lets the content-size effect run: it starts one tick after the content mounts, because the
 * content's attachment may not have run when the effect does.
 */
const settle = async () => {
  await tick();
  await tick();
};

/**
 * Simulates a CSS exit animation: while it runs, `getAnimations` on a closing content reports
 * it, the way a `[data-state="closed"]` keyframe would.
 */
function stubExitAnimation() {
  let settleAnimation = () => {};
  const animation = {
    playState: "running" as AnimationPlayState,
    effect: {
      getTiming: () => ({ iterations: 1 }),
      getComputedTiming: () => ({ endTime: 150 }),
    },
    finished: new Promise<void>((resolve) => {
      settleAnimation = resolve;
    }),
  };
  Object.defineProperty(Element.prototype, "getAnimations", {
    configurable: true,
    value(this: Element) {
      const closing =
        this.matches('[data-slot="content"][data-state="closed"]') ||
        this.querySelector('[data-slot="content"][data-state="closed"]') !== null;
      return closing && animation.playState === "running" ? [animation] : [];
    },
  });
  return {
    finish() {
      animation.playState = "finished";
      settleAnimation();
    },
  };
}

/** jsdom has no layout: report a natural size for every element. */
function stubSize(size: { height: number; width: number }) {
  Object.defineProperty(HTMLElement.prototype, "scrollHeight", {
    configurable: true,
    get: () => size.height,
  });
  Object.defineProperty(HTMLElement.prototype, "scrollWidth", {
    configurable: true,
    get: () => size.width,
  });
}

/**
 * What each spec keyboard row does, keyed by `<key>:<slot>`: the props of the accordion, the
 * trigger that has focus before the key, the one that has focus after it, and the open items
 * afterwards.
 */
const keyboardOutcome: Record<
  string,
  { props?: ExampleProps; from: string; to: string; expanded: string[] }
> = {
  "Enter:trigger": { from: "Shipping", to: "Shipping", expanded: ["Shipping"] },
  "Space:trigger": { from: "Shipping", to: "Shipping", expanded: ["Shipping"] },
  "Arrow Down:trigger": { from: "Shipping", to: "Returns", expanded: [] },
  "Arrow Up:trigger": { from: "Returns", to: "Shipping", expanded: [] },
  "Arrow Right:trigger": {
    props: { orientation: "horizontal" },
    from: "Shipping",
    to: "Returns",
    expanded: [],
  },
  "Arrow Left:trigger": {
    props: { orientation: "horizontal" },
    from: "Returns",
    to: "Shipping",
    expanded: [],
  },
  "Home:trigger": { from: "Support", to: "Shipping", expanded: [] },
  "End:trigger": { from: "Shipping", to: "Support", expanded: [] },
};

describe("Accordion", () => {
  afterEach(() => {
    delete (Element.prototype as Partial<Element>).getAnimations;
    Reflect.deleteProperty(HTMLElement.prototype, "scrollHeight");
    Reflect.deleteProperty(HTMLElement.prototype, "scrollWidth");
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("exposes each part as a flat export and a namespace member", () => {
    expect(Accordion).toEqual({
      Root: AccordionRoot,
      Item: AccordionItem,
      Header: AccordionHeader,
      Trigger: AccordionTrigger,
      Content: AccordionContent,
      Body: AccordionBody,
    });
  });

  it.each([
    ["AccordionItem", AccordionItem, { value: "a" }],
    ["AccordionHeader", AccordionHeader, {}],
    ["AccordionTrigger", AccordionTrigger, {}],
    ["AccordionContent", AccordionContent, {}],
    ["AccordionBody", AccordionBody, {}],
  ])("throws when %s is used outside its root", (_name, component, props) => {
    expect(() => render(component as typeof AccordionItem, props as { value: string })).toThrow(
      "[kimak] Accordion parts must be wrapped in AccordionRoot",
    );
  });

  it.each([
    ["AccordionHeader", AccordionHeader],
    ["AccordionTrigger", AccordionTrigger],
    ["AccordionContent", AccordionContent],
    ["AccordionBody", AccordionBody],
  ])("throws when %s is used outside an item", (_name, component) => {
    expect(() => render(MisplacedExample, { part: component as never })).toThrow(
      "[kimak] Accordion item parts must be wrapped in AccordionItem",
    );
  });

  it("renders the parts with the accordion anatomy", () => {
    render(Example, { defaultValue: ["shipping"] });
    expect(root().tagName).toBe("DIV");
    expect(root()).toHaveAttribute("data-orientation", "vertical");
    expect(root()).not.toHaveAttribute("role");
    expect(part("item").tagName).toBe("DIV");
    expect(part("header").tagName).toBe("H3");
    expect(trigger("Shipping")).toHaveAttribute("data-slot", "trigger");
    expect(trigger("Shipping")).toHaveAttribute("data-value", "shipping");
    expect(trigger("Shipping")).toHaveAttribute("type", "button");
    expect(region("Shipping")).toHaveAttribute("data-slot", "content");
    expect(region("Shipping")).toHaveAttribute("data-orientation", "vertical");
    expect(part("body").tagName).toBe("DIV");
    expect(region("Shipping")).toContainElement(part("body"));
  });

  it.each(accordionSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    const outcome = keyboardOutcome[`${binding.key}:${binding.slot}`]!;
    render(Example, { ...outcome.props });
    focus(trigger(outcome.from));
    await press(user, binding);
    expect(trigger(outcome.to)).toHaveFocus();
    expect(screen.queryAllByRole("button", { expanded: true })).toHaveLength(
      outcome.expanded.length,
    );
    expect(
      outcome.expanded.every((label) => trigger(label).getAttribute("aria-expanded") === "true"),
    ).toBe(true);
  });

  describe("ARIA and data-state", () => {
    it("wires the trigger and the content together", async () => {
      render(Example, { defaultValue: ["shipping"] });
      await settle();
      expect(trigger("Shipping")).toHaveAttribute("aria-expanded", "true");
      expect(trigger("Shipping")).toHaveAttribute("aria-controls", region("Shipping").id);
      expect(region("Shipping")).toHaveAttribute("aria-labelledby", trigger("Shipping").id);
      expect(region("Shipping")).toHaveAccessibleName("Shipping");
      expect(trigger("Returns")).toHaveAttribute("aria-expanded", "false");
      expect(trigger("Returns")).not.toHaveAttribute("aria-controls");
    });

    it("puts the trigger in a heading", () => {
      render(Example);
      expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(3);
      expect(screen.getByRole("heading", { name: "Shipping" })).toContainElement(
        trigger("Shipping"),
      );
    });

    it("writes data-state on every part of an item, open and closed", async () => {
      const user = userEvent.setup();
      render(Example, { forceMountContent: true });
      const slots = ["item", "header", "trigger", "content"];
      for (const slot of slots) expect(part(slot)).toHaveAttribute("data-state", "closed");
      expect(root()).not.toHaveAttribute("data-state");

      await user.click(trigger("Shipping"));
      for (const slot of slots) expect(part(slot)).toHaveAttribute("data-state", "open");
      for (const slot of slots) expect(part(slot, 1)).toHaveAttribute("data-state", "closed");
    });

    it("references a content from its trigger only while the content is rendered", async () => {
      const user = userEvent.setup();
      render(Example);
      expect(trigger("Shipping")).not.toHaveAttribute("aria-controls");
      await user.click(trigger("Shipping"));
      await waitFor(() =>
        expect(trigger("Shipping")).toHaveAttribute("aria-controls", region("Shipping").id),
      );
      await user.click(trigger("Shipping"));
      // The unmounted content reports its removal a tick later.
      await waitFor(() => expect(trigger("Shipping")).not.toHaveAttribute("aria-controls"));
    });

    it("gives ids without white space to values with spaces and other characters", async () => {
      render(OddValueExample);
      await settle();
      expect(trigger("My question").id).not.toMatch(/\s/);
      expect(trigger("My question")).toHaveAttribute("aria-controls", region("My question").id);
      expect(document.getElementById(region("My question").id)).toBe(region("My question"));
      expect(region("My question")).toHaveAttribute("aria-labelledby", trigger("My question").id);
    });

    it("takes the root id from the id prop and derives the trigger and content ids from it", async () => {
      render(Example, { id: "faq", defaultValue: ["shipping"] });
      await settle();
      expect(root()).toHaveAttribute("id", "faq");
      expect(trigger("Shipping").id.startsWith("faq:trigger:")).toBe(true);
      expect(region("Shipping").id.startsWith("faq:content:")).toBe(true);
    });
  });

  describe("single mode", () => {
    it("opens one item at a time", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(trigger("Shipping"));
      expect(expanded()).toEqual(["Shipping"]);
      await user.click(trigger("Returns"));
      expect(expanded()).toEqual(["Returns"]);
      await waitFor(() => expect(regions()).toHaveLength(1));
      expect(screen.queryByText("Shipping content")).toBeNull();
    });

    it("closes the open item when its trigger is pressed, so every item can be closed", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: ["returns"] });
      await user.click(trigger("Returns"));
      expect(screen.queryAllByRole("button", { expanded: true })).toHaveLength(0);
      await waitFor(() => expect(regions()).toHaveLength(0));
    });
  });

  describe("multiple mode", () => {
    it("opens several items and closes them independently", async () => {
      const user = userEvent.setup();
      render(Example, { multiple: true });
      await user.click(trigger("Shipping"));
      await user.click(trigger("Support"));
      expect(expanded()).toEqual(["Shipping", "Support"]);
      await user.click(trigger("Shipping"));
      expect(expanded()).toEqual(["Support"]);
    });

    it("starts with every item in defaultValue open", () => {
      render(Example, { multiple: true, defaultValue: ["shipping", "returns"] });
      expect(expanded()).toEqual(["Shipping", "Returns"]);
      expect(regions()).toHaveLength(2);
    });
  });

  describe("controlled and uncontrolled", () => {
    it("opens uncontrolled from defaultValue and reports onValueChange with arrays", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { defaultValue: ["shipping"], onValueChange });
      expect(expanded()).toEqual(["Shipping"]);
      await user.click(trigger("Returns"));
      await user.click(trigger("Returns"));
      expect(onValueChange.mock.calls).toEqual([[["returns"]], [[]]]);
    });

    it("reports the whole value in multiple mode", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { multiple: true, onValueChange });
      await user.click(trigger("Shipping"));
      await user.click(trigger("Returns"));
      expect(onValueChange.mock.calls).toEqual([[["shipping"]], [["shipping", "returns"]]]);
    });

    it("follows the controlled value", async () => {
      const user = userEvent.setup();
      render(BoundExample);
      await user.click(trigger("Returns"));
      expect(expanded()).toEqual(["Returns"]);
      expect(screen.getByRole("status")).toHaveTextContent("returns");
      await user.click(trigger("Returns"));
      expect(expanded()).toEqual([]);
      await user.click(trigger("External"));
      expect(expanded()).toEqual(["Support"]);
    });

    // The Svelte form of a parent that keeps its value is a function binding whose getter does
    // not change. A plain `value={[…]}` without a binding is a prop the root may override
    // locally, as with any Svelte bindable prop.
    it("stays unchanged when the controlled parent keeps its value", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(KeptExample, { onValueChange });
      await user.click(trigger("Returns"));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["returns"]);
      expect(expanded()).toEqual(["Shipping"]);
      expect(regions()).toHaveLength(1);
    });

    it("updates a bind:value variable that starts undefined", async () => {
      const user = userEvent.setup();
      render(UnsetBoundExample);
      expect(screen.getByRole("status")).toHaveTextContent("undefined");
      expect(expanded()).toEqual([]);
      await user.click(trigger("Shipping"));
      expect(screen.getByRole("status")).toHaveTextContent("shipping");
      await user.click(trigger("Returns"));
      expect(screen.getByRole("status")).toHaveTextContent("returns");
      expect(expanded()).toEqual(["Returns"]);
    });
  });

  describe("disabled", () => {
    it("makes every trigger natively disabled and marks the parts with data-disabled", () => {
      render(Example, { disabled: true, defaultValue: ["shipping"] });
      for (const label of Object.values(labels)) expect(trigger(label)).toBeDisabled();
      expect(root()).toHaveAttribute("data-disabled", "");
      expect(part("item")).toHaveAttribute("data-disabled", "");
      expect(trigger("Shipping")).toHaveAttribute("data-disabled", "");
      expect(region("Shipping")).toHaveAttribute("data-disabled", "");
    });

    it("ignores the pointer and the keyboard while the accordion is disabled", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { disabled: true, onValueChange });
      await user.click(trigger("Shipping"));
      focus(trigger("Shipping"));
      await user.keyboard("{Enter} ");
      expect(regions()).toHaveLength(0);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("disables only the trigger and parts of a disabled item", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { disabledItems: ["returns"], defaultValue: ["returns"], onValueChange });
      expect(trigger("Returns")).toBeDisabled();
      expect(trigger("Returns")).toHaveAttribute("data-disabled", "");
      expect(part("item", 1)).toHaveAttribute("data-disabled", "");
      expect(region("Returns")).toHaveAttribute("data-disabled", "");
      expect(trigger("Shipping")).toBeEnabled();
      expect(trigger("Shipping")).not.toHaveAttribute("data-disabled");
      expect(root()).not.toHaveAttribute("data-disabled");
      await user.click(trigger("Returns"));
      expect(onValueChange).not.toHaveBeenCalled();
      expect(expanded()).toEqual(["Returns"]);
    });

    it("still follows the value prop while disabled", async () => {
      const { rerender } = render(Example, { disabled: true, value: [] });
      expect(regions()).toHaveLength(0);
      await rerender({ disabled: true, value: ["returns"] });
      expect(expanded()).toEqual(["Returns"]);
    });

    it("still opens through setValue", async () => {
      const user = userEvent.setup();
      render(OpenerExample);
      await user.click(screen.getByRole("button", { name: "Programmatic" }));
      expect(screen.getByText("Panel")).toBeInTheDocument();
    });

    it("follows a changed disabled prop on the root and every part", async () => {
      const { rerender } = render(Example, { disabled: false, defaultValue: ["shipping"] });
      expect(root()).not.toHaveAttribute("data-disabled");
      await rerender({ disabled: true, defaultValue: ["shipping"] });
      expect(root()).toHaveAttribute("data-disabled", "");
      expect(part("item")).toHaveAttribute("data-disabled", "");
      expect(trigger("Shipping")).toBeDisabled();
      expect(region("Shipping")).toHaveAttribute("data-disabled", "");
    });
  });

  describe("tab order", () => {
    it("makes every trigger a tab stop: there is no roving tabindex", async () => {
      const user = userEvent.setup();
      render(Example);
      for (const label of Object.values(labels)) {
        expect(trigger(label)).not.toHaveAttribute("tabindex");
      }
      focus(trigger("Before"));
      await user.tab();
      expect(trigger("Shipping")).toHaveFocus();
      await user.tab();
      expect(trigger("Returns")).toHaveFocus();
      await user.tab();
      expect(trigger("Support")).toHaveFocus();
      await user.tab();
      expect(trigger("After")).toHaveFocus();
      await user.tab({ shift: true });
      expect(trigger("Support")).toHaveFocus();
    });

    it("moves through the triggers and the open contents in document order", async () => {
      const user = userEvent.setup();
      render(FocusableExample);
      focus(trigger("Trigger a"));
      await user.tab();
      expect(trigger("Inside a")).toHaveFocus();
      await user.tab();
      expect(trigger("Trigger b")).toHaveFocus();
      await user.tab();
      expect(trigger("Inside b")).toHaveFocus();
    });

    it("skips the disabled triggers", async () => {
      const user = userEvent.setup();
      render(Example, { disabledItems: ["returns"] });
      focus(trigger("Shipping"));
      await user.tab();
      expect(trigger("Support")).toHaveFocus();
    });

    it("keeps focus on the trigger after it toggles", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(trigger("Returns"));
      expect(trigger("Returns")).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(trigger("Returns")).toHaveFocus();
      await waitFor(() => expect(regions()).toHaveLength(0));
    });
  });

  describe("keyboard", () => {
    it("wraps around at the ends while loop is true", async () => {
      const user = userEvent.setup();
      render(Example);
      focus(trigger("Support"));
      await user.keyboard("{ArrowDown}");
      expect(trigger("Shipping")).toHaveFocus();
      await user.keyboard("{ArrowUp}");
      expect(trigger("Support")).toHaveFocus();
    });

    it("stops at the ends when loop is false", async () => {
      const user = userEvent.setup();
      render(Example, { loop: false });
      focus(trigger("Support"));
      await user.keyboard("{ArrowDown}");
      expect(trigger("Support")).toHaveFocus();
      await user.keyboard("{Home}{ArrowUp}");
      expect(trigger("Shipping")).toHaveFocus();
    });

    it("moves focus without toggling any item", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { onValueChange });
      focus(trigger("Shipping"));
      await user.keyboard("{ArrowDown}{ArrowDown}{Home}{End}");
      expect(onValueChange).not.toHaveBeenCalled();
      expect(regions()).toHaveLength(0);
    });

    it("ignores ArrowLeft and ArrowRight while vertical", async () => {
      const user = userEvent.setup();
      render(Example);
      focus(trigger("Shipping"));
      await user.keyboard("{ArrowRight}{ArrowLeft}");
      expect(trigger("Shipping")).toHaveFocus();
    });

    it("lays out horizontally: writes the orientation and swaps the arrow keys", async () => {
      const user = userEvent.setup();
      render(Example, { orientation: "horizontal", defaultValue: ["shipping"] });
      expect(root()).toHaveAttribute("data-orientation", "horizontal");
      expect(part("item")).toHaveAttribute("data-orientation", "horizontal");
      expect(trigger("Shipping")).toHaveAttribute("data-orientation", "horizontal");
      expect(region("Shipping")).toHaveAttribute("data-orientation", "horizontal");
      focus(trigger("Shipping"));
      await user.keyboard("{ArrowDown}{ArrowUp}");
      expect(trigger("Shipping")).toHaveFocus();
      await user.keyboard("{ArrowRight}");
      expect(trigger("Returns")).toHaveFocus();
    });

    it("follows a changed orientation on every part", async () => {
      const { rerender } = render(Example, {
        orientation: "horizontal",
        defaultValue: ["shipping"],
      });
      await rerender({ orientation: "vertical", defaultValue: ["shipping"] });
      expect(root()).toHaveAttribute("data-orientation", "vertical");
      expect(part("item")).toHaveAttribute("data-orientation", "vertical");
      expect(trigger("Shipping")).toHaveAttribute("data-orientation", "vertical");
      expect(region("Shipping")).toHaveAttribute("data-orientation", "vertical");
    });

    it("mirrors ArrowLeft and ArrowRight in rtl when horizontal", async () => {
      const user = userEvent.setup();
      render(Example, { orientation: "horizontal", dir: "rtl" });
      focus(trigger("Returns"));
      await user.keyboard("{ArrowLeft}");
      expect(trigger("Support")).toHaveFocus();
      await user.keyboard("{ArrowRight}{ArrowRight}");
      expect(trigger("Shipping")).toHaveFocus();
    });

    it("does not mirror ArrowUp and ArrowDown in rtl when vertical", async () => {
      const user = userEvent.setup();
      render(Example, { dir: "rtl" });
      focus(trigger("Shipping"));
      await user.keyboard("{ArrowDown}");
      expect(trigger("Returns")).toHaveFocus();
    });

    it("takes dir from a DirectionProvider", async () => {
      const user = userEvent.setup();
      render(DirectionExample, { dir: "rtl" });
      expect(root()).toHaveAttribute("dir", "rtl");
      focus(trigger("Returns"));
      await user.keyboard("{ArrowLeft}");
      expect(trigger("Support")).toHaveFocus();
    });

    it("skips disabled triggers", async () => {
      const user = userEvent.setup();
      render(Example, { disabledItems: ["returns"] });
      focus(trigger("Shipping"));
      await user.keyboard("{ArrowDown}");
      expect(trigger("Support")).toHaveFocus();
      await user.keyboard("{Home}");
      expect(trigger("Shipping")).toHaveFocus();
    });

    it("ignores arrow keys pressed with a modifier", async () => {
      const user = userEvent.setup();
      render(Example);
      focus(trigger("Shipping"));
      await user.keyboard("{Shift>}{ArrowDown}{/Shift}");
      await user.keyboard("{Alt>}{ArrowDown}{/Alt}");
      await user.keyboard("{Control>}{End}{/Control}");
      expect(trigger("Shipping")).toHaveFocus();
    });

    it("moves between its own triggers only, not those of a nested accordion", async () => {
      const user = userEvent.setup();
      render(NestedKeysExample);
      focus(trigger("Outer a"));
      await user.keyboard("{ArrowDown}");
      expect(trigger("Outer b")).toHaveFocus();
      await user.keyboard("{ArrowDown}");
      expect(trigger("Outer a")).toHaveFocus();
      focus(trigger("Inner x"));
      await user.keyboard("{ArrowDown}");
      expect(trigger("Inner y")).toHaveFocus();
      await user.keyboard("{ArrowDown}");
      expect(trigger("Inner x")).toHaveFocus();
    });
  });

  it("keeps nested accordions independent", async () => {
    const user = userEvent.setup();
    render(NestedExample);
    await user.click(trigger("Outer"));
    expect(screen.queryByText("Inner panel")).toBeNull();
    await user.click(trigger("Inner"));
    expect(screen.getByText("Inner panel")).toBeInTheDocument();
    expect(trigger("Outer")).toHaveAttribute("aria-expanded", "true");
    await user.click(trigger("Inner"));
    await waitFor(() => expect(screen.queryByText("Inner panel")).toBeNull());
    expect(trigger("Outer")).toHaveAttribute("aria-expanded", "true");
  });

  describe("presence", () => {
    it("unmounts a content while its item is closed", async () => {
      const user = userEvent.setup();
      render(Example);
      expect(regions()).toHaveLength(0);
      await user.click(trigger("Shipping"));
      expect(screen.getByText("Shipping content")).toBeInTheDocument();
      await user.click(trigger("Returns"));
      await waitFor(() => expect(screen.queryByText("Shipping content")).toBeNull());
      expect(screen.getByText("Returns content")).toBeInTheDocument();
    });

    it("keeps a content mounted until its exit animation finishes", async () => {
      const user = userEvent.setup();
      const exit = stubExitAnimation();
      render(Example, { defaultValue: ["shipping"] });
      const leaving = region("Shipping");

      await user.click(trigger("Shipping"));
      expect(region("Shipping")).toBe(leaving);
      expect(leaving).toHaveAttribute("data-state", "closed");
      expect(leaving).not.toHaveAttribute("hidden");
      expect(trigger("Shipping")).toHaveAttribute("aria-expanded", "false");

      exit.finish();
      await waitFor(() => expect(regions()).toHaveLength(0));
    });

    it("keeps the contents mounted and hidden while closed with forceMount", async () => {
      const user = userEvent.setup();
      render(Example, { forceMountContent: true });
      const byText = (text: string) => screen.getByText(text);
      expect(screen.getAllByRole("region", { hidden: true })).toHaveLength(3);
      expect(byText("Shipping content")).not.toBeVisible();
      expect(part("content")).toHaveAttribute("hidden");
      expect(part("content")).toHaveAttribute("data-state", "closed");

      const same = part("content");
      await user.click(trigger("Shipping"));
      expect(part("content")).toBe(same);
      expect(same).not.toHaveAttribute("hidden");
      expect(byText("Shipping content")).toBeVisible();

      await user.click(trigger("Shipping"));
      expect(part("content")).toBe(same);
      expect(same).toHaveAttribute("hidden");
    });

    it("references a force-mounted content from its trigger while it is hidden", async () => {
      render(Example, { forceMountContent: true });
      await settle();
      expect(trigger("Shipping")).toHaveAttribute("aria-controls", part("content").id);
      expect(part("content")).toHaveAttribute("aria-labelledby", trigger("Shipping").id);
    });

    it("does not hide a content without forceMount while it exits", async () => {
      const user = userEvent.setup();
      stubExitAnimation();
      render(Example, { defaultValue: ["shipping"] });
      await user.click(trigger("Shipping"));
      expect(region("Shipping")).not.toHaveAttribute("hidden");
    });
  });

  describe("content size", () => {
    it("writes the natural size as CSS variables under the accordion's names", async () => {
      const user = userEvent.setup();
      stubSize({ height: 120, width: 300 });
      render(Example);
      await user.click(trigger("Shipping"));
      await waitFor(() => expect(region("Shipping").style.getPropertyValue(HEIGHT)).toBe("120px"));
      expect(region("Shipping").style.getPropertyValue(WIDTH)).toBe("300px");
      expect(region("Shipping").style.getPropertyValue("--kimak-collapsible-content-height")).toBe(
        "",
      );
    });

    it("writes the variables to a content that starts open", async () => {
      stubSize({ height: 120, width: 300 });
      render(Example, { defaultValue: ["shipping"] });
      await waitFor(() => expect(region("Shipping").style.getPropertyValue(HEIGHT)).toBe("120px"));
    });

    it("keeps the variables while the content animates out", async () => {
      const user = userEvent.setup();
      stubSize({ height: 120, width: 300 });
      const exit = stubExitAnimation();
      render(Example, { defaultValue: ["shipping"] });
      await waitFor(() => expect(part("content").style.getPropertyValue(HEIGHT)).toBe("120px"));
      await user.click(trigger("Shipping"));
      expect(part("content")).toHaveAttribute("data-state", "closed");
      expect(part("content").style.getPropertyValue(HEIGHT)).toBe("120px");
      exit.finish();
      await waitFor(() => expect(regions()).toHaveLength(0));
    });

    it("measures the content that forceMount keeps in the DOM", async () => {
      const user = userEvent.setup();
      stubSize({ height: 90, width: 200 });
      render(Example, { forceMountContent: true });
      await waitFor(() => expect(part("content").style.getPropertyValue(HEIGHT)).toBe("90px"));
      await user.click(trigger("Shipping"));
      expect(part("content").style.getPropertyValue(HEIGHT)).toBe("90px");
    });

    it("does not play the opening animation of a content that is open on the first render", async () => {
      render(Example, { defaultValue: ["shipping"] });
      await waitFor(() =>
        expect(region("Shipping").style.getPropertyValue("animation-name")).toBe("none"),
      );
    });

    it("plays the opening animation of a content opened later", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(trigger("Shipping"));
      await settle();
      expect(region("Shipping").style.getPropertyValue("animation-name")).toBe("");
    });

    it("lets the first close of a content that started open animate", async () => {
      const user = userEvent.setup();
      stubExitAnimation();
      render(Example, { defaultValue: ["shipping"] });
      await waitFor(() =>
        expect(part("content").style.getPropertyValue("animation-name")).toBe("none"),
      );
      await user.click(trigger("Shipping"));
      await waitFor(() =>
        expect(part("content").style.getPropertyValue("animation-name")).toBe(""),
      );
    });

    it("plays the opening animation when a content that started open opens again", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: ["shipping"] });
      await settle();
      await user.click(trigger("Shipping"));
      await waitFor(() => expect(regions()).toHaveLength(0));
      await user.click(trigger("Shipping"));
      await settle();
      expect(region("Shipping").style.getPropertyValue("animation-name")).toBe("");
    });

    it("does not restart the measuring when the open state changes", async () => {
      const user = userEvent.setup();
      const observers: { disconnect: ReturnType<typeof vi.fn> }[] = [];
      vi.stubGlobal(
        "ResizeObserver",
        class {
          observe = vi.fn();
          disconnect = vi.fn();
          constructor() {
            observers.push(this);
          }
        },
      );
      const exit = stubExitAnimation();
      render(Example);
      await user.click(trigger("Shipping"));
      await settle();
      expect(observers).toHaveLength(1);

      // Closing and reopening while the content stays mounted changes `data-state` only: the
      // effect that started the observers keeps running.
      await user.click(trigger("Shipping"));
      await user.click(trigger("Shipping"));
      await settle();
      expect(observers).toHaveLength(1);
      expect(observers[0]!.disconnect).not.toHaveBeenCalled();

      await user.click(trigger("Shipping"));
      exit.finish();
      await waitFor(() => expect(regions()).toHaveLength(0));
      expect(observers[0]!.disconnect).toHaveBeenCalledTimes(1);
    });

    it("removes the variables when the content unmounts", async () => {
      const user = userEvent.setup();
      stubSize({ height: 120, width: 300 });
      render(Example, { defaultValue: ["shipping"] });
      await waitFor(() => expect(part("content").style.getPropertyValue(HEIGHT)).toBe("120px"));
      const open = region("Shipping");
      await user.click(trigger("Shipping"));
      await waitFor(() => expect(regions()).toHaveLength(0));
      expect(open.style.getPropertyValue(HEIGHT)).toBe("");
    });
  });

  describe("items added and removed at runtime", () => {
    it("drops the reference to a trigger that was removed", async () => {
      const user = userEvent.setup();
      render(RemovableTriggerExample);
      await settle();
      expect(screen.getByText("Panel a")).toHaveAttribute("aria-labelledby");
      await user.click(screen.getByRole("button", { name: "Remove" }));
      await settle();
      expect(screen.queryByRole("button", { name: "A" })).toBeNull();
      expect(screen.getByText("Panel a")).not.toHaveAttribute("aria-labelledby");
    });

    it("keeps the other items working when an open item is removed", async () => {
      const user = userEvent.setup();
      render(RemovableExample);
      expect(screen.getByText("b panel")).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Remove b" }));
      await settle();
      expect(screen.queryByText("b panel")).toBeNull();
      focus(trigger("a"));
      await user.keyboard("{ArrowDown}");
      expect(trigger("c")).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(screen.getByText("c panel")).toBeInTheDocument();
      await waitFor(() => expect(trigger("c")).toHaveAttribute("aria-controls", region("c").id));
    });

    it("opens an item added later when its value is already in the value", async () => {
      const user = userEvent.setup();
      render(GrowingExample);
      expect(screen.queryByText("b panel")).toBeNull();
      await user.click(screen.getByRole("button", { name: "Add b" }));
      expect(screen.getByText("b panel")).toBeInTheDocument();
      expect(trigger("b")).toHaveAttribute("aria-expanded", "true");
    });
  });

  // Svelte has no render pass to profile. What a part costs is the derivation of its props: when
  // it runs, the part's attributes are spread onto its element again, and when it does not, the
  // element is not touched. The fixture's probes count those derivations per part.
  describe("subscriptions", () => {
    const partsOf = (value: string, slots = ["item", "header", "trigger", "content"]) =>
      slots.map((slot) => `${slot}:${value}`);

    async function setup(props: { multiple?: boolean; bound?: boolean } = {}) {
      const computed: string[] = [];
      render(CountedExample, { ...props, onCompute: (name: string) => computed.push(name) });
      await settle();
      const rendered = () => [...new Set(computed)].sort();
      return { computed, rendered };
    }

    it("re-renders only the parts of the items whose state changed", async () => {
      const user = userEvent.setup();
      const { computed, rendered } = await setup();
      const rootDerivations = derived.roots;
      expect(rootDerivations).toBeGreaterThan(0);

      // Moving focus changes no state: nothing derives, because there is no focus state.
      computed.length = 0;
      focus(trigger("b"));
      await user.keyboard("{ArrowDown}");
      expect(trigger("c")).toHaveFocus();
      expect(rendered()).toEqual([]);

      // Opening c closes a: the parts of those two items derive, b and d do not.
      computed.length = 0;
      await user.keyboard("{Enter}");
      await settle();
      expect(expanded()).toEqual(["c"]);
      expect(rendered().filter((name) => !name.startsWith("body:"))).toEqual(
        [...partsOf("a"), ...partsOf("c")].sort(),
      );
      expect(rendered().some((name) => name.endsWith(":b") || name.endsWith(":d"))).toBe(false);
      // The body has no subscription: only the one that mounted with the content derives.
      expect(rendered().filter((name) => name.startsWith("body:"))).toEqual(["body:c"]);
      // And the root's props do not depend on the open state.
      expect(derived.roots).toBe(rootDerivations);
    });

    it("re-renders only the parts of the toggled item in multiple mode", async () => {
      const user = userEvent.setup();
      const { computed, rendered } = await setup({ multiple: true });
      const rootDerivations = derived.roots;
      computed.length = 0;
      await user.click(trigger("b"));
      await settle();
      expect(rendered().filter((name) => !name.startsWith("body:"))).toEqual(partsOf("b").sort());
      expect(rendered().filter((name) => name.startsWith("body:"))).toEqual(["body:b"]);
      expect(derived.roots).toBe(rootDerivations);
    });

    // With `bind:value` every toggle writes a new array back to the parent's `$state`, which
    // reaches the machine as a new prop; the parts still update by their slice only, and the
    // root still does not derive again.
    it("re-renders only the parts of the toggled item with bind:value", async () => {
      const user = userEvent.setup();
      const { computed, rendered } = await setup({ multiple: true, bound: true });
      const rootDerivations = derived.roots;
      computed.length = 0;
      await user.click(trigger("c"));
      await settle();
      expect(expanded()).toEqual(["a", "c"]);
      expect(rendered().filter((name) => !name.startsWith("body:"))).toEqual(partsOf("c").sort());
      expect(derived.roots).toBe(rootDerivations);
    });

    it("derives the root's props again only when one of the props they are built from changes", async () => {
      const { rerender } = render(Example);
      const before = derived.roots;
      await rerender({ orientation: "horizontal" });
      expect(root()).toHaveAttribute("data-orientation", "horizontal");
      expect(derived.roots).toBeGreaterThan(before);
    });
  });

  it("re-renders useAccordion consumers when the value changes", async () => {
    const user = userEvent.setup();
    render(SummaryExample);
    expect(screen.getByRole("status")).toHaveTextContent("none");
    await user.click(trigger("A"));
    expect(screen.getByRole("status")).toHaveTextContent("a");
  });

  it("composes every part onto other elements with as", async () => {
    const user = userEvent.setup();
    const { container } = render(AsExample);
    expect(container.querySelector('[data-slot="root"]')?.tagName).toBe("SECTION");
    expect(container.querySelector('[data-slot="item"]')?.tagName).toBe("ARTICLE");
    expect(container.querySelector('[data-slot="header"]')?.tagName).toBe("H2");
    expect(screen.getByRole("heading", { level: 2, name: "A" })).toBeInTheDocument();
    const custom = container.querySelector('[data-slot="trigger"]')!;
    expect(custom.tagName).toBe("SPAN");
    expect(custom).toHaveAttribute("data-custom", "");
    expect(custom).toHaveAttribute("aria-expanded", "true");
    // Native button attributes do not belong on a span.
    expect(custom).not.toHaveAttribute("type");
    expect(container.querySelector('[data-slot="content"]')?.tagName).toBe("ASIDE");
    expect(container.querySelector('[data-slot="content"]')).toHaveAttribute("role", "region");
    expect(container.querySelector('[data-slot="body"]')?.tagName).toBe("P");
    await user.click(custom);
    expect(custom).toHaveAttribute("aria-expanded", "false");
  });

  it("forwards host attributes, refs, and handlers to every part", async () => {
    const user = userEvent.setup();
    const refs = {
      root: vi.fn(),
      item: vi.fn(),
      header: vi.fn(),
      trigger: vi.fn(),
      content: vi.fn(),
      body: vi.fn(),
    };
    const onclick = vi.fn();
    const { container } = render(HostExample, {
      rootRef: refs.root,
      itemRef: refs.item,
      headerRef: refs.header,
      triggerRef: refs.trigger,
      contentRef: refs.content,
      bodyRef: refs.body,
      onclick,
    });
    for (const slot of Object.keys(refs) as (keyof typeof refs)[]) {
      const node = container.querySelector(`[data-slot="${slot}"]`);
      expect(node).toHaveClass(slot);
      expect(refs[slot]).toHaveBeenCalledWith(node);
    }
    await user.click(trigger("A"));
    expect(onclick).toHaveBeenCalledTimes(1);
  });

  it("does not re-attach a consumer ref when the accordion re-renders", async () => {
    const user = userEvent.setup();
    // The content stays mounted while its exit animation runs, so closing and reopening the item
    // changes its props without remounting it.
    stubExitAnimation();
    const refs = {
      root: vi.fn(),
      item: vi.fn(),
      header: vi.fn(),
      trigger: vi.fn(),
      content: vi.fn(),
      body: vi.fn(),
    };
    render(HostExample, {
      rootRef: refs.root,
      itemRef: refs.item,
      headerRef: refs.header,
      triggerRef: refs.trigger,
      contentRef: refs.content,
      bodyRef: refs.body,
      onclick: vi.fn(),
    });
    await user.click(trigger("A"));
    await user.click(trigger("A"));
    await user.click(trigger("A"));
    // Every part derived its props on each toggle; none of their refs was attached again.
    for (const slot of Object.keys(refs) as (keyof typeof refs)[]) {
      expect(refs[slot].mock.calls).toEqual([[part(slot)]]);
    }
  });

  it("gives each root its own id from $props.id()", async () => {
    const { container } = render(TwinExample);
    const [first, second] = [...container.querySelectorAll('[data-slot="root"]')];
    expect(first!.id).toMatch(/^kimak-.+/);
    expect(first!.id).not.toContain(":");
    expect(first!.id).not.toBe(second!.id);
    expect(screen.getByRole("button", { name: "a" }).id).not.toBe(
      screen.getByRole("button", { name: "b" }).id,
    );
  });

  it("has no axe violations open and closed, disabled, horizontal, and with forceMount", async () => {
    const user = userEvent.setup();
    const { container } = render(AxeExample);
    await expectNoAxeViolations(container);
    await user.click(screen.getAllByRole("button", { name: "Support" })[0]!);
    await waitFor(() =>
      expect(screen.getAllByRole("region")[0]).toHaveAttribute("aria-labelledby"),
    );
    await expectNoAxeViolations(container);
  });
});
