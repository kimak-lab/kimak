import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  DropdownMenuGroup as DropdownMenuGroupPart,
  DropdownMenuRadioGroup as DropdownMenuRadioGroupPart,
  DropdownMenuRoot,
  DropdownMenuSeparator as DropdownMenuSeparatorPart,
  DropdownMenuShortcut as DropdownMenuShortcutPart,
  DropdownMenuSub as DropdownMenuSubPart,
  DropdownMenuTrigger as DropdownMenuTriggerPart,
} from "@kimak/headless-react/dropdown-menu";
import { expectNoAxeViolations } from "@kimak/test-utils";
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
  useDropdownMenu,
} from "./index.js";

const trigger = () => screen.getByText("Actions", { selector: '[data-slot="trigger"]' });
const item = (name: string) => screen.getByRole("menuitem", { name });

function Example(props: Partial<Parameters<typeof DropdownMenu>[0]> & { showArrow?: boolean }) {
  const { showArrow, ...rootProps } = props;
  return (
    <DropdownMenu {...rootProps}>
      <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
      <DropdownMenuContent className="panel" showArrow={showArrow}>
        <DropdownMenuGroup>
          <DropdownMenuLabel inset>Edit</DropdownMenuLabel>
          <DropdownMenuItem inset>
            Copy
            <DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem checked>Toolbar</DropdownMenuCheckboxItem>
        <DropdownMenuRadioGroup value="small">
          <DropdownMenuRadioItem value="small">Small</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="large">Large</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger inset>More</DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="sub-panel">
            <DropdownMenuItem>Print</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  );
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
      const { container } = render(<Example />);
      expect(screen.queryByRole("menu")).toBeNull();
      await user.click(trigger());
      const content = screen.getByRole("menu", { name: "Actions" });
      expect(content).toHaveAttribute("data-slot", "content");
      expect(content).toHaveClass("panel");
      expect(container.contains(content)).toBe(false);
      const positioner = content.parentElement;
      expect(positioner).toHaveAttribute("data-slot", "positioner");
      expect(positioner).not.toHaveClass("panel");
      expect(positioner?.parentElement).toBe(document.body);
    });

    it("renders into the container it is given", async () => {
      const user = userEvent.setup();
      const host = document.createElement("div");
      document.body.append(host);
      render(
        <DropdownMenu>
          <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
          <DropdownMenuContent container={host}>
            <DropdownMenuItem>Copy</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>,
      );
      await user.click(trigger());
      expect(host.contains(screen.getByRole("menu"))).toBe(true);
    });

    it("keeps the positioner and the content mounted while closed with forceMount", () => {
      render(
        <DropdownMenu>
          <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
          <DropdownMenuContent forceMount>
            <DropdownMenuItem>Copy</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>,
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

    it("renders no arrow by default and an arrow in the positioner with showArrow", async () => {
      const user = userEvent.setup();
      const { unmount } = render(<Example />);
      await user.click(trigger());
      expect(document.querySelector('[data-slot="arrow"]')).toBeNull();
      unmount();

      render(<Example showArrow />);
      await user.click(trigger());
      const arrow = document.querySelector('[data-slot="arrow"]');
      expect(arrow).toHaveAttribute("aria-hidden", "true");
      // Beside the content, so its scrolling does not clip the arrow.
      expect(arrow?.parentElement).toHaveAttribute("data-slot", "positioner");
      expect(screen.getByRole("menu").contains(arrow)).toBe(false);
    });

    it("forwards props to the positioner through positionerProps", async () => {
      const user = userEvent.setup();
      render(
        <DropdownMenu>
          <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
          <DropdownMenuContent positionerProps={{ className: "wrapper" }}>
            <DropdownMenuItem>Copy</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>,
      );
      await user.click(trigger());
      expect(screen.getByRole("menu").parentElement).toHaveClass("wrapper");
    });
  });

  describe("look props", () => {
    it("writes variant and inset on an item, and nothing when they are omitted", async () => {
      const user = userEvent.setup();
      render(<Example defaultOpen />);
      expect(item("Delete")).toHaveAttribute("data-variant", "destructive");
      expect(item("Delete")).not.toHaveAttribute("data-inset");
      expect(item("Copy⌘C")).toHaveAttribute("data-inset", "");
      expect(item("Copy⌘C")).not.toHaveAttribute("data-variant");
      expect(item("Copy⌘C")).toHaveAttribute("data-scope", "dropdown-menu");
      expect(item("Copy⌘C")).toHaveAttribute("data-slot", "item");
      await user.keyboard("{ArrowDown}");
      expect(item("Copy⌘C")).toHaveAttribute("data-highlighted", "");
    });

    it("lets a data attribute passed directly win over the look prop", () => {
      render(
        <DropdownMenu defaultOpen>
          <DropdownMenuContent aria-label="Actions">
            <DropdownMenuItem variant="destructive" data-variant="default">
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>,
      );
      expect(item("Delete")).toHaveAttribute("data-variant", "default");
    });

    it("writes inset on a label and on a sub trigger", () => {
      render(<Example defaultOpen />);
      expect(screen.getByText("Edit")).toHaveAttribute("data-inset", "");
      expect(screen.getByText("Edit")).toHaveAttribute("data-slot", "label");
      expect(item("More")).toHaveAttribute("data-inset", "");
      expect(item("More")).toHaveAttribute("data-slot", "sub-trigger");
    });

    it("keeps the behavior of the part: the labelled group, the disabled item", () => {
      render(
        <DropdownMenu defaultOpen>
          <DropdownMenuContent aria-label="Actions">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Edit</DropdownMenuLabel>
              <DropdownMenuItem disabled variant="destructive">
                Delete
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>,
      );
      expect(screen.getByRole("group", { name: "Edit" })).toBeInTheDocument();
      expect(item("Delete")).toHaveAttribute("aria-disabled", "true");
      expect(item("Delete")).toHaveAttribute("data-variant", "destructive");
    });
  });

  describe("bundled indicators", () => {
    it("bundles the indicator of a checkbox item, in front of its text", () => {
      render(<Example defaultOpen />);
      const toolbar = screen.getByRole("menuitemcheckbox", { name: "Toolbar" });
      const indicator = toolbar.querySelector('[data-slot="item-indicator"]');
      expect(indicator).toHaveAttribute("data-state", "checked");
      expect(indicator).toBeEmptyDOMElement();
      expect(toolbar.firstElementChild).toBe(indicator);
    });

    it("mounts the checkbox indicator only while the item is checked or indeterminate", () => {
      const { rerender } = render(
        <DropdownMenu defaultOpen>
          <DropdownMenuContent aria-label="View">
            <DropdownMenuCheckboxItem checked={false}>Toolbar</DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>,
      );
      const toolbar = () => screen.getByRole("menuitemcheckbox", { name: "Toolbar" });
      expect(toolbar().querySelector('[data-slot="item-indicator"]')).toBeNull();
      rerender(
        <DropdownMenu defaultOpen>
          <DropdownMenuContent aria-label="View">
            <DropdownMenuCheckboxItem checked="indeterminate">Toolbar</DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>,
      );
      expect(toolbar().querySelector('[data-slot="item-indicator"]')).toHaveAttribute(
        "data-state",
        "indeterminate",
      );
    });

    it("bundles the indicator of a radio item, only on the checked one", () => {
      render(<Example defaultOpen />);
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
        <DropdownMenu defaultOpen>
          <DropdownMenuContent aria-label="View">
            <DropdownMenuCheckboxItem checked={false} onCheckedChange={onCheckedChange}>
              Toolbar
            </DropdownMenuCheckboxItem>
            <DropdownMenuRadioGroup value="a" onValueChange={onValueChange}>
              <DropdownMenuRadioItem value="a">A</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="b">B</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>,
      );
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
      await user.click(trigger());
      await user.click(item("More"));
      const sub = screen.getByRole("menu", { name: "More" });
      expect(sub).toHaveAttribute("data-slot", "sub-content");
      expect(sub).toHaveClass("sub-panel");
      expect(sub.parentElement).toHaveAttribute("data-slot", "sub-positioner");
      expect(sub.parentElement?.parentElement).toBe(document.body);
      await user.click(item("Print"));
      expect(screen.queryByRole("menu")).toBeNull();
    });

    it("renders the sub content into the container it is given", async () => {
      const user = userEvent.setup();
      const host = document.createElement("div");
      document.body.append(host);
      render(
        <DropdownMenu defaultOpen>
          {/* The same container as the menu: a modal menu makes other nodes of the body inert. */}
          <DropdownMenuContent aria-label="Actions" container={host}>
            <DropdownMenuSub defaultOpen>
              <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
              <DropdownMenuSubContent container={host}>
                <DropdownMenuItem>Print</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuContent>
        </DropdownMenu>,
      );
      await user.keyboard("{ArrowDown}");
      expect(host.contains(screen.getByRole("menu", { name: "More" }))).toBe(true);
    });

    it("keeps the sub content mounted while closed with forceMount", () => {
      render(
        <DropdownMenu defaultOpen>
          <DropdownMenuContent aria-label="Actions">
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
              <DropdownMenuSubContent forceMount>
                <DropdownMenuItem>Print</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuContent>
        </DropdownMenu>,
      );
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
    const triggerRef = vi.fn();
    const itemRef = vi.fn();
    const onClick = vi.fn();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger ref={triggerRef} className="trigger">
          Actions
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem ref={itemRef} className="item" onClick={onClick}>
            Copy
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    expect(trigger()).toHaveClass("trigger");
    expect(triggerRef).toHaveBeenCalledWith(trigger());
    await user.click(trigger());
    expect(item("Copy")).toHaveClass("item");
    expect(itemRef).toHaveBeenCalledWith(item("Copy"));
    await user.click(item("Copy"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders an item as a link with render", () => {
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuContent aria-label="Actions">
          <DropdownMenuItem render={<a href="/docs" />} variant="destructive">
            Docs
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    expect(item("Docs").tagName).toBe("A");
    expect(item("Docs")).toHaveAttribute("data-variant", "destructive");
  });

  it("reads the menu through useDropdownMenu", async () => {
    const user = userEvent.setup();
    function Status() {
      return <output>{useDropdownMenu().open ? "open" : "closed"}</output>;
    }
    render(
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <Status />
        <DropdownMenuContent>
          <DropdownMenuItem>Copy</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("closed");
    await user.click(trigger());
    expect(screen.getByRole("status")).toHaveTextContent("open");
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
      const { container } = render(<Example />);
      await expectNoAxeViolations(container);
      await user.click(trigger());
      await user.click(item("More"));
      await expectNoAxeViolations(document.body);
    });
  });
});
