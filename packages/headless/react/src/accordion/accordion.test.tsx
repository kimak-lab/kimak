import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Profiler, StrictMode, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { accordionSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { DirectionProvider } from "../direction.js";
import {
  Accordion,
  AccordionBody,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionRoot,
  AccordionTrigger,
  useAccordion,
  type AccordionRootProps,
} from "./index.js";

const HEIGHT = "--kimak-accordion-content-height";
const WIDTH = "--kimak-accordion-content-width";

interface ExampleProps extends Omit<AccordionRootProps, "children"> {
  disabledItems?: string[];
  forceMountContent?: boolean;
}

const labels = { shipping: "Shipping", returns: "Returns", support: "Support" } as const;

/** Three items between two plain buttons, so Tab has somewhere to come from and go. */
function Example({ disabledItems = [], forceMountContent, ...props }: ExampleProps) {
  return (
    <>
      <button type="button">Before</button>
      <AccordionRoot {...props}>
        {Object.entries(labels).map(([value, label]) => (
          <AccordionItem key={value} value={value} disabled={disabledItems.includes(value)}>
            <AccordionHeader>
              <AccordionTrigger>{label}</AccordionTrigger>
            </AccordionHeader>
            <AccordionContent forceMount={forceMountContent}>
              <AccordionBody>{label} content</AccordionBody>
            </AccordionContent>
          </AccordionItem>
        ))}
      </AccordionRoot>
      <button type="button">After</button>
    </>
  );
}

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
 * Simulates a CSS exit animation: while it runs, `getAnimations` on a closing content reports
 * it, the way a `[data-state="closed"]` keyframe would.
 */
function stubExitAnimation() {
  let settle = () => {};
  const animation = {
    playState: "running" as AnimationPlayState,
    effect: {
      getTiming: () => ({ iterations: 1 }),
      getComputedTiming: () => ({ endTime: 150 }),
    },
    finished: new Promise<void>((resolve) => {
      settle = resolve;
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
      settle();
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
    ["AccordionItem", <AccordionItem key="item" value="a" />],
    ["AccordionHeader", <AccordionHeader key="header" />],
    ["AccordionTrigger", <AccordionTrigger key="trigger" />],
    ["AccordionContent", <AccordionContent key="content" />],
    ["AccordionBody", <AccordionBody key="body" />],
  ])("throws when %s is used outside its root", (_name, element) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(element)).toThrow(
      "[kimak] Accordion parts must be wrapped in AccordionRoot",
    );
  });

  it.each([
    ["AccordionHeader", <AccordionHeader key="header" />],
    ["AccordionTrigger", <AccordionTrigger key="trigger" />],
    ["AccordionContent", <AccordionContent key="content" />],
    ["AccordionBody", <AccordionBody key="body" />],
  ])("throws when %s is used outside an item", (_name, element) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<AccordionRoot>{element}</AccordionRoot>)).toThrow(
      "[kimak] Accordion item parts must be wrapped in AccordionItem",
    );
  });

  it("renders the parts with the accordion anatomy", () => {
    render(<Example defaultValue={["shipping"]} />);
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
    render(<Example {...outcome.props} />);
    act(() => trigger(outcome.from).focus());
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
    it("wires the trigger and the content together", () => {
      render(<Example defaultValue={["shipping"]} />);
      expect(trigger("Shipping")).toHaveAttribute("aria-expanded", "true");
      expect(trigger("Shipping")).toHaveAttribute("aria-controls", region("Shipping").id);
      expect(region("Shipping")).toHaveAttribute("aria-labelledby", trigger("Shipping").id);
      expect(region("Shipping")).toHaveAccessibleName("Shipping");
      expect(trigger("Returns")).toHaveAttribute("aria-expanded", "false");
      expect(trigger("Returns")).not.toHaveAttribute("aria-controls");
    });

    it("puts the trigger in a heading", () => {
      render(<Example />);
      expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(3);
      expect(screen.getByRole("heading", { name: "Shipping" })).toContainElement(
        trigger("Shipping"),
      );
    });

    it("writes data-state on every part of an item, open and closed", async () => {
      const user = userEvent.setup();
      render(<Example forceMountContent />);
      const slots = ["item", "header", "trigger", "content"];
      for (const slot of slots) expect(part(slot)).toHaveAttribute("data-state", "closed");
      expect(root()).not.toHaveAttribute("data-state");

      await user.click(trigger("Shipping"));
      for (const slot of slots) expect(part(slot)).toHaveAttribute("data-state", "open");
      for (const slot of slots) expect(part(slot, 1)).toHaveAttribute("data-state", "closed");
    });

    it("references a content from its trigger only while the content is rendered", async () => {
      const user = userEvent.setup();
      render(<Example />);
      expect(trigger("Shipping")).not.toHaveAttribute("aria-controls");
      await user.click(trigger("Shipping"));
      expect(trigger("Shipping")).toHaveAttribute("aria-controls", region("Shipping").id);
      await user.click(trigger("Shipping"));
      // The unmounted content reports its removal a microtask later.
      await act(async () => {});
      expect(trigger("Shipping")).not.toHaveAttribute("aria-controls");
    });

    it("gives ids without white space to values with spaces and other characters", () => {
      render(
        <AccordionRoot defaultValue={["my question / 1"]}>
          <AccordionItem value="my question / 1">
            <AccordionHeader>
              <AccordionTrigger>My question</AccordionTrigger>
            </AccordionHeader>
            <AccordionContent>Answer</AccordionContent>
          </AccordionItem>
        </AccordionRoot>,
      );
      expect(trigger("My question").id).not.toMatch(/\s/);
      expect(trigger("My question")).toHaveAttribute("aria-controls", region("My question").id);
      expect(document.getElementById(region("My question").id)).toBe(region("My question"));
      expect(region("My question")).toHaveAttribute("aria-labelledby", trigger("My question").id);
    });

    it("takes the root id from the id prop and derives the trigger and content ids from it", () => {
      render(<Example id="faq" defaultValue={["shipping"]} />);
      expect(root()).toHaveAttribute("id", "faq");
      expect(trigger("Shipping").id.startsWith("faq:trigger:")).toBe(true);
      expect(region("Shipping").id.startsWith("faq:content:")).toBe(true);
    });
  });

  describe("single mode", () => {
    it("opens one item at a time", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await user.click(trigger("Shipping"));
      expect(expanded()).toEqual(["Shipping"]);
      await user.click(trigger("Returns"));
      expect(expanded()).toEqual(["Returns"]);
      expect(regions()).toHaveLength(1);
      expect(screen.queryByText("Shipping content")).toBeNull();
    });

    it("closes the open item when its trigger is pressed, so every item can be closed", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue={["returns"]} />);
      await user.click(trigger("Returns"));
      expect(screen.queryAllByRole("button", { expanded: true })).toHaveLength(0);
      expect(regions()).toHaveLength(0);
    });
  });

  describe("multiple mode", () => {
    it("opens several items and closes them independently", async () => {
      const user = userEvent.setup();
      render(<Example multiple />);
      await user.click(trigger("Shipping"));
      await user.click(trigger("Support"));
      expect(expanded()).toEqual(["Shipping", "Support"]);
      await user.click(trigger("Shipping"));
      expect(expanded()).toEqual(["Support"]);
    });

    it("starts with every item in defaultValue open", () => {
      render(<Example multiple defaultValue={["shipping", "returns"]} />);
      expect(expanded()).toEqual(["Shipping", "Returns"]);
      expect(regions()).toHaveLength(2);
    });
  });

  describe("controlled and uncontrolled", () => {
    it("opens uncontrolled from defaultValue and reports onValueChange with arrays", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example defaultValue={["shipping"]} onValueChange={onValueChange} />);
      expect(expanded()).toEqual(["Shipping"]);
      await user.click(trigger("Returns"));
      await user.click(trigger("Returns"));
      expect(onValueChange.mock.calls).toEqual([[["returns"]], [[]]]);
    });

    it("reports the whole value in multiple mode", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example multiple onValueChange={onValueChange} />);
      await user.click(trigger("Shipping"));
      await user.click(trigger("Returns"));
      expect(onValueChange.mock.calls).toEqual([[["shipping"]], [["shipping", "returns"]]]);
    });

    it("follows the controlled value", async () => {
      const user = userEvent.setup();
      function Controlled() {
        const [value, setValue] = useState<string[]>([]);
        return (
          <>
            <Example value={value} onValueChange={setValue} />
            <output>{value.join(",")}</output>
            <button type="button" onClick={() => setValue(["support"])}>
              External
            </button>
          </>
        );
      }
      render(<Controlled />);
      await user.click(trigger("Returns"));
      expect(expanded()).toEqual(["Returns"]);
      expect(screen.getByRole("status")).toHaveTextContent("returns");
      await user.click(trigger("Returns"));
      expect(expanded()).toEqual([]);
      await user.click(trigger("External"));
      expect(expanded()).toEqual(["Support"]);
    });

    it("stays unchanged when the controlled parent keeps its value", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example value={["shipping"]} onValueChange={onValueChange} />);
      await user.click(trigger("Returns"));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["returns"]);
      expect(expanded()).toEqual(["Shipping"]);
      expect(regions()).toHaveLength(1);
    });
  });

  describe("disabled", () => {
    it("makes every trigger natively disabled and marks the parts with data-disabled", () => {
      render(<Example disabled defaultValue={["shipping"]} />);
      for (const label of Object.values(labels)) expect(trigger(label)).toBeDisabled();
      expect(root()).toHaveAttribute("data-disabled", "");
      expect(part("item")).toHaveAttribute("data-disabled", "");
      expect(trigger("Shipping")).toHaveAttribute("data-disabled", "");
      expect(region("Shipping")).toHaveAttribute("data-disabled", "");
    });

    it("ignores the pointer and the keyboard while the accordion is disabled", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example disabled onValueChange={onValueChange} />);
      await user.click(trigger("Shipping"));
      act(() => trigger("Shipping").focus());
      await user.keyboard("{Enter} ");
      expect(regions()).toHaveLength(0);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("disables only the trigger and parts of a disabled item", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(
        <Example
          disabledItems={["returns"]}
          defaultValue={["returns"]}
          onValueChange={onValueChange}
        />,
      );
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

    it("still follows the value prop while disabled", () => {
      const { rerender } = render(<Example disabled value={[]} />);
      expect(regions()).toHaveLength(0);
      rerender(<Example disabled value={["returns"]} />);
      expect(expanded()).toEqual(["Returns"]);
    });

    it("still opens through setValue", async () => {
      const user = userEvent.setup();
      function Opener() {
        const accordion = useAccordion();
        return (
          <button type="button" onClick={() => accordion.setValue(["a"])}>
            Programmatic
          </button>
        );
      }
      render(
        <AccordionRoot disabled>
          <AccordionItem value="a">
            <AccordionHeader>
              <AccordionTrigger>A</AccordionTrigger>
            </AccordionHeader>
            <AccordionContent>Panel</AccordionContent>
          </AccordionItem>
          <Opener />
        </AccordionRoot>,
      );
      await user.click(screen.getByRole("button", { name: "Programmatic" }));
      expect(screen.getByText("Panel")).toBeInTheDocument();
    });
  });

  describe("tab order", () => {
    it("makes every trigger a tab stop: there is no roving tabindex", async () => {
      const user = userEvent.setup();
      render(<Example />);
      for (const label of Object.values(labels)) {
        expect(trigger(label)).not.toHaveAttribute("tabindex");
      }
      act(() => trigger("Before").focus());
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
      render(
        <AccordionRoot multiple defaultValue={["a", "b"]}>
          {["a", "b"].map((value) => (
            <AccordionItem key={value} value={value}>
              <AccordionHeader>
                <AccordionTrigger>Trigger {value}</AccordionTrigger>
              </AccordionHeader>
              <AccordionContent>
                <AccordionBody>
                  <button type="button">Inside {value}</button>
                </AccordionBody>
              </AccordionContent>
            </AccordionItem>
          ))}
        </AccordionRoot>,
      );
      act(() => trigger("Trigger a").focus());
      await user.tab();
      expect(trigger("Inside a")).toHaveFocus();
      await user.tab();
      expect(trigger("Trigger b")).toHaveFocus();
      await user.tab();
      expect(trigger("Inside b")).toHaveFocus();
    });

    it("skips the disabled triggers", async () => {
      const user = userEvent.setup();
      render(<Example disabledItems={["returns"]} />);
      act(() => trigger("Shipping").focus());
      await user.tab();
      expect(trigger("Support")).toHaveFocus();
    });

    it("keeps focus on the trigger after it toggles", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await user.click(trigger("Returns"));
      expect(trigger("Returns")).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(trigger("Returns")).toHaveFocus();
      expect(regions()).toHaveLength(0);
    });
  });

  describe("keyboard", () => {
    it("wraps around at the ends while loop is true", async () => {
      const user = userEvent.setup();
      render(<Example />);
      act(() => trigger("Support").focus());
      await user.keyboard("{ArrowDown}");
      expect(trigger("Shipping")).toHaveFocus();
      await user.keyboard("{ArrowUp}");
      expect(trigger("Support")).toHaveFocus();
    });

    it("stops at the ends when loop is false", async () => {
      const user = userEvent.setup();
      render(<Example loop={false} />);
      act(() => trigger("Support").focus());
      await user.keyboard("{ArrowDown}");
      expect(trigger("Support")).toHaveFocus();
      await user.keyboard("{Home}{ArrowUp}");
      expect(trigger("Shipping")).toHaveFocus();
    });

    it("moves focus without toggling any item", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example onValueChange={onValueChange} />);
      act(() => trigger("Shipping").focus());
      await user.keyboard("{ArrowDown}{ArrowDown}{Home}{End}");
      expect(onValueChange).not.toHaveBeenCalled();
      expect(regions()).toHaveLength(0);
    });

    it("ignores ArrowLeft and ArrowRight while vertical", async () => {
      const user = userEvent.setup();
      render(<Example />);
      act(() => trigger("Shipping").focus());
      await user.keyboard("{ArrowRight}{ArrowLeft}");
      expect(trigger("Shipping")).toHaveFocus();
    });

    it("lays out horizontally: writes the orientation and swaps the arrow keys", async () => {
      const user = userEvent.setup();
      render(<Example orientation="horizontal" defaultValue={["shipping"]} />);
      expect(root()).toHaveAttribute("data-orientation", "horizontal");
      expect(part("item")).toHaveAttribute("data-orientation", "horizontal");
      expect(trigger("Shipping")).toHaveAttribute("data-orientation", "horizontal");
      expect(region("Shipping")).toHaveAttribute("data-orientation", "horizontal");
      act(() => trigger("Shipping").focus());
      await user.keyboard("{ArrowDown}{ArrowUp}");
      expect(trigger("Shipping")).toHaveFocus();
      await user.keyboard("{ArrowRight}");
      expect(trigger("Returns")).toHaveFocus();
    });

    it("mirrors ArrowLeft and ArrowRight in rtl when horizontal", async () => {
      const user = userEvent.setup();
      render(<Example orientation="horizontal" dir="rtl" />);
      act(() => trigger("Returns").focus());
      await user.keyboard("{ArrowLeft}");
      expect(trigger("Support")).toHaveFocus();
      await user.keyboard("{ArrowRight}{ArrowRight}");
      expect(trigger("Shipping")).toHaveFocus();
    });

    it("does not mirror ArrowUp and ArrowDown in rtl when vertical", async () => {
      const user = userEvent.setup();
      render(<Example dir="rtl" />);
      act(() => trigger("Shipping").focus());
      await user.keyboard("{ArrowDown}");
      expect(trigger("Returns")).toHaveFocus();
    });

    it("takes dir from a DirectionProvider", async () => {
      const user = userEvent.setup();
      render(
        <DirectionProvider dir="rtl">
          <Example orientation="horizontal" />
        </DirectionProvider>,
      );
      expect(root()).toHaveAttribute("dir", "rtl");
      act(() => trigger("Returns").focus());
      await user.keyboard("{ArrowLeft}");
      expect(trigger("Support")).toHaveFocus();
    });

    it("skips disabled triggers", async () => {
      const user = userEvent.setup();
      render(<Example disabledItems={["returns"]} />);
      act(() => trigger("Shipping").focus());
      await user.keyboard("{ArrowDown}");
      expect(trigger("Support")).toHaveFocus();
      await user.keyboard("{Home}");
      expect(trigger("Shipping")).toHaveFocus();
    });

    it("ignores arrow keys pressed with a modifier", async () => {
      const user = userEvent.setup();
      render(<Example />);
      act(() => trigger("Shipping").focus());
      await user.keyboard("{Shift>}{ArrowDown}{/Shift}");
      await user.keyboard("{Alt>}{ArrowDown}{/Alt}");
      await user.keyboard("{Control>}{End}{/Control}");
      expect(trigger("Shipping")).toHaveFocus();
    });

    it("moves between its own triggers only, not those of a nested accordion", async () => {
      const user = userEvent.setup();
      render(
        <AccordionRoot defaultValue={["a"]}>
          <AccordionItem value="a">
            <AccordionHeader>
              <AccordionTrigger>Outer a</AccordionTrigger>
            </AccordionHeader>
            <AccordionContent>
              <AccordionRoot defaultValue={["x"]}>
                {["x", "y"].map((value) => (
                  <AccordionItem key={value} value={value}>
                    <AccordionHeader>
                      <AccordionTrigger>Inner {value}</AccordionTrigger>
                    </AccordionHeader>
                    <AccordionContent>{value} content</AccordionContent>
                  </AccordionItem>
                ))}
              </AccordionRoot>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="b">
            <AccordionHeader>
              <AccordionTrigger>Outer b</AccordionTrigger>
            </AccordionHeader>
            <AccordionContent>b content</AccordionContent>
          </AccordionItem>
        </AccordionRoot>,
      );
      act(() => trigger("Outer a").focus());
      await user.keyboard("{ArrowDown}");
      expect(trigger("Outer b")).toHaveFocus();
      await user.keyboard("{ArrowDown}");
      expect(trigger("Outer a")).toHaveFocus();
      act(() => trigger("Inner x").focus());
      await user.keyboard("{ArrowDown}");
      expect(trigger("Inner y")).toHaveFocus();
      await user.keyboard("{ArrowDown}");
      expect(trigger("Inner x")).toHaveFocus();
    });
  });

  it("keeps nested accordions independent", async () => {
    const user = userEvent.setup();
    render(
      <AccordionRoot>
        <AccordionItem value="outer">
          <AccordionHeader>
            <AccordionTrigger>Outer</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent>
            <AccordionRoot>
              <AccordionItem value="inner">
                <AccordionHeader>
                  <AccordionTrigger>Inner</AccordionTrigger>
                </AccordionHeader>
                <AccordionContent>Inner panel</AccordionContent>
              </AccordionItem>
            </AccordionRoot>
          </AccordionContent>
        </AccordionItem>
      </AccordionRoot>,
    );
    await user.click(trigger("Outer"));
    expect(screen.queryByText("Inner panel")).toBeNull();
    await user.click(trigger("Inner"));
    expect(screen.getByText("Inner panel")).toBeInTheDocument();
    expect(trigger("Outer")).toHaveAttribute("aria-expanded", "true");
    await user.click(trigger("Inner"));
    expect(screen.queryByText("Inner panel")).toBeNull();
    expect(trigger("Outer")).toHaveAttribute("aria-expanded", "true");
  });

  describe("presence", () => {
    it("unmounts a content while its item is closed", async () => {
      const user = userEvent.setup();
      render(<Example />);
      expect(regions()).toHaveLength(0);
      await user.click(trigger("Shipping"));
      expect(screen.getByText("Shipping content")).toBeInTheDocument();
      await user.click(trigger("Returns"));
      expect(screen.queryByText("Shipping content")).toBeNull();
      expect(screen.getByText("Returns content")).toBeInTheDocument();
    });

    it("keeps a content mounted until its exit animation finishes", async () => {
      const user = userEvent.setup();
      const exit = stubExitAnimation();
      render(<Example defaultValue={["shipping"]} />);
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
      render(<Example forceMountContent />);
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

    it("references a force-mounted content from its trigger while it is hidden", () => {
      render(<Example forceMountContent />);
      expect(trigger("Shipping")).toHaveAttribute("aria-controls", part("content").id);
      expect(part("content")).toHaveAttribute("aria-labelledby", trigger("Shipping").id);
    });

    it("does not hide a content without forceMount while it exits", async () => {
      const user = userEvent.setup();
      stubExitAnimation();
      render(<Example defaultValue={["shipping"]} />);
      await user.click(trigger("Shipping"));
      expect(region("Shipping")).not.toHaveAttribute("hidden");
    });
  });

  describe("content size", () => {
    it("writes the natural size as CSS variables under the accordion's names", async () => {
      const user = userEvent.setup();
      stubSize({ height: 120, width: 300 });
      render(<Example />);
      await user.click(trigger("Shipping"));
      expect(region("Shipping").style.getPropertyValue(HEIGHT)).toBe("120px");
      expect(region("Shipping").style.getPropertyValue(WIDTH)).toBe("300px");
      expect(region("Shipping").style.getPropertyValue("--kimak-collapsible-content-height")).toBe(
        "",
      );
    });

    it("writes the variables to a content that starts open", () => {
      stubSize({ height: 120, width: 300 });
      render(<Example defaultValue={["shipping"]} />);
      expect(region("Shipping").style.getPropertyValue(HEIGHT)).toBe("120px");
    });

    it("keeps the variables while the content animates out", async () => {
      const user = userEvent.setup();
      stubSize({ height: 120, width: 300 });
      const exit = stubExitAnimation();
      render(<Example defaultValue={["shipping"]} />);
      await user.click(trigger("Shipping"));
      expect(part("content")).toHaveAttribute("data-state", "closed");
      expect(part("content").style.getPropertyValue(HEIGHT)).toBe("120px");
      exit.finish();
      await waitFor(() => expect(regions()).toHaveLength(0));
    });

    it("measures the content that forceMount keeps in the DOM", async () => {
      const user = userEvent.setup();
      stubSize({ height: 90, width: 200 });
      render(<Example forceMountContent />);
      expect(part("content").style.getPropertyValue(HEIGHT)).toBe("90px");
      await user.click(trigger("Shipping"));
      expect(part("content").style.getPropertyValue(HEIGHT)).toBe("90px");
    });

    it("does not play the opening animation of a content that is open on the first render", () => {
      render(<Example defaultValue={["shipping"]} />);
      expect(region("Shipping").style.getPropertyValue("animation-name")).toBe("none");
    });

    it("keeps suppressing the opening animation under StrictMode", () => {
      render(
        <StrictMode>
          <Example defaultValue={["shipping"]} />
        </StrictMode>,
      );
      expect(region("Shipping").style.getPropertyValue("animation-name")).toBe("none");
    });

    it("plays the opening animation of a content opened later", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await user.click(trigger("Shipping"));
      expect(region("Shipping").style.getPropertyValue("animation-name")).toBe("");
    });

    it("lets the first close of a content that started open animate", async () => {
      const user = userEvent.setup();
      stubExitAnimation();
      render(<Example defaultValue={["shipping"]} />);
      await user.click(trigger("Shipping"));
      await waitFor(() =>
        expect(part("content").style.getPropertyValue("animation-name")).toBe(""),
      );
    });

    it("plays the opening animation when a content that started open opens again", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue={["shipping"]} />);
      await user.click(trigger("Shipping"));
      expect(regions()).toHaveLength(0);
      await user.click(trigger("Shipping"));
      expect(region("Shipping").style.getPropertyValue("animation-name")).toBe("");
    });

    it("removes the variables when the content unmounts", async () => {
      const user = userEvent.setup();
      stubSize({ height: 120, width: 300 });
      render(<Example defaultValue={["shipping"]} />);
      const open = region("Shipping");
      await user.click(trigger("Shipping"));
      expect(open.style.getPropertyValue(HEIGHT)).toBe("");
    });
  });

  describe("items added and removed at runtime", () => {
    it("drops the reference to a trigger that was removed", async () => {
      const user = userEvent.setup();
      function Removable() {
        const [showTrigger, setShowTrigger] = useState(true);
        return (
          <>
            <button type="button" onClick={() => setShowTrigger(false)}>
              Remove
            </button>
            <AccordionRoot defaultValue={["a"]}>
              <AccordionItem value="a">
                {showTrigger ? (
                  <AccordionHeader>
                    <AccordionTrigger>A</AccordionTrigger>
                  </AccordionHeader>
                ) : null}
                <AccordionContent>Panel a</AccordionContent>
              </AccordionItem>
            </AccordionRoot>
          </>
        );
      }
      render(<Removable />);
      expect(screen.getByText("Panel a")).toHaveAttribute("aria-labelledby");
      await user.click(screen.getByRole("button", { name: "Remove" }));
      await act(async () => {});
      expect(screen.queryByRole("button", { name: "A" })).toBeNull();
      expect(screen.getByText("Panel a")).not.toHaveAttribute("aria-labelledby");
    });

    it("keeps the other items working when an open item is removed", async () => {
      const user = userEvent.setup();
      function Removable() {
        const [values, setValues] = useState(["a", "b", "c"]);
        return (
          <>
            <button type="button" onClick={() => setValues((all) => all.filter((v) => v !== "b"))}>
              Remove b
            </button>
            <AccordionRoot defaultValue={["b"]}>
              {values.map((value) => (
                <AccordionItem key={value} value={value}>
                  <AccordionHeader>
                    <AccordionTrigger>{value}</AccordionTrigger>
                  </AccordionHeader>
                  <AccordionContent>{value} panel</AccordionContent>
                </AccordionItem>
              ))}
            </AccordionRoot>
          </>
        );
      }
      render(<Removable />);
      expect(screen.getByText("b panel")).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Remove b" }));
      await act(async () => {});
      expect(screen.queryByText("b panel")).toBeNull();
      act(() => trigger("a").focus());
      await user.keyboard("{ArrowDown}");
      expect(trigger("c")).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(screen.getByText("c panel")).toBeInTheDocument();
      expect(trigger("c")).toHaveAttribute("aria-controls", region("c").id);
    });

    it("opens an item added later when its value is already in the value", async () => {
      const user = userEvent.setup();
      function Growing() {
        const [values, setValues] = useState(["a"]);
        return (
          <>
            <button type="button" onClick={() => setValues(["a", "b"])}>
              Add b
            </button>
            <AccordionRoot defaultValue={["b"]}>
              {values.map((value) => (
                <AccordionItem key={value} value={value}>
                  <AccordionHeader>
                    <AccordionTrigger>{value}</AccordionTrigger>
                  </AccordionHeader>
                  <AccordionContent>{value} panel</AccordionContent>
                </AccordionItem>
              ))}
            </AccordionRoot>
          </>
        );
      }
      render(<Growing />);
      expect(screen.queryByText("b panel")).toBeNull();
      await user.click(screen.getByRole("button", { name: "Add b" }));
      expect(screen.getByText("b panel")).toBeInTheDocument();
      expect(trigger("b")).toHaveAttribute("aria-expanded", "true");
    });
  });

  it("re-renders only the parts of the items whose state changed", async () => {
    const user = userEvent.setup();
    const commits: string[] = [];
    const onRender = (id: string) => commits.push(id);
    render(
      <AccordionRoot defaultValue={["a"]}>
        {["a", "b", "c", "d"].map((value) => (
          <Profiler key={value} id={`item:${value}`} onRender={onRender}>
            <AccordionItem value={value}>
              <Profiler id={`header:${value}`} onRender={onRender}>
                <AccordionHeader>
                  <Profiler id={`trigger:${value}`} onRender={onRender}>
                    <AccordionTrigger>{value}</AccordionTrigger>
                  </Profiler>
                </AccordionHeader>
              </Profiler>
              <Profiler id={`content:${value}`} onRender={onRender}>
                <AccordionContent>
                  <Profiler id={`body:${value}`} onRender={onRender}>
                    <AccordionBody>{value} panel</AccordionBody>
                  </Profiler>
                </AccordionContent>
              </Profiler>
            </AccordionItem>
          </Profiler>
        ))}
      </AccordionRoot>,
    );
    await act(async () => {});
    const rendered = () => [...new Set(commits)].sort();

    // Moving focus changes no state: nothing renders, because there is no focus state.
    commits.length = 0;
    act(() => trigger("b").focus());
    await user.keyboard("{ArrowDown}");
    expect(trigger("c")).toHaveFocus();
    expect(rendered()).toEqual([]);

    // Opening c closes a: the parts of those two items render, b and d do not.
    commits.length = 0;
    await user.keyboard("{Enter}");
    await act(async () => {});
    const involved = ["a", "c"].flatMap((value) => [
      `content:${value}`,
      `header:${value}`,
      `item:${value}`,
      `trigger:${value}`,
    ]);
    expect(rendered().filter((id) => !id.startsWith("body:"))).toEqual(involved.sort());
    expect(rendered().some((id) => id.endsWith(":b") || id.endsWith(":d"))).toBe(false);
  });

  it("re-renders only the toggled item in multiple mode", async () => {
    const user = userEvent.setup();
    const commits: string[] = [];
    const onRender = (id: string) => commits.push(id);
    render(
      <AccordionRoot multiple defaultValue={["a"]}>
        {["a", "b", "c"].map((value) => (
          <Profiler key={value} id={`item:${value}`} onRender={onRender}>
            <AccordionItem value={value}>
              <AccordionHeader>
                <AccordionTrigger>{value}</AccordionTrigger>
              </AccordionHeader>
              <AccordionContent>{value} panel</AccordionContent>
            </AccordionItem>
          </Profiler>
        ))}
      </AccordionRoot>,
    );
    await act(async () => {});
    commits.length = 0;
    await user.click(trigger("b"));
    await act(async () => {});
    expect([...new Set(commits)]).toEqual(["item:b"]);
  });

  it("re-renders useAccordion consumers when the value changes", async () => {
    const user = userEvent.setup();
    function Summary() {
      return <output>{useAccordion().value.join(",") || "none"}</output>;
    }
    render(
      <AccordionRoot>
        <AccordionItem value="a">
          <AccordionHeader>
            <AccordionTrigger>A</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent>Panel</AccordionContent>
        </AccordionItem>
        <Summary />
      </AccordionRoot>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("none");
    await user.click(trigger("A"));
    expect(screen.getByRole("status")).toHaveTextContent("a");
  });

  it("composes every part onto other elements with render", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <AccordionRoot defaultValue={["a"]} render={<section />}>
        <AccordionItem value="a" render={<article />}>
          <AccordionHeader render={<h2 />}>
            <AccordionTrigger render={(props) => <button {...props} data-custom="" />}>
              A
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionContent render={<aside />}>
            <AccordionBody render={<p />}>Panel</AccordionBody>
          </AccordionContent>
        </AccordionItem>
      </AccordionRoot>,
    );
    expect(container.querySelector('[data-slot="root"]')?.tagName).toBe("SECTION");
    expect(container.querySelector('[data-slot="item"]')?.tagName).toBe("ARTICLE");
    expect(container.querySelector('[data-slot="header"]')?.tagName).toBe("H2");
    expect(screen.getByRole("heading", { level: 2, name: "A" })).toBeInTheDocument();
    expect(trigger("A")).toHaveAttribute("data-custom", "");
    expect(trigger("A")).toHaveAttribute("aria-expanded", "true");
    expect(region("A").tagName).toBe("ASIDE");
    expect(region("A")).toHaveAttribute("role", "region");
    expect(container.querySelector('[data-slot="body"]')?.tagName).toBe("P");
    await user.click(trigger("A"));
    expect(trigger("A")).toHaveAttribute("aria-expanded", "false");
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
    const onClick = vi.fn();
    const { container } = render(
      <AccordionRoot defaultValue={["a"]} ref={refs.root} className="root">
        <AccordionItem value="a" ref={refs.item} className="item">
          <AccordionHeader ref={refs.header} className="header">
            <AccordionTrigger ref={refs.trigger} className="trigger" onClick={onClick}>
              A
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionContent ref={refs.content} className="content">
            <AccordionBody ref={refs.body} className="body">
              Panel
            </AccordionBody>
          </AccordionContent>
        </AccordionItem>
      </AccordionRoot>,
    );
    for (const slot of Object.keys(refs) as (keyof typeof refs)[]) {
      const node = container.querySelector(`[data-slot="${slot}"]`);
      expect(node).toHaveClass(slot);
      expect(refs[slot]).toHaveBeenCalledWith(node);
    }
    await user.click(trigger("A"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not re-attach part refs when the accordion re-renders", async () => {
    const user = userEvent.setup();
    const triggerRef = vi.fn();
    const contentRef = vi.fn();
    function Counter() {
      const [count, setCount] = useState(0);
      return (
        <AccordionRoot defaultValue={["a"]}>
          <AccordionItem value="a">
            <AccordionHeader>
              <AccordionTrigger ref={triggerRef}>A</AccordionTrigger>
            </AccordionHeader>
            <AccordionContent ref={contentRef}>
              <button type="button" onClick={() => setCount((current) => current + 1)}>
                Count {count}
              </button>
            </AccordionContent>
          </AccordionItem>
        </AccordionRoot>
      );
    }
    render(<Counter />);
    await user.click(screen.getByRole("button", { name: "Count 0" }));
    await user.click(screen.getByRole("button", { name: "Count 1" }));
    expect(triggerRef.mock.calls).toEqual([[trigger("A")]]);
    expect(contentRef.mock.calls).toEqual([[region("A")]]);
  });

  it("has no axe violations open and closed, disabled, horizontal, and with forceMount", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <>
        <Example />
        <Example multiple defaultValue={["shipping", "returns"]} disabledItems={["support"]} />
        <Example orientation="horizontal" disabled />
        <Example forceMountContent />
      </>,
    );
    await expectNoAxeViolations(container);
    await user.click(screen.getAllByRole("button", { name: "Support" })[0]!);
    await waitFor(() =>
      expect(screen.getAllByRole("region")[0]).toHaveAttribute("aria-labelledby"),
    );
    await expectNoAxeViolations(container);
  });
});
