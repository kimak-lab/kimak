import userEvent from "@testing-library/user-event";
import { machinePropKeys } from "@kimak/core";
import { selectAnatomy, selectSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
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
import { Example, fruitItems, hiddenInput, trigger, value } from "./__fixtures__/example.js";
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

const item = (name: string) => getByRole("option", { name });
const listbox = () => queryByRole("listbox");
const focusTrigger = () => focus(trigger());
/** The data attribute or ARIA names of an element that start with `prefix`. */
const attributesOf = (element: Element, prefix: string) =>
  element
    .getAttributeNames()
    .filter((name) => name.startsWith(prefix) && name !== "data-scope" && name !== "data-slot");

describe("Select", () => {
  afterEach(() => {
    unmountAll();
    delete (Element.prototype as Partial<Element>).getAnimations;
    vi.restoreAllMocks();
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

    it("declares every machine prop from the spec", () => {
      expect(Object.keys(SelectRoot.props)).toEqual(
        expect.arrayContaining([...machinePropKeys(selectSpec)]),
      );
    });

    it.each([
      ["SelectTrigger", SelectTrigger, { "aria-label": "Fruit" }],
      ["SelectValue", SelectValue, {}],
      ["SelectPositioner", SelectPositioner, {}],
      ["SelectContent", SelectContent, {}],
      ["SelectItem", SelectItem, { value: "apple" }],
      ["SelectGroup", SelectGroup, {}],
      ["SelectLabel", SelectLabel, {}],
      ["SelectSeparator", SelectSeparator, {}],
    ])("throws when %s is used outside its root", (_name, component, props) => {
      vi.spyOn(console, "warn").mockImplementation(() => {});
      expect(() =>
        mount(component as Component, { props: props as Record<string, unknown> }),
      ).toThrow("[kimak] Select parts must be wrapped in SelectRoot");
    });

    it("throws when an item text or an indicator is used outside an item", () => {
      vi.spyOn(console, "warn").mockImplementation(() => {});
      const inRoot = (part: Parameters<typeof h>[0]) =>
        defineComponent({ render: () => h(SelectRoot, null, () => h(part as never)) });
      expect(() => mount(inRoot(SelectItemText))).toThrow(
        "[kimak] SelectItemText must be wrapped in SelectItem",
      );
      expect(() => mount(inRoot(SelectItemIndicator))).toThrow(
        "[kimak] SelectItemIndicator must be wrapped in SelectItem",
      );
    });

    it("renders the root without an element, the trigger and its hidden input as siblings", async () => {
      await renderInto(Example);
      const children = [...trigger().parentElement!.children].map((child) => child.tagName);
      expect(children).toEqual(["LABEL", "BUTTON", "INPUT", "BUTTON"]);
      expect(trigger().nextElementSibling).toBe(hiddenInput());
      expect(trigger().contains(hiddenInput())).toBe(false);
      expect(hiddenInput()).not.toHaveAttribute("id");
    });

    it("does not mount the list while closed", async () => {
      await renderInto(Example);
      expect(listbox()).toBeNull();
      expect(document.querySelector('[data-slot="positioner"]')).toBeNull();
      expect(trigger()).toHaveAttribute("aria-expanded", "false");
      expect(trigger()).not.toHaveAttribute("aria-controls");
    });

    it("renders the trigger on the server with the label from items and the hidden value", async () => {
      // The server renders nothing the browser owns: no element is created and none is looked up.
      const touched = [
        vi.spyOn(document, "createElement"),
        vi.spyOn(document, "getElementById"),
        vi.spyOn(document, "querySelector"),
      ];
      const html = await renderToString(
        createSSRApp(Example, { id: "fruit", defaultValue: "cherry", items: fruitItems }),
      );
      for (const spy of touched) expect(spy).not.toHaveBeenCalled();
      expect(html).toContain('id="fruit"');
      expect(html).toContain('role="combobox"');
      expect(html).toContain("Cherry");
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
      const props = { id: "fruit", name: "fruit", defaultValue: "cherry", items: fruitItems };
      const container = document.createElement("div");
      container.innerHTML = await renderToString(createSSRApp(Example, props));
      document.body.append(container);
      expect(value()).toHaveTextContent("Cherry");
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
      expect(value()).toHaveTextContent("Cherry");
      expect(hiddenInput()).toHaveValue("cherry");
      expect(trigger()).toHaveAccessibleName("Fruit");
      await user.click(trigger());
      expect(item("Cherry")).toHaveFocus();
      await user.click(item("Plum"));
      expect(value()).toHaveTextContent("Plum");
      expect(hiddenInput()).toHaveValue("plum");
      app.unmount();
    });

    it("has no axe violations closed, with the trigger named by a label", async () => {
      const { container } = await renderInto(Example);
      expect(trigger()).toHaveAttribute("role", "combobox");
      expect(trigger()).toHaveAccessibleName("Fruit");
      await expectNoAxeViolations(container);
    });

    it("has no axe violations open", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { defaultValue: "cherry", items: fruitItems });
      await user.click(trigger());
      await settle();
      expect(listbox()).toHaveAccessibleName("Fruit");
      await expectNoAxeViolations(document.body);
    });

    it("exposes the open state and the value through useSelect", async () => {
      const user = userEvent.setup();
      const Status = defineComponent({
        setup() {
          const getSelect = useSelect();
          return () => {
            const { open, value: current, valueLabel, highlightedValue } = getSelect();
            return h(
              "output",
              `${open ? "open" : "closed"}:${current || "none"}:${valueLabel ?? "-"}:${highlightedValue ?? "none"}`,
            );
          };
        },
      });
      await renderTree(() =>
        h(SelectRoot, { id: "fruit", items: fruitItems }, () => [
          h(SelectTrigger, { "aria-label": "Fruit" }, () => h(SelectValue)),
          h(Status),
          h(SelectPortal, null, () =>
            h(SelectPositioner, null, () =>
              h(SelectContent, null, () => [
                h(SelectItem, { value: "apple" }, () => h(SelectItemText, null, () => "Apple")),
                h(SelectItem, { value: "cherry" }, () => h(SelectItemText, null, () => "Cherry")),
              ]),
            ),
          ),
        ]),
      );
      const status = () => document.querySelector("output") as HTMLOutputElement;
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

    it("emits only what the spec lists on every part while the list is closed", async () => {
      await renderInto(Example, { forceMount: true });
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
      await renderInto(Example, { defaultValue: "cherry", items: fruitItems });
      await user.click(trigger());
      await settle();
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
      const { container } = await renderInto(Example);
      await user.click(trigger());
      const content = getByRole("listbox");
      expect(container.contains(content)).toBe(false);
      expect(content.parentElement).toHaveAttribute("data-slot", "positioner");
      expect(content.parentElement?.parentElement).toBe(document.body);
    });

    it("gives the options their role, state, value, and aria-selected", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { defaultValue: "cherry" });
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
      await renderInto(Example, { defaultValue: "cherry" });
      await user.click(trigger());
      const indicators = document.querySelectorAll('[data-slot="item-indicator"]');
      expect(indicators).toHaveLength(1);
      expect(item("Cherry").contains(indicators[0]!)).toBe(true);
      expect(indicators[0]).toHaveAttribute("aria-hidden", "true");
      expect(indicators[0]).toHaveAttribute("data-state", "checked");
    });

    it("keeps every indicator mounted with forceMount", async () => {
      const user = userEvent.setup();
      await renderTree(() =>
        h(SelectRoot, { id: "fruit", defaultOpen: true, defaultValue: "apple" }, () => [
          h(SelectTrigger, { "aria-label": "Fruit" }),
          h(SelectPortal, null, () =>
            h(SelectPositioner, null, () =>
              h(SelectContent, null, () => [
                h(SelectItem, { value: "apple" }, () => [
                  h(SelectItemText, null, () => "Apple"),
                  h(SelectItemIndicator, { forceMount: true }),
                ]),
                h(SelectItem, { value: "plum" }, () => [
                  h(SelectItemText, null, () => "Plum"),
                  h(SelectItemIndicator, { forceMount: true }),
                ]),
              ]),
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
      await renderInto(Example);
      await user.click(trigger());
      await settle();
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

    it("renders the icon slot hidden from assistive technology, empty by default", async () => {
      await renderInto(Example);
      const icon = document.querySelector('[data-scope="select"][data-slot="icon"]');
      expect(icon).toHaveAttribute("aria-hidden", "true");
      expect(icon?.tagName).toBe("SPAN");
      expect(icon).toBeEmptyDOMElement();
      expect(trigger().contains(icon)).toBe(true);
    });

    it("marks an invalid, required, and read-only select on the trigger", async () => {
      await renderInto(Example, { invalid: true, required: true, readOnly: true });
      expect(trigger()).toHaveAttribute("aria-invalid", "true");
      expect(trigger()).toHaveAttribute("aria-required", "true");
      expect(trigger()).toHaveAttribute("aria-readonly", "true");
      for (const name of ["data-invalid", "data-required", "data-readonly"]) {
        expect(trigger()).toHaveAttribute(name, "");
      }
    });

    it("accepts the template spelling of read-only", async () => {
      // `<SelectRoot read-only>` compiles to `{ "read-only": "" }`, which Vue camelizes.
      await renderInto(Example, { "read-only": "" });
      expect(trigger()).toHaveAttribute("aria-readonly", "true");
    });
  });

  describe("ids", () => {
    it("gives the trigger the id and derives the other ids from it", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { id: "country", defaultValue: "cherry" });
      // The label points at the id, so it names the trigger while the page is not inert.
      expect(trigger()).toHaveAccessibleName("Fruit");
      await user.click(trigger());
      await settle();
      expect(trigger()).toHaveAttribute("id", "country");
      expect(getByRole("listbox")).toHaveAttribute("id", "country:content");
      expect(trigger()).toHaveAttribute("aria-controls", "country:content");
      expect(document.querySelector('[data-slot="positioner"]')).toHaveAttribute(
        "id",
        "country:positioner",
      );
      expect(value()).toHaveAttribute("id", "country:value");
    });

    it("derives the id of an item and of its text from the id and the value", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { id: "country" });
      await user.click(trigger());
      expect(item("Apple")).toHaveAttribute("id", "country:item:apple");
      expect(document.querySelector('[data-slot="item-text"]')).toHaveAttribute(
        "id",
        "country:item-text:apple",
      );
    });

    it("lets ids override the id of a part", async () => {
      const user = userEvent.setup();
      await renderInto(Example, {
        id: "country",
        ids: { content: "country-list", trigger: "country-button" },
      });
      await user.click(trigger());
      await settle();
      expect(trigger()).toHaveAttribute("id", "country-button");
      expect(trigger()).toHaveAttribute("aria-controls", "country-list");
      expect(getByRole("listbox")).toHaveAttribute("id", "country-list");
    });

    it("generates a stable id for the trigger when none is given, and the label can point at it", async () => {
      await renderTree(() => [
        h("label", { for: "" }, "unused"),
        h(SelectRoot, null, () => h(SelectTrigger, { "aria-label": "Fruit" })),
      ]);
      expect(trigger().id).not.toBe("");
    });
  });

  describe("open state", () => {
    it("starts open with defaultOpen", async () => {
      await renderInto(Example, { defaultOpen: true });
      expect(listbox()).not.toBeNull();
      expect(trigger()).toHaveAttribute("aria-expanded", "true");
    });

    it("opens and closes uncontrolled and reports onOpenChange once per change", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      await renderInto(Example, { onOpenChange });
      await user.click(trigger());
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
      await user.click(trigger());
      expect(onUpdate).toHaveBeenCalledExactlyOnceWith(true);
      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
      await user.keyboard("{Escape}");
      expect(onUpdate).toHaveBeenCalledTimes(2);
      expect(onUpdate).toHaveBeenLastCalledWith(false);
      expect(onOpenChange).toHaveBeenCalledTimes(2);
    });

    it("closes on a second click of the trigger when the page is not modal", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { modal: false });
      await user.click(trigger());
      expect(listbox()).not.toBeNull();
      await user.click(trigger());
      expect(listbox()).toBeNull();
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
      await user.click(trigger());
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
      await user.keyboard("{Escape}");
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(listbox()).not.toBeNull();
      expect(item("Apple")).toBeInTheDocument();
    });

    it("keeps the positioner and the content mounted while closed with forceMount", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { forceMount: true });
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
      const { container } = await renderInto(Example);
      await user.click(trigger());
      const content = getByRole("listbox");

      await user.keyboard("{Escape}");
      expect(getByRole("listbox")).toBe(content);
      expect(content).toHaveAttribute("data-state", "closed");
      expect(trigger()).toHaveAttribute("aria-expanded", "false");
      // The page is usable again while the exit animation plays.
      expect(trigger()).toHaveFocus();
      expect(container).not.toHaveAttribute("inert");
      expect(document.documentElement.style.overflow).toBe("");

      exit.finish();
      await vi.waitFor(() => expect(listbox()).toBeNull());
    });
  });

  describe("value", () => {
    it("starts with nothing selected and the placeholder shown", async () => {
      await renderInto(Example);
      expect(value()).toHaveTextContent("Pick a fruit");
      expect(trigger()).toHaveAttribute("data-placeholder", "");
      expect(hiddenInput()).toHaveValue("");
    });

    it("selects uncontrolled from defaultValue and reports onValueChange once", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      await renderInto(Example, { defaultValue: "apple", items: fruitItems, onValueChange });
      expect(value()).toHaveTextContent("Apple");
      await user.click(trigger());
      expect(item("Apple")).toHaveAttribute("aria-selected", "true");
      await user.click(item("Plum"));
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("plum");
      expect(value()).toHaveTextContent("Plum");
      expect(hiddenInput()).toHaveValue("plum");
      expect(trigger()).not.toHaveAttribute("data-placeholder");
    });

    it("emits update:value and calls onValueChange once per change", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const onUpdate = vi.fn();
      await renderInto(Example, {
        defaultValue: "apple",
        onValueChange,
        "onUpdate:value": onUpdate,
      });
      await user.click(trigger());
      await user.click(item("Plum"));
      expect(onUpdate).toHaveBeenCalledExactlyOnceWith("plum");
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("plum");
      await user.click(trigger());
      await user.click(item("Cherry"));
      expect(onUpdate).toHaveBeenCalledTimes(2);
      expect(onUpdate).toHaveBeenLastCalledWith("cherry");
      expect(onValueChange).toHaveBeenCalledTimes(2);
    });

    it("does not report a choice of the value it already has", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const onUpdate = vi.fn();
      await renderInto(Example, {
        defaultValue: "apple",
        onValueChange,
        "onUpdate:value": onUpdate,
      });
      await user.click(trigger());
      await user.click(item("Apple"));
      expect(onValueChange).not.toHaveBeenCalled();
      expect(onUpdate).not.toHaveBeenCalled();
      expect(listbox()).toBeNull();
    });

    it("follows the controlled value prop and shows the new label at once", async () => {
      const user = userEvent.setup();
      const Controlled = defineComponent({
        setup() {
          const current = ref("apple");
          return () => [
            h(Example, {
              value: current.value,
              onValueChange: (next: string) => (current.value = next),
              items: fruitItems,
            }),
            h(
              "button",
              { type: "button", onClick: () => (current.value = "plum") },
              "Plum from outside",
            ),
          ];
        },
      });
      await renderInto(Controlled);
      await user.click(trigger());
      await user.click(item("Cherry"));
      await settle();
      expect(value()).toHaveTextContent("Cherry");
      expect(hiddenInput()).toHaveValue("cherry");
      await user.click(getButton("Plum from outside"));
      await settle();
      expect(value()).toHaveTextContent("Plum");
      expect(hiddenInput()).toHaveValue("plum");
    });

    it("follows a controlled v-model:value", async () => {
      const user = userEvent.setup();
      const current = ref("apple");
      await renderTree(() =>
        h(Example, {
          value: current.value,
          "onUpdate:value": (next: string) => (current.value = next),
          items: fruitItems,
        }),
      );
      await user.click(trigger());
      await user.click(item("Cherry"));
      await settle();
      expect(current.value).toBe("cherry");
      expect(value()).toHaveTextContent("Cherry");
      expect(hiddenInput()).toHaveValue("cherry");
      current.value = "plum";
      await settle();
      expect(value()).toHaveTextContent("Plum");
      expect(hiddenInput()).toHaveValue("plum");
    });

    it("stays unchanged when the controlled parent ignores the change", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      await renderInto(Example, { value: "apple", onValueChange, items: fruitItems });
      await user.click(trigger());
      await user.click(item("Cherry"));
      await settle();
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("cherry");
      expect(value()).toHaveTextContent("Apple");
      expect(hiddenInput()).toHaveValue("apple");
      // The list still closes: a choice always ends the interaction.
      expect(listbox()).toBeNull();
    });

    it("selects nothing again when a controlled value is set to the empty string", async () => {
      const { wrapper } = await renderInto(Example, { value: "apple", items: fruitItems });
      expect(value()).toHaveTextContent("Apple");
      await wrapper.setProps({ value: "" });
      await settle();
      expect(value()).toHaveTextContent("Pick a fruit");
      expect(trigger()).toHaveAttribute("data-placeholder", "");
      expect(hiddenInput()).toHaveValue("");
    });

    it("changes the value through setValue of useSelect, also while read-only", async () => {
      const onValueChange = vi.fn();
      let setValue: (next: string) => void = () => {};
      const Capture = defineComponent({
        setup() {
          const getSelect = useSelect();
          setValue = (next) => getSelect().setValue(next);
          return () => null;
        },
      });
      await renderTree(() =>
        h(SelectRoot, { readOnly: true, items: fruitItems, onValueChange }, () => [
          h(SelectTrigger, { "aria-label": "Fruit" }, () => h(SelectValue)),
          h(Capture),
        ]),
      );
      setValue("cherry");
      await settle();
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("cherry");
      expect(value()).toHaveTextContent("Cherry");
      expect(hiddenInput()).toHaveValue("cherry");
    });
  });

  describe("value part", () => {
    it("shows the placeholder while nothing is selected", async () => {
      await renderInto(Example);
      expect(value()).toHaveTextContent("Pick a fruit");
      expect(value()).toHaveAttribute("data-placeholder", "");
    });

    it("renders nothing without a placeholder", async () => {
      await renderTree(() =>
        h(SelectRoot, null, () =>
          h(SelectTrigger, { "aria-label": "Fruit" }, () => h(SelectValue)),
        ),
      );
      expect(value()).toBeEmptyDOMElement();
    });

    it("shows the label from items before the list was ever opened", async () => {
      await renderInto(Example, { defaultValue: "cherry", items: fruitItems });
      expect(value()).toHaveTextContent("Cherry");
      expect(listbox()).toBeNull();
    });

    it("shows the raw value until the list has been rendered, then the text of the item", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { defaultValue: "cherry" });
      expect(value()).toHaveTextContent("cherry");
      await user.click(trigger());
      await vi.waitFor(() => expect(value()).toHaveTextContent("Cherry"));
      await user.keyboard("{Escape}");
      expect(listbox()).toBeNull();
      // The label outlives the list.
      expect(value()).toHaveTextContent("Cherry");
    });

    it("shows the text of the item that was chosen once the list is gone", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await user.click(trigger());
      await user.click(item("Blueberry"));
      expect(listbox()).toBeNull();
      expect(value()).toHaveTextContent("Blueberry");
    });

    it("learns the label from a list that stays in the DOM", async () => {
      await renderInto(Example, { defaultValue: "plum", forceMount: true });
      await settle();
      expect(value()).toHaveTextContent("Plum");
    });

    it("lets its children replace the label and the placeholder", async () => {
      const user = userEvent.setup();
      await renderTree(() =>
        h(SelectRoot, { defaultValue: "cherry", items: fruitItems }, () =>
          h(SelectTrigger, { "aria-label": "Fruit" }, () =>
            h(SelectValue, { placeholder: "Pick" }, () => "Custom"),
          ),
        ),
      );
      expect(value()).toHaveTextContent("Custom");
      await user.click(trigger());
      expect(value()).toHaveTextContent("Custom");
    });

    it("falls back to the raw value when the value matches no item", async () => {
      await renderInto(Example, { defaultValue: "durian", items: fruitItems });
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
        props?: Record<string, unknown>;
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
      await renderInto(Example, { items: fruitItems, onValueChange, ...outcome.props });
      if (binding.slot === "trigger") {
        await focusTrigger();
      } else {
        // A click opens the list and puts focus on the selected item, else on the content.
        await user.click(trigger());
        expect(listbox()).not.toBeNull();
        if (outcome.before) await user.keyboard(outcome.before);
      }
      await press(user, binding, { character: outcome.character ?? "a" });
      await settle();
      outcome.check(onValueChange);
    });

    it("selects the focused item with Enter and closes the list", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      await renderInto(Example, { onValueChange });
      await focusTrigger();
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
      await renderInto(Example, { onValueChange });
      await focusTrigger();
      await user.keyboard("{ArrowDown}{ArrowDown}");
      expect(item("Cherry")).toHaveFocus();
      await user.keyboard(" ");
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith("cherry");
      expect(listbox()).toBeNull();
    });

    it("stops at the ends of the list unless loopFocus is set", async () => {
      const user = userEvent.setup();
      const { unmount } = await renderInto(Example, { defaultValue: "plum" });
      await user.click(trigger());
      await user.keyboard("{ArrowDown}");
      expect(item("Plum")).toHaveFocus();
      unmount();
      await renderInto(Example, { defaultValue: "plum", loopFocus: true });
      await user.click(trigger());
      await user.keyboard("{ArrowDown}");
      expect(item("Apple")).toHaveFocus();
    });

    it("skips the disabled item with the arrow keys", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { defaultValue: "apple" });
      await user.click(trigger());
      await user.keyboard("{ArrowDown}");
      expect(item("Cherry")).toHaveFocus();
      await user.keyboard("{ArrowUp}");
      expect(item("Apple")).toHaveFocus();
    });
  });
});
