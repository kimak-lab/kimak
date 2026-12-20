import {
  ContextMenuGroup as ContextMenuGroupPart,
  ContextMenuRadioGroup as ContextMenuRadioGroupPart,
  ContextMenuRoot,
  ContextMenuSeparator as ContextMenuSeparatorPart,
  ContextMenuShortcut as ContextMenuShortcutPart,
  ContextMenuSub as ContextMenuSubPart,
  ContextMenuTrigger as ContextMenuTriggerPart,
} from "@kimak/headless-svelte/context-menu";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { fireEvent, render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { tick } from "svelte";
import { describe, expect, it, vi } from "vitest";
import BehaviorExample from "./__fixtures__/behavior-example.svelte";
import BoundExample from "./__fixtures__/bound-example.svelte";
import CheckedExample from "./__fixtures__/checked-example.svelte";
import ContainerExample from "./__fixtures__/container-example.svelte";
import DirectAttrExample from "./__fixtures__/direct-attr-example.svelte";
import DisabledAreaExample from "./__fixtures__/disabled-area-example.svelte";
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
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  contextMenuContentAttrs,
  contextMenuItemAttrs,
  contextMenuItemVariants,
  contextMenuLabelAttrs,
  contextMenuSubTriggerAttrs,
  contextMenuTriggerAttrs,
} from "./index.js";

const area = () => screen.getByText("Canvas", { selector: '[data-slot="trigger"]' });
const item = (name: string) => screen.getByRole("menuitem", { name });

/** Lets Svelte flush what a change caused, ids from refs included. */
async function settle() {
  for (let round = 0; round < 3; round += 1) {
    await tick();
    await Promise.resolve();
  }
}

async function rightClick(user: ReturnType<typeof userEvent.setup>) {
  await user.pointer({
    keys: "[MouseRight]",
    target: area(),
    coords: { clientX: 40, clientY: 50 },
  });
}

