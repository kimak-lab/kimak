import {
  DropdownMenuGroup as DropdownMenuGroupPart,
  DropdownMenuRadioGroup as DropdownMenuRadioGroupPart,
  DropdownMenuRoot,
  DropdownMenuSeparator as DropdownMenuSeparatorPart,
  DropdownMenuShortcut as DropdownMenuShortcutPart,
  DropdownMenuSub as DropdownMenuSubPart,
  DropdownMenuTrigger as DropdownMenuTriggerPart,
} from "@kimak/headless-svelte/dropdown-menu";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { tick } from "svelte";
import { describe, expect, it, vi } from "vitest";
import BehaviorExample from "./__fixtures__/behavior-example.svelte";
import BoundExample from "./__fixtures__/bound-example.svelte";
import CheckedExample from "./__fixtures__/checked-example.svelte";
import ContainerExample from "./__fixtures__/container-example.svelte";
import DirectAttrExample from "./__fixtures__/direct-attr-example.svelte";
import DisabledExample from "./__fixtures__/disabled-example.svelte";
import Example from "./__fixtures__/example.svelte";
import ForceMountExample from "./__fixtures__/force-mount-example.svelte";
import HostExample from "./__fixtures__/host-example.svelte";
import LinkItemExample from "./__fixtures__/link-item-example.svelte";
import PositionerPropsExample from "./__fixtures__/positioner-props-example.svelte";
import StatusExample from "./__fixtures__/status-example.svelte";
import SubContainerExample from "./__fixtures__/sub-container-example.svelte";
import SubForceMountExample from "./__fixtures__/sub-force-mount-example.svelte";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  dropdownMenuContentAttrs,
  dropdownMenuItemAttrs,
  dropdownMenuItemVariants,
  dropdownMenuLabelAttrs,
  dropdownMenuSubTriggerAttrs,
} from "./index.js";

const trigger = () => screen.getByText("Actions", { selector: '[data-slot="trigger"]' });
const item = (name: string) => screen.getByRole("menuitem", { name });

/** Lets Svelte flush what a change caused, ids from refs included. */
async function settle() {
  for (let round = 0; round < 3; round += 1) {
    await tick();
    await Promise.resolve();
  }
}

