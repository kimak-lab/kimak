import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  ContextMenuGroup as ContextMenuGroupPart,
  ContextMenuRadioGroup as ContextMenuRadioGroupPart,
  ContextMenuRoot,
  ContextMenuSeparator as ContextMenuSeparatorPart,
  ContextMenuShortcut as ContextMenuShortcutPart,
  ContextMenuSub as ContextMenuSubPart,
  ContextMenuTrigger as ContextMenuTriggerPart,
} from "@kimak/headless-react/context-menu";
import { expectNoAxeViolations } from "@kimak/test-utils";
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
  useContextMenu,
} from "./index.js";

const area = () => screen.getByText("Canvas", { selector: '[data-slot="trigger"]' });
const item = (name: string) => screen.getByRole("menuitem", { name });

async function rightClick(user: ReturnType<typeof userEvent.setup>) {
  await user.pointer({
    keys: "[MouseRight]",
    target: area(),
    coords: { clientX: 40, clientY: 50 },
  });
}

function Example(props: Partial<Parameters<typeof ContextMenu>[0]>) {
  return (
    <ContextMenu {...props}>
      <ContextMenuTrigger>Canvas</ContextMenuTrigger>
      <ContextMenuContent className="panel" aria-label="Canvas actions">
        <ContextMenuGroup>
          <ContextMenuLabel inset>Edit</ContextMenuLabel>
          <ContextMenuItem inset>
            Copy
            <ContextMenuShortcut>⌘C</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuCheckboxItem checked>Toolbar</ContextMenuCheckboxItem>
        <ContextMenuRadioGroup value="small">
          <ContextMenuRadioItem value="small">Small</ContextMenuRadioItem>
          <ContextMenuRadioItem value="large">Large</ContextMenuRadioItem>
        </ContextMenuRadioGroup>
        <ContextMenuSub>
          <ContextMenuSubTrigger inset>More</ContextMenuSubTrigger>
          <ContextMenuSubContent className="sub-panel">
            <ContextMenuItem>Print</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
  );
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
      const { container } = render(<Example />);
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
      expect(positioner?.parentElement).toBe(document.body);
    });

    it("renders no arrow", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await rightClick(user);
      expect(document.querySelector('[data-slot="arrow"]')).toBeNull();
    });

    it("renders into the container it is given", async () => {
      const user = userEvent.setup();
      const host = document.createElement("div");
      document.body.append(host);
      render(
        <ContextMenu>
          <ContextMenuTrigger>Canvas</ContextMenuTrigger>
          <ContextMenuContent container={host} aria-label="Actions">
            <ContextMenuItem>Copy</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>,
      );
      await rightClick(user);
      expect(host.contains(screen.getByRole("menu"))).toBe(true);
    });

    it("keeps the positioner and the content mounted while closed with forceMount", () => {
      render(
        <ContextMenu>
          <ContextMenuTrigger>Canvas</ContextMenuTrigger>
          <ContextMenuContent forceMount aria-label="Actions">
            <ContextMenuItem>Copy</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>,
      );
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
      render(
        <ContextMenu>
          <ContextMenuTrigger>Canvas</ContextMenuTrigger>
          <ContextMenuContent positionerProps={{ className: "wrapper" }} aria-label="Actions">
            <ContextMenuItem>Copy</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>,
      );
      await rightClick(user);
      expect(screen.getByRole("menu").parentElement).toHaveClass("wrapper");
    });
  });

  describe("look props", () => {
    it("writes variant and inset on an item, and nothing when they are omitted", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await rightClick(user);
      expect(item("Delete")).toHaveAttribute("data-variant", "destructive");
      expect(item("Delete")).not.toHaveAttribute("data-inset");
      expect(item("Copy⌘C")).toHaveAttribute("data-inset", "");
      expect(item("Copy⌘C")).not.toHaveAttribute("data-variant");
      expect(item("Copy⌘C")).toHaveAttribute("data-scope", "context-menu");
      expect(item("Copy⌘C")).toHaveAttribute("data-slot", "item");
    });

    it("lets a data attribute passed directly win over the look prop", async () => {
      const user = userEvent.setup();
      render(
        <ContextMenu>
          <ContextMenuTrigger>Canvas</ContextMenuTrigger>
          <ContextMenuContent aria-label="Actions">
            <ContextMenuItem variant="destructive" data-variant="default">
              Delete
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>,
      );
      await rightClick(user);
      expect(item("Delete")).toHaveAttribute("data-variant", "default");
    });

    it("writes inset on a label and on a sub trigger", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await rightClick(user);
      expect(screen.getByText("Edit")).toHaveAttribute("data-inset", "");
      expect(screen.getByText("Edit")).toHaveAttribute("data-slot", "label");
      expect(item("More")).toHaveAttribute("data-inset", "");
      expect(item("More")).toHaveAttribute("data-slot", "sub-trigger");
    });

    it("keeps the behavior of the part: the labelled group, the disabled item", async () => {
      const user = userEvent.setup();
      render(
        <ContextMenu>
          <ContextMenuTrigger>Canvas</ContextMenuTrigger>
          <ContextMenuContent aria-label="Actions">
            <ContextMenuGroup>
              <ContextMenuLabel>Edit</ContextMenuLabel>
              <ContextMenuItem disabled variant="destructive">
                Delete
              </ContextMenuItem>
            </ContextMenuGroup>
          </ContextMenuContent>
        </ContextMenu>,
      );
      await rightClick(user);
      expect(screen.getByRole("group", { name: "Edit" })).toBeInTheDocument();
      expect(item("Delete")).toHaveAttribute("aria-disabled", "true");
      expect(item("Delete")).toHaveAttribute("data-variant", "destructive");
    });
  });

  describe("bundled indicators", () => {
    it("bundles the indicator of a checkbox item, in front of its text", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await rightClick(user);
      const toolbar = screen.getByRole("menuitemcheckbox", { name: "Toolbar" });
      const indicator = toolbar.querySelector('[data-slot="item-indicator"]');
      expect(indicator).toHaveAttribute("data-state", "checked");
      expect(indicator).toHaveAttribute("data-scope", "context-menu");
      expect(indicator).toBeEmptyDOMElement();
      expect(toolbar.firstElementChild).toBe(indicator);
    });

    it("bundles the indicator of a radio item, only on the checked one", async () => {
      const user = userEvent.setup();
      render(<Example />);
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
      render(
        <ContextMenu>
          <ContextMenuTrigger>Canvas</ContextMenuTrigger>
          <ContextMenuContent aria-label="View">
            <ContextMenuCheckboxItem checked={false} onCheckedChange={onCheckedChange}>
              Toolbar
            </ContextMenuCheckboxItem>
            <ContextMenuRadioGroup value="a" onValueChange={onValueChange}>
              <ContextMenuRadioItem value="a">A</ContextMenuRadioItem>
              <ContextMenuRadioItem value="b">B</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
          </ContextMenuContent>
        </ContextMenu>,
      );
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
      render(<Example />);
      await rightClick(user);
      await user.click(item("More"));
      const sub = screen.getByRole("menu", { name: "More" });
      expect(sub).toHaveAttribute("data-slot", "sub-content");
      expect(sub).toHaveAttribute("data-scope", "context-menu");
      expect(sub).toHaveClass("sub-panel");
      expect(sub.parentElement).toHaveAttribute("data-slot", "sub-positioner");
      expect(sub.parentElement?.parentElement).toBe(document.body);
      await user.click(item("Print"));
      expect(screen.queryByRole("menu")).toBeNull();
    });

    it("keeps the sub content mounted while closed with forceMount", async () => {
      const user = userEvent.setup();
      render(
        <ContextMenu modal={false}>
          <ContextMenuTrigger>Canvas</ContextMenuTrigger>
          <ContextMenuContent aria-label="Actions">
            <ContextMenuSub>
              <ContextMenuSubTrigger>More</ContextMenuSubTrigger>
              <ContextMenuSubContent forceMount>
                <ContextMenuItem>Print</ContextMenuItem>
              </ContextMenuSubContent>
            </ContextMenuSub>
          </ContextMenuContent>
        </ContextMenu>,
      );
      await rightClick(user);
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
    const areaRef = vi.fn();
    const itemRef = vi.fn();
    const onClick = vi.fn();
    render(
      <ContextMenu>
        <ContextMenuTrigger ref={areaRef} className="area">
          Canvas
        </ContextMenuTrigger>
        <ContextMenuContent aria-label="Actions">
          <ContextMenuItem ref={itemRef} className="item" onClick={onClick}>
            Copy
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    expect(area()).toHaveClass("area");
    expect(areaRef).toHaveBeenCalledWith(area());
    await rightClick(user);
    expect(item("Copy")).toHaveClass("item");
    expect(itemRef).toHaveBeenCalledWith(item("Copy"));
    await user.click(item("Copy"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not open from a disabled area", () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger disabled>Canvas</ContextMenuTrigger>
        <ContextMenuContent aria-label="Actions">
          <ContextMenuItem>Copy</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    expect(fireEvent.contextMenu(area(), { button: 2, clientX: 4, clientY: 5 })).toBe(true);
    expect(screen.queryByRole("menu")).toBeNull();
    expect(area()).toHaveAttribute("data-disabled", "");
  });

  it("renders an item as a link with render", async () => {
    const user = userEvent.setup();
    render(
      <ContextMenu>
        <ContextMenuTrigger>Canvas</ContextMenuTrigger>
        <ContextMenuContent aria-label="Actions">
          <ContextMenuItem render={<a href="/docs" />} variant="destructive">
            Docs
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    await rightClick(user);
    expect(item("Docs").tagName).toBe("A");
    expect(item("Docs")).toHaveAttribute("data-variant", "destructive");
  });

  it("reads the menu through useContextMenu", async () => {
    const user = userEvent.setup();
    function Status() {
      return <output>{useContextMenu().open ? "open" : "closed"}</output>;
    }
    render(
      <ContextMenu modal={false}>
        <ContextMenuTrigger>Canvas</ContextMenuTrigger>
        <Status />
        <ContextMenuContent aria-label="Actions">
          <ContextMenuItem>Copy</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("closed");
    await rightClick(user);
    expect(screen.getByRole("status")).toHaveTextContent("open");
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
      const { container } = render(<Example />);
      await expectNoAxeViolations(container);
      await rightClick(user);
      await user.click(item("More"));
      await expectNoAxeViolations(document.body);
    });
  });
});
