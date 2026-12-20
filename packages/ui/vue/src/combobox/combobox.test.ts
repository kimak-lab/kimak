import userEvent from "@testing-library/user-event";
import {
  ComboboxClear as ComboboxClearPart,
  ComboboxEmpty as ComboboxEmptyPart,
  ComboboxGroup as ComboboxGroupPart,
  ComboboxLabel as ComboboxLabelPart,
  ComboboxList as ComboboxListPart,
  ComboboxRoot,
  ComboboxSeparator as ComboboxSeparatorPart,
  ComboboxTrigger as ComboboxTriggerPart,
} from "@kimak/headless-vue/combobox";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { createSSRApp, defineComponent, h, ref, type VNodeChild } from "vue";
import { renderToString } from "vue/server-renderer";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getAllByRole,
  getByRole,
  renderInto,
  renderTree,
  settle,
  unmountAll,
} from "../dropdown-menu/__fixtures__/queries.js";
import { Field, FieldDescription, FieldError, FieldLabel } from "../field/index.js";
import {
  Combobox,
  ComboboxClear,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
  comboboxControlAttrs,
  comboboxItemAttrs,
  comboboxSizes,
  createComboboxFilter,
  filterComboboxItems,
  useCombobox,
  useComboboxItems,
} from "./index.js";

const input = () => document.querySelector<HTMLInputElement>('[data-slot="input"]')!;
const item = (name: string) => getByRole("option", name);
const options = () => getAllByRole("option").map((option) => option.textContent);
const part = (slot: string) => document.querySelector<HTMLElement>(`[data-slot="${slot}"]`);

const fruits = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana", disabled: true },
  { value: "cherry", label: "Cherry" },
  { value: "plum", label: "Plum" },
] as const;

/** The `item` slot of the examples: one option for each visible fruit. */
const fruitItem = ({ item: fruit }: { item: (typeof fruits)[number] }): VNodeChild =>
  h(
    ComboboxItem,
    { value: fruit.value, disabled: "disabled" in fruit ? fruit.disabled : undefined },
    () => fruit.label,
  );

/** A combobox with a labelled input, an empty message, and a list of the fruits. Attributes go to the root. */
const Example = defineComponent({
  name: "ComboboxSugarExample",
  inheritAttrs: false,
  setup(_props, { attrs }) {
    return () =>
      h(Combobox, { items: fruits, ...attrs }, () => [
        h(ComboboxInput, { "aria-label": "Fruit", placeholder: "Search fruit", class: "field" }),
        h(ComboboxContent, { class: "panel" }, () => [
          h(ComboboxEmpty, null, () => "No results."),
          h(ComboboxList, { "aria-label": "Fruits", class: "list" }, { item: fruitItem }),
        ]),
      ]);
  },
});

afterEach(() => {
  unmountAll();
  vi.restoreAllMocks();
});

