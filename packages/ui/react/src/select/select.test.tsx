import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  SelectGroup as SelectGroupPart,
  SelectLabel as SelectLabelPart,
  SelectRoot,
  SelectSeparator as SelectSeparatorPart,
  SelectValue as SelectValuePart,
} from "@kimak/headless-react/select";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { Field, FieldDescription, FieldError, FieldLabel } from "../field/index.js";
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
  type SelectProps,
} from "./index.js";

const trigger = () => screen.getByRole("combobox", { hidden: true });
const item = (name: string) => screen.getByRole("option", { name });
const part = (slot: string) => document.querySelector<HTMLElement>(`[data-slot="${slot}"]`);

const fruits = [
  { value: "apple", label: "Apple" },
  { value: "cherry", label: "Cherry" },
  { value: "plum", label: "Plum" },
] as const;

function Example(props: Partial<SelectProps>) {
  return (
    <Select items={fruits} {...props}>
      <SelectTrigger aria-label="Fruit" className="trigger">
        <SelectValue placeholder="Pick a fruit" />
      </SelectTrigger>
      <SelectContent className="panel">
        <SelectItem value="apple" className="row">
          Apple
        </SelectItem>
        <SelectItem value="cherry" disabled>
          Cherry
        </SelectItem>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>Stone fruit</SelectLabel>
          <SelectItem value="plum">Plum</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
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
  });

  describe("bundled parts", () => {
    it("renders the trigger with an empty, hidden icon slot after its children and the hidden input", () => {
      render(<Example name="fruit" />);
      const [value, icon] = [...trigger().children];
      expect(value).toHaveAttribute("data-slot", "value");
      expect(icon).toHaveAttribute("data-slot", "icon");
      expect(icon).toHaveAttribute("aria-hidden", "true");
      expect(icon).toBeEmptyDOMElement();
      expect(trigger().children).toHaveLength(2);
      expect(trigger().nextElementSibling).toHaveAttribute("data-slot", "hiddenInput");
    });

    it("renders a custom icon in the icon slot, which replaces the drawn chevron", () => {
      render(
        <Select>
          <SelectTrigger aria-label="Fruit" icon={<svg data-testid="mine" />}>
            <SelectValue />
          </SelectTrigger>
        </Select>,
      );
      const icon = part("icon")!;
      // Not empty, so the recipe's `:empty` rule draws no chevron.
      expect(icon).not.toBeEmptyDOMElement();
      expect(icon).toContainElement(screen.getByTestId("mine"));
      expect(icon).toHaveAttribute("aria-hidden", "true");
      expect(trigger().children).toHaveLength(2);
    });

    it("renders the content in a portal with its positioner", async () => {
      const user = userEvent.setup();
      const { container } = render(<Example />);
      await user.click(trigger());
      const content = screen.getByRole("listbox");
      expect(container.contains(content)).toBe(false);
      expect(content.parentElement).toBe(part("positioner"));
      expect(part("positioner")?.parentElement).toBe(document.body);
    });

    it("wraps the children of an item in its text and adds the indicator", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="apple" />);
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

    it("shows the placeholder, then the label of the selected item", () => {
      const { unmount } = render(<Example />);
      expect(part("value")).toHaveTextContent("Pick a fruit");
      unmount();
      render(<Example defaultValue="plum" />);
      expect(part("value")).toHaveTextContent("Plum");
    });

    it("names a group with its label", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await user.click(trigger());
      expect(screen.getByRole("group", { name: "Stone fruit" })).toContainElement(item("Plum"));
    });

    it("keeps the content mounted while closed with forceMount, and hides it", () => {
      render(
        <Select>
          <SelectTrigger aria-label="Size" />
          <SelectContent forceMount>
            <SelectItem value="a">A</SelectItem>
          </SelectContent>
        </Select>,
      );
      expect(part("content")).toHaveAttribute("data-state", "closed");
      expect(part("positioner")).toHaveAttribute("data-state", "closed");
    });

    it("renders into the container it is given", async () => {
      const user = userEvent.setup();
      const host = document.createElement("div");
      document.body.append(host);
      render(
        <Select>
          <SelectTrigger aria-label="Size" />
          <SelectContent container={host}>
            <SelectItem value="a">A</SelectItem>
          </SelectContent>
        </Select>,
      );
      await user.click(trigger());
      expect(host.contains(screen.getByRole("listbox"))).toBe(true);
    });
  });

  describe("look props", () => {
    it("writes data-size on the trigger", () => {
      render(
        <Select>
          <SelectTrigger aria-label="Size" size="sm" />
        </Select>,
      );
      expect(trigger()).toHaveAttribute("data-size", "sm");
      expect(trigger()).toHaveAttribute("data-scope", "select");
    });

    it("writes nothing for an omitted size and lets an attribute passed directly win", () => {
      render(
        <>
          <Select>
            <SelectTrigger aria-label="One" />
          </Select>
          <Select>
            <SelectTrigger aria-label="Two" size="sm" data-size="md" />
          </Select>
        </>,
      );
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
      const triggerRef = createRef<HTMLButtonElement>();
      const contentRef = createRef<HTMLDivElement>();
      const itemRef = createRef<HTMLDivElement>();
      const onClick = vi.fn();
      render(
        <Select>
          <SelectTrigger ref={triggerRef} className="trigger" data-testid="t" />
          <SelectContent
            ref={contentRef}
            className="panel"
            positionerProps={{ className: "wrapper", ...{ "data-extra": "" } }}
          >
            <SelectItem value="a" ref={itemRef} className="row" onClick={onClick}>
              A
            </SelectItem>
          </SelectContent>
        </Select>,
      );
      await user.click(screen.getByTestId("t"));
      expect(triggerRef.current).toBe(screen.getByTestId("t"));
      expect(triggerRef.current).toHaveClass("trigger");
      expect(contentRef.current).toBe(screen.getByRole("listbox"));
      expect(contentRef.current).toHaveClass("panel");
      expect(part("positioner")).toHaveClass("wrapper");
      expect(part("positioner")).toHaveAttribute("data-extra", "");
      expect(part("positioner")).not.toHaveClass("panel");
      expect(itemRef.current).toBe(item("A"));
      expect(itemRef.current).toHaveClass("row");
      await user.click(item("A"));
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("lets a consumer data attribute win over the anatomy attribute of a bundled part", () => {
      render(
        <Select>
          <SelectTrigger aria-label="Size" data-slot="custom" />
        </Select>,
      );
      expect(trigger()).toHaveAttribute("data-slot", "custom");
    });
  });

  describe("form and field", () => {
    it("submits the chosen value through a form", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        return [...new FormData(event.currentTarget).entries()];
      });
      render(
        <form aria-label="Order" onSubmit={onSubmit}>
          <Example name="fruit" />
          <button type="submit">Order</button>
        </form>,
      );
      await user.click(trigger());
      await user.click(item("Plum"));
      await user.click(screen.getByRole("button", { name: "Order" }));
      expect(onSubmit.mock.results[0]?.value).toEqual([["fruit", "plum"]]);
    });

    it("blocks the submission while required and empty", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      render(
        <form aria-label="Order" onSubmit={onSubmit}>
          <Example name="fruit" required />
          <button type="submit">Order</button>
        </form>,
      );
      await user.click(screen.getByRole("button", { name: "Order" }));
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it("joins a Field: the label names it, the description describes it, the flags flow down", async () => {
      const user = userEvent.setup();
      render(
        <Field invalid required>
          <FieldLabel>Fruit</FieldLabel>
          <Select items={fruits}>
            <SelectTrigger>
              <SelectValue placeholder="Pick a fruit" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="apple">Apple</SelectItem>
            </SelectContent>
          </Select>
          <FieldDescription>Pick one.</FieldDescription>
          <FieldError>Pick a fruit.</FieldError>
        </Field>,
      );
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
    function Status() {
      return <output>{useSelect().valueLabel ?? "nothing"}</output>;
    }
    render(
      <Select items={fruits}>
        <SelectTrigger aria-label="Fruit" />
        <Status />
        <SelectContent>
          <SelectItem value="plum">Plum</SelectItem>
        </SelectContent>
      </Select>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("nothing");
    await user.click(trigger());
    await user.click(item("Plum"));
    expect(screen.getByRole("status")).toHaveTextContent("Plum");
  });

  it("has no axe violations closed and open", async () => {
    const user = userEvent.setup();
    const { container } = render(<Example defaultValue="apple" />);
    await expectNoAxeViolations(container);
    await user.click(trigger());
    await waitFor(() => expect(screen.getByRole("listbox")).toBeInTheDocument());
    await expectNoAxeViolations(document.body);
  });
});
