import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type ComponentProps } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { selectAnatomy, selectSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { Example, fruitItems, hiddenInput, trigger } from "./__fixtures__/example.js";
import { stubExitAnimation } from "./__fixtures__/exit-animation.js";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPortal,
  SelectPositioner,
  SelectRoot,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  useSelect,
} from "./index.js";

const item = (name: string) => screen.getByRole("option", { name });
const listbox = () => screen.queryByRole("listbox");
const value = () =>
  document.querySelector<HTMLElement>('[data-scope="select"][data-slot="value"]')!;
const focusTrigger = () => act(() => trigger().focus());
/** The data attribute or ARIA names of an element that start with `prefix`. */
const attributesOf = (element: Element, prefix: string) =>
  element
    .getAttributeNames()
    .filter((name) => name.startsWith(prefix) && name !== "data-scope" && name !== "data-slot");

describe("Select", () => {
  afterEach(() => {
    delete (Element.prototype as Partial<Element>).getAnimations;
  });

  describe("composition", () => {
    it("exposes each part as a flat export and a namespace member", () => {
      expect(Select).toEqual({
        Root: SelectRoot,
        Trigger: SelectTrigger,
        Value: SelectValue,
        Icon: SelectIcon,
        Portal: SelectPortal,
        Positioner: SelectPositioner,
        Content: SelectContent,
        Item: SelectItem,
        ItemText: SelectItemText,
        ItemIndicator: SelectItemIndicator,
        Group: SelectGroup,
        Label: SelectLabel,
        Separator: SelectSeparator,
      });
    });

    it.each([
      ["SelectTrigger", <SelectTrigger key="a" aria-label="Fruit" />],
      ["SelectValue", <SelectValue key="a" />],
      ["SelectPositioner", <SelectPositioner key="a" />],
      ["SelectContent", <SelectContent key="a" />],
      ["SelectItem", <SelectItem key="a" value="apple" />],
      ["SelectGroup", <SelectGroup key="a" />],
      ["SelectLabel", <SelectLabel key="a">Group</SelectLabel>],
      ["SelectSeparator", <SelectSeparator key="a" />],
    ])("throws when %s is used outside its root", (_name, element) => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      expect(() => render(element)).toThrow("[kimak] Select parts must be wrapped in SelectRoot");
      vi.restoreAllMocks();
    });

    it("throws when an item text or an indicator is used outside an item", () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      expect(() =>
        render(
          <SelectRoot>
            <SelectItemText>Apple</SelectItemText>
          </SelectRoot>,
        ),
      ).toThrow("[kimak] SelectItemText must be wrapped in SelectItem");
      expect(() =>
        render(
          <SelectRoot>
            <SelectItemIndicator />
          </SelectRoot>,
        ),
      ).toThrow("[kimak] SelectItemIndicator must be wrapped in SelectItem");
      vi.restoreAllMocks();
    });

    it("renders the root without an element, the trigger and its hidden input as siblings", () => {
      const { container } = render(<Example />);
      const children = [...container.children].map((child) => child.tagName);
      expect(children).toEqual(["LABEL", "BUTTON", "INPUT", "BUTTON"]);
      expect(trigger().nextElementSibling).toBe(hiddenInput());
      expect(trigger().contains(hiddenInput())).toBe(false);
      expect(hiddenInput()).not.toHaveAttribute("id");
    });

    it("does not mount the list while closed", () => {
      render(<Example />);
      expect(listbox()).toBeNull();
      expect(document.querySelector('[data-slot="positioner"]')).toBeNull();
      expect(trigger()).toHaveAttribute("aria-expanded", "false");
      expect(trigger()).not.toHaveAttribute("aria-controls");
    });

    it("renders the trigger on the server with the label from items and the hidden value", () => {
      const html = renderToString(<Example id="fruit" defaultValue="cherry" items={fruitItems} />);
      expect(html).toContain('id="fruit"');
      expect(html).toContain('role="combobox"');
      expect(html).toContain("Cherry");
      expect(html).toMatch(/<input[^>]*value="cherry"/);
      expect(html).toContain('aria-expanded="false"');
      expect(html).not.toContain('role="listbox"');
      // An open list is portalled, and a portal renders nothing on the server.
      const open = renderToString(<Example id="fruit" defaultOpen />);
      expect(open).not.toContain('role="listbox"');
      expect(open).toContain('aria-expanded="true"');
    });

    it("has no axe violations closed, with the trigger named by a label", async () => {
      const { container } = render(<Example />);
      expect(screen.getByRole("combobox", { name: "Fruit" })).toBe(trigger());
      await expectNoAxeViolations(container);
    });

    it("has no axe violations open", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="cherry" items={fruitItems} />);
      await user.click(trigger());
      expect(screen.getByRole("listbox", { name: "Fruit" })).toBeInTheDocument();
      await expectNoAxeViolations(document.body);
    });

    it("exposes the open state and the value through useSelect", async () => {
      const user = userEvent.setup();
      function Status() {
        const { open, value: current, valueLabel, highlightedValue } = useSelect();
        return (
          <output>{`${open ? "open" : "closed"}:${current || "none"}:${valueLabel ?? "-"}:${highlightedValue ?? "none"}`}</output>
        );
      }
      render(
        <SelectRoot id="fruit" items={fruitItems}>
          <SelectTrigger aria-label="Fruit">
            <SelectValue />
          </SelectTrigger>
          <Status />
          <SelectPortal>
            <SelectPositioner>
              <SelectContent>
                <SelectItem value="apple">
                  <SelectItemText>Apple</SelectItemText>
                </SelectItem>
                <SelectItem value="cherry">
                  <SelectItemText>Cherry</SelectItemText>
                </SelectItem>
              </SelectContent>
            </SelectPositioner>
          </SelectPortal>
        </SelectRoot>,
      );
      const status = () => screen.getByRole("status", { hidden: true });
      expect(status()).toHaveTextContent("closed:none:-:none");
      await user.click(trigger());
      expect(status()).toHaveTextContent("open:none:-:none");
      await user.keyboard("{ArrowDown}");
      expect(status()).toHaveTextContent("open:none:-:apple");
      await user.keyboard("{ArrowDown}{Enter}");
      expect(status()).toHaveTextContent("closed:cherry:Cherry:none");
    });
  });

  describe("ARIA and data attributes", () => {
    /** Checks one rendered part against its spec contract and returns it. */
    function expectMatchesSpec(slot: (typeof selectAnatomy.parts)[number], index = 0) {
      const part = selectSpec.parts[slot] as {
        role?: string;
        dataAttrs: readonly string[];
        dataStates?: readonly string[];
        ariaAttrs?: readonly string[];
      };
      const element = document.querySelectorAll(`[data-slot="${slot}"]`)[index];
      expect(element, slot).toBeTruthy();
      expect(element, slot).toHaveAttribute("data-scope", "select");
      if (part.role) expect(element, slot).toHaveAttribute("role", part.role);
      else expect(element, slot).not.toHaveAttribute("role");
      for (const name of attributesOf(element!, "data-")) {
        expect(part.dataAttrs, `${slot} emits ${name}`).toContain(name);
      }
      for (const name of attributesOf(element!, "aria-")) {
        expect(part.ariaAttrs ?? [], `${slot} emits ${name}`).toContain(name);
      }
      const state = element!.getAttribute("data-state");
      if (state !== null) expect(part.dataStates, `${slot} state ${state}`).toContain(state);
      return element!;
    }

    it("emits only what the spec lists on every part while the list is closed", () => {
      render(<Example forceMount />);
      // Nothing is selected, so no item has an indicator yet (the open test covers it).
      for (const slot of selectAnatomy.parts) {
        if (slot !== "item-indicator") expectMatchesSpec(slot);
      }
      const triggerElement = expectMatchesSpec("trigger");
      expect(triggerElement).toHaveAttribute("data-state", "closed");
      expect(triggerElement).toHaveAttribute("data-placeholder", "");
      expect(triggerElement).toHaveAttribute("aria-haspopup", "listbox");
      expect(triggerElement).toHaveAttribute("aria-expanded", "false");
      expect(triggerElement).toHaveAttribute("type", "button");
      expect(expectMatchesSpec("value")).toHaveAttribute("data-placeholder", "");
      expect(expectMatchesSpec("positioner")).toHaveAttribute("data-state", "closed");
      expect(expectMatchesSpec("content")).toHaveAttribute("data-state", "closed");
    });

    it("emits only what the spec lists on every part while the list is open", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="cherry" items={fruitItems} />);
      await user.click(trigger());
      for (const slot of selectAnatomy.parts) expectMatchesSpec(slot);
      const content = expectMatchesSpec("content");
      expect(content).toHaveAttribute("data-state", "open");
      expect(content).toHaveAttribute("data-side", "bottom");
      expect(content).toHaveAttribute("data-align", "start");
      expect(content).toHaveAttribute("tabindex", "-1");
      expect(content).toHaveAttribute("aria-labelledby", trigger().id);
      const triggerElement = expectMatchesSpec("trigger");
      expect(triggerElement).toHaveAttribute("aria-expanded", "true");
      expect(triggerElement).toHaveAttribute("aria-controls", content.id);
      expect(triggerElement).toHaveAttribute("data-state", "open");
      expect(triggerElement).not.toHaveAttribute("data-placeholder");
      expect(expectMatchesSpec("value")).not.toHaveAttribute("data-placeholder");
      expect((expectMatchesSpec("positioner") as HTMLElement).style.position).toBe("fixed");
    });

    it("portals the list into the body, out of the container", async () => {
      const user = userEvent.setup();
      const { container } = render(<Example />);
      await user.click(trigger());
      const content = screen.getByRole("listbox");
      expect(container.contains(content)).toBe(false);
      expect(content.parentElement).toHaveAttribute("data-slot", "positioner");
      expect(content.parentElement?.parentElement).toBe(document.body);
    });

    it("gives the options their role, state, value, and aria-selected", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="cherry" />);
      await user.click(trigger());
      const cherry = item("Cherry");
      expect(cherry).toHaveAttribute("aria-selected", "true");
      expect(cherry).toHaveAttribute("data-state", "checked");
      expect(cherry).toHaveAttribute("data-value", "cherry");
      expect(cherry).toHaveAttribute("tabindex", "-1");
      expect(item("Apple")).toHaveAttribute("aria-selected", "false");
      expect(item("Apple")).toHaveAttribute("data-state", "unchecked");
      const banana = item("Banana");
      expect(banana).toHaveAttribute("aria-disabled", "true");
      expect(banana).toHaveAttribute("data-disabled", "");
      expect(banana).not.toHaveAttribute("tabindex");
    });

    it("renders the indicator only inside the selected item, hidden from assistive technology", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="cherry" />);
      await user.click(trigger());
      const indicators = document.querySelectorAll('[data-slot="item-indicator"]');
      expect(indicators).toHaveLength(1);
      expect(item("Cherry").contains(indicators[0]!)).toBe(true);
      expect(indicators[0]).toHaveAttribute("aria-hidden", "true");
      expect(indicators[0]).toHaveAttribute("data-state", "checked");
    });

    it("keeps every indicator mounted with forceMount", async () => {
      const user = userEvent.setup();
      render(
        <SelectRoot id="fruit" defaultOpen defaultValue="apple">
          <SelectTrigger aria-label="Fruit" />
          <SelectPortal>
            <SelectPositioner>
              <SelectContent>
                <SelectItem value="apple">
                  <SelectItemText>Apple</SelectItemText>
                  <SelectItemIndicator forceMount />
                </SelectItem>
                <SelectItem value="plum">
                  <SelectItemText>Plum</SelectItemText>
                  <SelectItemIndicator forceMount />
                </SelectItem>
              </SelectContent>
            </SelectPositioner>
          </SelectPortal>
        </SelectRoot>,
      );
      const states = () =>
        [...document.querySelectorAll('[data-slot="item-indicator"]')].map((element) =>
          element.getAttribute("data-state"),
        );
      expect(states()).toEqual(["checked", "unchecked"]);
      await user.click(item("Plum"));
      expect(states()).toEqual([]);
    });

    it("labels a group with its label and hides the separator from assistive technology", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await user.click(trigger());
      const group = screen.getByRole("group", { name: "Berries" });
      const label = screen.getByText("Berries");
      expect(group).toHaveAttribute("aria-labelledby", label.id);
      expect(group.contains(item("Blueberry"))).toBe(true);
      expect(group.contains(item("Plum"))).toBe(false);
      expect(label).toHaveAttribute("data-slot", "label");
      expect(label).not.toHaveAttribute("role");
      const separator = document.querySelector('[data-slot="separator"]');
      expect(separator).toHaveAttribute("aria-hidden", "true");
      expect(separator).not.toHaveAttribute("role");
    });

    it("renders the icon slot hidden from assistive technology, empty by default", () => {
      render(<Example />);
      const icon = document.querySelector('[data-scope="select"][data-slot="icon"]');
      expect(icon).toHaveAttribute("aria-hidden", "true");
      expect(icon?.tagName).toBe("SPAN");
      expect(icon).toBeEmptyDOMElement();
      expect(trigger().contains(icon)).toBe(true);
    });

    it("marks an invalid, required, and read-only select on the trigger", () => {
      render(<Example invalid required readOnly />);
      expect(trigger()).toHaveAttribute("aria-invalid", "true");
      expect(trigger()).toHaveAttribute("aria-required", "true");
      expect(trigger()).toHaveAttribute("aria-readonly", "true");
      for (const name of ["data-invalid", "data-required", "data-readonly"]) {
        expect(trigger()).toHaveAttribute(name, "");
      }
    });
  });

  describe("ids", () => {
    it("gives the trigger the id and derives the other ids from it", async () => {
      const user = userEvent.setup();
      render(<Example id="country" defaultValue="cherry" />);
      // The label points at the id, so it names the trigger while the page is not inert.
      expect(screen.getByRole("combobox", { name: "Fruit" })).toBe(trigger());
      await user.click(trigger());
      expect(trigger()).toHaveAttribute("id", "country");
      expect(screen.getByRole("listbox")).toHaveAttribute("id", "country:content");
      expect(trigger()).toHaveAttribute("aria-controls", "country:content");
      expect(document.querySelector('[data-slot="positioner"]')).toHaveAttribute(
        "id",
        "country:positioner",
      );
      expect(value()).toHaveAttribute("id", "country:value");
    });

    it("derives the id of an item and of its text from the id and the value", async () => {
      const user = userEvent.setup();
      render(<Example id="country" />);
      await user.click(trigger());
      expect(item("Apple")).toHaveAttribute("id", "country:item:apple");
      expect(document.querySelector('[data-slot="item-text"]')).toHaveAttribute(
        "id",
        "country:item-text:apple",
      );
    });

    it("lets ids override the id of a part", async () => {
      const user = userEvent.setup();
      render(<Example id="country" ids={{ content: "country-list", trigger: "country-button" }} />);
      await user.click(trigger());
      expect(trigger()).toHaveAttribute("id", "country-button");
      expect(trigger()).toHaveAttribute("aria-controls", "country-list");
      expect(screen.getByRole("listbox")).toHaveAttribute("id", "country-list");
    });

    it("generates a stable id for the trigger when none is given, and the label can point at it", () => {
      render(
        <>
          <label htmlFor="">unused</label>
          <SelectRoot>
            <SelectTrigger aria-label="Fruit" />
          </SelectRoot>
        </>,
      );
      expect(trigger().id).not.toBe("");
    });
  });

  describe("open state", () => {
    it("starts open with defaultOpen", () => {
      render(<Example defaultOpen />);
      expect(listbox()).not.toBeNull();
      expect(trigger()).toHaveAttribute("aria-expanded", "true");
    });

    it("opens and closes uncontrolled and reports onOpenChange once per change", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(<Example onOpenChange={onOpenChange} />);
      await user.click(trigger());
      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
      await user.keyboard("{Escape}");
      expect(onOpenChange).toHaveBeenCalledTimes(2);
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
    });

    it("closes on a second click of the trigger when the page is not modal", async () => {
      const user = userEvent.setup();
      render(<Example modal={false} />);
      await user.click(trigger());
      expect(listbox()).not.toBeNull();
      await user.click(trigger());
      expect(listbox()).toBeNull();
    });

    it("follows the controlled open prop", async () => {
      const user = userEvent.setup();
      function Controlled() {
        const [open, setOpen] = useState(false);
        return (
          <>
            <Example open={open} onOpenChange={setOpen} />
            <output>{open ? "open" : "closed"}</output>
            <button type="button" onClick={() => setOpen(true)}>
              Open from outside
            </button>
          </>
        );
      }
      render(<Controlled />);
      fireEvent.click(screen.getByRole("button", { name: "Open from outside" }));
      expect(listbox()).not.toBeNull();
      expect(screen.getByRole("status", { hidden: true })).toHaveTextContent("open");
      await user.keyboard("{Escape}");
      expect(listbox()).toBeNull();
      expect(screen.getByRole("status")).toHaveTextContent("closed");
    });

    it("stays open when the controlled parent ignores the request to close", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(<Example open onOpenChange={onOpenChange} />);
      await user.keyboard("{Escape}");
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(listbox()).not.toBeNull();
      expect(item("Apple")).toBeInTheDocument();
    });

    it("keeps the positioner and the content mounted while closed with forceMount", async () => {
      const user = userEvent.setup();
      render(<Example forceMount />);
      const content = document.querySelector('[data-slot="content"]');
      expect(content).toHaveAttribute("data-state", "closed");
      expect(document.querySelector('[data-slot="positioner"]')).toHaveAttribute(
        "data-state",
        "closed",
      );
      expect(trigger()).toHaveAttribute("aria-expanded", "false");
      await user.click(trigger());
      expect(content).toHaveAttribute("data-state", "open");
      await user.keyboard("{Escape}");
      expect(document.querySelector('[data-slot="content"]')).toBe(content);
      expect(content).toHaveAttribute("data-state", "closed");
    });

    it("keeps the content mounted until its exit animation finishes", async () => {
      const user = userEvent.setup();
      const exit = stubExitAnimation();
      const { container } = render(<Example />);
      await user.click(trigger());
      const content = screen.getByRole("listbox");

      await user.keyboard("{Escape}");
      expect(screen.getByRole("listbox")).toBe(content);
      expect(content).toHaveAttribute("data-state", "closed");
      expect(trigger()).toHaveAttribute("aria-expanded", "false");
      // The page is usable again while the exit animation plays.
      expect(trigger()).toHaveFocus();
      expect(container).not.toHaveAttribute("inert");
      expect(document.documentElement.style.overflow).toBe("");

      exit.finish();
      await waitFor(() => expect(listbox()).toBeNull());
    });
  });

  describe("value", () => {
    it("starts with nothing selected and the placeholder shown", () => {
      render(<Example />);
      expect(value()).toHaveTextContent("Pick a fruit");
      expect(trigger()).toHaveAttribute("data-placeholder", "");
      expect(hiddenInput()).toHaveValue("");
    });

    it("selects uncontrolled from defaultValue and reports onValueChange once", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example defaultValue="apple" items={fruitItems} onValueChange={onValueChange} />);
      expect(value()).toHaveTextContent("Apple");
      await user.click(trigger());
      expect(item("Apple")).toHaveAttribute("aria-selected", "true");
      await user.click(item("Plum"));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("plum");
      expect(value()).toHaveTextContent("Plum");
      expect(hiddenInput()).toHaveValue("plum");
      expect(trigger()).not.toHaveAttribute("data-placeholder");
    });

    it("does not report a choice of the value it already has", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example defaultValue="apple" onValueChange={onValueChange} />);
      await user.click(trigger());
      await user.click(item("Apple"));
      expect(onValueChange).not.toHaveBeenCalled();
      expect(listbox()).toBeNull();
    });

    it("follows the controlled value prop and shows the new label at once", async () => {
      const user = userEvent.setup();
      function Controlled() {
        const [current, setCurrent] = useState("apple");
        return (
          <>
            <Example value={current} onValueChange={setCurrent} items={fruitItems} />
            <button type="button" onClick={() => setCurrent("plum")}>
              Plum from outside
            </button>
          </>
        );
      }
      render(<Controlled />);
      await user.click(trigger());
      await user.click(item("Cherry"));
      expect(value()).toHaveTextContent("Cherry");
      expect(hiddenInput()).toHaveValue("cherry");
      await user.click(screen.getByRole("button", { name: "Plum from outside" }));
      expect(value()).toHaveTextContent("Plum");
      expect(hiddenInput()).toHaveValue("plum");
    });

    it("stays unchanged when the controlled parent ignores the change", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example value="apple" onValueChange={onValueChange} items={fruitItems} />);
      await user.click(trigger());
      await user.click(item("Cherry"));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("cherry");
      expect(value()).toHaveTextContent("Apple");
      expect(hiddenInput()).toHaveValue("apple");
      // The list still closes: a choice always ends the interaction.
      expect(listbox()).toBeNull();
    });

    it("selects nothing again when a controlled value is set to the empty string", async () => {
      const { rerender } = render(<Example value="apple" items={fruitItems} />);
      expect(value()).toHaveTextContent("Apple");
      // The root hands a prop change to the machine after the commit.
      await act(async () => rerender(<Example value="" items={fruitItems} />));
      expect(value()).toHaveTextContent("Pick a fruit");
      expect(trigger()).toHaveAttribute("data-placeholder", "");
      expect(hiddenInput()).toHaveValue("");
    });

    it("changes the value through setValue of useSelect, also while read-only", async () => {
      const onValueChange = vi.fn();
      let setValue: (next: string) => void = () => {};
      function Capture() {
        setValue = useSelect().setValue;
        return null;
      }
      render(
        <SelectRoot readOnly items={fruitItems} onValueChange={onValueChange}>
          <SelectTrigger aria-label="Fruit">
            <SelectValue />
          </SelectTrigger>
          <Capture />
        </SelectRoot>,
      );
      act(() => setValue("cherry"));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("cherry");
      expect(value()).toHaveTextContent("Cherry");
      expect(hiddenInput()).toHaveValue("cherry");
    });
  });

  describe("value part", () => {
    it("shows the placeholder while nothing is selected", () => {
      render(<Example />);
      expect(value()).toHaveTextContent("Pick a fruit");
      expect(value()).toHaveAttribute("data-placeholder", "");
    });

    it("renders nothing without a placeholder", () => {
      render(
        <SelectRoot>
          <SelectTrigger aria-label="Fruit">
            <SelectValue />
          </SelectTrigger>
        </SelectRoot>,
      );
      expect(value()).toBeEmptyDOMElement();
    });

    it("shows the label from items before the list was ever opened", () => {
      render(<Example defaultValue="cherry" items={fruitItems} />);
      expect(value()).toHaveTextContent("Cherry");
      expect(listbox()).toBeNull();
    });

    it("shows the raw value until the list has been rendered, then the text of the item", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="cherry" />);
      expect(value()).toHaveTextContent("cherry");
      await user.click(trigger());
      await waitFor(() => expect(value()).toHaveTextContent("Cherry"));
      await user.keyboard("{Escape}");
      expect(listbox()).toBeNull();
      // The label outlives the list.
      expect(value()).toHaveTextContent("Cherry");
    });

    it("shows the text of the item that was chosen once the list is gone", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await user.click(trigger());
      await user.click(item("Blueberry"));
      expect(listbox()).toBeNull();
      expect(value()).toHaveTextContent("Blueberry");
    });

    it("learns the label from a list that stays in the DOM", () => {
      render(<Example defaultValue="plum" forceMount />);
      expect(value()).toHaveTextContent("Plum");
    });

    it("lets its children replace the label and the placeholder", async () => {
      const user = userEvent.setup();
      render(
        <SelectRoot defaultValue="cherry" items={fruitItems}>
          <SelectTrigger aria-label="Fruit">
            <SelectValue>Custom</SelectValue>
          </SelectTrigger>
        </SelectRoot>,
      );
      expect(value()).toHaveTextContent("Custom");
      await user.click(trigger());
      expect(value()).toHaveTextContent("Custom");
    });

    it("falls back to the raw value when the value matches no item", () => {
      render(<Example defaultValue="durian" items={fruitItems} />);
      expect(value()).toHaveTextContent("durian");
    });
  });

  describe("keyboard", () => {
    /**
     * What each row of `selectSpec.keyboard` does, by `${key}:${slot}`. `props` is the setup, the
     * list is opened with a click when the row is on the content (so the selected item, or the
     * content, has focus), and `check` asserts the outcome.
     */
    const outcomes: Record<
      string,
      {
        props?: ComponentProps<typeof Example>;
        /** Keys sent before the key under test, to focus an item. */
        before?: string;
        character?: string;
        check: (onValueChange: ReturnType<typeof vi.fn>) => void;
      }
    > = {
      "Enter:trigger": {
        check: () => {
          expect(listbox()).not.toBeNull();
          expect(item("Apple")).toHaveFocus();
          expect(item("Apple")).toHaveAttribute("data-highlighted", "");
        },
      },
      "Space:trigger": {
        check: () => {
          expect(listbox()).not.toBeNull();
          expect(item("Apple")).toHaveFocus();
        },
      },
      "Arrow Down:trigger": {
        props: { defaultValue: "cherry" },
        check: () => {
          expect(listbox()).not.toBeNull();
          expect(item("Cherry")).toHaveFocus();
        },
      },
      "Arrow Up:trigger": {
        check: () => {
          expect(listbox()).not.toBeNull();
          expect(item("Plum")).toHaveFocus();
        },
      },
      "Character:trigger": {
        character: "c",
        check: (onValueChange) => {
          expect(onValueChange).toHaveBeenCalledExactlyOnceWith("cherry");
          expect(listbox()).toBeNull();
          expect(value()).toHaveTextContent("Cherry");
          expect(trigger()).toHaveFocus();
        },
      },
      "Arrow Down:content": {
        check: () => expect(item("Apple")).toHaveFocus(),
      },
      "Arrow Up:content": {
        check: () => expect(item("Plum")).toHaveFocus(),
      },
      "Home:content": {
        props: { defaultValue: "cherry" },
        check: () => expect(item("Apple")).toHaveFocus(),
      },
      "End:content": {
        props: { defaultValue: "cherry" },
        check: () => expect(item("Plum")).toHaveFocus(),
      },
      "Enter:content": {
        before: "{ArrowDown}",
        check: (onValueChange) => {
          expect(onValueChange).toHaveBeenCalledExactlyOnceWith("apple");
          expect(listbox()).toBeNull();
          expect(value()).toHaveTextContent("Apple");
        },
      },
      "Space:content": {
        before: "{ArrowDown}{ArrowDown}",
        check: (onValueChange) => {
          expect(onValueChange).toHaveBeenCalledExactlyOnceWith("cherry");
          expect(listbox()).toBeNull();
          expect(value()).toHaveTextContent("Cherry");
        },
      },
      "Escape:content": {
        props: { defaultValue: "apple" },
        check: (onValueChange) => {
          expect(listbox()).toBeNull();
          expect(onValueChange).not.toHaveBeenCalled();
          expect(value()).toHaveTextContent("Apple");
          expect(trigger()).toHaveFocus();
        },
      },
      "Tab:content": {
        props: { defaultValue: "apple" },
        check: (onValueChange) => {
          expect(listbox()).toBeNull();
          expect(onValueChange).not.toHaveBeenCalled();
          expect(trigger()).toHaveFocus();
        },
      },
      "Shift + Tab:content": {
        props: { defaultValue: "apple" },
        check: (onValueChange) => {
          expect(listbox()).toBeNull();
          expect(onValueChange).not.toHaveBeenCalled();
          expect(trigger()).toHaveFocus();
        },
      },
      "Character:content": {
        props: { defaultValue: "apple" },
        character: "p",
        check: () => expect(item("Plum")).toHaveFocus(),
      },
    };

    it("has an outcome for every row of the spec keyboard table", () => {
      const rows = selectSpec.keyboard.map((binding) => `${binding.key}:${binding.slot}`);
      expect(Object.keys(outcomes).sort()).toEqual([...rows].sort());
    });

    it.each(selectSpec.keyboard)("$key on $slot: $then", async (binding) => {
      const outcome = outcomes[`${binding.key}:${binding.slot}`]!;
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example items={fruitItems} onValueChange={onValueChange} {...outcome.props} />);
      if (binding.slot === "trigger") {
        focusTrigger();
      } else {
        // A click opens the list and puts focus on the selected item, else on the content.
        await user.click(trigger());
        expect(listbox()).not.toBeNull();
        if (outcome.before) await user.keyboard(outcome.before);
      }
      await press(user, binding, { character: outcome.character ?? "a" });
      outcome.check(onValueChange);
    });

    it("selects the focused item with Enter and closes the list", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example onValueChange={onValueChange} />);
      focusTrigger();
      await user.keyboard("{Enter}");
      await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("blueberry");
      expect(listbox()).toBeNull();
      expect(trigger()).toHaveFocus();
      expect(hiddenInput()).toHaveValue("blueberry");
    });

    it("selects the focused item with Space and closes the list", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example onValueChange={onValueChange} />);
      focusTrigger();
      await user.keyboard("{ArrowDown}{ArrowDown}");
      expect(item("Cherry")).toHaveFocus();
      await user.keyboard(" ");
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("cherry");
      expect(listbox()).toBeNull();
    });

    it("stops at the ends of the list unless loopFocus is set", async () => {
      const user = userEvent.setup();
      const { unmount } = render(<Example defaultValue="plum" />);
      await user.click(trigger());
      await user.keyboard("{ArrowDown}");
      expect(item("Plum")).toHaveFocus();
      unmount();
      render(<Example defaultValue="plum" loopFocus />);
      await user.click(trigger());
      await user.keyboard("{ArrowDown}");
      expect(item("Apple")).toHaveFocus();
    });

    it("skips the disabled item with the arrow keys", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="apple" />);
      await user.click(trigger());
      await user.keyboard("{ArrowDown}");
      expect(item("Cherry")).toHaveFocus();
      await user.keyboard("{ArrowUp}");
      expect(item("Apple")).toHaveFocus();
    });
  });
});
