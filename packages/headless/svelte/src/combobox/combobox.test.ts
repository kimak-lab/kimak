import { comboboxAnatomy, comboboxSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { flushSync } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import CaptureExample from "./__fixtures__/capture-example.svelte";
import ControlledOpenExample from "./__fixtures__/controlled-open-example.svelte";
import ControlledTextExample from "./__fixtures__/controlled-text-example.svelte";
import ControlledValueExample from "./__fixtures__/controlled-value-example.svelte";
import Example from "./__fixtures__/example.svelte";
import { stubExitAnimation } from "./__fixtures__/exit-animation.js";
import { hiddenInput, hiddenInputs, input, settle } from "./__fixtures__/helpers.js";
import HostExample from "./__fixtures__/host-example.svelte";
import IndicatorForceExample from "./__fixtures__/indicator-force-example.svelte";
import KeptOpenExample from "./__fixtures__/kept-open-example.svelte";
import KeptTextExample from "./__fixtures__/kept-text-example.svelte";
import KeptValueExample from "./__fixtures__/kept-value-example.svelte";
import LateItemsExample from "./__fixtures__/late-items-example.svelte";
import LinkExample from "./__fixtures__/link-example.svelte";
import MergeExample from "./__fixtures__/merge-example.svelte";
import Misplaced from "./__fixtures__/misplaced.svelte";
import Orphan from "./__fixtures__/orphan.svelte";
import StatusExample from "./__fixtures__/status-example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";
import UnsetBoundExample from "./__fixtures__/unset-bound-example.svelte";
import {
  Combobox,
  ComboboxClear,
  ComboboxContent,
  ComboboxControl,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxItemText,
  ComboboxLabel,
  ComboboxList,
  ComboboxPortal,
  ComboboxPositioner,
  ComboboxRoot,
  ComboboxSeparator,
  ComboboxTrigger,
} from "./index.js";

const noItems: never[] = [];
const item = (name: string) => screen.getByRole("option", { name });
const listbox = () => screen.queryByRole("listbox");
const part = (slot: string) =>
  document.querySelector<HTMLElement>(`[data-scope="combobox"][data-slot="${slot}"]`)!;
/** Wraps a programmatic focus, or the next Tab reads stale `tabindex` attributes. */
const focusInput = () => flushSync(() => input().focus());
/** The data attribute or ARIA names of an element that start with `prefix`. */
const attributesOf = (element: Element, prefix: string) =>
  element
    .getAttributeNames()
    .filter((name) => name.startsWith(prefix) && name !== "data-scope" && name !== "data-slot");
// Hidden from the accessibility tree while a modal layer is open, like the input.
const status = () => screen.getByRole("status", { hidden: true });

describe("Combobox", () => {
  afterEach(() => {
    delete (Element.prototype as Partial<Element>).getAnimations;
  });

  describe("composition", () => {
    it("exposes each part as a flat export and a namespace member", () => {
      expect(Combobox).toEqual({
        Root: ComboboxRoot,
        Control: ComboboxControl,
        Input: ComboboxInput,
        Trigger: ComboboxTrigger,
        Clear: ComboboxClear,
        Portal: ComboboxPortal,
        Positioner: ComboboxPositioner,
        Content: ComboboxContent,
        List: ComboboxList,
        Item: ComboboxItem,
        ItemText: ComboboxItemText,
        ItemIndicator: ComboboxItemIndicator,
        Empty: ComboboxEmpty,
        Group: ComboboxGroup,
        Label: ComboboxLabel,
        Separator: ComboboxSeparator,
      });
    });

    it.each([
      "ComboboxControl",
      "ComboboxInput",
      "ComboboxTrigger",
      "ComboboxClear",
      "ComboboxPositioner",
      "ComboboxContent",
      "ComboboxList",
      "ComboboxItem",
      "ComboboxEmpty",
      "ComboboxGroup",
      "ComboboxLabel",
      "ComboboxSeparator",
    ])("throws when %s is used outside its root", (name) => {
      expect(() => render(Orphan, { part: name })).toThrow(
        "[kimak] Combobox parts must be wrapped in ComboboxRoot",
      );
    });

    it("throws when an item text or an indicator is used outside an item", () => {
      expect(() => render(Misplaced, { part: "item-text" })).toThrow(
        "[kimak] ComboboxItemText must be wrapped in ComboboxItem",
      );
      expect(() => render(Misplaced, { part: "item-indicator" })).toThrow(
        "[kimak] ComboboxItemIndicator must be wrapped in ComboboxItem",
      );
    });

    it("renders the root without an element, and the input with its hidden input as siblings", () => {
      const { container } = render(Example);
      // Svelte leaves comment anchors between the parts; only elements count.
      const children = [...container.children].map((child) => child.tagName);
      expect(children).toEqual(["LABEL", "DIV", "BUTTON"]);
      const control = part("control");
      expect([...control.children].map((child) => child.getAttribute("data-slot"))).toEqual([
        "input",
        "hiddenInput",
        "trigger",
      ]);
      expect(input().nextElementSibling).toBe(hiddenInput());
      expect(input().contains(hiddenInput())).toBe(false);
      expect(hiddenInput()).not.toHaveAttribute("id");
    });

    it("renders a native text input that the user edits, never with a name of its own", () => {
      render(Example, { name: "fruit" });
      expect(input().tagName).toBe("INPUT");
      expect(input()).toHaveAttribute("type", "text");
      expect(input()).toHaveAttribute("role", "combobox");
      expect(input()).toHaveAttribute("autocomplete", "off");
      expect(input()).toHaveAttribute("autocorrect", "off");
      expect(input()).toHaveAttribute("spellcheck", "false");
      expect(input()).not.toHaveAttribute("name");
      expect(input()).not.toBeRequired();
    });

    it("does not mount the list while closed", () => {
      render(Example);
      expect(listbox()).toBeNull();
      expect(document.querySelector('[data-slot="positioner"]')).toBeNull();
      expect(input()).toHaveAttribute("aria-expanded", "false");
      expect(input()).not.toHaveAttribute("aria-controls");
      expect(input()).not.toHaveAttribute("aria-activedescendant");
    });

    it("has no axe violations closed, with the input named by a label", async () => {
      const { container } = render(Example);
      expect(screen.getByRole("combobox", { name: "Fruit" })).toBe(input());
      await expectNoAxeViolations(container);
    });

    it("has no axe violations closed with a selected value and a clear button", async () => {
      const { container } = render(Example, { defaultValue: ["cherry"] });
      await expectNoAxeViolations(container);
    });

    it("has no axe violations open, with the list named", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: ["cherry"] });
      await user.click(input());
      expect(screen.getByRole("listbox", { name: "Fruits" })).toBeInTheDocument();
      await expectNoAxeViolations(document.body);
    });

    it("has no axe violations open, with groups and a separator", async () => {
      const user = userEvent.setup();
      render(Example, { layout: "elements", multiple: true, defaultValue: ["cherry"] });
      await user.click(input());
      expect(screen.getByRole("group", { name: "Berries" })).toBeInTheDocument();
      await expectNoAxeViolations(document.body);
    });

    it("has no axe violations open with nothing to show", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.type(input(), "zzz");
      await settle();
      expect(part("empty")).toHaveTextContent("No results");
      await expectNoAxeViolations(document.body);
    });

    it("exposes the open state, the text, and the value through useCombobox", async () => {
      const user = userEvent.setup();
      render(StatusExample);
      expect(status()).toHaveTextContent("closed:none:-:none:false");
      await user.click(input());
      expect(status()).toHaveTextContent("open:none:-:none:false");
      await user.keyboard("plu");
      await waitFor(() => expect(status()).toHaveTextContent("open:none:plu:plum:true"));
      await user.keyboard("{Enter}");
      expect(status()).toHaveTextContent("closed:Plum:Plum:none:false");
    });
  });

  describe("ARIA and data attributes", () => {
    /** Checks one rendered part against its spec contract and returns it. */
    function expectMatchesSpec(slot: (typeof comboboxAnatomy.parts)[number], index = 0) {
      const contract = comboboxSpec.parts[slot] as {
        role?: string;
        dataAttrs: readonly string[];
        dataStates?: readonly string[];
        ariaAttrs?: readonly string[];
      };
      const element = document.querySelectorAll(`[data-slot="${slot}"]`)[index];
      expect(element, slot).toBeTruthy();
      expect(element, slot).toHaveAttribute("data-scope", "combobox");
      if (contract.role) expect(element, slot).toHaveAttribute("role", contract.role);
      else expect(element, slot).not.toHaveAttribute("role");
      for (const name of attributesOf(element!, "data-")) {
        expect(contract.dataAttrs, `${slot} emits ${name}`).toContain(name);
      }
      // `aria-label` is the consumer's: the spec asks for it on the list and the buttons.
      for (const name of attributesOf(element!, "aria-").filter(
        (entry) => entry !== "aria-label",
      )) {
        expect(contract.ariaAttrs ?? [], `${slot} emits ${name}`).toContain(name);
      }
      const state = element!.getAttribute("data-state");
      if (state !== null) expect(contract.dataStates, `${slot} state ${state}`).toContain(state);
      return element!;
    }

    it("emits only what the spec lists on every part while the list is closed", async () => {
      render(Example, { forceMount: true, layout: "elements", defaultValue: ["cherry"] });
      await settle();
      for (const slot of comboboxAnatomy.parts) expectMatchesSpec(slot);
      expect(expectMatchesSpec("control")).toHaveAttribute("data-state", "closed");
      const inputElement = expectMatchesSpec("input");
      expect(inputElement).toHaveAttribute("data-state", "closed");
      expect(inputElement).toHaveAttribute("aria-autocomplete", "list");
      expect(inputElement).toHaveAttribute("aria-expanded", "false");
      expect(inputElement).toHaveAttribute("type", "text");
      const triggerElement = expectMatchesSpec("trigger");
      expect(triggerElement).toHaveAttribute("aria-haspopup", "listbox");
      expect(triggerElement).toHaveAttribute("aria-expanded", "false");
      expect(triggerElement).toHaveAttribute("type", "button");
      expect(triggerElement).toHaveAttribute("tabindex", "-1");
      expect(expectMatchesSpec("clear")).toHaveAttribute("tabindex", "-1");
      expect(expectMatchesSpec("positioner")).toHaveAttribute("data-state", "closed");
      expect(expectMatchesSpec("content")).toHaveAttribute("data-state", "closed");
      // Nothing is empty while the list holds items: the force-mounted message is hidden.
      expect(expectMatchesSpec("empty")).toHaveAttribute("hidden");
    });

    it("emits only what the spec lists on every part while the list is open", async () => {
      const user = userEvent.setup();
      render(Example, { forceMount: true, layout: "elements", defaultValue: ["cherry"] });
      await user.click(input());
      await settle();
      for (const slot of comboboxAnatomy.parts) expectMatchesSpec(slot);
      const content = expectMatchesSpec("content");
      expect(content).toHaveAttribute("data-state", "open");
      expect(content).toHaveAttribute("data-side", "bottom");
      expect(content).toHaveAttribute("data-align", "start");
      expect(content).not.toHaveAttribute("tabindex");
      expect(expectMatchesSpec("control")).toHaveAttribute("data-state", "open");
      expect(expectMatchesSpec("control")).toHaveAttribute("data-focus", "");
      const inputElement = expectMatchesSpec("input");
      expect(inputElement).toHaveAttribute("aria-expanded", "true");
      expect(inputElement).toHaveAttribute("aria-controls", expectMatchesSpec("list").id);
      expect(inputElement).toHaveAttribute("data-state", "open");
      expect(expectMatchesSpec("trigger")).toHaveAttribute("aria-expanded", "true");
      expect(expectMatchesSpec("trigger")).toHaveAttribute(
        "aria-controls",
        expectMatchesSpec("list").id,
      );
      expect((expectMatchesSpec("positioner") as HTMLElement).style.position).toBe("fixed");
    });

    it("emits the listbox attributes for a multiple combobox, with one named hidden input per value", async () => {
      const user = userEvent.setup();
      render(Example, { multiple: true, name: "fruit", defaultValue: ["apple", "cherry"] });
      await user.click(input());
      await settle();
      const list = expectMatchesSpec("list");
      expect(list).toHaveAttribute("aria-multiselectable", "true");
      expect(list).toHaveAttribute("aria-label", "Fruits");
      expect(hiddenInputs()).toHaveLength(3);
      for (const [index] of hiddenInputs().entries()) expectMatchesSpec("hiddenInput", index);
    });

    it("leaves aria-multiselectable off a single combobox", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(input());
      expect(screen.getByRole("listbox")).not.toHaveAttribute("aria-multiselectable");
    });

    it("keeps the combobox's state on the control: focus, open, and the field flags", async () => {
      const user = userEvent.setup();
      render(Example, { invalid: true, required: true, readOnly: false });
      expect(part("control")).not.toHaveAttribute("data-focus");
      expect(part("control")).toHaveAttribute("data-invalid", "");
      expect(part("control")).toHaveAttribute("data-required", "");
      await user.click(input());
      expect(part("control")).toHaveAttribute("data-focus", "");
      expect(part("control")).toHaveAttribute("data-state", "open");
    });

    it("gives the options their role, state, value, and aria-selected, and no tab stop", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: ["cherry"] });
      await user.click(input());
      const cherry = item("Cherry");
      expect(cherry).toHaveAttribute("aria-selected", "true");
      expect(cherry).toHaveAttribute("data-state", "checked");
      expect(cherry).toHaveAttribute("data-value", "cherry");
      expect(cherry).not.toHaveAttribute("tabindex");
      expect(item("Apple")).toHaveAttribute("aria-selected", "false");
      expect(item("Apple")).toHaveAttribute("data-state", "unchecked");
      const banana = item("Banana");
      expect(banana).toHaveAttribute("aria-disabled", "true");
      expect(banana).toHaveAttribute("data-disabled", "");
      expect(banana).not.toHaveAttribute("tabindex");
    });

    it("renders the indicator only inside the selected item, hidden from assistive technology", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: ["cherry"] });
      await user.click(input());
      const indicators = document.querySelectorAll('[data-slot="item-indicator"]');
      expect(indicators).toHaveLength(1);
      expect(item("Cherry").contains(indicators[0]!)).toBe(true);
      expect(indicators[0]).toHaveAttribute("aria-hidden", "true");
      expect(indicators[0]).toHaveAttribute("data-state", "checked");
    });

    it("keeps every indicator mounted with forceMount", async () => {
      const user = userEvent.setup();
      render(IndicatorForceExample);
      await settle();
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
      render(Example, { layout: "elements" });
      await user.click(input());
      await settle();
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

    it("marks an invalid, required, read-only, and disabled combobox on the input and the control", () => {
      render(Example, { invalid: true, required: true, readOnly: true });
      expect(input()).toHaveAttribute("aria-invalid", "true");
      expect(input()).toHaveAttribute("aria-required", "true");
      expect(input()).toHaveAttribute("readonly");
      for (const name of ["data-invalid", "data-required", "data-readonly"]) {
        expect(input()).toHaveAttribute(name, "");
        expect(part("control")).toHaveAttribute(name, "");
      }
      expect(hiddenInput()).toBeRequired();
    });

    it("disables the input, the buttons, and the hidden inputs natively", () => {
      render(Example, { disabled: true, defaultValue: ["cherry"], name: "fruit" });
      expect(input()).toBeDisabled();
      expect(part("trigger")).toBeDisabled();
      expect(part("clear")).toBeDisabled();
      expect(hiddenInput()).toBeDisabled();
      expect(input()).toHaveAttribute("data-disabled", "");
      expect(part("control")).toHaveAttribute("data-disabled", "");
    });
  });

  describe("ids", () => {
    it("gives the input the id and derives the other ids from it", async () => {
      const user = userEvent.setup();
      render(Example, { id: "country", defaultValue: ["cherry"] });
      // The label points at the id, so it names the input.
      expect(screen.getByRole("combobox", { name: "Fruit" })).toBe(input());
      await user.click(input());
      await settle();
      expect(input()).toHaveAttribute("id", "country");
      expect(screen.getByRole("listbox")).toHaveAttribute("id", "country:list");
      expect(input()).toHaveAttribute("aria-controls", "country:list");
      expect(part("control")).toHaveAttribute("id", "country:control");
      expect(part("trigger")).toHaveAttribute("id", "country:trigger");
      expect(part("clear")).toHaveAttribute("id", "country:clear");
      expect(part("positioner")).toHaveAttribute("id", "country:positioner");
      expect(part("content")).toHaveAttribute("id", "country:content");
    });

    it("derives the id of an item and of its text from the id and the value", async () => {
      const user = userEvent.setup();
      render(Example, { id: "country" });
      await user.click(input());
      expect(item("Apple")).toHaveAttribute("id", "country:item:apple");
      expect(document.querySelector('[data-slot="item-text"]')).toHaveAttribute(
        "id",
        "country:item-text:apple",
      );
    });

    it("points aria-activedescendant at the id of the highlighted item", async () => {
      const user = userEvent.setup();
      render(Example, { id: "country" });
      await user.click(input());
      await user.keyboard("{ArrowDown}");
      expect(input()).toHaveAttribute("aria-activedescendant", "country:item:apple");
    });

    it("lets ids override the id of a part", async () => {
      const user = userEvent.setup();
      render(Example, { id: "country", ids: { list: "country-list", trigger: "country-button" } });
      await user.click(input());
      await settle();
      expect(part("trigger")).toHaveAttribute("id", "country-button");
      expect(input()).toHaveAttribute("aria-controls", "country-list");
      expect(screen.getByRole("listbox")).toHaveAttribute("id", "country-list");
    });

    it("lets ids.input override the id of the input", () => {
      render(Example, { id: "country", ids: { input: "country-text" } });
      expect(input()).toHaveAttribute("id", "country-text");
    });

    it("generates a stable id for the input when none is given", () => {
      render(TwinExample);
      expect(input().id).not.toBe("");
    });

    it("generates ids from $props.id() that differ per root", () => {
      render(TwinExample);
      const ids = [...document.querySelectorAll('[data-slot="input"]')].map(
        (element) => element.id,
      );
      expect(ids).toHaveLength(2);
      expect(ids[0]).toMatch(/^kimak-.+/);
      expect(ids[0]).not.toBe(ids[1]);
    });

    it("generates the id of a group label from $props.id()", async () => {
      const user = userEvent.setup();
      render(Example, { layout: "elements" });
      await user.click(input());
      await settle();
      expect(screen.getByText("Berries").id).toMatch(/^kimak-.+/);
    });
  });

  describe("open state", () => {
    it("starts open with defaultOpen", async () => {
      render(Example, { defaultOpen: true });
      await settle();
      expect(listbox()).not.toBeNull();
      expect(input()).toHaveAttribute("aria-expanded", "true");
    });

    it("opens and closes uncontrolled and reports onOpenChange once per change", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(Example, { onOpenChange });
      await user.click(input());
      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
      await user.keyboard("{Escape}");
      expect(onOpenChange).toHaveBeenCalledTimes(2);
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
    });

    it("toggles with the trigger and keeps focus in the input", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(part("trigger"));
      expect(listbox()).not.toBeNull();
      expect(input()).toHaveFocus();
      await user.click(part("trigger"));
      expect(listbox()).toBeNull();
      expect(input()).toHaveFocus();
    });

    it("follows the controlled open prop", async () => {
      const user = userEvent.setup();
      render(ControlledOpenExample);
      await user.click(screen.getByRole("button", { name: "Open from outside" }));
      await settle();
      expect(listbox()).not.toBeNull();
      expect(status()).toHaveTextContent("open");
      focusInput();
      await user.keyboard("{Escape}");
      expect(listbox()).toBeNull();
      expect(status()).toHaveTextContent("closed");
    });

    // The Svelte form of a parent that keeps its state is a function binding whose getter does
    // not change. A plain `open` without a binding is a prop the root may override locally, as
    // with any Svelte bindable prop.
    it("stays open when the controlled parent ignores the request to close", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(KeptOpenExample, { onOpenChange });
      await settle();
      focusInput();
      await user.keyboard("{Escape}");
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(listbox()).not.toBeNull();
      expect(item("Apple")).toBeInTheDocument();
    });

    it("keeps the positioner, the content, and the empty part mounted while closed with forceMount", async () => {
      const user = userEvent.setup();
      render(Example, { forceMount: true });
      const content = part("content");
      expect(content).toHaveAttribute("data-state", "closed");
      expect(part("positioner")).toHaveAttribute("data-state", "closed");
      expect(part("empty")).toHaveAttribute("hidden");
      expect(input()).toHaveAttribute("aria-expanded", "false");
      await user.click(input());
      expect(content).toHaveAttribute("data-state", "open");
      await user.keyboard("{Escape}");
      expect(part("content")).toBe(content);
      expect(content).toHaveAttribute("data-state", "closed");
    });

    it("keeps the content mounted until its exit animation finishes", async () => {
      const user = userEvent.setup();
      const exit = stubExitAnimation();
      render(Example);
      await user.click(input());
      await settle();
      const content = screen.getByRole("listbox");

      await user.keyboard("{Escape}");
      expect(screen.getByRole("listbox")).toBe(content);
      expect(part("content")).toHaveAttribute("data-state", "closed");
      expect(input()).toHaveAttribute("aria-expanded", "false");
      // Focus never left the input, and the page was never made inert.
      expect(input()).toHaveFocus();
      expect(document.documentElement.style.overflow).toBe("");

      exit.finish();
      await waitFor(() => expect(listbox()).toBeNull());
    });

    it("does not highlight with the pointer while the list is closing", async () => {
      const user = userEvent.setup();
      const exit = stubExitAnimation();
      render(Example);
      await user.click(input());
      await user.keyboard("{Escape}");
      await user.hover(item("Cherry"));
      expect(input()).not.toHaveAttribute("aria-activedescendant");
      expect(document.querySelector("[data-highlighted]")).toBeNull();
      exit.finish();
      await waitFor(() => expect(listbox()).toBeNull());
    });

    it("writes every change back to bind:value, bind:inputValue, and bind:open, also on variables that start undefined", async () => {
      const user = userEvent.setup();
      render(UnsetBoundExample);
      expect(status()).toHaveTextContent("undefined:undefined:undefined");
      await user.click(input());
      expect(status()).toHaveTextContent("undefined:undefined:true");
      await user.keyboard("che");
      expect(status()).toHaveTextContent("undefined:che:true");
      await user.keyboard("{Enter}");
      expect(status()).toHaveTextContent('["cherry"]:Cherry:false');
      expect(input()).toHaveValue("Cherry");
      expect(hiddenInput()).toHaveValue("cherry");
    });
  });

  describe("value", () => {
    it("starts with nothing selected and an empty input", () => {
      render(Example);
      expect(input()).toHaveValue("");
      expect(hiddenInput()).toHaveValue("");
      expect(part("clear")).toBeNull();
    });

    it("selects uncontrolled from defaultValue, shows its label, and reports onValueChange once", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { defaultValue: ["apple"], onValueChange });
      expect(input()).toHaveValue("Apple");
      expect(hiddenInput()).toHaveValue("apple");
      await user.click(part("trigger"));
      expect(item("Apple")).toHaveAttribute("aria-selected", "true");
      await user.click(item("Plum"));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["plum"]);
      expect(input()).toHaveValue("Plum");
      expect(hiddenInput()).toHaveValue("plum");
    });

    it("does not report a choice of the value it already has", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { defaultValue: ["apple"], onValueChange });
      await user.click(part("trigger"));
      await user.click(item("Apple"));
      expect(onValueChange).not.toHaveBeenCalled();
      expect(listbox()).toBeNull();
      expect(input()).toHaveValue("Apple");
    });

    it("follows the controlled value prop and shows the new label at once", async () => {
      const user = userEvent.setup();
      render(ControlledValueExample);
      await user.click(part("trigger"));
      await user.click(item("Cherry"));
      expect(input()).toHaveValue("Cherry");
      expect(hiddenInput()).toHaveValue("cherry");
      expect(screen.getByRole("status")).toHaveTextContent("cherry");
      await user.click(screen.getByRole("button", { name: "Plum from outside" }));
      await waitFor(() => expect(input()).toHaveValue("Plum"));
      expect(hiddenInput()).toHaveValue("plum");
    });

    // The Svelte form of a parent that keeps its state is a function binding whose getter does
    // not change.
    it("stays unchanged when the controlled parent ignores the change", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(KeptValueExample, { onValueChange });
      await user.click(part("trigger"));
      await user.click(item("Cherry"));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["cherry"]);
      expect(hiddenInput()).toHaveValue("apple");
      // The list still closes: a choice always ends the interaction.
      expect(listbox()).toBeNull();
    });

    it("selects nothing again when a controlled value is set to an empty array", async () => {
      const view = render(Example, { value: ["apple"] });
      expect(input()).toHaveValue("Apple");
      // The text follows a value that changes from outside once `trackComboboxInput` runs, a
      // tick after the input mounts.
      await settle();
      await view.rerender({ value: [] });
      await settle();
      expect(input()).toHaveValue("");
      expect(hiddenInput()).toHaveValue("");
    });

    it("changes the value through setValue of useCombobox, also while read-only", async () => {
      const onValueChange = vi.fn();
      let setValue: (next: string[]) => void = () => {};
      render(CaptureExample, {
        readOnly: true,
        onValueChange,
        onCapture: (api: { setValue: (next: string[]) => void }) => (setValue = api.setValue),
      });
      await settle();
      flushSync(() => setValue(["cherry"]));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["cherry"]);
      await waitFor(() => expect(input()).toHaveValue("Cherry"));
      await waitFor(() => expect(hiddenInput()).toHaveValue("cherry"));
    });

    it("shows the label from items before the list was ever opened", () => {
      render(Example, { defaultValue: ["cherry"] });
      expect(input()).toHaveValue("Cherry");
      expect(listbox()).toBeNull();
    });

    it("shows the raw value until the list has been rendered, then the text of the item", async () => {
      const user = userEvent.setup();
      render(Example, { items: noItems, layout: "elements", defaultValue: ["cherry"] });
      expect(input()).toHaveValue("cherry");
      await user.click(part("trigger"));
      expect(listbox()).not.toBeNull();
      await waitFor(() => expect(input()).toHaveValue("Cherry"));
      await user.keyboard("{Escape}");
      expect(listbox()).toBeNull();
      // The label outlives the list.
      expect(input()).toHaveValue("Cherry");
    });

    it("shows the text of the item that was chosen once the list is gone", async () => {
      const user = userEvent.setup();
      render(Example, { items: noItems, layout: "elements" });
      await user.click(part("trigger"));
      await user.click(item("Blueberry"));
      expect(listbox()).toBeNull();
      expect(input()).toHaveValue("Blueberry");
    });

    it("learns the label of a selected value from a list that stays in the DOM", async () => {
      render(Example, {
        items: noItems,
        layout: "elements",
        defaultValue: ["plum"],
        forceMount: true,
      });
      await settle();
      expect(input()).toHaveValue("Plum");
    });

    it("does not replace the text the user is typing when the labels arrive", async () => {
      const user = userEvent.setup();
      render(Example, { items: noItems, layout: "elements", defaultValue: ["plum"] });
      focusInput();
      await user.clear(input());
      await user.keyboard("ap");
      // Typing opened the list, and its items told the combobox that "plum" is "Plum".
      expect(listbox()).not.toBeNull();
      await settle();
      expect(input()).toHaveValue("ap");
    });

    // The root writes every text back into its bindable, so by now the machine sees a defined
    // `inputValue`: the label still has to replace the raw value.
    it("shows the label learned later after the user edited the text and left the input", async () => {
      const user = userEvent.setup();
      render(LateItemsExample);
      expect(input()).toHaveValue("cherry");
      await user.click(input());
      await user.keyboard("x");
      await user.keyboard("{Escape}");
      await user.tab();
      await settle();
      // The list rendered no option, so the label of the selection is still unknown.
      expect(input()).toHaveValue("cherry");
      await user.click(screen.getByRole("button", { name: "Show the option" }));
      await user.click(part("trigger"));
      expect(item("Cherry")).toBeInTheDocument();
      await waitFor(() => expect(input()).toHaveValue("Cherry"));
    });

    it("falls back to the raw value when the value matches no item", () => {
      render(Example, { defaultValue: ["durian"] });
      expect(input()).toHaveValue("durian");
    });

    it("starts with the default text instead of the label when defaultInputValue is set", () => {
      render(Example, { defaultValue: ["cherry"], defaultInputValue: "my text" });
      expect(input()).toHaveValue("my text");
      expect(hiddenInput()).toHaveValue("cherry");
    });

    it("lets a parent that gives items from a server have its labels read", async () => {
      const view = render(Example, {
        defaultValue: ["x1"],
        items: [{ value: "x1", label: "From server" }],
      });
      expect(input()).toHaveValue("From server");
      await view.rerender({ items: [{ value: "x1", label: "Renamed" }] });
      await settle();
      expect(input()).toHaveValue("From server");
    });
  });

  describe("input value", () => {
    it("follows the controlled inputValue prop and reports the text the user types", async () => {
      const user = userEvent.setup();
      const onInputValueChange = vi.fn();
      render(ControlledTextExample, { onInputValueChange });
      await user.type(input(), "pl");
      expect(onInputValueChange.mock.calls.map((call) => call[0])).toEqual(["p", "pl"]);
      expect(input()).toHaveValue("pl");
      expect(screen.getByRole("status")).toHaveTextContent("pl");
    });

    // The Svelte form of a parent that keeps its state is a function binding whose getter does
    // not change.
    it("keeps the text a controlled parent holds when it ignores a change", async () => {
      const user = userEvent.setup();
      const onInputValueChange = vi.fn();
      render(KeptTextExample, { onInputValueChange });
      await user.type(input(), "x");
      expect(onInputValueChange).toHaveBeenCalledWith("fixedx");
      await settle();
      expect(input()).toHaveValue("fixed");
    });

    it("changes the text through setInputValue of useCombobox", async () => {
      let setInputValue: (next: string) => void = () => {};
      render(CaptureExample, {
        onCapture: (api: { setInputValue: (next: string) => void }) =>
          (setInputValue = api.setInputValue),
      });
      await settle();
      flushSync(() => setInputValue("typed"));
      await settle();
      expect(input()).toHaveValue("typed");
    });
  });

  describe("as and host props", () => {
    it("composes the parts onto other elements with as", async () => {
      const user = userEvent.setup();
      render(HostExample);
      await settle();
      expect(part("control").tagName).toBe("SECTION");
      expect(input()).toHaveAttribute("data-extra", "input");
      expect(part("clear").tagName).toBe("A");
      expect(part("clear")).toHaveAttribute("href", "#clear");
      expect(part("clear")).not.toHaveAttribute("type");
      expect(part("trigger").tagName).toBe("SPAN");
      expect(part("trigger")).not.toHaveAttribute("type");
      expect(part("positioner").tagName).toBe("SECTION");
      expect(part("content").tagName).toBe("ARTICLE");
      expect(screen.getByRole("listbox").tagName).toBe("UL");
      expect(item("Plum").tagName).toBe("LI");
      expect(part("item-text").tagName).toBe("B");
      expect(part("item-indicator").tagName).toBe("I");
      // The parts keep what the combobox wrote.
      expect(item("Plum")).toHaveAttribute("data-value", "plum");
      expect(item("Plum")).toHaveAttribute("aria-selected", "true");
      await user.click(part("trigger"));
      expect(listbox()).toBeNull();
    });

    it("merges the consumer's attributes and handlers with the combobox's, and the consumer wins", async () => {
      const user = userEvent.setup();
      const onKeydown = vi.fn();
      const onItemClick = vi.fn();
      const onValueChange = vi.fn();
      render(MergeExample, { onKeydown, onItemClick, onValueChange });
      await settle();
      expect(input()).toBeNull();
      const field = screen.getByRole("combobox");
      expect(field).toHaveClass("mine");
      expect(field).toHaveAttribute("data-slot", "mine");
      await user.click(field);
      await user.keyboard("{ArrowDown}");
      expect(onKeydown).toHaveBeenCalled();
      expect(field).toHaveAttribute("aria-activedescendant", item("Plum").id);
      await user.click(item("Plum"));
      expect(onItemClick).toHaveBeenCalledTimes(1);
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["plum"]);
    });

    it("composes an item onto a link with as, and chooses its value on a click", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(LinkExample, { onValueChange });
      await settle();
      const link = item("Apple");
      expect(link.tagName).toBe("A");
      expect(link).toHaveAttribute("href", "#apple");
      expect(link).toHaveAttribute("role", "option");
      await user.click(link);
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["apple"]);
    });

    it("hands the ref of the input to the consumer, together with the combobox's own", () => {
      const ref = vi.fn();
      render(Example, { defaultValue: ["plum"], inputProps: { ref } });
      expect(ref).toHaveBeenCalledWith(input());
    });
  });

  describe("keyboard", () => {
    /**
     * What each row of `comboboxSpec.keyboard` does, by `${key}:${slot}`. `props` is the setup,
     * `before` the keys sent before the key under test, and `check` asserts the outcome.
     */
    const outcomes: Record<
      string,
      {
        props?: Record<string, unknown>;
        /** Keys sent before the key under test, with the input focused. */
        before?: string;
        character?: string;
        check: (onValueChange: ReturnType<typeof vi.fn>) => void;
      }
    > = {
      "Arrow Down:input": {
        props: { defaultValue: ["cherry"] },
        check: () => {
          expect(listbox()).not.toBeNull();
          expect(item("Cherry")).toHaveAttribute("data-highlighted", "");
          expect(input()).toHaveAttribute("aria-activedescendant", item("Cherry").id);
          expect(input()).toHaveFocus();
        },
      },
      "Arrow Up:input": {
        check: () => {
          expect(listbox()).not.toBeNull();
          expect(item("Plum")).toHaveAttribute("data-highlighted", "");
          expect(input()).toHaveAttribute("aria-activedescendant", item("Plum").id);
          expect(input()).toHaveFocus();
        },
      },
      "Enter:input": {
        before: "{ArrowDown}",
        check: (onValueChange) => {
          expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["apple"]);
          expect(listbox()).toBeNull();
          expect(input()).toHaveValue("Apple");
          expect(input()).toHaveFocus();
        },
      },
      "Escape:input": {
        props: { defaultValue: ["apple"] },
        before: "{ArrowDown}",
        check: (onValueChange) => {
          expect(listbox()).toBeNull();
          expect(onValueChange).not.toHaveBeenCalled();
          expect(input()).toHaveValue("Apple");
          expect(input()).toHaveFocus();
        },
      },
      "Tab:input": {
        props: { defaultValue: ["apple"] },
        before: "{ArrowDown}",
        check: (onValueChange) => {
          expect(listbox()).toBeNull();
          expect(onValueChange).not.toHaveBeenCalled();
          expect(input()).toHaveValue("Apple");
          expect(input()).not.toHaveFocus();
        },
      },
      "Shift + Tab:input": {
        props: { defaultValue: ["apple"] },
        before: "{ArrowDown}",
        check: (onValueChange) => {
          expect(listbox()).toBeNull();
          expect(onValueChange).not.toHaveBeenCalled();
          expect(input()).toHaveValue("Apple");
          expect(input()).not.toHaveFocus();
        },
      },
      "Backspace:input": {
        props: { multiple: true, defaultValue: ["apple", "cherry"], name: "fruit" },
        check: (onValueChange) => {
          expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["apple"]);
          expect(hiddenInputs().slice(1)).toHaveLength(1);
          expect(hiddenInputs()[1]).toHaveValue("apple");
        },
      },
      "Character:input": {
        character: "c",
        check: () => {
          expect(input()).toHaveValue("c");
          expect(listbox()).not.toBeNull();
          expect(screen.getAllByRole("option").map((option) => option.textContent?.trim())).toEqual(
            ["Cherry", "Cranberry"],
          );
        },
      },
    };

    it("has an outcome for every row of the spec keyboard table", () => {
      const rows = comboboxSpec.keyboard.map((binding) => `${binding.key}:${binding.slot}`);
      expect(Object.keys(outcomes).sort()).toEqual([...rows].sort());
    });

    it.each(comboboxSpec.keyboard)("$key on $slot: $then", async (binding) => {
      const outcome = outcomes[`${binding.key}:${binding.slot}`]!;
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { onValueChange, ...outcome.props });
      focusInput();
      if (outcome.before) await user.keyboard(outcome.before);
      await press(user, binding, { character: outcome.character ?? "a" });
      await settle();
      outcome.check(onValueChange);
    });
  });
});
