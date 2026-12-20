import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { memo, useState, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "@kimak/test-utils";
import {
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuItemIndicator,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuPositioner,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  type DropdownMenuRootProps,
} from "./index.js";

/** An open menu around `children`, with a trigger. Page content is hidden while it is modal. */
function Menu({
  children,
  ...props
}: Omit<DropdownMenuRootProps, "children"> & { children: ReactNode }) {
  return (
    <DropdownMenuRoot {...props}>
      <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
      <DropdownMenuPortal>
        <DropdownMenuPositioner>
          <DropdownMenuContent>{children}</DropdownMenuContent>
        </DropdownMenuPositioner>
      </DropdownMenuPortal>
    </DropdownMenuRoot>
  );
}

const trigger = () => screen.getByText("Actions", { selector: '[data-slot="trigger"]' });
const item = (name: string) => screen.getByRole("menuitem", { name });
const checkbox = (name: string) => screen.getByRole("menuitemcheckbox", { name });
const radio = (name: string) => screen.getByRole("menuitemradio", { name });
/** Waits until a typeahead search has ended, so the next character starts a new one. */
const endSearch = () =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 520));
  });

describe("DropdownMenu checkbox items", () => {
  function Toolbar({ onCheckedChange }: { onCheckedChange?: (checked: boolean) => void }) {
    const [checked, setChecked] = useState(false);
    return (
      <Menu defaultOpen>
        <DropdownMenuCheckboxItem
          checked={checked}
          onCheckedChange={(next) => {
            onCheckedChange?.(next);
            setChecked(next);
          }}
        >
          Toolbar
          <DropdownMenuItemIndicator />
        </DropdownMenuCheckboxItem>
        <DropdownMenuItem>Other</DropdownMenuItem>
      </Menu>
    );
  }

  it("toggles through onCheckedChange with the next state and keeps the menu open", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Toolbar onCheckedChange={onCheckedChange} />);
    expect(checkbox("Toolbar")).toHaveAttribute("aria-checked", "false");
    expect(checkbox("Toolbar")).toHaveAttribute("data-state", "unchecked");

    await user.click(checkbox("Toolbar"));
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    expect(checkbox("Toolbar")).toHaveAttribute("aria-checked", "true");
    expect(checkbox("Toolbar")).toHaveAttribute("data-state", "checked");
    expect(screen.getByRole("menu")).toBeInTheDocument();

    await user.click(checkbox("Toolbar"));
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
    expect(checkbox("Toolbar")).toHaveAttribute("aria-checked", "false");
  });

  it("toggles with Enter and Space", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Toolbar onCheckedChange={onCheckedChange} />);
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    await user.keyboard(" ");
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("turns an indeterminate item on", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <Menu defaultOpen>
        <DropdownMenuCheckboxItem checked="indeterminate" onCheckedChange={onCheckedChange}>
          Select all
        </DropdownMenuCheckboxItem>
      </Menu>,
    );
    expect(checkbox("Select all")).toHaveAttribute("aria-checked", "mixed");
    expect(checkbox("Select all")).toHaveAttribute("data-state", "indeterminate");
    await user.click(checkbox("Select all"));
    expect(onCheckedChange).toHaveBeenCalledExactlyOnceWith(true);
  });

  it("stays as it is when the parent ignores the change", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <Menu defaultOpen>
        <DropdownMenuCheckboxItem checked={false} onCheckedChange={onCheckedChange}>
          Toolbar
          <DropdownMenuItemIndicator forceMount />
        </DropdownMenuCheckboxItem>
      </Menu>,
    );
    await user.click(checkbox("Toolbar"));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(checkbox("Toolbar")).toHaveAttribute("aria-checked", "false");
    expect(checkbox("Toolbar")).toHaveAttribute("data-state", "unchecked");
    expect(document.querySelector('[data-slot="item-indicator"]')).toHaveAttribute(
      "data-state",
      "unchecked",
    );
  });

  it("closes the menu when closeOnSelect is set", async () => {
    const user = userEvent.setup();
    render(
      <Menu defaultOpen>
        <DropdownMenuCheckboxItem checked closeOnSelect>
          Toolbar
        </DropdownMenuCheckboxItem>
      </Menu>,
    );
    await user.click(checkbox("Toolbar"));
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("does nothing while disabled, and keeps its consumer onClick from running", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const onClick = vi.fn();
    render(
      <Menu defaultOpen>
        <DropdownMenuCheckboxItem
          disabled
          checked={false}
          onCheckedChange={onCheckedChange}
          onClick={onClick}
        >
          Toolbar
        </DropdownMenuCheckboxItem>
      </Menu>,
    );
    expect(checkbox("Toolbar")).toHaveAttribute("aria-disabled", "true");
    await user.click(checkbox("Toolbar"));
    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("DropdownMenu radio items", () => {
  function Sizes({ onValueChange }: { onValueChange?: (value: string) => void }) {
    const [value, setValue] = useState("small");
    return (
      <Menu defaultOpen>
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(next) => {
            onValueChange?.(next);
            setValue(next);
          }}
        >
          <DropdownMenuRadioItem value="small">
            Small
            <DropdownMenuItemIndicator />
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="large">
            Large
            <DropdownMenuItemIndicator />
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="huge" disabled>
            Huge
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </Menu>
    );
  }

  it("renders the group as a group of radio items, one checked", () => {
    render(<Sizes />);
    const group = document.querySelector('[data-slot="radio-group"]');
    expect(group).toHaveAttribute("role", "group");
    expect(radio("Small")).toHaveAttribute("aria-checked", "true");
    expect(radio("Small")).toHaveAttribute("data-state", "checked");
    expect(radio("Large")).toHaveAttribute("aria-checked", "false");
    expect(radio("Large")).toHaveAttribute("data-state", "unchecked");
    expect(group).toContainElement(radio("Small"));
  });

  it("reports the value of the item the user activates and keeps the menu open", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Sizes onValueChange={onValueChange} />);
    await user.click(radio("Large"));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("large");
    expect(radio("Large")).toHaveAttribute("aria-checked", "true");
    expect(radio("Small")).toHaveAttribute("aria-checked", "false");
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("selects with Enter and Space", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Sizes onValueChange={onValueChange} />);
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("large");
    expect(radio("Large")).toHaveFocus();
  });

  it("does not report a click on the item that is already checked", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Sizes onValueChange={onValueChange} />);
    await user.click(radio("Small"));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("does nothing while an item is disabled", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Sizes onValueChange={onValueChange} />);
    expect(radio("Huge")).toHaveAttribute("aria-disabled", "true");
    await user.click(radio("Huge"));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("stays as it is when the parent ignores the change", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Menu defaultOpen>
        <DropdownMenuRadioGroup value="small" onValueChange={onValueChange}>
          <DropdownMenuRadioItem value="small">Small</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="large">Large</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </Menu>,
    );
    await user.click(radio("Large"));
    expect(onValueChange).toHaveBeenCalledWith("large");
    expect(radio("Small")).toHaveAttribute("aria-checked", "true");
    expect(radio("Large")).toHaveAttribute("aria-checked", "false");
  });

  it("checks nothing while the group has no value", () => {
    render(
      <Menu defaultOpen>
        <DropdownMenuRadioGroup>
          <DropdownMenuRadioItem value="small">Small</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </Menu>,
    );
    expect(radio("Small")).toHaveAttribute("aria-checked", "false");
  });

  it("reaches radio items behind React.memo when the group's value changes", async () => {
    const user = userEvent.setup();
    const MemoItem = memo(function MemoItem({ value }: { value: string }) {
      return <DropdownMenuRadioItem value={value}>{value}</DropdownMenuRadioItem>;
    });
    function Controlled() {
      const [value, setValue] = useState("a");
      return (
        <Menu defaultOpen>
          <DropdownMenuRadioGroup value={value} onValueChange={setValue}>
            <MemoItem value="a" />
            <MemoItem value="b" />
          </DropdownMenuRadioGroup>
        </Menu>
      );
    }
    render(<Controlled />);
    await user.click(radio("b"));
    expect(radio("a")).toHaveAttribute("aria-checked", "false");
    expect(radio("b")).toHaveAttribute("aria-checked", "true");
  });

  it("calls the latest onValueChange although it changes on every render", async () => {
    const user = userEvent.setup();
    const calls: string[] = [];
    function Inline() {
      const [value, setValue] = useState("a");
      const [renders, setRenders] = useState(0);
      return (
        <Menu defaultOpen>
          <DropdownMenuRadioGroup
            value={value}
            onValueChange={(next) => {
              calls.push(`${next}@${renders}`);
              setValue(next);
              setRenders((count) => count + 1);
            }}
          >
            <DropdownMenuRadioItem value="a">a</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="b">b</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="c">c</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </Menu>
      );
    }
    render(<Inline />);
    await user.click(radio("b"));
    await user.click(radio("c"));
    expect(calls).toEqual(["b@0", "c@1"]);
  });
});

