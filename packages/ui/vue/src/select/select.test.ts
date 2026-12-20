import userEvent from "@testing-library/user-event";
import {
  SelectGroup as SelectGroupPart,
  SelectLabel as SelectLabelPart,
  SelectRoot,
  SelectSeparator as SelectSeparatorPart,
  SelectValue as SelectValuePart,
} from "@kimak/headless-vue/select";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { createSSRApp, defineComponent, h, ref, type ComponentPublicInstance } from "vue";
import { renderToString } from "vue/server-renderer";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Field, FieldDescription, FieldError, FieldLabel } from "../field/index.js";
import {
  getByRole,
  queryByRole,
  renderInto,
  renderTree,
  settle,
  unmountAll,
} from "../dropdown-menu/__fixtures__/queries.js";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  selectItemAttrs,
  selectSizes,
  selectTriggerAttrs,
  useSelect,
} from "./index.js";

// While the list is modal the trigger is hidden from the accessibility tree, so it is found by
// its slot, not by role.
const trigger = () => document.querySelector<HTMLElement>('[data-slot="trigger"]')!;
const item = (name: string) => getByRole("option", name);
const part = (slot: string) => document.querySelector<HTMLElement>(`[data-slot="${slot}"]`);

const fruits = [
  { value: "apple", label: "Apple" },
  { value: "cherry", label: "Cherry" },
  { value: "plum", label: "Plum" },
] as const;

/** A select with a trigger, three options (the second disabled), a separator, and a group. Attributes go to the root. */
const Example = defineComponent({
  name: "SelectSugarExample",
  inheritAttrs: false,
  setup(_props, { attrs }) {
    return () =>
      h(Select, { items: fruits, ...attrs }, () => [
        h(SelectTrigger, { "aria-label": "Fruit", class: "trigger" }, () =>
          h(SelectValue, { placeholder: "Pick a fruit" }),
        ),
        h(SelectContent, { class: "panel" }, () => [
          h(SelectItem, { value: "apple", class: "row" }, () => "Apple"),
          h(SelectItem, { value: "cherry", disabled: true }, () => "Cherry"),
          h(SelectSeparator),
          h(SelectGroup, null, () => [
            h(SelectLabel, null, () => "Stone fruit"),
            h(SelectItem, { value: "plum" }, () => "Plum"),
          ]),
        ]),
      ]);
  },
});

afterEach(() => {
  unmountAll();
  vi.restoreAllMocks();
});

