import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type ComponentProps } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { comboboxAnatomy, comboboxSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import {
  Example,
  fruitItems,
  hiddenInput,
  hiddenInputs,
  input,
  Option,
} from "./__fixtures__/example.js";
import { stubExitAnimation } from "./__fixtures__/exit-animation.js";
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
  useCombobox,
} from "./index.js";

const noItems: never[] = [];
const item = (name: string) => screen.getByRole("option", { name });
const listbox = () => screen.queryByRole("listbox");
const part = (slot: string) =>
  document.querySelector<HTMLElement>(`[data-scope="combobox"][data-slot="${slot}"]`)!;
const focusInput = () => act(() => input().focus());
/** The data attribute or ARIA names of an element that start with `prefix`. */
const attributesOf = (element: Element, prefix: string) =>
  element
    .getAttributeNames()
    .filter((name) => name.startsWith(prefix) && name !== "data-scope" && name !== "data-slot");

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
        Portal: expect.any(Function),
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
      expect(Combobox.Portal).toBe(ComboboxPortal);
    });

    it.each([
      ["ComboboxControl", <ComboboxControl key="a" />],
      ["ComboboxInput", <ComboboxInput key="a" aria-label="Fruit" />],
      ["ComboboxTrigger", <ComboboxTrigger key="a" aria-label="Open" />],
      ["ComboboxClear", <ComboboxClear key="a" aria-label="Clear" />],
      ["ComboboxPositioner", <ComboboxPositioner key="a" />],
      ["ComboboxContent", <ComboboxContent key="a" />],
      ["ComboboxList", <ComboboxList key="a" />],
      ["ComboboxItem", <ComboboxItem key="a" value="apple" />],
      ["ComboboxEmpty", <ComboboxEmpty key="a" />],
      ["ComboboxGroup", <ComboboxGroup key="a" />],
      ["ComboboxLabel", <ComboboxLabel key="a">Group</ComboboxLabel>],
      ["ComboboxSeparator", <ComboboxSeparator key="a" />],
    ])("throws when %s is used outside its root", (_name, element) => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      expect(() => render(element)).toThrow(
        "[kimak] Combobox parts must be wrapped in ComboboxRoot",
      );
      vi.restoreAllMocks();
    });

    it("throws when an item text or an indicator is used outside an item", () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      expect(() =>
        render(
          <ComboboxRoot>
            <ComboboxItemText>Apple</ComboboxItemText>
          </ComboboxRoot>,
        ),
      ).toThrow("[kimak] ComboboxItemText must be wrapped in ComboboxItem");
      expect(() =>
        render(
          <ComboboxRoot>
            <ComboboxItemIndicator />
          </ComboboxRoot>,
        ),
      ).toThrow("[kimak] ComboboxItemIndicator must be wrapped in ComboboxItem");
      vi.restoreAllMocks();
    });

    it("renders the root without an element, and the input with its hidden input as siblings", () => {
      const { container } = render(<Example />);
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
      render(<Example name="fruit" />);
      expect(input().tagName).toBe("INPUT");
      expect(input()).toHaveAttribute("type", "text");
      expect(input()).toHaveAttribute("role", "combobox");
      expect(input()).toHaveAttribute("autocomplete", "off");
      expect(input()).not.toHaveAttribute("name");
      expect(input()).not.toBeRequired();
    });

    it("does not mount the list while closed", () => {
      render(<Example />);
      expect(listbox()).toBeNull();
      expect(document.querySelector('[data-slot="positioner"]')).toBeNull();
      expect(input()).toHaveAttribute("aria-expanded", "false");
      expect(input()).not.toHaveAttribute("aria-controls");
      expect(input()).not.toHaveAttribute("aria-activedescendant");
    });

    it("renders the input on the server with the label from items and the hidden value", () => {
      const html = renderToString(<Example id="fruit" defaultValue={["cherry"]} />);
      expect(html).toContain('id="fruit"');
      expect(html).toContain('role="combobox"');
      expect(html).toMatch(/<input[^>]*role="combobox"[^>]*value="Cherry"/);
      expect(html).toMatch(/<input[^>]*value="cherry"/);
      expect(html).toContain('aria-expanded="false"');
      expect(html).not.toContain('role="listbox"');
      // An open list is portalled, and a portal renders nothing on the server.
      const open = renderToString(<Example id="fruit" defaultOpen />);
      expect(open).not.toContain('role="listbox"');
      expect(open).toContain('aria-expanded="true"');
    });

    it("has no axe violations closed, with the input named by a label", async () => {
      const { container } = render(<Example />);
      expect(screen.getByRole("combobox", { name: "Fruit" })).toBe(input());
      await expectNoAxeViolations(container);
    });

    it("has no axe violations closed with a selected value and a clear button", async () => {
      const { container } = render(<Example defaultValue={["cherry"]} />);
      await expectNoAxeViolations(container);
    });

    it("has no axe violations open, with the list named", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue={["cherry"]} />);
      await user.click(input());
      expect(screen.getByRole("listbox", { name: "Fruits" })).toBeInTheDocument();
      await expectNoAxeViolations(document.body);
    });

    it("has no axe violations open, with groups and a separator", async () => {
      const user = userEvent.setup();
      render(<Example layout="elements" multiple defaultValue={["cherry"]} />);
      await user.click(input());
      expect(screen.getByRole("group", { name: "Berries" })).toBeInTheDocument();
      await expectNoAxeViolations(document.body);
    });

    it("has no axe violations open with nothing to show", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await user.type(input(), "zzz");
      expect(part("empty")).toHaveTextContent("No results");
      await expectNoAxeViolations(document.body);
    });

    it("exposes the open state, the text, and the value through useCombobox", async () => {
      const user = userEvent.setup();
      function Status() {
        const { open, value, inputValue, highlightedValue, filtering, getValueLabel } =
          useCombobox();
        return (
          <output>{`${open ? "open" : "closed"}:${value.map(getValueLabel).join("+") || "none"}:${inputValue || "-"}:${highlightedValue ?? "none"}:${filtering}`}</output>
        );
      }
      render(
        <ComboboxRoot id="fruit" items={fruitItems}>
          <ComboboxInput aria-label="Fruit" />
          <Status />
          <ComboboxPortal>
            <ComboboxPositioner>
              <ComboboxContent>
                <ComboboxList aria-label="Fruits">
                  {(entry) => (
                    <ComboboxItem value={entry.value}>
                      <ComboboxItemText>{entry.label}</ComboboxItemText>
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </ComboboxPositioner>
          </ComboboxPortal>
        </ComboboxRoot>,
      );
      const status = () => screen.getByRole("status", { hidden: true });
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

    it("emits only what the spec lists on every part while the list is closed", () => {
      render(<Example forceMount layout="elements" defaultValue={["cherry"]} />);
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
      render(<Example forceMount layout="elements" defaultValue={["cherry"]} />);
      await user.click(input());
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
      render(<Example multiple name="fruit" defaultValue={["apple", "cherry"]} />);
      await user.click(input());
      const list = expectMatchesSpec("list");
      expect(list).toHaveAttribute("aria-multiselectable", "true");
      expect(list).toHaveAttribute("aria-label", "Fruits");
      expect(hiddenInputs()).toHaveLength(3);
      for (const [index] of hiddenInputs().entries()) expectMatchesSpec("hiddenInput", index);
    });

    it("leaves aria-multiselectable off a single combobox", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await user.click(input());
      expect(screen.getByRole("listbox")).not.toHaveAttribute("aria-multiselectable");
    });

    it("keeps the combobox's state on the control: focus, open, and the field flags", async () => {
      const user = userEvent.setup();
      render(<Example invalid required readOnly={false} />);
      expect(part("control")).not.toHaveAttribute("data-focus");
      expect(part("control")).toHaveAttribute("data-invalid", "");
      expect(part("control")).toHaveAttribute("data-required", "");
      await user.click(input());
      expect(part("control")).toHaveAttribute("data-focus", "");
      expect(part("control")).toHaveAttribute("data-state", "open");
    });

    it("gives the options their role, state, value, and aria-selected, and no tab stop", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue={["cherry"]} />);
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
      render(<Example defaultValue={["cherry"]} />);
      await user.click(input());
      const indicators = document.querySelectorAll('[data-slot="item-indicator"]');
      expect(indicators).toHaveLength(1);
      expect(item("Cherry").contains(indicators[0]!)).toBe(true);
      expect(indicators[0]).toHaveAttribute("aria-hidden", "true");
      expect(indicators[0]).toHaveAttribute("data-state", "checked");
    });

    it("keeps every indicator mounted with forceMount", async () => {
      const user = userEvent.setup();
      render(
        <ComboboxRoot id="fruit" defaultOpen defaultValue={["apple"]}>
          <ComboboxInput aria-label="Fruit" />
          <ComboboxPortal>
            <ComboboxPositioner>
              <ComboboxContent>
                <ComboboxList aria-label="Fruits">
                  <ComboboxItem value="apple">
                    <ComboboxItemText>Apple</ComboboxItemText>
                    <ComboboxItemIndicator forceMount />
                  </ComboboxItem>
                  <ComboboxItem value="plum">
                    <ComboboxItemText>Plum</ComboboxItemText>
                    <ComboboxItemIndicator forceMount />
                  </ComboboxItem>
                </ComboboxList>
              </ComboboxContent>
            </ComboboxPositioner>
          </ComboboxPortal>
        </ComboboxRoot>,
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
      render(<Example layout="elements" />);
      await user.click(input());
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
      render(<Example invalid required readOnly />);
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
      render(<Example disabled defaultValue={["cherry"]} name="fruit" />);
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
      render(<Example id="country" defaultValue={["cherry"]} />);
      // The label points at the id, so it names the input.
      expect(screen.getByRole("combobox", { name: "Fruit" })).toBe(input());
      await user.click(input());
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
      render(<Example id="country" />);
      await user.click(input());
      expect(item("Apple")).toHaveAttribute("id", "country:item:apple");
      expect(document.querySelector('[data-slot="item-text"]')).toHaveAttribute(
        "id",
        "country:item-text:apple",
      );
    });

    it("points aria-activedescendant at the id of the highlighted item", async () => {
      const user = userEvent.setup();
      render(<Example id="country" />);
      await user.click(input());
      await user.keyboard("{ArrowDown}");
      expect(input()).toHaveAttribute("aria-activedescendant", "country:item:apple");
    });

    it("lets ids override the id of a part", async () => {
      const user = userEvent.setup();
      render(<Example id="country" ids={{ list: "country-list", trigger: "country-button" }} />);
      await user.click(input());
      expect(part("trigger")).toHaveAttribute("id", "country-button");
      expect(input()).toHaveAttribute("aria-controls", "country-list");
      expect(screen.getByRole("listbox")).toHaveAttribute("id", "country-list");
    });

    it("lets ids.input override the id of the input", () => {
      render(<Example id="country" ids={{ input: "country-text" }} />);
      expect(input()).toHaveAttribute("id", "country-text");
    });

    it("generates a stable id for the input when none is given", () => {
      render(
        <ComboboxRoot>
          <ComboboxInput aria-label="Fruit" />
        </ComboboxRoot>,
      );
      expect(input().id).not.toBe("");
    });
  });

  describe("open state", () => {
    it("starts open with defaultOpen", () => {
      render(<Example defaultOpen />);
      expect(listbox()).not.toBeNull();
      expect(input()).toHaveAttribute("aria-expanded", "true");
    });

    it("opens and closes uncontrolled and reports onOpenChange once per change", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(<Example onOpenChange={onOpenChange} />);
      await user.click(input());
      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
      await user.keyboard("{Escape}");
      expect(onOpenChange).toHaveBeenCalledTimes(2);
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
    });

    it("toggles with the trigger and keeps focus in the input", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await user.click(part("trigger"));
      expect(listbox()).not.toBeNull();
      expect(input()).toHaveFocus();
      await user.click(part("trigger"));
      expect(listbox()).toBeNull();
      expect(input()).toHaveFocus();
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
      focusInput();
      await user.keyboard("{Escape}");
      expect(listbox()).toBeNull();
      expect(screen.getByRole("status")).toHaveTextContent("closed");
    });

    it("stays open when the controlled parent ignores the request to close", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(<Example open onOpenChange={onOpenChange} />);
      focusInput();
      await user.keyboard("{Escape}");
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(listbox()).not.toBeNull();
      expect(item("Apple")).toBeInTheDocument();
    });

    it("keeps the positioner, the content, and the empty part mounted while closed with forceMount", async () => {
      const user = userEvent.setup();
      render(<Example forceMount />);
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
      render(<Example />);
      await user.click(input());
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
      render(<Example />);
      await user.click(input());
      await user.keyboard("{Escape}");
      await user.hover(item("Cherry"));
      expect(input()).not.toHaveAttribute("aria-activedescendant");
      expect(document.querySelector("[data-highlighted]")).toBeNull();
      exit.finish();
      await waitFor(() => expect(listbox()).toBeNull());
    });
  });

  describe("value", () => {
    it("starts with nothing selected and an empty input", () => {
      render(<Example />);
      expect(input()).toHaveValue("");
      expect(hiddenInput()).toHaveValue("");
      expect(part("clear")).toBeNull();
    });

    it("selects uncontrolled from defaultValue, shows its label, and reports onValueChange once", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example defaultValue={["apple"]} onValueChange={onValueChange} />);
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
      render(<Example defaultValue={["apple"]} onValueChange={onValueChange} />);
      await user.click(part("trigger"));
      await user.click(item("Apple"));
      expect(onValueChange).not.toHaveBeenCalled();
      expect(listbox()).toBeNull();
      expect(input()).toHaveValue("Apple");
    });

    it("follows the controlled value prop and shows the new label at once", async () => {
      const user = userEvent.setup();
      function Controlled() {
        const [current, setCurrent] = useState(["apple"]);
        return (
          <>
            <Example value={current} onValueChange={setCurrent} />
            <button type="button" onClick={() => setCurrent(["plum"])}>
              Plum from outside
            </button>
          </>
        );
      }
      render(<Controlled />);
      await user.click(part("trigger"));
      await user.click(item("Cherry"));
      expect(input()).toHaveValue("Cherry");
      expect(hiddenInput()).toHaveValue("cherry");
      await user.click(screen.getByRole("button", { name: "Plum from outside" }));
      await waitFor(() => expect(input()).toHaveValue("Plum"));
      expect(hiddenInput()).toHaveValue("plum");
    });

    it("stays unchanged when the controlled parent ignores the change", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example value={["apple"]} onValueChange={onValueChange} />);
      await user.click(part("trigger"));
      await user.click(item("Cherry"));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["cherry"]);
      expect(hiddenInput()).toHaveValue("apple");
      // The list still closes: a choice always ends the interaction.
      expect(listbox()).toBeNull();
    });

    it("selects nothing again when a controlled value is set to an empty array", async () => {
      const { rerender } = render(<Example value={["apple"]} />);
      expect(input()).toHaveValue("Apple");
      // The root hands a prop change to the machine after the commit.
      await act(async () => rerender(<Example value={[]} />));
      expect(input()).toHaveValue("");
      expect(hiddenInput()).toHaveValue("");
    });

    it("changes the value through setValue of useCombobox, also while read-only", async () => {
      const onValueChange = vi.fn();
      let setValue: (next: string[]) => void = () => {};
      function Capture() {
        setValue = useCombobox().setValue;
        return null;
      }
      render(
        <ComboboxRoot readOnly items={fruitItems} onValueChange={onValueChange}>
          <ComboboxInput aria-label="Fruit" />
          <Capture />
        </ComboboxRoot>,
      );
      act(() => setValue(["cherry"]));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["cherry"]);
      expect(input()).toHaveValue("Cherry");
      expect(hiddenInput()).toHaveValue("cherry");
    });

    it("shows the label from items before the list was ever opened", () => {
      render(<Example defaultValue={["cherry"]} />);
      expect(input()).toHaveValue("Cherry");
      expect(listbox()).toBeNull();
    });

    it("shows the raw value until the list has been rendered, then the text of the item", async () => {
      const user = userEvent.setup();
      render(<Example items={noItems} layout="elements" defaultValue={["cherry"]} />);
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
      render(<Example items={noItems} layout="elements" />);
      await user.click(part("trigger"));
      await user.click(item("Blueberry"));
      expect(listbox()).toBeNull();
      expect(input()).toHaveValue("Blueberry");
    });

    it("learns the label of a selected value from a list that stays in the DOM", () => {
      render(<Example items={noItems} layout="elements" defaultValue={["plum"]} forceMount />);
      expect(input()).toHaveValue("Plum");
    });

    it("does not replace the text the user is typing when the labels arrive", async () => {
      const user = userEvent.setup();
      render(<Example items={noItems} layout="elements" defaultValue={["plum"]} />);
      focusInput();
      await user.clear(input());
      await user.keyboard("ap");
      // Typing opened the list, and its items told the combobox that "plum" is "Plum".
      expect(listbox()).not.toBeNull();
      await act(async () => {});
      expect(input()).toHaveValue("ap");
    });

    it("falls back to the raw value when the value matches no item", () => {
      render(<Example defaultValue={["durian"]} />);
      expect(input()).toHaveValue("durian");
    });

    it("starts with the default text instead of the label when defaultInputValue is set", () => {
      render(<Example defaultValue={["cherry"]} defaultInputValue="my text" />);
      expect(input()).toHaveValue("my text");
      expect(hiddenInput()).toHaveValue("cherry");
    });

    it("lets a parent that gives items from a server have its labels read", () => {
      const { rerender } = render(
        <Example defaultValue={["x1"]} items={[{ value: "x1", label: "From server" }]} />,
      );
      expect(input()).toHaveValue("From server");
      rerender(<Example defaultValue={["x1"]} items={[{ value: "x1", label: "Renamed" }]} />);
      expect(input()).toHaveValue("From server");
    });
  });

  describe("input value", () => {
    it("follows the controlled inputValue prop and reports the text the user types", async () => {
      const user = userEvent.setup();
      const onInputValueChange = vi.fn();
      function Controlled() {
        const [text, setText] = useState("");
        return (
          <Example
            inputValue={text}
            onInputValueChange={(next) => {
              onInputValueChange(next);
              setText(next);
            }}
          />
        );
      }
      render(<Controlled />);
      await user.type(input(), "pl");
      expect(onInputValueChange.mock.calls.map((call) => call[0])).toEqual(["p", "pl"]);
      expect(input()).toHaveValue("pl");
    });

    it("keeps the text a controlled parent holds when it ignores a change", async () => {
      const user = userEvent.setup();
      const onInputValueChange = vi.fn();
      render(<Example inputValue="fixed" onInputValueChange={onInputValueChange} />);
      await user.type(input(), "x");
      expect(onInputValueChange).toHaveBeenCalledWith("fixedx");
      expect(input()).toHaveValue("fixed");
    });

    it("changes the text through setInputValue of useCombobox", () => {
      let setInputValue: (next: string) => void = () => {};
      function Capture() {
        setInputValue = useCombobox().setInputValue;
        return null;
      }
      render(
        <ComboboxRoot>
          <ComboboxInput aria-label="Fruit" />
          <Capture />
        </ComboboxRoot>,
      );
      act(() => setInputValue("typed"));
      expect(input()).toHaveValue("typed");
    });
  });

  describe("render and host props", () => {
    it("composes the parts onto other elements with render", async () => {
      const user = userEvent.setup();
      render(
        <ComboboxRoot id="fruit" defaultOpen defaultValue={["plum"]}>
          <ComboboxControl render={<section />}>
            <ComboboxInput aria-label="Fruit" render={<input data-extra="input" />} />
            <ComboboxClear aria-label="Clear" render={<a href="#clear" />} />
            <ComboboxTrigger aria-label="Open" render={<span role="button" />} />
          </ComboboxControl>
          <ComboboxPortal>
            <ComboboxPositioner render={<section />}>
              <ComboboxContent render={<article />}>
                <ComboboxList aria-label="Fruits" render={<ul />}>
                  <ComboboxItem value="plum" render={<li />}>
                    <ComboboxItemText render={<b />}>Plum</ComboboxItemText>
                    <ComboboxItemIndicator render={<i />} />
                  </ComboboxItem>
                </ComboboxList>
              </ComboboxContent>
            </ComboboxPositioner>
          </ComboboxPortal>
        </ComboboxRoot>,
      );
      expect(part("control").tagName).toBe("SECTION");
      expect(input()).toHaveAttribute("data-extra", "input");
      expect(part("clear").tagName).toBe("A");
      expect(part("trigger").tagName).toBe("SPAN");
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

    it("lets a render function own the element", () => {
      render(
        <ComboboxRoot>
          <ComboboxControl render={(props) => <div {...props} data-custom="yes" />}>
            <ComboboxInput aria-label="Fruit" />
          </ComboboxControl>
        </ComboboxRoot>,
      );
      expect(part("control")).toHaveAttribute("data-custom", "yes");
      expect(part("control")).toHaveAttribute("data-slot", "control");
    });

    it("merges the consumer's attributes and handlers with the combobox's, and the consumer wins", async () => {
      const user = userEvent.setup();
      const onKeyDown = vi.fn();
      const onItemClick = vi.fn();
      const onValueChange = vi.fn();
      render(
        <ComboboxRoot defaultOpen onValueChange={onValueChange}>
          <ComboboxInput
            aria-label="Fruit"
            className="mine"
            data-slot="mine"
            onKeyDown={onKeyDown}
          />
          <ComboboxPortal>
            <ComboboxPositioner>
              <ComboboxContent>
                <ComboboxList aria-label="Fruits">
                  <ComboboxItem value="plum" onClick={onItemClick}>
                    <ComboboxItemText>Plum</ComboboxItemText>
                  </ComboboxItem>
                </ComboboxList>
              </ComboboxContent>
            </ComboboxPositioner>
          </ComboboxPortal>
        </ComboboxRoot>,
      );
      expect(input()).toBeNull();
      const field = screen.getByRole("combobox");
      expect(field).toHaveClass("mine");
      expect(field).toHaveAttribute("data-slot", "mine");
      await user.click(field);
      await user.keyboard("{ArrowDown}");
      expect(onKeyDown).toHaveBeenCalled();
      expect(field).toHaveAttribute("aria-activedescendant", item("Plum").id);
      await user.click(item("Plum"));
      expect(onItemClick).toHaveBeenCalledTimes(1);
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["plum"]);
    });

    it("hands the ref of the input to the consumer, together with the combobox's own", () => {
      const ref = vi.fn();
      render(
        <ComboboxRoot defaultValue={["plum"]} items={fruitItems}>
          <ComboboxInput aria-label="Fruit" ref={ref} />
        </ComboboxRoot>,
      );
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
        props?: ComponentProps<typeof Example>;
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
          expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
            "Cherry",
            "Cranberry",
          ]);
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
      render(<Example onValueChange={onValueChange} {...outcome.props} />);
      focusInput();
      if (outcome.before) await user.keyboard(outcome.before);
      await press(user, binding, { character: outcome.character ?? "a" });
      outcome.check(onValueChange);
    });
  });
});

export { Option };