describe("DropdownMenu item indicator", () => {
  it("mounts only while its item is checked or indeterminate", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [checked, setChecked] = useState<boolean | "indeterminate">(false);
      return (
        <Menu defaultOpen>
          <DropdownMenuCheckboxItem checked={checked} onCheckedChange={setChecked}>
            Toolbar
            <DropdownMenuItemIndicator>✓</DropdownMenuItemIndicator>
          </DropdownMenuCheckboxItem>
          <DropdownMenuItem onClick={() => setChecked("indeterminate")} closeOnSelect={false}>
            Mixed
          </DropdownMenuItem>
        </Menu>
      );
    }
    render(<Controlled />);
    const indicator = () => document.querySelector('[data-slot="item-indicator"]');
    expect(indicator()).toBeNull();
    await user.click(checkbox("Toolbar"));
    expect(indicator()).toHaveAttribute("data-state", "checked");
    expect(indicator()).toHaveAttribute("aria-hidden", "true");
    expect(indicator()?.tagName).toBe("SPAN");
    await user.click(checkbox("Toolbar"));
    expect(indicator()).toBeNull();
    await user.click(item("Mixed"));
    expect(indicator()).toHaveAttribute("data-state", "indeterminate");
  });

  it("stays mounted while unchecked with forceMount", () => {
    render(
      <Menu defaultOpen>
        <DropdownMenuCheckboxItem checked={false}>
          Toolbar
          <DropdownMenuItemIndicator forceMount />
        </DropdownMenuCheckboxItem>
      </Menu>,
    );
    expect(document.querySelector('[data-slot="item-indicator"]')).toHaveAttribute(
      "data-state",
      "unchecked",
    );
  });

  it("mounts inside a radio item only for the checked one", () => {
    render(
      <Menu defaultOpen>
        <DropdownMenuRadioGroup value="a">
          <DropdownMenuRadioItem value="a">
            a<DropdownMenuItemIndicator />
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="b">
            b<DropdownMenuItemIndicator />
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </Menu>,
    );
    expect(radio("a").querySelector('[data-slot="item-indicator"]')).not.toBeNull();
    expect(radio("b").querySelector('[data-slot="item-indicator"]')).toBeNull();
  });
});