describe("Combobox sugar", () => {
  it("exposes the headless parts it does not change as flat exports and static members", () => {
    expect(Combobox.Root).toBe(ComboboxRoot);
    expect(Combobox.Input).toBe(ComboboxInput);
    expect(Combobox.Content).toBe(ComboboxContent);
    expect(Combobox.List).toBe(ComboboxList);
    expect(Combobox.Item).toBe(ComboboxItem);
    expect(Combobox.Empty).toBe(ComboboxEmpty);
    expect(Combobox.Group).toBe(ComboboxGroup);
    expect(Combobox.Label).toBe(ComboboxLabel);
    expect(Combobox.Separator).toBe(ComboboxSeparator);
    expect(ComboboxList).toBe(ComboboxListPart);
    expect(ComboboxEmpty).toBe(ComboboxEmptyPart);
    expect(ComboboxGroup).toBe(ComboboxGroupPart);
    expect(ComboboxLabel).toBe(ComboboxLabelPart);
    expect(ComboboxSeparator).toBe(ComboboxSeparatorPart);
    expect(ComboboxClear).toBe(ComboboxClearPart);
    expect(ComboboxTrigger).toBe(ComboboxTriggerPart);
    // The static members live on a copy: the headless root does not carry them.
    expect(ComboboxRoot).not.toHaveProperty("Input");
  });

  describe("the bundled input", () => {
    it("renders the whole control: the input, its hidden input, and the trigger", async () => {
      await renderInto(Example, { name: "fruit" });
      const control = part("control")!;
      expect([...control.children].map((child) => child.getAttribute("data-slot"))).toEqual([
        "input",
        "hiddenInput",
        "trigger",
      ]);
      expect(control.tagName).toBe("DIV");
      expect(part("input")).toBe(input());
      expect(part("hiddenInput")).toHaveAttribute("name", "fruit");
    });

    it("renders an empty, labelled trigger that the recipe draws a chevron in", async () => {
      await renderInto(Example);
      expect(part("trigger")).toBeEmptyDOMElement();
      expect(part("trigger")).toHaveAttribute("aria-label", "Toggle options");
      expect(part("trigger")).toHaveAttribute("tabindex", "-1");
    });

    it("leaves the trigger out with showTrigger off", async () => {
      await renderTree(() =>
        h(Combobox, null, () => h(ComboboxInput, { "aria-label": "Fruit", showTrigger: false })),
      );
      expect(part("trigger")).toBeNull();
    });

    it("renders the clear button only with showClear, and only while there is something to clear", async () => {
      const user = userEvent.setup();
      const { unmount } = await renderInto(Example, { defaultValue: ["apple"] });
      expect(part("clear")).toBeNull();
      unmount();
      document.body.innerHTML = "";

      await renderTree(() =>
        h(Combobox, { items: fruits, defaultValue: ["apple"] }, () =>
          h(ComboboxInput, { "aria-label": "Fruit", showClear: true }),
        ),
      );
      expect(part("clear")).toBeEmptyDOMElement();
      expect(part("clear")).toHaveAttribute("aria-label", "Clear");
      expect(
        [...part("control")!.children].map((child) => child.getAttribute("data-slot")),
      ).toEqual(["input", "hiddenInput", "clear", "trigger"]);
      await user.click(part("clear")!);
      expect(input()).toHaveValue("");
      expect(part("clear")).toBeNull();
    });

    it("names the buttons with triggerLabel and clearLabel", async () => {
      await renderTree(() =>
        h(Combobox, { items: fruits, defaultValue: ["apple"] }, () =>
          h(ComboboxInput, {
            "aria-label": "Fruit",
            showClear: true,
            triggerLabel: "Show fruits",
            clearLabel: "Forget the fruit",
          }),
        ),
      );
      expect(part("trigger")).toHaveAccessibleName("Show fruits");
      expect(part("clear")).toHaveAccessibleName("Forget the fruit");
    });

    it("writes data-size on the control, not on the input", async () => {
      await renderTree(() =>
        h(Combobox, null, () => h(ComboboxInput, { "aria-label": "Fruit", size: "sm" })),
      );
      expect(part("control")).toHaveAttribute("data-size", "sm");
      expect(part("control")).toHaveAttribute("data-scope", "combobox");
      expect(input()).not.toHaveAttribute("data-size");
    });

    it("writes nothing for an omitted size and lets controlProps win", async () => {
      await renderTree(() => [
        h(Combobox, null, () => h(ComboboxInput, { "aria-label": "One" })),
        h(Combobox, null, () =>
          h(ComboboxInput, {
            "aria-label": "Two",
            size: "sm",
            controlProps: { class: "wrapper", "data-size": "md" },
          }),
        ),
      ]);
      const [first, second] = [...document.querySelectorAll('[data-slot="control"]')];
      expect(first).not.toHaveAttribute("data-size");
      expect(second).toHaveAttribute("data-size", "md");
    });

    it("sends the other props to the input, exposes it, and sends controlProps to the wrapper", async () => {
      const user = userEvent.setup();
      const inputRef = ref<{ input: HTMLInputElement | null } | null>(null);
      const onClick = vi.fn();
      await renderTree(() =>
        h(Combobox, null, () =>
          h(ComboboxInput, {
            "aria-label": "Fruit",
            ref: inputRef,
            class: "mine",
            placeholder: "Search…",
            "data-testid": "text",
            controlProps: { class: "wrapper", onClick },
          }),
        ),
      );
      expect(inputRef.value?.input).toBe(input());
      expect(input()).toHaveClass("mine");
      expect(input()).toHaveAttribute("placeholder", "Search…");
      expect(input()).toHaveAttribute("data-testid", "text");
      expect(part("control")).toHaveClass("wrapper");
      expect(part("control")).not.toHaveClass("mine");
      await user.click(part("control")!);
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("sends hiddenInputProps to the main hidden input", async () => {
      await renderTree(() =>
        h(Combobox, { name: "fruit" }, () =>
          h(ComboboxInput, {
            "aria-label": "Fruit",
            hiddenInputProps: { class: "native", "data-testid": "native" },
          }),
        ),
      );
      expect(document.querySelector('[data-testid="native"]')).toBe(part("hiddenInput"));
    });

    it("lets a consumer data attribute win over the anatomy attribute of a bundled part", async () => {
      await renderTree(() =>
        h(Combobox, null, () => h(ComboboxInput, { "aria-label": "Fruit", "data-slot": "custom" })),
      );
      expect(getByRole("combobox")).toHaveAttribute("data-slot", "custom");
    });

    it("composes the input onto another tag with as", async () => {
      await renderTree(() =>
        h(Combobox, null, () => h(ComboboxInput, { "aria-label": "Fruit", as: "textarea" })),
      );
      expect(getByRole("combobox").tagName).toBe("TEXTAREA");
    });

    it("toggles the list with the trigger and keeps focus in the input", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await user.click(part("trigger")!);
      expect(getByRole("listbox")).toBeInTheDocument();
      expect(input()).toHaveFocus();
    });
  });

  describe("the bundled content", () => {
    it("renders the content in a portal with its positioner", async () => {
      const user = userEvent.setup();
      const { container } = await renderInto(Example);
      await user.click(input());
      const content = part("content")!;
      expect(container.contains(content)).toBe(false);
      expect(content.parentElement).toBe(part("positioner"));
      expect(part("positioner")?.parentElement).toBe(document.body);
      expect(content).toHaveClass("panel");
      expect(getByRole("listbox")).toHaveClass("list");
      expect(content.contains(getByRole("listbox"))).toBe(true);
    });

    it("keeps the content mounted while closed with forceMount, and hides the empty message", async () => {
      await renderTree(() =>
        h(Combobox, null, () => [
          h(ComboboxInput, { "aria-label": "Fruit" }),
          h(ComboboxContent, { forceMount: true }, () => [
            h(ComboboxEmpty, { forceMount: true }, () => "No results."),
            h(ComboboxList, { "aria-label": "Fruits" }),
          ]),
        ]),
      );
      expect(part("content")).toHaveAttribute("data-state", "closed");
      expect(part("positioner")).toHaveAttribute("data-state", "closed");
      expect(part("empty")).toHaveAttribute("hidden");
    });

    it("renders into the container it is given", async () => {
      const user = userEvent.setup();
      const host = document.createElement("div");
      document.body.append(host);
      await renderTree(() =>
        h(Combobox, null, () => [
          h(ComboboxInput, { "aria-label": "Fruit" }),
          h(ComboboxContent, { container: host }, () =>
            h(ComboboxList, { "aria-label": "Fruits" }),
          ),
        ]),
      );
      await user.click(input());
      expect(host.contains(getByRole("listbox"))).toBe(true);
    });

    it("forwards attributes to the content, and positionerProps to the positioner", async () => {
      const user = userEvent.setup();
      await renderTree(() =>
        h(Combobox, null, () => [
          h(ComboboxInput, { "aria-label": "Fruit" }),
          h(
            ComboboxContent,
            {
              class: "panel",
              "data-testid": "content",
              positionerProps: { class: "wrapper", "data-extra": "" },
            },
            () => h(ComboboxList, { "aria-label": "Fruits" }),
          ),
        ]),
      );
      await user.click(input());
      expect(part("content")).toHaveAttribute("data-testid", "content");
      expect(part("content")).toHaveClass("panel");
      expect(part("positioner")).toHaveClass("wrapper");
      expect(part("positioner")).toHaveAttribute("data-extra", "");
      expect(part("positioner")).not.toHaveClass("panel");
    });

    it("composes the content onto another tag with as", async () => {
      await renderTree(() =>
        h(Combobox, { defaultOpen: true }, () => [
          h(ComboboxInput, { "aria-label": "Fruit" }),
          h(ComboboxContent, { as: "section" }, () => h(ComboboxList, { "aria-label": "Fruits" })),
        ]),
      );
      await settle();
      expect(part("content")?.tagName).toBe("SECTION");
      expect(part("positioner")?.tagName).toBe("DIV");
    });
  });

  describe("the bundled item", () => {
    it("wraps the children of an item in its text and adds the indicator", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { defaultValue: ["apple"] });
      await user.click(part("trigger")!);
      const apple = item("Apple");
      expect(apple.querySelector('[data-slot="item-text"]')).toHaveTextContent("Apple");
      const indicator = apple.querySelector('[data-slot="item-indicator"]');
      expect(indicator).toBeEmptyDOMElement();
      expect(indicator).toHaveAttribute("aria-hidden", "true");
      // Only the selected option has its mark.
      expect(item("Plum").querySelector('[data-slot="item-indicator"]')).toBeNull();
      expect(apple.lastElementChild).toBe(indicator);
    });

    it("names an option by its text, and forwards attributes to the item", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      await renderTree(() =>
        h(Combobox, null, () => [
          h(ComboboxInput, { "aria-label": "Fruit" }),
          h(ComboboxContent, null, () =>
            h(ComboboxList, { "aria-label": "Fruits" }, () =>
              h(ComboboxItem, { value: "a", class: "row", onClick }, () => "A"),
            ),
          ),
        ]),
      );
      await user.click(input());
      expect(item("A")).toHaveClass("row");
      await user.click(item("A"));
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("reads disabled in the template spelling and drops the click of a disabled option", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      await renderTree(() =>
        h(Combobox, { defaultOpen: true }, () => [
          h(ComboboxInput, { "aria-label": "Fruit" }),
          h(ComboboxContent, null, () =>
            h(ComboboxList, { "aria-label": "Fruits" }, () =>
              h(ComboboxItem, { value: "a", disabled: "", onClick }, () => "A"),
            ),
          ),
        ]),
      );
      await settle();
      expect(item("A")).toHaveAttribute("aria-disabled", "true");
      await user.click(item("A"));
      expect(onClick).not.toHaveBeenCalled();
    });

    it("renders an item as a link with as", async () => {
      await renderTree(() =>
        h(Combobox, { defaultOpen: true }, () => [
          h(ComboboxInput, { "aria-label": "Docs" }),
          h(ComboboxContent, null, () =>
            h(ComboboxList, { "aria-label": "Pages" }, () =>
              h(ComboboxItem, { value: "docs", as: "a", href: "/docs" }, () => "Docs"),
            ),
          ),
        ]),
      );
      await settle();
      expect(item("Docs").tagName).toBe("A");
      expect(item("Docs")).toHaveAttribute("href", "/docs");
    });

    it("names a group with its label and marks a separator as decoration", async () => {
      const user = userEvent.setup();
      await renderTree(() =>
        h(Combobox, null, () => [
          h(ComboboxInput, { "aria-label": "Fruit" }),
          h(ComboboxContent, null, () =>
            h(ComboboxList, { "aria-label": "Fruits" }, () => [
              h(ComboboxItem, { value: "a" }, () => "A"),
              h(ComboboxSeparator),
              h(ComboboxGroup, null, () => [
                h(ComboboxLabel, null, () => "Stone fruit"),
                h(ComboboxItem, { value: "plum" }, () => "Plum"),
              ]),
            ]),
          ),
        ]),
      );
      await user.click(input());
      expect(getByRole("group", "Stone fruit")).toContainElement(item("Plum"));
      expect(part("separator")).toHaveAttribute("aria-hidden", "true");
    });
  });

  describe("the item slot", () => {
    it("narrows the options as the user types, through the sugar", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await user.type(input(), "p");
      expect(options()).toEqual(["Apple", "Plum"]);
      await user.keyboard("l");
      await vi.waitFor(() => expect(item("Apple")).toHaveAttribute("data-highlighted", ""));
    });

    it("shows the empty message when nothing matches", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await user.type(input(), "zzz");
      await vi.waitFor(() => expect(part("empty")).toHaveTextContent("No results."));
    });

    it("chooses an option and shows its label, a text a screen reader finds in the input", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      await renderInto(Example, { onValueChange });
      await user.type(input(), "che");
      await user.keyboard("{Enter}");
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["cherry"]);
      expect(input()).toHaveValue("Cherry");
    });

    it("takes the matcher of the filter prop", async () => {
      const user = userEvent.setup();
      const filter = createComboboxFilter().startsWith;
      await renderTree(() =>
        h(Combobox, { items: fruits }, () => [
          h(ComboboxInput, { "aria-label": "Fruit" }),
          h(ComboboxContent, null, () =>
            h(ComboboxList, { "aria-label": "Fruits", filter }, { item: fruitItem }),
          ),
        ]),
      );
      await user.type(input(), "p");
      expect(options()).toEqual(["Plum"]);
    });

    it("lets a consumer lay the list out with useComboboxItems", async () => {
      const user = userEvent.setup();
      const Rows = defineComponent({
        setup() {
          const getVisible = useComboboxItems();
          return () =>
            getVisible().map((fruit) =>
              h(ComboboxItem, { key: fruit.value, value: fruit.value }, () => fruit.label),
            );
        },
      });
      await renderTree(() =>
        h(Combobox, { items: fruits }, () => [
          h(ComboboxInput, { "aria-label": "Fruit" }),
          h(ComboboxContent, null, () =>
            h(ComboboxList, { "aria-label": "Fruits" }, () => h(Rows)),
          ),
        ]),
      );
      await user.type(input(), "ch");
      expect(options()).toEqual(["Cherry"]);
    });
  });

  describe("look helpers and filter helpers", () => {
    it("re-exports the look helpers of the spec", () => {
      expect(comboboxSizes).toEqual(["sm", "md"]);
      expect(comboboxControlAttrs({ size: "sm" })).toEqual({
        "data-scope": "combobox",
        "data-slot": "control",
        "data-size": "sm",
      });
      expect(comboboxItemAttrs()).toEqual({ "data-scope": "combobox", "data-slot": "item" });
    });

    it("re-exports the filter helpers of the core", () => {
      expect(createComboboxFilter().contains("Café", "cafe")).toBe(true);
      expect(filterComboboxItems(fruits, "pl").map((fruit) => fruit.value)).toEqual([
        "apple",
        "plum",
      ]);
    });
  });

  describe("form and field", () => {
    /** A form around the example whose submitted entries are recorded. */
    const renderInForm = (props: Record<string, unknown>, onSubmit: (event: Event) => void) =>
      renderTree(() =>
        h("form", { "aria-label": "Order", onSubmit }, [
          h(Example, props),
          h("button", { type: "submit" }, "Order"),
        ]),
      );
    const submit = () => document.querySelector<HTMLButtonElement>('button[type="submit"]')!;

    it("submits the chosen value through a form", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((event: Event) => {
        event.preventDefault();
        return [...new FormData(event.currentTarget as HTMLFormElement).entries()];
      });
      await renderInForm({ name: "fruit" }, onSubmit);
      await user.type(input(), "plu");
      await user.keyboard("{Enter}");
      expect(onSubmit).not.toHaveBeenCalled();
      await user.click(submit());
      expect(onSubmit.mock.results[0]?.value).toEqual([["fruit", "plum"]]);
    });

    it("submits one entry per value with multiple", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((event: Event) => {
        event.preventDefault();
        return new FormData(event.currentTarget as HTMLFormElement).getAll("fruit");
      });
      await renderInForm({ name: "fruit", multiple: true }, onSubmit);
      await user.click(part("trigger")!);
      await user.click(item("Plum"));
      await user.click(item("Apple"));
      await user.click(submit());
      expect(onSubmit.mock.results[0]?.value).toEqual(["plum", "apple"]);
    });

    it("blocks the submission while required and empty", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      await renderInForm({ name: "fruit", required: true }, onSubmit);
      await user.click(submit());
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it("joins a Field: the label names it, the description describes it, the flags flow down", async () => {
      const user = userEvent.setup();
      await renderTree(() =>
        h(Field, { invalid: true, required: true }, () => [
          h(FieldLabel, null, () => "Fruit"),
          h(Combobox, { items: fruits }, () => [
            h(ComboboxInput, { placeholder: "Search fruit" }),
            h(ComboboxContent, null, () => h(ComboboxList, null, { item: fruitItem })),
          ]),
          h(FieldDescription, null, () => "Pick one."),
          h(FieldError, null, () => "Pick a fruit."),
        ]),
      );
      await settle();
      expect(input()).toHaveAccessibleName("Fruit");
      expect(input()).toHaveAccessibleDescription("Pick one. Pick a fruit.");
      expect(input()).toHaveAttribute("aria-invalid", "true");
      expect(input()).toHaveAttribute("aria-required", "true");
      expect(input()).toHaveAttribute("data-invalid", "");
      expect(part("control")).toHaveAttribute("data-invalid", "");
      await user.click(input());
      await settle();
      expect(getByRole("listbox")).toHaveAccessibleName("Fruit");
    });

    it("supports v-model:value, v-model:inputValue, and v-model:open through the sugar", async () => {
      const user = userEvent.setup();
      const current = ref(["apple"]);
      const text = ref("Apple");
      const open = ref(false);
      await renderTree(() =>
        h(Example, {
          value: current.value,
          "onUpdate:value": (next: string[]) => (current.value = next),
          inputValue: text.value,
          "onUpdate:inputValue": (next: string) => (text.value = next),
          open: open.value,
          "onUpdate:open": (next: boolean) => (open.value = next),
        }),
      );
      await user.click(part("trigger")!);
      expect(open.value).toBe(true);
      await user.click(item("Plum"));
      expect(current.value).toEqual(["plum"]);
      expect(text.value).toBe("Plum");
      expect(open.value).toBe(false);
      await settle();
      expect(input()).toHaveValue("Plum");
    });
  });

  it("renders the input with its label and the hidden value on the server", async () => {
    const html = await renderToString(
      createSSRApp(Example, { name: "fruit", defaultValue: ["cherry"] }),
    );
    expect(html).toContain('role="combobox"');
    expect(html).toMatch(/<input[^>]*role="combobox"[^>]*value="Cherry"/);
    expect(html).toMatch(/<input[^>]*value="cherry"/);
    expect(html).toContain('data-slot="trigger"');
  });

  it("hydrates the server markup without a warning, and keeps working", async () => {
    const user = userEvent.setup();
    const props = { name: "fruit", defaultValue: ["cherry"] };
    const container = document.createElement("div");
    container.innerHTML = await renderToString(createSSRApp(Example, props));
    document.body.append(container);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const app = createSSRApp(Example, props);
    app.mount(container);
    await settle();
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    expect(input()).toHaveValue("Cherry");
    await user.click(part("trigger")!);
    await user.click(item("Plum"));
    expect(input()).toHaveValue("Plum");
    expect(part("hiddenInput")).toHaveValue("plum");
    app.unmount();
  });

  it("exposes the api through useCombobox", async () => {
    const user = userEvent.setup();
    const Status = defineComponent({
      setup() {
        const getCombobox = useCombobox();
        return () => {
          const { value, getValueLabel } = getCombobox();
          return h("output", value.map(getValueLabel).join(", ") || "nothing");
        };
      },
    });
    await renderTree(() =>
      h(Combobox, { items: fruits }, () => [
        h(ComboboxInput, { "aria-label": "Fruit" }),
        h(Status),
        h(ComboboxContent, null, () =>
          h(ComboboxList, { "aria-label": "Fruits" }, () =>
            h(ComboboxItem, { value: "plum" }, () => "Plum"),
          ),
        ),
      ]),
    );
    const output = () => document.querySelector("output");
    expect(output()).toHaveTextContent("nothing");
    await user.click(part("trigger")!);
    await user.click(item("Plum"));
    expect(output()).toHaveTextContent("Plum");
  });

  it("has no axe violations closed and open", async () => {
    const user = userEvent.setup();
    const { container } = await renderInto(Example, { defaultValue: ["apple"] });
    await expectNoAxeViolations(container);
    await user.click(input());
    await vi.waitFor(() => expect(getByRole("listbox")).toBeInTheDocument());
    await expectNoAxeViolations(document.body);
  });

  it("has no axe violations with the clear button and a size", async () => {
    const { container } = await renderTree(() =>
      h(Combobox, { items: fruits, defaultValue: ["apple"] }, () =>
        h(ComboboxInput, { "aria-label": "Fruit", size: "sm", showClear: true }),
      ),
    );
    await expectNoAxeViolations(container);
  });
});
