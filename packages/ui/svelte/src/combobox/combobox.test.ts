import {
  ComboboxClear as ComboboxClearPart,
  ComboboxEmpty as ComboboxEmptyPart,
  ComboboxGroup as ComboboxGroupPart,
  ComboboxLabel as ComboboxLabelPart,
  ComboboxList as ComboboxListPart,
  ComboboxRoot,
  ComboboxSeparator as ComboboxSeparatorPart,
  ComboboxTrigger as ComboboxTriggerPart,
} from "@kimak/headless-svelte/combobox";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { fireEvent, render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { tick } from "svelte";
import { describe, expect, it, vi } from "vitest";
import BoundExample from "./__fixtures__/bound-example.svelte";
import ContainerExample from "./__fixtures__/container-example.svelte";
import ContentForwardExample from "./__fixtures__/content-forward-example.svelte";
import DirectAttrExample from "./__fixtures__/direct-attr-example.svelte";
import Example from "./__fixtures__/example.svelte";
import FieldExample from "./__fixtures__/field-example.svelte";
import FilterExample from "./__fixtures__/filter-example.svelte";
import ForceMountExample from "./__fixtures__/force-mount-example.svelte";
import FormExample from "./__fixtures__/form-example.svelte";
import ForwardExample from "./__fixtures__/forward-example.svelte";
import { fruits } from "./__fixtures__/fruits.js";
import GroupExample from "./__fixtures__/group-example.svelte";
import HiddenPropsExample from "./__fixtures__/hidden-props-example.svelte";
import InputOnlyExample from "./__fixtures__/input-only-example.svelte";
import ItemForwardExample from "./__fixtures__/item-forward-example.svelte";
import KeptExample from "./__fixtures__/kept-example.svelte";
import RowsExample from "./__fixtures__/rows-example.svelte";
import SizePairExample from "./__fixtures__/size-pair-example.svelte";
import StaticRootExample from "./__fixtures__/static-root-example.svelte";
import StatusExample from "./__fixtures__/status-example.svelte";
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
} from "./index.js";

const input = () => screen.getByRole("combobox", { hidden: true });
const item = (name: string) => screen.getByRole("option", { name });
const options = () => screen.queryAllByRole("option").map((option) => option.textContent?.trim());
const part = (slot: string) => document.querySelector<HTMLElement>(`[data-slot="${slot}"]`);