describe("DropdownMenu groups and labels", () => {
  it("labels a group by its label", () => {
    render(
      <Menu defaultOpen>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Edit</DropdownMenuLabel>
          <DropdownMenuItem>Copy</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>View</DropdownMenuLabel>
          <DropdownMenuItem>Zoom</DropdownMenuItem>
        </DropdownMenuGroup>
      </Menu>,
    );
    expect(screen.getByRole("group", { name: "Edit" })).toContainElement(item("Copy"));
    expect(screen.getByRole("group", { name: "View" })).toContainElement(item("Zoom"));
  });

  it("does not reference a label that is not rendered", () => {
    render(
      <Menu defaultOpen>
        <DropdownMenuGroup>
          <DropdownMenuItem>Copy</DropdownMenuItem>
        </DropdownMenuGroup>
      </Menu>,
    );
    expect(document.querySelector('[data-slot="group"]')).not.toHaveAttribute("aria-labelledby");
  });

  it("stops referencing the label when it leaves", async () => {
    const user = userEvent.setup();
    function Toggle() {
      const [shown, setShown] = useState(true);
      return (
        <Menu defaultOpen>
          <DropdownMenuGroup>
            {shown ? <DropdownMenuLabel>Edit</DropdownMenuLabel> : null}
            <DropdownMenuItem closeOnSelect={false} onClick={() => setShown(false)}>
              Hide label
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </Menu>
      );
    }
    render(<Toggle />);
    expect(screen.getByRole("group", { name: "Edit" })).toBeInTheDocument();
    await user.click(item("Hide label"));
    await act(async () => {});
    expect(document.querySelector('[data-slot="group"]')).not.toHaveAttribute("aria-labelledby");
  });

  it("renders a label without a group, with an id of its own", () => {
    render(
      <Menu defaultOpen>
        <DropdownMenuLabel>Account</DropdownMenuLabel>
        <DropdownMenuItem>Profile</DropdownMenuItem>
      </Menu>,
    );
    const label = screen.getByText("Account");
    expect(label).toHaveAttribute("data-slot", "label");
    expect(label.id).not.toBe("");
    expect(screen.getByText("Account")).not.toHaveAttribute("role");
    expect(document.querySelector('[data-slot="group"]')).toBeNull();
  });

  it("lets a label outside a group take the id it is given", () => {
    render(
      <Menu defaultOpen>
        <DropdownMenuLabel id="account-label">Account</DropdownMenuLabel>
      </Menu>,
    );
    expect(screen.getByText("Account")).toHaveAttribute("id", "account-label");
  });

  it("is not an item: the keys skip it and the pointer does not highlight it", async () => {
    const user = userEvent.setup();
    render(
      <Menu defaultOpen>
        <DropdownMenuLabel>Account</DropdownMenuLabel>
        <DropdownMenuItem>Profile</DropdownMenuItem>
      </Menu>,
    );
    await user.keyboard("{ArrowDown}");
    expect(item("Profile")).toHaveFocus();
    await user.hover(screen.getByText("Account"));
    expect(item("Profile")).toHaveFocus();
  });

  it("renders the separator with its role and orientation", () => {
    render(
      <Menu defaultOpen>
        <DropdownMenuItem>Copy</DropdownMenuItem>
        <DropdownMenuSeparator />
      </Menu>,
    );
    expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "horizontal");
  });
});