describe("Select sugar", () => {
  it("exposes the headless parts it does not change as flat exports and static members", () => {
    expect(Select.Root).toBe(SelectRoot);
    expect(Select.Trigger).toBe(SelectTrigger);
    expect(Select.Value).toBe(SelectValue);
    expect(Select.Content).toBe(SelectContent);
    expect(Select.Group).toBe(SelectGroup);
    expect(Select.Label).toBe(SelectLabel);
    expect(Select.Item).toBe(SelectItem);
    expect(Select.Separator).toBe(SelectSeparator);
    expect(SelectValue).toBe(SelectValuePart);
    expect(SelectGroup).toBe(SelectGroupPart);
    expect(SelectLabel).toBe(SelectLabelPart);
    expect(SelectSeparator).toBe(SelectSeparatorPart);
    // The static members live on a copy: the headless root does not carry them.
    expect(SelectRoot).not.toHaveProperty("Trigger");
  });

  describe("bundled parts", () => {
    it("renders the trigger with an empty, hidden icon slot after its children and the hidden input", async () => {
      await renderInto(Example, { name: "fruit" });
      const [value, icon] = [...trigger().children];
      expect(value).toHaveAttribute("data-slot", "value");
      expect(icon).toHaveAttribute("data-slot", "icon");
      expect(icon).toHaveAttribute("aria-hidden", "true");
      expect(icon).toBeEmptyDOMElement();
      expect(trigger().children).toHaveLength(2);
      expect(trigger().nextElementSibling).toHaveAttribute("data-slot", "hiddenInput");
    });

    it("renders a custom icon in the icon slot, which replaces the drawn chevron", async () => {
      await renderTree(() =>
        h(Select, null, () =>
          h(
            SelectTrigger,
            { "aria-label": "Fruit" },
            {
              default: () => h(SelectValue),
              icon: () => h("svg", { "data-testid": "mine" }),
            },
          ),
        ),
      );
      const icon = part("icon")!;
      // Not empty, so the recipe's `:empty` rule draws no chevron.
      expect(icon).not.toBeEmptyDOMElement();
      expect(icon).toContainElement(document.querySelector('[data-testid="mine"]'));
      expect(icon).toHaveAttribute("aria-hidden", "true");
      expect(trigger().children).toHaveLength(2);
    });

    it("renders the content in a portal with its positioner", async () => {
      const user = userEvent.setup();
      const { container } = await renderInto(Example);
      await user.click(trigger());
      const content = getByRole("listbox");
      expect(container.contains(content)).toBe(false);
      expect(content.parentElement).toBe(part("positioner"));
      expect(part("positioner")?.parentElement).toBe(document.body);
    });

    it("wraps the children of an item in its text and adds the indicator", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { defaultValue: "apple" });
      await user.click(trigger());
      const apple = item("Apple");
      expect(apple.querySelector('[data-slot="item-text"]')).toHaveTextContent("Apple");
      const indicator = apple.querySelector('[data-slot="item-indicator"]');
      expect(indicator).toBeEmptyDOMElement();
      expect(indicator).toHaveAttribute("aria-hidden", "true");
      // Only the selected option has its mark.
      expect(item("Plum").querySelector('[data-slot="item-indicator"]')).toBeNull();
      expect(apple.lastElementChild).toBe(indicator);
    });

    it("shows the placeholder, then the label of the selected item", async () => {
      const { unmount } = await renderInto(Example);
      expect(part("value")).toHaveTextContent("Pick a fruit");
      unmount();
      await renderInto(Example, { defaultValue: "plum" });
      expect(part("value")).toHaveTextContent("Plum");
    });

    it("names a group with its label", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await user.click(trigger());
      await settle();
      expect(getByRole("group", "Stone fruit")).toContainElement(item("Plum"));
    });

    it("keeps the content mounted while closed with forceMount, and hides it", async () => {
      await renderTree(() =>
        h(Select, null, () => [
          h(SelectTrigger, { "aria-label": "Size" }),
          h(SelectContent, { forceMount: true }, () => h(SelectItem, { value: "a" }, () => "A")),
        ]),
      );
      expect(part("content")).toHaveAttribute("data-state", "closed");
      expect(part("positioner")).toHaveAttribute("data-state", "closed");
    });

    it("renders into the container it is given", async () => {
      const user = userEvent.setup();
      const host = document.createElement("div");
      document.body.append(host);
      await renderTree(() =>
        h(Select, null, () => [
          h(SelectTrigger, { "aria-label": "Size" }),
          h(SelectContent, { container: host }, () => h(SelectItem, { value: "a" }, () => "A")),
        ]),
      );
      await user.click(trigger());
      expect(host.contains(getByRole("listbox"))).toBe(true);
    });
  });

  describe("look props", () => {
    it("writes data-size on the trigger", async () => {
      await renderTree(() =>
        h(Select, null, () => h(SelectTrigger, { "aria-label": "Size", size: "sm" })),
      );
      expect(trigger()).toHaveAttribute("data-size", "sm");
      expect(trigger()).toHaveAttribute("data-scope", "select");
    });

    it("writes nothing for an omitted size and lets an attribute passed directly win", async () => {
      await renderTree(() => [
        h(Select, null, () => h(SelectTrigger, { "aria-label": "One" })),
        h(Select, null, () =>
          h(SelectTrigger, { "aria-label": "Two", size: "sm", "data-size": "md" }),
        ),
      ]);
      const [first, second] = document.querySelectorAll('[data-slot="trigger"]');
      expect(first).not.toHaveAttribute("data-size");
      expect(second).toHaveAttribute("data-size", "md");
    });

    it("re-exports the helpers of the spec", () => {
      expect(selectSizes).toEqual(["sm", "md"]);
      expect(selectTriggerAttrs({ size: "sm" })).toEqual({
        "data-scope": "select",
        "data-slot": "trigger",
        "data-size": "sm",
      });
      expect(selectItemAttrs()).toEqual({ "data-scope": "select", "data-slot": "item" });
    });
  });

  describe("host attributes", () => {
    it("forwards attributes and refs to the trigger, the content, the item, and the positioner", async () => {
      const user = userEvent.setup();
      const triggerRef = ref<ComponentPublicInstance | null>(null);
      const itemRef = ref<ComponentPublicInstance | null>(null);
      const onClick = vi.fn();
      await renderTree(() =>
        h(Select, null, () => [
          h(SelectTrigger, { ref: triggerRef, class: "trigger", "data-testid": "t" }),
          h(
            SelectContent,
            {
              class: "panel",
              "data-testid": "c",
              positionerProps: { class: "wrapper", "data-extra": "" },
            },
            () => h(SelectItem, { value: "a", ref: itemRef, class: "row", onClick }, () => "A"),
          ),
        ]),
      );
      await user.click(document.querySelector('[data-testid="t"]')!);
      expect(triggerRef.value).not.toBeNull();
      expect(trigger()).toHaveClass("trigger");
      const content = getByRole("listbox");
      expect(content).toHaveAttribute("data-testid", "c");
      expect(content).toHaveClass("panel");
      expect(part("positioner")).toHaveClass("wrapper");
      expect(part("positioner")).toHaveAttribute("data-extra", "");
      expect(part("positioner")).not.toHaveClass("panel");
      expect(itemRef.value?.$el).toBe(item("A"));
      expect(itemRef.value?.$el).toHaveClass("row");
      await user.click(item("A"));
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("lets a consumer data attribute win over the anatomy attribute of a bundled part", async () => {
      await renderTree(() =>
        h(Select, null, () => h(SelectTrigger, { "aria-label": "Size", "data-slot": "custom" })),
      );
      expect(document.querySelector('[role="combobox"]')).toHaveAttribute("data-slot", "custom");
    });

    it("renders an item as a link with as", async () => {
      await renderTree(() =>
        h(Select, { defaultOpen: true }, () => [
          h(SelectTrigger, { "aria-label": "Docs" }),
          h(SelectContent, null, () =>
            h(SelectItem, { value: "docs", as: "a", href: "/docs" }, () => "Docs"),
          ),
        ]),
      );
      await settle();
      expect(item("Docs").tagName).toBe("A");
      expect(item("Docs")).toHaveAttribute("href", "/docs");
    });
  });

  describe("form and field", () => {
    it("submits the chosen value through a form", async () => {
      const user = userEvent.setup();
      const submitted: Array<[string, FormDataEntryValue]>[] = [];
      await renderTree(() =>
        h(
          "form",
          {
            "aria-label": "Order",
            onSubmit: (event: Event) => {
              event.preventDefault();
              submitted.push([...new FormData(event.currentTarget as HTMLFormElement).entries()]);
            },
          },
          [h(Example, { name: "fruit" }), h("button", { type: "submit" }, "Order")],
        ),
      );
      await user.click(trigger());
      await user.click(item("Plum"));
      await user.click(document.querySelector('button[type="submit"]')!);
      expect(submitted).toEqual([[["fruit", "plum"]]]);
    });

    it("blocks the submission while required and empty", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((event: Event) => event.preventDefault());
      await renderTree(() =>
        h("form", { "aria-label": "Order", onSubmit }, [
          h(Example, { name: "fruit", required: true }),
          h("button", { type: "submit" }, "Order"),
        ]),
      );
      await user.click(document.querySelector('button[type="submit"]')!);
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it("joins a Field: the label names it, the description describes it, the flags flow down", async () => {
      const user = userEvent.setup();
      await renderTree(() =>
        h(Field, { invalid: true, required: true }, () => [
          h(FieldLabel, null, () => "Fruit"),
          h(Select, { items: fruits }, () => [
            h(SelectTrigger, null, () => h(SelectValue, { placeholder: "Pick a fruit" })),
            h(SelectContent, null, () => h(SelectItem, { value: "apple" }, () => "Apple")),
          ]),
          h(FieldDescription, null, () => "Pick one."),
          h(FieldError, null, () => "Pick a fruit."),
        ]),
      );
      await settle();
      expect(trigger()).toHaveAccessibleName("Fruit");
      expect(trigger()).toHaveAccessibleDescription("Pick one. Pick a fruit.");
      expect(trigger()).toHaveAttribute("aria-invalid", "true");
      expect(trigger()).toHaveAttribute("aria-required", "true");
      expect(trigger()).toHaveAttribute("data-invalid", "");
      await user.click(trigger());
      await settle();
      expect(getByRole("listbox")).toHaveAccessibleName("Fruit");
    });

    it("supports v-model:value and v-model:open through the sugar", async () => {
      const user = userEvent.setup();
      const current = ref("apple");
      const open = ref(false);
      await renderTree(() =>
        h(Example, {
          value: current.value,
          "onUpdate:value": (next: string) => (current.value = next),
          open: open.value,
          "onUpdate:open": (next: boolean) => (open.value = next),
        }),
      );
      await user.click(trigger());
      expect(open.value).toBe(true);
      await user.click(item("Plum"));
      expect(current.value).toBe("plum");
      expect(open.value).toBe(false);
      await settle();
      expect(part("value")).toHaveTextContent("Plum");
    });
  });

  it("renders the trigger with its label and the hidden value on the server", async () => {
    const html = await renderToString(
      createSSRApp(Example, { name: "fruit", defaultValue: "cherry" }),
    );
    expect(html).toContain('role="combobox"');
    expect(html).toContain("Cherry");
    expect(html).toMatch(/<input[^>]*value="cherry"/);
    expect(html).toContain('data-slot="icon"');
  });

  it("exposes the api through useSelect", async () => {
    const user = userEvent.setup();
    const Status = defineComponent({
      setup() {
        const getSelect = useSelect();
        return () => h("output", getSelect().valueLabel ?? "nothing");
      },
    });
    await renderTree(() =>
      h(Select, { items: fruits }, () => [
        h(SelectTrigger, { "aria-label": "Fruit" }),
        h(Status),
        h(SelectContent, null, () => h(SelectItem, { value: "plum" }, () => "Plum")),
      ]),
    );
    const output = () => document.querySelector("output");
    expect(output()).toHaveTextContent("nothing");
    await user.click(trigger());
    await user.click(item("Plum"));
    expect(output()).toHaveTextContent("Plum");
    expect(queryByRole("listbox")).toBeNull();
  });

  it("has no axe violations closed and open", async () => {
    const user = userEvent.setup();
    const { container } = await renderInto(Example, { defaultValue: "apple" });
    await expectNoAxeViolations(container);
    await user.click(trigger());
    await settle();
    expect(getByRole("listbox")).toBeInTheDocument();
    await expectNoAxeViolations(document.body);
  });
});