/** Lets Svelte flush what a change caused, ids from refs included. */
async function settle() {
  for (let round = 0; round < 3; round += 1) {
    await tick();
    await Promise.resolve();
  }
}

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
    expect(ComboboxRoot).not.toHaveProperty("Input");
  });

  it("reaches the parts through the static members of Combobox", async () => {
    const user = userEvent.setup();
    render(StaticRootExample);
    await user.click(input());
    await settle();
    expect(screen.getByRole("group", { name: "Stone fruit" })).toContainElement(item("Plum"));
    expect(part("separator")).toHaveAttribute("aria-hidden", "true");
    expect(part("empty")).toHaveAttribute("hidden");
  });

  describe("the bundled input", () => {
    it("renders the whole control: the input, its hidden input, and the trigger", () => {
      render(Example, { name: "fruit" });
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

    it("renders an empty, labelled trigger that the recipe draws a chevron in", () => {
      render(Example);
      // Svelte leaves anchors in an empty part: comments, which CSS `:empty` ignores (jsdom's
      // `toBeEmptyDOMElement` does not).
      expect(part("trigger")?.childElementCount).toBe(0);
      expect(part("trigger")?.textContent).toBe("");
      expect(part("trigger")).toHaveAttribute("aria-label", "Toggle options");
      expect(part("trigger")).toHaveAttribute("tabindex", "-1");
    });

    it("leaves the trigger out with showTrigger off", () => {
      render(InputOnlyExample, { showTrigger: false });
      expect(part("trigger")).toBeNull();
    });

    it("renders the clear button only with showClear, and only while there is something to clear", async () => {
      const user = userEvent.setup();
      const { unmount } = render(Example, { defaultValue: ["apple"] });
      expect(part("clear")).toBeNull();
      unmount();

      render(InputOnlyExample, { defaultValue: ["apple"], showClear: true });
      expect(part("clear")?.childElementCount).toBe(0);
      expect(part("clear")?.textContent).toBe("");
      expect(part("clear")).toHaveAttribute("aria-label", "Clear");
      expect(
        [...part("control")!.children].map((child) => child.getAttribute("data-slot")),
      ).toEqual(["input", "hiddenInput", "clear", "trigger"]);
      await user.click(part("clear")!);
      expect(input()).toHaveValue("");
      expect(part("clear")).toBeNull();
    });

    it("names the buttons with triggerLabel and clearLabel", () => {
      render(InputOnlyExample, {
        defaultValue: ["apple"],
        showClear: true,
        triggerLabel: "Show fruits",
        clearLabel: "Forget the fruit",
      });
      expect(screen.getByRole("button", { name: "Show fruits", hidden: true })).toBe(
        part("trigger"),
      );
      expect(screen.getByRole("button", { name: "Forget the fruit", hidden: true })).toBe(
        part("clear"),
      );
    });

    it("writes data-size on the control, not on the input", () => {
      render(InputOnlyExample, { size: "sm" });
      expect(part("control")).toHaveAttribute("data-size", "sm");
      expect(part("control")).toHaveAttribute("data-scope", "combobox");
      expect(input()).not.toHaveAttribute("data-size");
    });

    it("writes nothing for an omitted size and lets controlProps win", () => {
      render(SizePairExample);
      const [first, second] = [...document.querySelectorAll('[data-slot="control"]')];
      expect(first).not.toHaveAttribute("data-size");
      expect(second).toHaveAttribute("data-size", "md");
    });

    it("sends the other props and the ref to the input, and controlProps to the wrapper", () => {
      const onRef = vi.fn();
      const onControlRef = vi.fn();
      render(ForwardExample, { onRef, onControlRef });
      expect(onRef).toHaveBeenCalledWith(input());
      expect(input()).toHaveClass("mine");
      expect(input()).toHaveAttribute("placeholder", "Search…");
      expect(input()).toHaveAttribute("data-testid", "text");
      expect(onControlRef).toHaveBeenCalledWith(part("control"));
      expect(part("control")).toHaveClass("wrapper");
      expect(part("control")).not.toHaveClass("mine");
    });

    it("sends hiddenInputProps to the main hidden input", () => {
      render(HiddenPropsExample);
      expect(screen.getByTestId("native")).toBe(part("hiddenInput"));
      expect(part("hiddenInput")).toHaveClass("native");
    });

    it("lets a consumer data attribute win over the anatomy attribute of a bundled part", () => {
      render(DirectAttrExample);
      expect(screen.getByRole("combobox")).toHaveAttribute("data-slot", "custom");
    });

    it("toggles the list with the trigger and keeps focus in the input", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(part("trigger")!);
      expect(screen.getByRole("listbox")).toBeInTheDocument();
      expect(input()).toHaveFocus();
    });
  });

  describe("the bundled content", () => {
    it("renders the content in a portal with its positioner", async () => {
      const user = userEvent.setup();
      const { container } = render(Example);
      await user.click(input());
      const content = part("content")!;
      expect(container.contains(content)).toBe(false);
      expect(content.parentElement).toBe(part("positioner"));
      // The portal host is a `display: contents` wrapper appended to the body.
      expect(part("positioner")?.parentElement?.parentElement).toBe(document.body);
      expect(content).toHaveClass("panel");
      expect(screen.getByRole("listbox")).toHaveClass("list");
      expect(content.contains(screen.getByRole("listbox"))).toBe(true);
    });

    it("keeps the content mounted while closed with forceMount, and hides the empty message", () => {
      render(ForceMountExample);
      expect(part("content")).toHaveAttribute("data-state", "closed");
      expect(part("positioner")).toHaveAttribute("data-state", "closed");
      expect(part("empty")).toHaveAttribute("hidden");
    });

    it("renders into the container it is given", async () => {
      const user = userEvent.setup();
      const host = document.createElement("div");
      document.body.append(host);
      render(ContainerExample, { container: host });
      await user.click(input());
      expect(host.contains(screen.getByRole("listbox"))).toBe(true);
    });

    it("forwards attributes and refs to the content, and positionerProps to the positioner", async () => {
      const user = userEvent.setup();
      const onRef = vi.fn();
      render(ContentForwardExample, { onRef });
      await user.click(input());
      expect(onRef).toHaveBeenCalledWith(part("content"));
      expect(part("content")).toHaveClass("panel");
      expect(part("positioner")).toHaveClass("wrapper");
      expect(part("positioner")).toHaveAttribute("data-extra", "");
      expect(part("positioner")).not.toHaveClass("panel");
    });
  });

  describe("the bundled item", () => {
    it("wraps the children of an item in its text and adds the indicator", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: ["apple"] });
      await user.click(part("trigger")!);
      const apple = item("Apple");
      expect(apple.querySelector('[data-slot="item-text"]')).toHaveTextContent("Apple");
      const indicator = apple.querySelector('[data-slot="item-indicator"]');
      expect(indicator?.childElementCount).toBe(0);
      expect(indicator?.textContent).toBe("");
      expect(indicator).toHaveAttribute("aria-hidden", "true");
      // Only the selected option has its mark.
      expect(item("Plum").querySelector('[data-slot="item-indicator"]')).toBeNull();
      expect(apple.lastElementChild).toBe(indicator);
    });

    it("names an option by its text, and forwards attributes and refs to the item", async () => {
      const user = userEvent.setup();
      const onRef = vi.fn();
      const onClick = vi.fn();
      render(ItemForwardExample, { onRef, onClick });
      await user.click(input());
      expect(onRef).toHaveBeenCalledWith(item("A"));
      expect(item("A")).toHaveClass("row");
      await user.click(item("A"));
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("names a group with its label and marks a separator as decoration", async () => {
      const user = userEvent.setup();
      render(GroupExample);
      await user.click(input());
      await settle();
      expect(screen.getByRole("group", { name: "Stone fruit" })).toContainElement(item("Plum"));
      expect(part("separator")).toHaveAttribute("aria-hidden", "true");
    });
  });

  describe("the item snippet", () => {
    it("narrows the options as the user types, through the sugar", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.type(input(), "p");
      expect(options()).toEqual(["Apple", "Plum"]);
      await user.keyboard("l");
      await waitFor(() => expect(item("Apple")).toHaveAttribute("data-highlighted", ""));
    });

    it("shows the empty message when nothing matches", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.type(input(), "zzz");
      await waitFor(() => expect(part("empty")).toHaveTextContent("No results."));
    });

    it("chooses an option and shows its label, a text a screen reader finds in the input", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { onValueChange });
      await user.type(input(), "che");
      await user.keyboard("{Enter}");
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["cherry"]);
      expect(input()).toHaveValue("Cherry");
    });

    it("takes the matcher of the filter prop", async () => {
      const user = userEvent.setup();
      render(FilterExample);
      await user.type(input(), "p");
      expect(options()).toEqual(["Plum"]);
    });

    it("lets a consumer lay the list out with useComboboxItems", async () => {
      const user = userEvent.setup();
      render(RowsExample);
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

  describe("bindings", () => {
    it("writes every change back to bind:value, bind:inputValue, and bind:open, on variables that start undefined", async () => {
      const user = userEvent.setup();
      render(BoundExample);
      const status = () => screen.getByRole("status", { hidden: true });
      expect(status()).toHaveTextContent("undefined:undefined:undefined");
      await user.click(input());
      expect(status()).toHaveTextContent("undefined:undefined:true");
      await user.keyboard("che");
      expect(status()).toHaveTextContent("undefined:che:true");
      await user.keyboard("{Enter}");
      expect(status()).toHaveTextContent('["cherry"]:Cherry:false');
      expect(input()).toHaveValue("Cherry");
      await fireEvent.click(screen.getByRole("button", { name: "Plum from outside" }));
      await waitFor(() => expect(input()).toHaveValue("Plum"));
    });

    it("keeps what a parent holds through a function binding, and reports the request", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const onOpenChange = vi.fn();
      render(KeptExample, { onValueChange, onOpenChange });
      expect(input()).toHaveValue("Apple");
      await user.click(part("trigger")!);
      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
      expect(screen.queryByRole("listbox")).toBeNull();
      expect(input()).toHaveAttribute("aria-expanded", "false");
    });
  });

  describe("form and field", () => {
    it("submits the chosen value through a form", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      render(FormExample, { onSubmit });
      await user.type(input(), "plu");
      await user.keyboard("{Enter}");
      expect(onSubmit).not.toHaveBeenCalled();
      await user.click(screen.getByRole("button", { name: "Order" }));
      expect(onSubmit).toHaveBeenCalledExactlyOnceWith([["fruit", "plum"]]);
    });

    it("submits one entry per value with multiple", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      render(FormExample, { onSubmit, multiple: true });
      await user.click(part("trigger")!);
      await user.click(item("Plum"));
      await user.click(item("Apple"));
      await user.click(screen.getByRole("button", { name: "Order" }));
      expect(onSubmit).toHaveBeenCalledExactlyOnceWith([
        ["fruit", "plum"],
        ["fruit", "apple"],
      ]);
    });

    it("blocks the submission while required and empty", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      render(FormExample, { onSubmit, required: true });
      await user.click(screen.getByRole("button", { name: "Order" }));
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it("joins a Field: the label names it, the description describes it, the flags flow down", async () => {
      const user = userEvent.setup();
      render(FieldExample);
      await settle();
      expect(screen.getByRole("combobox", { name: "Fruit" })).toBe(input());
      expect(input()).toHaveAccessibleDescription("Pick one. Pick a fruit.");
      expect(input()).toHaveAttribute("aria-invalid", "true");
      expect(input()).toHaveAttribute("aria-required", "true");
      expect(input()).toHaveAttribute("data-invalid", "");
      expect(part("control")).toHaveAttribute("data-invalid", "");
      await user.click(input());
      await settle();
      expect(screen.getByRole("listbox", { name: "Fruit" })).toBeInTheDocument();
    });
  });

  it("exposes the api through useCombobox", async () => {
    const user = userEvent.setup();
    render(StatusExample);
    expect(screen.getByRole("status", { hidden: true })).toHaveTextContent("nothing");
    await user.click(part("trigger")!);
    await user.click(item("Plum"));
    expect(screen.getByRole("status", { hidden: true })).toHaveTextContent("Plum");
  });

  it("has no axe violations closed and open", async () => {
    const user = userEvent.setup();
    const { container } = render(Example, { defaultValue: ["apple"] });
    await expectNoAxeViolations(container);
    await user.click(input());
    await waitFor(() => expect(screen.getByRole("listbox")).toBeInTheDocument());
    await expectNoAxeViolations(document.body);
  });

  it("has no axe violations with the clear button and a size", async () => {
    const { container } = render(InputOnlyExample, {
      defaultValue: ["apple"],
      size: "sm",
      showClear: true,
    });
    await expectNoAxeViolations(container);
  });
});