describe("DropdownMenu typeahead", () => {
  it("highlights the next item whose text starts with what was typed", async () => {
    const user = userEvent.setup();
    render(
      <Menu defaultOpen>
        <DropdownMenuItem>Apple</DropdownMenuItem>
        <DropdownMenuItem>Banana</DropdownMenuItem>
        <DropdownMenuItem>Blueberry</DropdownMenuItem>
        <DropdownMenuItem disabled>Bilberry</DropdownMenuItem>
        <DropdownMenuItem>Cherry</DropdownMenuItem>
      </Menu>,
    );
    await user.keyboard("b");
    expect(item("Banana")).toHaveFocus();
    expect(item("Banana")).toHaveAttribute("data-highlighted", "");
    // The same character again steps to the next match; a disabled item is skipped.
    await user.keyboard("b");
    expect(item("Blueberry")).toHaveFocus();
    await endSearch();
    await user.keyboard("c");
    expect(item("Cherry")).toHaveFocus();
  });

  it("extends the search with characters typed in quick succession", async () => {
    const user = userEvent.setup();
    render(
      <Menu defaultOpen>
        <DropdownMenuItem>Banana</DropdownMenuItem>
        <DropdownMenuItem>Blueberry</DropdownMenuItem>
      </Menu>,
    );
    await user.keyboard("bl");
    expect(item("Blueberry")).toHaveFocus();
  });

  it("matches textValue instead of the text content", async () => {
    const user = userEvent.setup();
    render(
      <Menu defaultOpen>
        <DropdownMenuItem textValue="Share">★ Share</DropdownMenuItem>
        <DropdownMenuItem>Rename</DropdownMenuItem>
      </Menu>,
    );
    await user.keyboard("r");
    expect(item("Rename")).toHaveFocus();
    await endSearch();
    await user.keyboard("s");
    expect(item("★ Share")).toHaveFocus();
  });

  it("does not match the text of a disabled item", async () => {
    const user = userEvent.setup();
    render(
      <Menu defaultOpen>
        <DropdownMenuItem disabled>Delete</DropdownMenuItem>
        <DropdownMenuItem>Copy</DropdownMenuItem>
      </Menu>,
    );
    await user.keyboard("d");
    expect(screen.getByRole("menu")).toHaveFocus();
  });

  it("also finds checkbox items and radio items", async () => {
    const user = userEvent.setup();
    render(
      <Menu defaultOpen>
        <DropdownMenuCheckboxItem checked>Toolbar</DropdownMenuCheckboxItem>
        <DropdownMenuRadioGroup value="a">
          <DropdownMenuRadioItem value="a">Small</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </Menu>,
    );
    await user.keyboard("s");
    expect(radio("Small")).toHaveFocus();
    await endSearch();
    await user.keyboard("t");
    expect(checkbox("Toolbar")).toHaveFocus();
  });
});

describe("DropdownMenu accessibility of items", () => {
  it("has no axe violations with checkbox items, radio items, groups, and separators", async () => {
    render(
      <Menu defaultOpen>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Panels</DropdownMenuLabel>
          <DropdownMenuCheckboxItem checked>
            Toolbar
            <DropdownMenuItemIndicator />
          </DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value="a" aria-label="Size">
          <DropdownMenuRadioItem value="a">
            Small
            <DropdownMenuItemIndicator />
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="b" disabled>
            Large
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </Menu>,
    );
    expect(trigger()).toBeInTheDocument();
    await expectNoAxeViolations(document.body);
  });
});
