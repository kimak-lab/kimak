import { machinePropKeys, type ComboboxService } from "@kimak/core";
import { comboboxAnatomy, comboboxSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import userEvent from "@testing-library/user-event";
import { mount } from "@vue/test-utils";
import { createSSRApp, defineComponent, h, nextTick, ref, type Component } from "vue";
import { renderToString } from "vue/server-renderer";
import { afterEach, describe, expect, it, vi } from "vitest";
import { stubExitAnimation } from "../dropdown-menu/__fixtures__/exit-animation.js";
import {
  focus,
  getButton,
  getByRole,
  getByText,
  queryByRole,
  renderInto,
  renderTree,
  settle,
  unmountAll,
} from "../dropdown-menu/__fixtures__/queries.js";
import { Example, fruitItems, hiddenInput, hiddenInputs, input } from "./__fixtures__/example.js";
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
  useComboboxService,
} from "./index.js";

const noItems: never[] = [];
const item = (name: string) => getByRole("option", { name });
const listbox = () => queryByRole("listbox");
const part = (slot: string) =>
  document.querySelector<HTMLElement>(`[data-scope="combobox"][data-slot="${slot}"]`)!;
const focusInput = () => focus(input());
/** The data attribute or ARIA names of an element that start with `prefix`. */
const attributesOf = (element: Element, prefix: string) =>
  element
    .getAttributeNames()
    .filter((name) => name.startsWith(prefix) && name !== "data-scope" && name !== "data-slot");

