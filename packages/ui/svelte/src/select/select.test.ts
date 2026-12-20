import {
  SelectGroup as SelectGroupPart,
  SelectLabel as SelectLabelPart,
  SelectRoot,
  SelectSeparator as SelectSeparatorPart,
  SelectValue as SelectValuePart,
} from "@kimak/headless-svelte/select";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { tick } from "svelte";
import { describe, expect, it, vi } from "vitest";
import BoundExample from "./__fixtures__/bound-example.svelte";
import ContainerExample from "./__fixtures__/container-example.svelte";
import DirectAttrExample from "./__fixtures__/direct-attr-example.svelte";
import Example from "./__fixtures__/example.svelte";
import FieldExample from "./__fixtures__/field-example.svelte";
import ForceMountExample from "./__fixtures__/force-mount-example.svelte";
import FormExample from "./__fixtures__/form-example.svelte";
import HostExample from "./__fixtures__/host-example.svelte";
import IconExample from "./__fixtures__/icon-example.svelte";
import SizeExample from "./__fixtures__/size-example.svelte";
import SizePairExample from "./__fixtures__/size-pair-example.svelte";
import StatusExample from "./__fixtures__/status-example.svelte";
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
} from "./index.js";

const trigger = () => screen.getByRole("combobox", { hidden: true });
const item = (name: string) => screen.getByRole("option", { name });
const part = (slot: string) => document.querySelector<HTMLElement>(`[data-slot="${slot}"]`);