describe("ContextMenu sugar", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(ContextMenu.Root).toBe(ContextMenuRoot);
    expect(ContextMenu.Trigger).toBe(ContextMenuTrigger);
    expect(ContextMenu.Content).toBe(ContextMenuContent);
    expect(ContextMenu.Group).toBe(ContextMenuGroup);
    expect(ContextMenu.Label).toBe(ContextMenuLabel);
    expect(ContextMenu.Item).toBe(ContextMenuItem);
    expect(ContextMenu.CheckboxItem).toBe(ContextMenuCheckboxItem);
    expect(ContextMenu.RadioGroup).toBe(ContextMenuRadioGroup);
    expect(ContextMenu.RadioItem).toBe(ContextMenuRadioItem);
    expect(ContextMenu.Separator).toBe(ContextMenuSeparator);
    expect(ContextMenu.Shortcut).toBe(ContextMenuShortcut);
    expect(ContextMenu.Sub).toBe(ContextMenuSub);
    expect(ContextMenu.SubTrigger).toBe(ContextMenuSubTrigger);
    expect(ContextMenu.SubContent).toBe(ContextMenuSubContent);
    expect(ContextMenuRoot).not.toHaveProperty("Trigger");
  });

  it("re-exports the headless parts it does not change", () => {
    expect(ContextMenuTrigger).toBe(ContextMenuTriggerPart);
    expect(ContextMenuGroup).toBe(ContextMenuGroupPart);
    expect(ContextMenuRadioGroup).toBe(ContextMenuRadioGroupPart);
    expect(ContextMenuSeparator).toBe(ContextMenuSeparatorPart);
    expect(ContextMenuShortcut).toBe(ContextMenuShortcutPart);
    expect(ContextMenuSub).toBe(ContextMenuSubPart);
  });

  describe("ContextMenuContent", () => {
    it("bundles a portal, the positioner, and the menu, with host attributes on the menu", async () => {
      const user = userEvent.setup();
      const { container } = render(Example);
      expect(screen.queryByRole("menu")).toBeNull();
      await rightClick(user);
      const content = screen.getByRole("menu", { name: "Canvas actions" });
      expect(content).toHaveAttribute("data-slot", "content");
      expect(content).toHaveAttribute("data-scope", "context-menu");
      expect(content).toHaveClass("panel");
      expect(container.contains(content)).toBe(false);
      const positioner = content.parentElement;
      expect(positioner).toHaveAttribute("data-slot", "positioner");
      expect(positioner).not.toHaveClass("panel");
      // The portal host is a `display: contents` wrapper appended to the body.
      expect(positioner?.parentElement?.parentElement).toBe(document.body);
    });

    it("renders no arrow", async () => {
      const user = userEvent.setup();
      render(Example);
      await rightClick(user);
      expect(document.querySelector('[data-slot="arrow"]')).toBeNull();
    });

    it("renders into the container it is given", async () => {
      const user = userEvent.setup();
      const host = document.createElement("div");
      document.body.append(host);
      render(ContainerExample, { container: host });
      await rightClick(user);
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

    it("forwards props to the positioner through positionerProps", async () => {
      const user = userEvent.setup();
      render(PositionerPropsExample);
      await rightClick(user);
      expect(screen.getByRole("menu").parentElement).toHaveClass("wrapper");
    });
  });

  describe("look props", () => {
    it("writes variant and inset on an item, and nothing when they are omitted", async () => {
      const user = userEvent.setup();
      render(Example);
      await rightClick(user);
      expect(item("Delete")).toHaveAttribute("data-variant", "destructive");
      expect(item("Delete")).not.toHaveAttribute("data-inset");
      expect(item("Copy ⌘C")).toHaveAttribute("data-inset", "");
      expect(item("Copy ⌘C")).not.toHaveAttribute("data-variant");
      expect(item("Copy ⌘C")).toHaveAttribute("data-scope", "context-menu");
      expect(item("Copy ⌘C")).toHaveAttribute("data-slot", "item");
    });

    it("lets a data attribute passed directly win over the look prop", async () => {
      const user = userEvent.setup();
      render(DirectAttrExample);
      await rightClick(user);
      expect(item("Delete")).toHaveAttribute("data-variant", "default");
    });

    it("writes inset on a label and on a sub trigger", async () => {
      const user = userEvent.setup();
      render(Example);
      await rightClick(user);
      expect(screen.getByText("Edit")).toHaveAttribute("data-inset", "");
      expect(screen.getByText("Edit")).toHaveAttribute("data-slot", "label");
      expect(item("More")).toHaveAttribute("data-inset", "");
      expect(item("More")).toHaveAttribute("data-slot", "sub-trigger");
    });

    it("keeps the behavior of the part: the labelled group, the disabled item", async () => {
      const user = userEvent.setup();
      render(DisabledExample);
      await rightClick(user);
      await settle();
      expect(screen.getByRole("group", { name: "Edit" })).toBeInTheDocument();
      expect(item("Delete")).toHaveAttribute("aria-disabled", "true");
      expect(item("Delete")).toHaveAttribute("data-variant", "destructive");
    });
  });

  describe("bundled indicators", () => {
    it("bundles the indicator of a checkbox item, in front of its text", async () => {
      const user = userEvent.setup();
      render(Example);
      await rightClick(user);
      const toolbar = screen.getByRole("menuitemcheckbox", { name: "Toolbar" });
      const indicator = toolbar.querySelector('[data-slot="item-indicator"]');
      expect(indicator).toHaveAttribute("data-state", "checked");
      expect(indicator).toHaveAttribute("data-scope", "context-menu");
      // Svelte leaves an anchor behind, which jsdom counts as a child node.
      expect(indicator?.childElementCount).toBe(0);
      expect(indicator?.textContent).toBe("");
      expect(toolbar.firstElementChild).toBe(indicator);
    });

    it("mounts the checkbox indicator only while the item is checked or indeterminate", async () => {
      const user = userEvent.setup();
      const view = render(CheckedExample, { checked: false });
      await rightClick(user);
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
      const user = userEvent.setup();
      render(Example);
      await rightClick(user);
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
      await rightClick(user);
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
      await rightClick(user);
      await user.click(item("More"));
      const sub = screen.getByRole("menu", { name: "More" });
      expect(sub).toHaveAttribute("data-slot", "sub-content");
      expect(sub).toHaveAttribute("data-scope", "context-menu");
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
      await rightClick(user);
      await settle();
      expect(host.contains(screen.getByRole("menu", { name: "More" }))).toBe(true);
    });

    it("keeps the sub content mounted while closed with forceMount", async () => {
      const user = userEvent.setup();
      render(SubForceMountExample);
      await rightClick(user);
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

  it("forwards host attributes and refs to the area and the items", async () => {
    const user = userEvent.setup();
    const onAreaRef = vi.fn();
    const onItemRef = vi.fn();
    const onclick = vi.fn();
    render(HostExample, { onAreaRef, onItemRef, onclick });
    expect(area()).toHaveClass("area");
    expect(onAreaRef).toHaveBeenCalledWith(area());
    await rightClick(user);
    expect(item("Copy")).toHaveClass("item");
    expect(onItemRef).toHaveBeenCalledWith(item("Copy"));
    await user.click(item("Copy"));
    expect(onclick).toHaveBeenCalledTimes(1);
  });

  it("does not open from a disabled area", async () => {
    render(DisabledAreaExample);
    expect(await fireEvent.contextMenu(area(), { button: 2, clientX: 4, clientY: 5 })).toBe(true);
    expect(screen.queryByRole("menu")).toBeNull();
    expect(area()).toHaveAttribute("data-disabled", "");
  });

  it("renders an item as a link with as", async () => {
    const user = userEvent.setup();
    render(LinkItemExample);
    await rightClick(user);
    expect(item("Docs").tagName).toBe("A");
    expect(item("Docs")).toHaveAttribute("href", "/docs");
    expect(item("Docs")).toHaveAttribute("data-variant", "destructive");
  });

  it("reads the menu through useContextMenu", async () => {
    const user = userEvent.setup();
    render(StatusExample);
    expect(screen.getByRole("status")).toHaveTextContent("closed");
    await rightClick(user);
    expect(screen.getByRole("status")).toHaveTextContent("open");
  });

  describe("binding", () => {
    it("writes every change back to bind:checked, bind:value, and bind:open of a submenu on variables that start undefined", async () => {
      const user = userEvent.setup();
      render(BoundExample);
      expect(screen.getByTestId("checked")).toHaveTextContent("undefined");
      expect(screen.getByTestId("value")).toHaveTextContent("undefined");
      expect(screen.getByTestId("sub-open")).toHaveTextContent("undefined");

      await rightClick(user);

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
    });
  });

  describe("attrs helpers", () => {
    it("lists the item variants", () => {
      expect(contextMenuItemVariants).toEqual(["default", "destructive"]);
    });

    it("write the context menu scope and the look attributes that were set", () => {
      expect(contextMenuTriggerAttrs()).toEqual({
        "data-scope": "context-menu",
        "data-slot": "trigger",
      });
      expect(contextMenuContentAttrs()).toEqual({
        "data-scope": "context-menu",
        "data-slot": "content",
      });
      expect(contextMenuItemAttrs({ variant: "destructive", inset: true })).toEqual({
        "data-scope": "context-menu",
        "data-slot": "item",
        "data-variant": "destructive",
        "data-inset": "",
      });
      expect(contextMenuLabelAttrs({ inset: true })).toHaveProperty("data-inset", "");
      expect(contextMenuSubTriggerAttrs()).not.toHaveProperty("data-inset");
    });
  });

  describe("accessibility", () => {
    it("has no axe violations while closed and while open with every part", async () => {
      const user = userEvent.setup();
      const { container } = render(Example);
      await expectNoAxeViolations(container);
      await rightClick(user);
      await user.click(item("More"));
      await expectNoAxeViolations(document.body);
    });
  });
});