describe("DropdownMenu sugar", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(DropdownMenu.Root).toBe(DropdownMenuRoot);
    expect(DropdownMenu.Trigger).toBe(DropdownMenuTrigger);
    expect(DropdownMenu.Content).toBe(DropdownMenuContent);
    expect(DropdownMenu.Group).toBe(DropdownMenuGroup);
    expect(DropdownMenu.Label).toBe(DropdownMenuLabel);
    expect(DropdownMenu.Item).toBe(DropdownMenuItem);
    expect(DropdownMenu.CheckboxItem).toBe(DropdownMenuCheckboxItem);
    expect(DropdownMenu.RadioGroup).toBe(DropdownMenuRadioGroup);
    expect(DropdownMenu.RadioItem).toBe(DropdownMenuRadioItem);
    expect(DropdownMenu.Separator).toBe(DropdownMenuSeparator);
    expect(DropdownMenu.Shortcut).toBe(DropdownMenuShortcut);
    expect(DropdownMenu.Sub).toBe(DropdownMenuSub);
    expect(DropdownMenu.SubTrigger).toBe(DropdownMenuSubTrigger);
    expect(DropdownMenu.SubContent).toBe(DropdownMenuSubContent);
    expect(DropdownMenuRoot).not.toHaveProperty("Trigger");
  });

  it("re-exports the headless parts it does not change", () => {
    expect(DropdownMenuTrigger).toBe(DropdownMenuTriggerPart);
    expect(DropdownMenuGroup).toBe(DropdownMenuGroupPart);
    expect(DropdownMenuRadioGroup).toBe(DropdownMenuRadioGroupPart);
    expect(DropdownMenuSeparator).toBe(DropdownMenuSeparatorPart);
    expect(DropdownMenuShortcut).toBe(DropdownMenuShortcutPart);
    expect(DropdownMenuSub).toBe(DropdownMenuSubPart);
  });

  describe("DropdownMenuContent", () => {
    it("bundles a portal, the positioner, and the menu, with host attributes on the menu", async () => {
      const user = userEvent.setup();
      const { container } = render(Example);
      expect(screen.queryByRole("menu")).toBeNull();
      await user.click(trigger());
      const content = screen.getByRole("menu", { name: "Actions" });
      expect(content).toHaveAttribute("data-slot", "content");
      expect(content).toHaveClass("panel");
      expect(container.contains(content)).toBe(false);
      const positioner = content.parentElement;
      expect(positioner).toHaveAttribute("data-slot", "positioner");
      expect(positioner).not.toHaveClass("panel");
      // The portal host is a `display: contents` wrapper appended to the body.
      expect(positioner?.parentElement?.parentElement).toBe(document.body);
    });

    it("renders into the container it is given", async () => {
      const user = userEvent.setup();
      const host = document.createElement("div");
      document.body.append(host);
      render(ContainerExample, { container: host });
      await user.click(trigger());
      expect(host.contains(screen.getByRole("menu"))).toBe(true);
    });

    it("keeps the positioner and the content mounted while closed with forceMount", () => {
      render(ForceMountExample);
      expect(document.querySelector('[data-slot="content"]')).toHaveAttribute(
        "data-state",
        "closed",
      );
      expect(document.querySelector('[data-slot="positioner"]')).toHaveAttribute(
        "data-state",
        "closed",
      );
    });

    it("renders no arrow by default and an arrow in the positioner with showArrow", async () => {
      const user = userEvent.setup();
      const { unmount } = render(Example);
      await user.click(trigger());
      expect(document.querySelector('[data-slot="arrow"]')).toBeNull();
      unmount();

      render(Example, { showArrow: true });
      await user.click(trigger());
      const arrow = document.querySelector('[data-slot="arrow"]');
      expect(arrow).toHaveAttribute("aria-hidden", "true");
      // Beside the content, so its scrolling does not clip the arrow.
      expect(arrow?.parentElement).toHaveAttribute("data-slot", "positioner");
      expect(screen.getByRole("menu").contains(arrow)).toBe(false);
    });

    it("forwards props to the positioner through positionerProps", async () => {
      const user = userEvent.setup();
      render(PositionerPropsExample);
      await user.click(trigger());
      expect(screen.getByRole("menu").parentElement).toHaveClass("wrapper");
    });
  });

  describe("look props", () => {
    it("writes variant and inset on an item, and nothing when they are omitted", async () => {
      const user = userEvent.setup();
      render(Example, { defaultOpen: true });
      await settle();
      expect(item("Delete")).toHaveAttribute("data-variant", "destructive");
      expect(item("Delete")).not.toHaveAttribute("data-inset");
      expect(item("Copy ⌘C")).toHaveAttribute("data-inset", "");
      expect(item("Copy ⌘C")).not.toHaveAttribute("data-variant");
      expect(item("Copy ⌘C")).toHaveAttribute("data-scope", "dropdown-menu");
      expect(item("Copy ⌘C")).toHaveAttribute("data-slot", "item");
      await user.keyboard("{ArrowDown}");
      expect(item("Copy ⌘C")).toHaveAttribute("data-highlighted", "");
    });

    it("lets a data attribute passed directly win over the look prop", async () => {
      render(DirectAttrExample);
      await settle();
      expect(item("Delete")).toHaveAttribute("data-variant", "default");
    });

    it("writes inset on a label and on a sub trigger", async () => {
      render(Example, { defaultOpen: true });
      await settle();
      expect(screen.getByText("Edit")).toHaveAttribute("data-inset", "");
      expect(screen.getByText("Edit")).toHaveAttribute("data-slot", "label");
      expect(item("More")).toHaveAttribute("data-inset", "");
      expect(item("More")).toHaveAttribute("data-slot", "sub-trigger");
    });

    it("keeps the behavior of the part: the labelled group, the disabled item", async () => {
      render(DisabledExample);
      await settle();
      expect(screen.getByRole("group", { name: "Edit" })).toBeInTheDocument();
      expect(item("Delete")).toHaveAttribute("aria-disabled", "true");
      expect(item("Delete")).toHaveAttribute("data-variant", "destructive");
    });
  });

  describe("bundled indicators", () => {
    it("bundles the indicator of a checkbox item, in front of its text", async () => {
      render(Example, { defaultOpen: true });
      await settle();
      const toolbar = screen.getByRole("menuitemcheckbox", { name: "Toolbar" });
      const indicator = toolbar.querySelector('[data-slot="item-indicator"]');
      expect(indicator).toHaveAttribute("data-state", "checked");
      // Svelte leaves an anchor behind, which jsdom counts as a child node.
      expect(indicator?.childElementCount).toBe(0);
      expect(indicator?.textContent).toBe("");
      expect(toolbar.firstElementChild).toBe(indicator);
    });

    it("mounts the checkbox indicator only while the item is checked or indeterminate", async () => {
      const view = render(CheckedExample, { checked: false });
      await settle();
      const toolbar = () => screen.getByRole("menuitemcheckbox", { name: "Toolbar" });
      expect(toolbar().querySelector('[data-slot="item-indicator"]')).toBeNull();
      await view.rerender({ checked: "indeterminate" });
      await settle();
      expect(toolbar().querySelector('[data-slot="item-indicator"]')).toHaveAttribute(
        "data-state",
        "indeterminate",
      );
    });

    it("bundles the indicator of a radio item, only on the checked one", async () => {
      render(Example, { defaultOpen: true });
      await settle();
      const small = screen.getByRole("menuitemradio", { name: "Small" });
      const large = screen.getByRole("menuitemradio", { name: "Large" });
      expect(small.querySelector('[data-slot="item-indicator"]')).not.toBeNull();
      expect(large.querySelector('[data-slot="item-indicator"]')).toBeNull();
    });

    it("keeps the behavior of the item: the parent owns the state", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      const onValueChange = vi.fn();
      render(BehaviorExample, { onCheckedChange, onValueChange });
      await settle();
      await user.click(screen.getByRole("menuitemcheckbox", { name: "Toolbar" }));
      expect(onCheckedChange).toHaveBeenCalledWith(true);
      await user.click(screen.getByRole("menuitemradio", { name: "B" }));
      expect(onValueChange).toHaveBeenCalledWith("b");
    });
  });

  describe("submenu", () => {
    it("bundles a portal and the sub positioner around the sub content, with host attributes on the content", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(trigger());
      await user.click(item("More"));
      const sub = screen.getByRole("menu", { name: "More" });
      expect(sub).toHaveAttribute("data-slot", "sub-content");
      expect(sub).toHaveClass("sub-panel");
      expect(sub.parentElement).toHaveAttribute("data-slot", "sub-positioner");
      expect(sub.parentElement?.parentElement?.parentElement).toBe(document.body);
      await user.click(item("Print"));
      expect(screen.queryByRole("menu")).toBeNull();
    });

    it("renders the sub content into the container it is given", async () => {
      const user = userEvent.setup();
      const host = document.createElement("div");
      document.body.append(host);
      render(SubContainerExample, { container: host });
      await settle();
      await user.keyboard("{ArrowDown}");
      expect(host.contains(screen.getByRole("menu", { name: "More" }))).toBe(true);
    });

    it("keeps the sub content mounted while closed with forceMount", async () => {
      render(SubForceMountExample);
      await settle();
      expect(document.querySelector('[data-slot="sub-content"]')).toHaveAttribute(
        "data-state",
        "closed",
      );
      expect(document.querySelector('[data-slot="sub-positioner"]')).toHaveAttribute(
        "data-state",
        "closed",
      );
    });
  });

  it("forwards host attributes and refs to the trigger and the items", async () => {
    const user = userEvent.setup();
    const onTriggerRef = vi.fn();
    const onItemRef = vi.fn();
    const onclick = vi.fn();
    render(HostExample, { onTriggerRef, onItemRef, onclick });
    expect(trigger()).toHaveClass("trigger");
    expect(onTriggerRef).toHaveBeenCalledWith(trigger());
    await user.click(trigger());
    expect(item("Copy")).toHaveClass("item");
    expect(onItemRef).toHaveBeenCalledWith(item("Copy"));
    await user.click(item("Copy"));
    expect(onclick).toHaveBeenCalledTimes(1);
  });

  it("composes an item onto a link with as", async () => {
    render(LinkItemExample);
    await settle();
    expect(item("Docs").tagName).toBe("A");
    expect(item("Docs")).toHaveAttribute("href", "/docs");
    expect(item("Docs")).toHaveAttribute("data-variant", "destructive");
  });

  it("reads the menu through useDropdownMenu", async () => {
    const user = userEvent.setup();
    render(StatusExample);
    expect(screen.getByRole("status")).toHaveTextContent("closed");
    await user.click(trigger());
    expect(screen.getByRole("status")).toHaveTextContent("open");
  });

  describe("binding", () => {
    it("writes every change back to bind:open, bind:checked, and bind:value on variables that start undefined", async () => {
      const user = userEvent.setup();
      render(BoundExample);
      expect(screen.getByTestId("open")).toHaveTextContent("undefined");
      expect(screen.getByTestId("checked")).toHaveTextContent("undefined");
      expect(screen.getByTestId("value")).toHaveTextContent("undefined");

      await user.click(trigger());
      expect(screen.getByTestId("open")).toHaveTextContent("true");

      await user.click(screen.getByRole("menuitemcheckbox", { name: "Toolbar" }));
      expect(screen.getByTestId("checked")).toHaveTextContent("true");
      expect(screen.getByRole("menuitemcheckbox", { name: "Toolbar" })).toHaveAttribute(
        "aria-checked",
        "true",
      );

      await user.click(screen.getByRole("menuitemradio", { name: "Large" }));
      expect(screen.getByTestId("value")).toHaveTextContent("large");
      expect(screen.getByRole("menuitemradio", { name: "Large" })).toHaveAttribute(
        "aria-checked",
        "true",
      );

      await user.click(item("More"));
      expect(screen.getByTestId("sub-open")).toHaveTextContent("true");

      await user.keyboard("{Escape}");
      expect(screen.getByTestId("sub-open")).toHaveTextContent("false");
      await user.keyboard("{Escape}");
      expect(screen.getByTestId("open")).toHaveTextContent("false");
    });
  });

  describe("attrs helpers", () => {
    it("lists the item variants", () => {
      expect(dropdownMenuItemVariants).toEqual(["default", "destructive"]);
    });

    it("write the anatomy attrs and the look attributes that were set", () => {
      expect(dropdownMenuContentAttrs()).toEqual({
        "data-scope": "dropdown-menu",
        "data-slot": "content",
      });
      expect(dropdownMenuItemAttrs({ variant: "destructive", inset: true })).toEqual({
        "data-scope": "dropdown-menu",
        "data-slot": "item",
        "data-variant": "destructive",
        "data-inset": "",
      });
      expect(dropdownMenuLabelAttrs({ inset: true })).toHaveProperty("data-inset", "");
      expect(dropdownMenuSubTriggerAttrs()).not.toHaveProperty("data-inset");
    });
  });

  describe("accessibility", () => {
    it("has no axe violations while closed and while open with every part", async () => {
      const user = userEvent.setup();
      const { container } = render(Example);
      await expectNoAxeViolations(container);
      await user.click(trigger());
      await user.click(item("More"));
      await expectNoAxeViolations(document.body);
    });
  });
});