describe("Combobox", () => {
  afterEach(() => {
    unmountAll();
    delete (Element.prototype as Partial<Element>).getAnimations;
    vi.restoreAllMocks();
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

    it("declares every machine prop from the spec", () => {
      expect(Object.keys(ComboboxRoot.props)).toEqual(
        expect.arrayContaining([...machinePropKeys(comboboxSpec)]),
      );
    });

    it.each([
      ["ComboboxControl", ComboboxControl, {}],
      ["ComboboxInput", ComboboxInput, { "aria-label": "Fruit" }],
      ["ComboboxTrigger", ComboboxTrigger, { "aria-label": "Open" }],
      ["ComboboxClear", ComboboxClear, { "aria-label": "Clear" }],
      ["ComboboxPositioner", ComboboxPositioner, {}],
      ["ComboboxContent", ComboboxContent, {}],
      ["ComboboxList", ComboboxList, {}],
      ["ComboboxItem", ComboboxItem, { value: "apple" }],
      ["ComboboxEmpty", ComboboxEmpty, {}],
      ["ComboboxGroup", ComboboxGroup, {}],
      ["ComboboxLabel", ComboboxLabel, {}],
      ["ComboboxSeparator", ComboboxSeparator, {}],
    ])("throws when %s is used outside its root", (_name, component, props) => {
      vi.spyOn(console, "warn").mockImplementation(() => {});
      expect(() =>
        mount(component as Component, { props: props as Record<string, unknown> }),
      ).toThrow("[kimak] Combobox parts must be wrapped in ComboboxRoot");
    });

    it("throws when an item text or an indicator is used outside an item", () => {
      vi.spyOn(console, "warn").mockImplementation(() => {});
      const inRoot = (part: Parameters<typeof h>[0]) =>
        defineComponent({ render: () => h(ComboboxRoot, null, () => h(part as never)) });
      expect(() => mount(inRoot(ComboboxItemText))).toThrow(
        "[kimak] ComboboxItemText must be wrapped in ComboboxItem",
      );
      expect(() => mount(inRoot(ComboboxItemIndicator))).toThrow(
        "[kimak] ComboboxItemIndicator must be wrapped in ComboboxItem",
      );
    });

    it("renders the root without an element, and the input with its hidden input as siblings", async () => {
      await renderInto(Example);
      const children = [...part("control").parentElement!.children].map((child) => child.tagName);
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

    it("renders a native text input that the user edits, never with a name of its own", async () => {
      await renderInto(Example, { name: "fruit" });
      expect(input().tagName).toBe("INPUT");
      expect(input()).toHaveAttribute("type", "text");
      expect(input()).toHaveAttribute("role", "combobox");
      expect(input()).toHaveAttribute("autocomplete", "off");
      expect(input()).toHaveAttribute("autocorrect", "off");
      expect(input()).toHaveAttribute("spellcheck", "false");
      expect(input()).not.toHaveAttribute("name");
      expect(input()).not.toBeRequired();
    });

    it("does not mount the list while closed", async () => {
      await renderInto(Example);
      expect(listbox()).toBeNull();
      expect(document.querySelector('[data-slot="positioner"]')).toBeNull();
      expect(input()).toHaveAttribute("aria-expanded", "false");
      expect(input()).not.toHaveAttribute("aria-controls");
      expect(input()).not.toHaveAttribute("aria-activedescendant");
    });

    it("renders the input on the server with the label from items and the hidden value", async () => {
      // The server renders nothing the browser owns: no element is created and none is looked up.
      const touched = [
        vi.spyOn(document, "createElement"),
        vi.spyOn(document, "getElementById"),
        vi.spyOn(document, "querySelector"),
      ];
      const html = await renderToString(
        createSSRApp(Example, { id: "fruit", defaultValue: ["cherry"] }),
      );
      for (const spy of touched) expect(spy).not.toHaveBeenCalled();
      expect(html).toContain('id="fruit"');
      expect(html).toContain('role="combobox"');
      expect(html).toMatch(/<input[^>]*role="combobox"[^>]*value="Cherry"/);
      expect(html).toMatch(/<input[^>]*value="cherry"/);
      expect(html).toContain('aria-expanded="false"');
      expect(html).not.toContain('role="listbox"');
      // An open list is portalled, and a portal renders nothing on the server.
      const open = await renderToString(createSSRApp(Example, { id: "fruit", defaultOpen: true }));
      expect(open).not.toContain('role="listbox"');
      expect(open).toContain('aria-expanded="true"');
    });

    it("hydrates the server markup after server rendering and hydration, with the label and the value", async () => {
      const user = userEvent.setup();
      const props = { id: "fruit", name: "fruit", defaultValue: ["cherry"] };
      const container = document.createElement("div");
      container.innerHTML = await renderToString(createSSRApp(Example, props));
      document.body.append(container);
      expect(input()).toHaveValue("Cherry");
      expect(hiddenInput()).toHaveValue("cherry");

      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      const app = createSSRApp(Example, props);
      app.mount(container);
      await nextTick();
      await settle();
      expect(warn).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
      // Hydration kept the markup and the machine took over.
      expect(input()).toHaveValue("Cherry");
      expect(hiddenInput()).toHaveValue("cherry");
      expect(input()).toHaveAccessibleName("Fruit");
      await user.click(input());
      expect(item("Cherry")).toHaveAttribute("aria-selected", "true");
      await user.click(item("Plum"));
      expect(input()).toHaveValue("Plum");
      expect(hiddenInput()).toHaveValue("plum");
      app.unmount();
    });

    it("keeps the native attributes of the input in the server-rendered markup, and hydrates them without a warning", async () => {
      const props = { id: "fruit", readOnly: true, invalid: true, defaultValue: ["cherry"] };
      const container = document.createElement("div");
      container.innerHTML = await renderToString(createSSRApp(Example, props));
      document.body.append(container);
      expect(input()).toHaveAttribute("readonly");
      expect(input()).toHaveAttribute("autocomplete", "off");
      expect(input()).toHaveAttribute("autocorrect", "off");
      expect(input()).toHaveAttribute("spellcheck", "false");
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      const app = createSSRApp(Example, props);
      app.mount(container);
      await settle();
      expect(warn).not.toHaveBeenCalled();
      expect(input()).toHaveAttribute("readonly");
      expect(input().readOnly).toBe(true);
      expect(input()).toHaveAttribute("spellcheck", "false");
      app.unmount();
    });

    it("mounts twice, once after the other, with a machine of its own each time", async () => {
      const user = userEvent.setup();
      const first = await renderInto(Example, { defaultValue: ["apple"] });
      expect(input()).toHaveValue("Apple");
      first.unmount();
      document.body.innerHTML = "";
      await renderInto(Example, { defaultValue: ["plum"] });
      expect(input()).toHaveValue("Plum");
      await user.click(input());
      expect(item("Plum")).toHaveAttribute("aria-selected", "true");
    });

    it("has no axe violations closed, with the input named by a label", async () => {
      const { container } = await renderInto(Example);
      expect(input()).toHaveAccessibleName("Fruit");
      await expectNoAxeViolations(container);
    });

    it("has no axe violations closed with a selected value and a clear button", async () => {
      const { container } = await renderInto(Example, { defaultValue: ["cherry"] });
      await expectNoAxeViolations(container);
    });

    it("has no axe violations open, with the list named", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { defaultValue: ["cherry"] });
      await user.click(input());
      expect(getByRole("listbox", { name: "Fruits" })).toBeInTheDocument();
      await expectNoAxeViolations(document.body);
    });

    it("has no axe violations open, with groups and a separator", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { layout: "elements", multiple: true, defaultValue: ["cherry"] });
      await user.click(input());
      expect(getByRole("group", { name: "Berries" })).toBeInTheDocument();
      await expectNoAxeViolations(document.body);
    });

    it("has no axe violations open with nothing to show", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await user.type(input(), "zzz");
      await vi.waitFor(() => expect(part("empty")).toHaveTextContent("No results"));
      await expectNoAxeViolations(document.body);
    });

    it("exposes the open state, the text, and the value through useCombobox", async () => {
      const user = userEvent.setup();
      const Status = defineComponent({
        setup() {
          const getCombobox = useCombobox();
          return () => {
            const { open, value, inputValue, highlightedValue, filtering, getValueLabel } =
              getCombobox();
            return h(
              "output",
              `${open ? "open" : "closed"}:${value.map(getValueLabel).join("+") || "none"}:${inputValue || "-"}:${highlightedValue ?? "none"}:${filtering}`,
            );
          };
        },
      });
      await renderTree(() =>
        h(ComboboxRoot, { id: "fruit", items: fruitItems }, () => [
          h(ComboboxInput, { "aria-label": "Fruit" }),
          h(Status),
          h(ComboboxPortal, null, () =>
            h(ComboboxPositioner, null, () =>
              h(ComboboxContent, null, () =>
                h(
                  ComboboxList,
                  { "aria-label": "Fruits" },
                  {
                    item: ({ item: entry }: { item: { value: string; label: string } }) =>
                      h(ComboboxItem, { value: entry.value }, () =>
                        h(ComboboxItemText, null, () => entry.label),
                      ),
                  },
                ),
              ),
            ),
          ),
        ]),
      );
      const status = () => document.querySelector("output") as HTMLOutputElement;
      expect(status()).toHaveTextContent("closed:none:-:none:false");
      await user.click(input());
      expect(status()).toHaveTextContent("open:none:-:none:false");
      await user.keyboard("plu");
      await vi.waitFor(() => expect(status()).toHaveTextContent("open:none:plu:plum:true"));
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
      await renderInto(Example, { forceMount: true, layout: "elements", defaultValue: ["cherry"] });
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
      await renderInto(Example, { forceMount: true, layout: "elements", defaultValue: ["cherry"] });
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
      await renderInto(Example, {
        multiple: true,
        name: "fruit",
        defaultValue: ["apple", "cherry"],
      });
      await user.click(input());
      const list = expectMatchesSpec("list");
      expect(list).toHaveAttribute("aria-multiselectable", "true");
      expect(list).toHaveAttribute("aria-label", "Fruits");
      expect(hiddenInputs()).toHaveLength(3);
      for (const [index] of hiddenInputs().entries()) expectMatchesSpec("hiddenInput", index);
    });

    it("leaves aria-multiselectable off a single combobox", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await user.click(input());
      expect(getByRole("listbox")).not.toHaveAttribute("aria-multiselectable");
    });

    it("keeps the combobox's state on the control: focus, open, and the field flags", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { invalid: true, required: true, readOnly: false });
      expect(part("control")).not.toHaveAttribute("data-focus");
      expect(part("control")).toHaveAttribute("data-invalid", "");
      expect(part("control")).toHaveAttribute("data-required", "");
      await user.click(input());
      expect(part("control")).toHaveAttribute("data-focus", "");
      expect(part("control")).toHaveAttribute("data-state", "open");
    });

    it("gives the options their role, state, value, and aria-selected, and no tab stop", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { defaultValue: ["cherry"] });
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
      await renderInto(Example, { defaultValue: ["cherry"] });
      await user.click(input());
      const indicators = document.querySelectorAll('[data-slot="item-indicator"]');
      expect(indicators).toHaveLength(1);
      expect(item("Cherry").contains(indicators[0]!)).toBe(true);
      expect(indicators[0]).toHaveAttribute("aria-hidden", "true");
      expect(indicators[0]).toHaveAttribute("data-state", "checked");
    });

    it("keeps every indicator mounted with forceMount", async () => {
      const user = userEvent.setup();
      await renderTree(() =>
        h(ComboboxRoot, { id: "fruit", defaultOpen: true, defaultValue: ["apple"] }, () => [
          h(ComboboxInput, { "aria-label": "Fruit" }),
          h(ComboboxPortal, null, () =>
            h(ComboboxPositioner, null, () =>
              h(ComboboxContent, null, () =>
                h(ComboboxList, { "aria-label": "Fruits" }, () => [
                  h(ComboboxItem, { value: "apple" }, () => [
                    h(ComboboxItemText, null, () => "Apple"),
                    h(ComboboxItemIndicator, { forceMount: true }),
                  ]),
                  h(ComboboxItem, { value: "plum" }, () => [
                    h(ComboboxItemText, null, () => "Plum"),
                    h(ComboboxItemIndicator, { forceMount: true }),
                  ]),
                ]),
              ),
            ),
          ),
        ]),
      );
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
      await renderInto(Example, { layout: "elements" });
      await user.click(input());
      const group = getByRole("group", { name: "Berries" });
      const label = getByText("Berries");
      expect(group).toHaveAttribute("aria-labelledby", label.id);
      expect(group.contains(item("Blueberry"))).toBe(true);
      expect(group.contains(item("Plum"))).toBe(false);
      expect(label).toHaveAttribute("data-slot", "label");
      expect(label).not.toHaveAttribute("role");
      const separator = document.querySelector('[data-slot="separator"]');
      expect(separator).toHaveAttribute("aria-hidden", "true");
      expect(separator).not.toHaveAttribute("role");
    });

    it("marks an invalid, required, read-only, and disabled combobox on the input and the control", async () => {
      await renderInto(Example, { invalid: true, required: true, readOnly: true });
      expect(input()).toHaveAttribute("aria-invalid", "true");
      expect(input()).toHaveAttribute("aria-required", "true");
      expect(input()).toHaveAttribute("readonly");
      for (const name of ["data-invalid", "data-required", "data-readonly"]) {
        expect(input()).toHaveAttribute(name, "");
        expect(part("control")).toHaveAttribute(name, "");
      }
      expect(hiddenInput()).toBeRequired();
    });

    it("accepts the template spelling of read-only", async () => {
      await renderInto(Example, { "read-only": true });
      expect(input()).toHaveAttribute("readonly");
      expect(part("control")).toHaveAttribute("data-readonly", "");
    });

    it("disables the input, the buttons, and the hidden inputs natively", async () => {
      await renderInto(Example, { disabled: true, defaultValue: ["cherry"], name: "fruit" });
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
      await renderInto(Example, { id: "country", defaultValue: ["cherry"] });
      // The label points at the id, so it names the input.
      expect(input()).toHaveAccessibleName("Fruit");
      await user.click(input());
      expect(input()).toHaveAttribute("id", "country");
      expect(getByRole("listbox")).toHaveAttribute("id", "country:list");
      expect(input()).toHaveAttribute("aria-controls", "country:list");
      expect(part("control")).toHaveAttribute("id", "country:control");
      expect(part("trigger")).toHaveAttribute("id", "country:trigger");
      expect(part("clear")).toHaveAttribute("id", "country:clear");
      expect(part("positioner")).toHaveAttribute("id", "country:positioner");
      expect(part("content")).toHaveAttribute("id", "country:content");
    });

    it("derives the id of an item and of its text from the id and the value", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { id: "country" });
      await user.click(input());
      expect(item("Apple")).toHaveAttribute("id", "country:item:apple");
      expect(document.querySelector('[data-slot="item-text"]')).toHaveAttribute(
        "id",
        "country:item-text:apple",
      );
    });

    it("points aria-activedescendant at the id of the highlighted item", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { id: "country" });
      await user.click(input());
      await user.keyboard("{ArrowDown}");
      expect(input()).toHaveAttribute("aria-activedescendant", "country:item:apple");
    });

    it("lets ids override the id of a part", async () => {
      const user = userEvent.setup();
      await renderInto(Example, {
        id: "country",
        ids: { list: "country-list", trigger: "country-button" },
      });
      await user.click(input());
      expect(part("trigger")).toHaveAttribute("id", "country-button");
      expect(input()).toHaveAttribute("aria-controls", "country-list");
      expect(getByRole("listbox")).toHaveAttribute("id", "country-list");
    });

    it("lets ids.input override the id of the input", async () => {
      await renderInto(Example, { id: "country", ids: { input: "country-text" } });
      expect(input()).toHaveAttribute("id", "country-text");
    });

    it("generates a stable id for the input when none is given", async () => {
      await renderTree(() =>
        h(ComboboxRoot, null, () => h(ComboboxInput, { "aria-label": "Fruit" })),
      );
      expect(input().id).not.toBe("");
    });
  });

  describe("open state", () => {
    it("starts open with defaultOpen", async () => {
      await renderInto(Example, { defaultOpen: true });
      await settle();
      expect(listbox()).not.toBeNull();
      expect(input()).toHaveAttribute("aria-expanded", "true");
    });

    it("opens and closes uncontrolled and reports onOpenChange once per change", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      await renderInto(Example, { onOpenChange });
      await user.click(input());
      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
      await user.keyboard("{Escape}");
      expect(onOpenChange).toHaveBeenCalledTimes(2);
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
    });

    it("emits update:open and calls onOpenChange once per change", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      const onUpdate = vi.fn();
      await renderInto(Example, { onOpenChange, "onUpdate:open": onUpdate });
      await user.click(input());
      expect(onUpdate).toHaveBeenCalledExactlyOnceWith(true);
      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
      await user.keyboard("{Escape}");
      expect(onUpdate).toHaveBeenCalledTimes(2);
      expect(onUpdate).toHaveBeenLastCalledWith(false);
      expect(onOpenChange).toHaveBeenCalledTimes(2);
    });

    it("toggles with the trigger and keeps focus in the input", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await user.click(part("trigger"));
      expect(listbox()).not.toBeNull();
      expect(input()).toHaveFocus();
      await user.click(part("trigger"));
      expect(listbox()).toBeNull();
      expect(input()).toHaveFocus();
    });

    it("follows the controlled open prop", async () => {
      const user = userEvent.setup();
      const Controlled = defineComponent({
        setup() {
          const open = ref(false);
          return () => [
            h(Example, { open: open.value, onOpenChange: (next: boolean) => (open.value = next) }),
            h("output", null, open.value ? "open" : "closed"),
            h(
              "button",
              { type: "button", onClick: () => (open.value = true) },
              "Open from outside",
            ),
          ];
        },
      });
      await renderInto(Controlled);
      const status = () => document.querySelector("output") as HTMLOutputElement;
      await user.click(getButton("Open from outside"));
      await settle();
      expect(listbox()).not.toBeNull();
      expect(status()).toHaveTextContent("open");
      await focusInput();
      await user.keyboard("{Escape}");
      expect(listbox()).toBeNull();
      expect(status()).toHaveTextContent("closed");
    });

    it("follows a controlled v-model:open", async () => {
      const user = userEvent.setup();
      const open = ref(false);
      await renderTree(() =>
        h(Example, {
          open: open.value,
          "onUpdate:open": (next: boolean) => (open.value = next),
        }),
      );
      await user.click(input());
      expect(open.value).toBe(true);
      expect(listbox()).not.toBeNull();
      await user.keyboard("{Escape}");
      expect(open.value).toBe(false);
      expect(listbox()).toBeNull();
      open.value = true;
      await settle();
      expect(listbox()).not.toBeNull();
    });

    it("stays open when the controlled parent ignores the request to close", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      await renderInto(Example, { open: true, onOpenChange });
      await settle();
      await focusInput();
      await user.keyboard("{Escape}");
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(listbox()).not.toBeNull();
      expect(item("Apple")).toBeInTheDocument();
    });

    it("keeps the positioner, the content, and the empty part mounted while closed with forceMount", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { forceMount: true });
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
      await renderInto(Example);
      await user.click(input());
      const content = getByRole("listbox");

      await user.keyboard("{Escape}");
      expect(getByRole("listbox")).toBe(content);
      expect(part("content")).toHaveAttribute("data-state", "closed");
      expect(input()).toHaveAttribute("aria-expanded", "false");
      // Focus never left the input, and the page was never made inert.
      expect(input()).toHaveFocus();
      expect(document.documentElement.style.overflow).toBe("");

      exit.finish();
      await vi.waitFor(() => expect(listbox()).toBeNull());
    });

    it("does not highlight with the pointer while the list is closing", async () => {
      const user = userEvent.setup();
      const exit = stubExitAnimation();
      await renderInto(Example);
      await user.click(input());
      await user.keyboard("{Escape}");
      await user.hover(item("Cherry"));
      expect(input()).not.toHaveAttribute("aria-activedescendant");
      expect(document.querySelector("[data-highlighted]")).toBeNull();
      exit.finish();
      await vi.waitFor(() => expect(listbox()).toBeNull());
    });
  });

  describe("value", () => {
    it("starts with nothing selected and an empty input", async () => {
      await renderInto(Example);
      expect(input()).toHaveValue("");
      expect(hiddenInput()).toHaveValue("");
      expect(part("clear")).toBeNull();
    });

    it("selects uncontrolled from defaultValue, shows its label, and reports onValueChange once", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      await renderInto(Example, { defaultValue: ["apple"], onValueChange });
      expect(input()).toHaveValue("Apple");
      expect(hiddenInput()).toHaveValue("apple");
      await user.click(part("trigger"));
      expect(item("Apple")).toHaveAttribute("aria-selected", "true");
      await user.click(item("Plum"));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["plum"]);
      expect(input()).toHaveValue("Plum");
      expect(hiddenInput()).toHaveValue("plum");
    });

    it("emits update:value and calls onValueChange once per change", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const onUpdate = vi.fn();
      await renderInto(Example, {
        defaultValue: ["apple"],
        onValueChange,
        "onUpdate:value": onUpdate,
      });
      await user.click(part("trigger"));
      await user.click(item("Plum"));
      expect(onUpdate).toHaveBeenCalledExactlyOnceWith(["plum"]);
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["plum"]);
      await user.click(part("trigger"));
      await user.click(item("Cherry"));
      expect(onUpdate).toHaveBeenCalledTimes(2);
      expect(onUpdate).toHaveBeenLastCalledWith(["cherry"]);
      expect(onValueChange).toHaveBeenCalledTimes(2);
    });

    it("does not report a choice of the value it already has", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const onUpdate = vi.fn();
      await renderInto(Example, {
        defaultValue: ["apple"],
        onValueChange,
        "onUpdate:value": onUpdate,
      });
      await user.click(part("trigger"));
      await user.click(item("Apple"));
      expect(onValueChange).not.toHaveBeenCalled();
      expect(onUpdate).not.toHaveBeenCalled();
      expect(listbox()).toBeNull();
      expect(input()).toHaveValue("Apple");
    });

    it("follows the controlled value prop and shows the new label at once", async () => {
      const user = userEvent.setup();
      const Controlled = defineComponent({
        setup() {
          const current = ref(["apple"]);
          return () => [
            h(Example, {
              value: current.value,
              onValueChange: (next: string[]) => (current.value = next),
            }),
            h(
              "button",
              { type: "button", onClick: () => (current.value = ["plum"]) },
              "Plum from outside",
            ),
          ];
        },
      });
      await renderInto(Controlled);
      await user.click(part("trigger"));
      await user.click(item("Cherry"));
      await settle();
      expect(input()).toHaveValue("Cherry");
      expect(hiddenInput()).toHaveValue("cherry");
      await user.click(getButton("Plum from outside"));
      await vi.waitFor(() => expect(input()).toHaveValue("Plum"));
      expect(hiddenInput()).toHaveValue("plum");
    });

    it("follows a controlled v-model:value", async () => {
      const user = userEvent.setup();
      const current = ref(["apple"]);
      await renderTree(() =>
        h(Example, {
          value: current.value,
          "onUpdate:value": (next: string[]) => (current.value = next),
        }),
      );
      await user.click(part("trigger"));
      await user.click(item("Cherry"));
      await settle();
      expect(current.value).toEqual(["cherry"]);
      expect(input()).toHaveValue("Cherry");
      expect(hiddenInput()).toHaveValue("cherry");
      current.value = ["plum"];
      await settle();
      expect(input()).toHaveValue("Plum");
      expect(hiddenInput()).toHaveValue("plum");
    });

    it("stays unchanged when the controlled parent ignores the change", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      await renderInto(Example, { value: ["apple"], onValueChange });
      await user.click(part("trigger"));
      await user.click(item("Cherry"));
      await settle();
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["cherry"]);
      expect(hiddenInput()).toHaveValue("apple");
      // The list still closes: a choice always ends the interaction.
      expect(listbox()).toBeNull();
    });

    it("selects nothing again when a controlled value is set to an empty array", async () => {
      const { wrapper } = await renderInto(Example, { value: ["apple"] });
      expect(input()).toHaveValue("Apple");
      await wrapper.setProps({ value: [] });
      await settle();
      expect(input()).toHaveValue("");
      expect(hiddenInput()).toHaveValue("");
    });

    it("changes the value through setValue of useCombobox, also while read-only", async () => {
      const onValueChange = vi.fn();
      let setValue: (next: string[]) => void = () => {};
      const Capture = defineComponent({
        setup() {
          const getCombobox = useCombobox();
          setValue = (next) => getCombobox().setValue(next);
          return () => null;
        },
      });
      await renderTree(() =>
        h(ComboboxRoot, { readOnly: true, items: fruitItems, onValueChange }, () => [
          h(ComboboxInput, { "aria-label": "Fruit" }),
          h(Capture),
        ]),
      );
      setValue(["cherry"]);
      await settle();
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["cherry"]);
      expect(input()).toHaveValue("Cherry");
      expect(hiddenInput()).toHaveValue("cherry");
    });

    it("shows the label from items before the list was ever opened", async () => {
      await renderInto(Example, { defaultValue: ["cherry"] });
      expect(input()).toHaveValue("Cherry");
      expect(listbox()).toBeNull();
    });

    it("shows the raw value until the list has been rendered, then the text of the item", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { items: noItems, layout: "elements", defaultValue: ["cherry"] });
      expect(input()).toHaveValue("cherry");
      await user.click(part("trigger"));
      expect(listbox()).not.toBeNull();
      await vi.waitFor(() => expect(input()).toHaveValue("Cherry"));
      await user.keyboard("{Escape}");
      expect(listbox()).toBeNull();
      // The label outlives the list.
      expect(input()).toHaveValue("Cherry");
    });

    it("shows the text of the item that was chosen once the list is gone", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { items: noItems, layout: "elements" });
      await user.click(part("trigger"));
      await user.click(item("Blueberry"));
      expect(listbox()).toBeNull();
      expect(input()).toHaveValue("Blueberry");
    });

    it("learns the label of a selected value from a list that stays in the DOM", async () => {
      await renderInto(Example, {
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
      await renderInto(Example, { items: noItems, layout: "elements", defaultValue: ["plum"] });
      await focusInput();
      await user.clear(input());
      await user.keyboard("ap");
      // Typing opened the list, and its items told the combobox that "plum" is "Plum".
      expect(listbox()).not.toBeNull();
      await settle();
      expect(input()).toHaveValue("ap");
    });

    it("falls back to the raw value when the value matches no item", async () => {
      await renderInto(Example, { defaultValue: ["durian"] });
      expect(input()).toHaveValue("durian");
    });

    it("starts with the default text instead of the label when defaultInputValue is set", async () => {
      await renderInto(Example, { defaultValue: ["cherry"], defaultInputValue: "my text" });
      expect(input()).toHaveValue("my text");
      expect(hiddenInput()).toHaveValue("cherry");
    });

    it("leaves defaultInputValue undefined for the machine unless the consumer passes it", async () => {
      let service: ComboboxService | undefined;
      const Probe = defineComponent({
        setup() {
          service = useComboboxService();
          return () => null;
        },
      });
      const tree = (props: Record<string, unknown>) =>
        renderTree(() =>
          h(ComboboxRoot, { items: fruitItems, defaultValue: ["cherry"], ...props }, () => [
            h(Probe),
            h(ComboboxInput, { "aria-label": "Fruit" }),
          ]),
        );
      const first = await tree({});
      expect(service?.getSnapshot().props.defaultInputValue).toBeUndefined();
      expect(input()).toHaveValue("Cherry");
      first.unmount();
      document.body.innerHTML = "";
      await tree({ defaultInputValue: "" });
      expect(service?.getSnapshot().props.defaultInputValue).toBe("");
      expect(input()).toHaveValue("");
    });

    it("lets a parent that gives items from a server have its labels read", async () => {
      const { wrapper } = await renderInto(Example, {
        defaultValue: ["x1"],
        items: [{ value: "x1", label: "From server" }],
      });
      expect(input()).toHaveValue("From server");
      await wrapper.setProps({ items: [{ value: "x1", label: "Renamed" }] });
      await settle();
      expect(input()).toHaveValue("From server");
    });
  });

  describe("input value", () => {
    it("follows the controlled inputValue prop and reports the text the user types", async () => {
      const user = userEvent.setup();
      const onInputValueChange = vi.fn();
      const Controlled = defineComponent({
        setup() {
          const text = ref("");
          return () =>
            h(Example, {
              inputValue: text.value,
              onInputValueChange: (next: string) => {
                onInputValueChange(next);
                text.value = next;
              },
            });
        },
      });
      await renderInto(Controlled);
      await user.type(input(), "pl");
      expect(onInputValueChange.mock.calls.map((call) => call[0])).toEqual(["p", "pl"]);
      expect(input()).toHaveValue("pl");
    });

    it("follows a controlled v-model:inputValue", async () => {
      const user = userEvent.setup();
      const text = ref("");
      await renderTree(() =>
        h(Example, {
          inputValue: text.value,
          "onUpdate:inputValue": (next: string) => (text.value = next),
        }),
      );
      await user.type(input(), "pl");
      expect(text.value).toBe("pl");
      expect(input()).toHaveValue("pl");
      text.value = "cherry";
      await settle();
      expect(input()).toHaveValue("cherry");
    });

    it("emits update:inputValue and calls onInputValueChange once per change", async () => {
      const user = userEvent.setup();
      const onInputValueChange = vi.fn();
      const onUpdate = vi.fn();
      await renderInto(Example, { onInputValueChange, "onUpdate:inputValue": onUpdate });
      await user.type(input(), "pl");
      expect(onUpdate.mock.calls.map((call) => call[0])).toEqual(["p", "pl"]);
      expect(onInputValueChange.mock.calls.map((call) => call[0])).toEqual(["p", "pl"]);
    });

    it("keeps the text a controlled parent holds when it ignores a change", async () => {
      const user = userEvent.setup();
      const onInputValueChange = vi.fn();
      await renderInto(Example, { inputValue: "fixed", onInputValueChange });
      await user.type(input(), "x");
      await settle();
      expect(onInputValueChange).toHaveBeenCalledWith("fixedx");
      expect(input()).toHaveValue("fixed");
    });

    it("changes the text through setInputValue of useCombobox", async () => {
      let setInputValue: (next: string) => void = () => {};
      const Capture = defineComponent({
        setup() {
          const getCombobox = useCombobox();
          setInputValue = (next) => getCombobox().setInputValue(next);
          return () => null;
        },
      });
      await renderTree(() =>
        h(ComboboxRoot, null, () => [h(ComboboxInput, { "aria-label": "Fruit" }), h(Capture)]),
      );
      setInputValue("typed");
      await settle();
      expect(input()).toHaveValue("typed");
    });
  });

  describe("composition onto other elements", () => {
    it("composes the parts onto other elements with as", async () => {
      const user = userEvent.setup();
      await renderTree(() =>
        h(ComboboxRoot, { id: "fruit", defaultOpen: true, defaultValue: ["plum"] }, () => [
          h(ComboboxControl, { as: "section" }, () => [
            h(ComboboxInput, { "aria-label": "Fruit", "data-extra": "input" }),
            h(ComboboxClear, { "aria-label": "Clear", as: "a", href: "#clear" }),
            h(ComboboxTrigger, { "aria-label": "Open", as: "span", role: "button" }),
          ]),
          h(ComboboxPortal, null, () =>
            h(ComboboxPositioner, { as: "section" }, () =>
              h(ComboboxContent, { as: "article" }, () =>
                h(ComboboxList, { "aria-label": "Fruits", as: "ul" }, () =>
                  h(ComboboxItem, { value: "plum", as: "li" }, () => [
                    h(ComboboxItemText, { as: "b" }, () => "Plum"),
                    h(ComboboxItemIndicator, { as: "i" }),
                  ]),
                ),
              ),
            ),
          ),
        ]),
      );
      await settle();
      expect(part("control").tagName).toBe("SECTION");
      expect(input()).toHaveAttribute("data-extra", "input");
      expect(part("clear").tagName).toBe("A");
      expect(part("trigger").tagName).toBe("SPAN");
      expect(part("positioner").tagName).toBe("SECTION");
      expect(part("content").tagName).toBe("ARTICLE");
      expect(getByRole("listbox").tagName).toBe("UL");
      expect(item("Plum").tagName).toBe("LI");
      expect(part("item-text").tagName).toBe("B");
      expect(part("item-indicator").tagName).toBe("I");
      // The parts keep what the combobox wrote.
      expect(item("Plum")).toHaveAttribute("data-value", "plum");
      expect(item("Plum")).toHaveAttribute("aria-selected", "true");
      await user.click(part("trigger"));
      expect(listbox()).toBeNull();
    });

    it("drops the native button attributes when the buttons compose onto other elements", async () => {
      await renderTree(() =>
        h(ComboboxRoot, { disabled: true, defaultValue: ["plum"], items: fruitItems }, () =>
          h(ComboboxControl, null, () => [
            h(ComboboxInput, { "aria-label": "Fruit" }),
            h(ComboboxClear, { "aria-label": "Clear", as: "a" }),
            h(ComboboxTrigger, { "aria-label": "Open", as: "span" }),
          ]),
        ),
      );
      for (const slot of ["clear", "trigger"]) {
        expect(part(slot)).not.toHaveAttribute("type");
        expect(part(slot)).not.toHaveAttribute("disabled");
        expect(part(slot)).toHaveAttribute("data-disabled", "");
      }
    });

    it("merges the consumer's attributes and handlers with the combobox's, and the consumer wins", async () => {
      const user = userEvent.setup();
      const onKeydown = vi.fn();
      const onItemClick = vi.fn();
      const onValueChange = vi.fn();
      await renderTree(() =>
        h(ComboboxRoot, { defaultOpen: true, onValueChange }, () => [
          h(ComboboxInput, {
            "aria-label": "Fruit",
            class: "mine",
            "data-slot": "mine",
            onKeydown,
          }),
          h(ComboboxPortal, null, () =>
            h(ComboboxPositioner, null, () =>
              h(ComboboxContent, null, () =>
                h(ComboboxList, { "aria-label": "Fruits" }, () =>
                  h(ComboboxItem, { value: "plum", onClick: onItemClick }, () =>
                    h(ComboboxItemText, null, () => "Plum"),
                  ),
                ),
              ),
            ),
          ),
        ]),
      );
      await settle();
      expect(input()).toBeNull();
      const field = getByRole("combobox");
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

    it("does not run the consumer's click listener of a disabled item", async () => {
      const user = userEvent.setup();
      const onItemClick = vi.fn();
      const onValueChange = vi.fn();
      await renderTree(() =>
        h(ComboboxRoot, { defaultOpen: true, onValueChange }, () => [
          h(ComboboxInput, { "aria-label": "Fruit" }),
          h(ComboboxPortal, null, () =>
            h(ComboboxPositioner, null, () =>
              h(ComboboxContent, null, () =>
                h(ComboboxList, { "aria-label": "Fruits" }, () =>
                  h(ComboboxItem, { value: "plum", disabled: true, onClick: onItemClick }, () =>
                    h(ComboboxItemText, null, () => "Plum"),
                  ),
                ),
              ),
            ),
          ),
        ]),
      );
      await settle();
      await user.click(item("Plum"));
      expect(onItemClick).not.toHaveBeenCalled();
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("exposes the input element through the instance of the input", async () => {
      const inputRef = ref<{ input: HTMLInputElement | null } | null>(null);
      await renderTree(() =>
        h(ComboboxRoot, { defaultValue: ["plum"], items: fruitItems }, () =>
          h(ComboboxInput, { "aria-label": "Fruit", ref: inputRef }),
        ),
      );
      expect(inputRef.value?.input).toBe(input());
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
          expect(
            [...document.querySelectorAll('[role="option"]')].map((option) => option.textContent),
          ).toEqual(["Cherry", "Cranberry"]);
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
      await renderInto(Example, { onValueChange, ...outcome.props });
      await focusInput();
      if (outcome.before) await user.keyboard(outcome.before);
      await press(user, binding, { character: outcome.character ?? "a" });
      await settle();
      outcome.check(onValueChange);
    });
  });
});