/** Lets Svelte flush what a change caused, ids from refs included. */
async function settle() {
  for (let round = 0; round < 3; round += 1) {
    await tick();
    await Promise.resolve();
  }
}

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
    expect(SelectRoot).not.toHaveProperty("Trigger");
  });

  describe("bundled parts", () => {
    it("renders the trigger with an empty, hidden icon slot after its children and the hidden input", () => {
      render(Example, { name: "fruit" });
      const [value, icon] = [...trigger().children];
      expect(value).toHaveAttribute("data-slot", "value");
      expect(icon).toHaveAttribute("data-slot", "icon");
      expect(icon).toHaveAttribute("aria-hidden", "true");
      // Svelte leaves anchors in an empty part: comments, which CSS `:empty` ignores (jsdom's
      // `toBeEmptyDOMElement` does not).
      expect(icon?.childElementCount).toBe(0);
      expect(icon?.textContent).toBe("");
      expect(trigger().children).toHaveLength(2);
      expect(trigger().nextElementSibling).toHaveAttribute("data-slot", "hiddenInput");
    });

    it("renders a custom icon in the icon slot, which replaces the drawn chevron", () => {
      render(IconExample);
      const icon = part("icon")!;
      // Not empty, so the recipe's `:empty` rule draws no chevron.
      expect(icon.childElementCount).toBe(1);
      expect(icon).toContainElement(screen.getByTestId("mine"));
      expect(icon).toHaveAttribute("aria-hidden", "true");
      expect(trigger().children).toHaveLength(2);
    });

    it("renders the content in a portal with its positioner", async () => {
      const user = userEvent.setup();
      const { container } = render(Example);
      await user.click(trigger());
      const content = screen.getByRole("listbox");
      expect(container.contains(content)).toBe(false);
      expect(content.parentElement).toBe(part("positioner"));
      // The portal host is a `display: contents` wrapper appended to the body.
      expect(part("positioner")?.parentElement?.parentElement).toBe(document.body);
    });

    it("wraps the children of an item in its text and adds the indicator", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: "apple" });
      await user.click(trigger());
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

    it("shows the placeholder, then the label of the selected item", () => {
      const { unmount } = render(Example);
      expect(part("value")).toHaveTextContent("Pick a fruit");
      unmount();
      render(Example, { defaultValue: "plum" });
      expect(part("value")).toHaveTextContent("Plum");
    });

    it("names a group with its label", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(trigger());
      await settle();
      expect(screen.getByRole("group", { name: "Stone fruit" })).toContainElement(item("Plum"));
    });

    it("keeps the content mounted while closed with forceMount, and hides it", () => {
      render(ForceMountExample);
      expect(part("content")).toHaveAttribute("data-state", "closed");
      expect(part("positioner")).toHaveAttribute("data-state", "closed");
    });

    it("renders into the container it is given", async () => {
      const user = userEvent.setup();
      const host = document.createElement("div");
      document.body.append(host);
      render(ContainerExample, { container: host });
      await user.click(trigger());
      expect(host.contains(screen.getByRole("listbox"))).toBe(true);
    });
  });

  describe("look props", () => {
    it("writes data-size on the trigger", () => {
      render(SizeExample, { size: "sm" });
      expect(trigger()).toHaveAttribute("data-size", "sm");
      expect(trigger()).toHaveAttribute("data-scope", "select");
    });

    it("writes nothing for an omitted size and lets an attribute passed directly win", () => {
      render(SizePairExample);
      const [first, second] = screen.getAllByRole("combobox", { hidden: true });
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
      const onTriggerRef = vi.fn();
      const onContentRef = vi.fn();
      const onItemRef = vi.fn();
      const onclick = vi.fn();
      render(HostExample, { onTriggerRef, onContentRef, onItemRef, onclick });
      await user.click(screen.getByTestId("t"));
      expect(onTriggerRef).toHaveBeenCalledWith(screen.getByTestId("t"));
      expect(screen.getByTestId("t")).toHaveClass("trigger");
      expect(onContentRef).toHaveBeenCalledWith(screen.getByRole("listbox"));
      expect(screen.getByRole("listbox")).toHaveClass("panel");
      expect(part("positioner")).toHaveClass("wrapper");
      expect(part("positioner")).toHaveAttribute("data-extra", "");
      expect(part("positioner")).not.toHaveClass("panel");
      expect(onItemRef).toHaveBeenCalledWith(item("A"));
      expect(item("A")).toHaveClass("row");
      await user.click(item("A"));
      expect(onclick).toHaveBeenCalledTimes(1);
    });

    it("lets a consumer data attribute win over the anatomy attribute of a bundled part", () => {
      render(DirectAttrExample);
      expect(trigger()).toHaveAttribute("data-slot", "custom");
    });
  });

  describe("form and field", () => {
    it("submits the chosen value through a form", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      render(FormExample, { onSubmit });
      await user.click(trigger());
      await user.click(item("Plum"));
      await user.click(screen.getByRole("button", { name: "Order" }));
      expect(onSubmit).toHaveBeenCalledExactlyOnceWith([["fruit", "plum"]]);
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
      expect(screen.getByRole("combobox", { name: "Fruit" })).toBeInTheDocument();
      expect(trigger()).toHaveAccessibleDescription("Pick one. Pick a fruit.");
      expect(trigger()).toHaveAttribute("aria-invalid", "true");
      expect(trigger()).toHaveAttribute("aria-required", "true");
      expect(trigger()).toHaveAttribute("data-invalid", "");
      await user.click(trigger());
      expect(screen.getByRole("listbox", { name: "Fruit" })).toBeInTheDocument();
    });
  });

  it("exposes the api through useSelect", async () => {
    const user = userEvent.setup();
    render(StatusExample);
    expect(screen.getByRole("status")).toHaveTextContent("nothing");
    await user.click(trigger());
    await user.click(item("Plum"));
    expect(screen.getByRole("status", { hidden: true })).toHaveTextContent("Plum");
  });

  it("follows bind:value and bind:open through the sugar root, on variables that start undefined", async () => {
    const user = userEvent.setup();
    render(BoundExample);
    const output = () => screen.getByRole("status", { hidden: true });
    expect(output()).toHaveTextContent("undefined:undefined");
    await user.click(trigger());
    expect(output()).toHaveTextContent("undefined:true");
    await user.click(item("Apple"));
    expect(output()).toHaveTextContent("apple:false");
    await user.click(screen.getByRole("button", { name: "Plum from outside" }));
    expect(part("value")).toHaveTextContent("Plum");
  });

  it("has no axe violations closed and open", async () => {
    const user = userEvent.setup();
    const { container } = render(Example, { defaultValue: "apple" });
    await expectNoAxeViolations(container);
    await user.click(trigger());
    await waitFor(() => expect(screen.getByRole("listbox")).toBeInTheDocument());
    await expectNoAxeViolations(document.body);
  });
});
