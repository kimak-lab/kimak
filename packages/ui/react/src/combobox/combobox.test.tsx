import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  ComboboxClear as ComboboxClearPart,
  ComboboxEmpty as ComboboxEmptyPart,
  ComboboxGroup as ComboboxGroupPart,
  ComboboxLabel as ComboboxLabelPart,
  ComboboxList as ComboboxListPart,
  ComboboxRoot,
  ComboboxSeparator as ComboboxSeparatorPart,
  ComboboxTrigger as ComboboxTriggerPart,
} from "@kimak/headless-react/combobox";
import { expectNoAxeViolations } from "@kimak/test-utils";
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
  type ComboboxProps,
} from "./index.js";

const input = () => screen.getByRole("combobox", { hidden: true });
const item = (name: string) => screen.getByRole("option", { name });
const options = () => screen.queryAllByRole("option").map((option) => option.textContent);
const part = (slot: string) => document.querySelector<HTMLElement>(`[data-slot="${slot}"]`);

const fruits = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana", disabled: true },
  { value: "cherry", label: "Cherry" },
  { value: "plum", label: "Plum" },
] as const;

function Example(props: Partial<ComboboxProps>) {
  return (
    <Combobox items={fruits} {...props}>
      <ComboboxInput aria-label="Fruit" placeholder="Search fruit" className="field" />
      <ComboboxContent className="panel">
        <ComboboxEmpty>No results.</ComboboxEmpty>
        <ComboboxList aria-label="Fruits" className="list">
          {(fruit) => (
            <ComboboxItem key={fruit.value} value={fruit.value} disabled={fruit.disabled}>
              {fruit.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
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
  });

  describe("the bundled input", () => {
    it("renders the whole control: the input, its hidden input, and the trigger", () => {
      render(<Example name="fruit" />);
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
      render(<Example />);
      expect(part("trigger")).toBeEmptyDOMElement();
      expect(part("trigger")).toHaveAttribute("aria-label", "Toggle options");
      expect(part("trigger")).toHaveAttribute("tabindex", "-1");
    });

    it("leaves the trigger out with showTrigger off", () => {
      render(
        <Combobox>
          <ComboboxInput aria-label="Fruit" showTrigger={false} />
        </Combobox>,
      );
      expect(part("trigger")).toBeNull();
    });

    it("renders the clear button only with showClear, and only while there is something to clear", async () => {
      const user = userEvent.setup();
      const { unmount } = render(<Example defaultValue={["apple"]} />);
      expect(part("clear")).toBeNull();
      unmount();

      render(
        <Combobox items={fruits} defaultValue={["apple"]}>
          <ComboboxInput aria-label="Fruit" showClear />
        </Combobox>,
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

    it("names the buttons with triggerLabel and clearLabel", () => {
      render(
        <Combobox items={fruits} defaultValue={["apple"]}>
          <ComboboxInput
            aria-label="Fruit"
            showClear
            triggerLabel="Show fruits"
            clearLabel="Forget the fruit"
          />
        </Combobox>,
      );
      expect(screen.getByRole("button", { name: "Show fruits", hidden: true })).toBe(
        part("trigger"),
      );
      expect(screen.getByRole("button", { name: "Forget the fruit", hidden: true })).toBe(
        part("clear"),
      );
    });

    it("writes data-size on the control, not on the input", () => {
      render(
        <Combobox>
          <ComboboxInput aria-label="Fruit" size="sm" />
        </Combobox>,
      );
      expect(part("control")).toHaveAttribute("data-size", "sm");
      expect(part("control")).toHaveAttribute("data-scope", "combobox");
      expect(input()).not.toHaveAttribute("data-size");
    });

    it("writes nothing for an omitted size and lets controlProps win", () => {
      render(
        <>
          <Combobox>
            <ComboboxInput aria-label="One" />
          </Combobox>
          <Combobox>
            <ComboboxInput
              aria-label="Two"
              size="sm"
              controlProps={{ className: "wrapper", ...{ "data-size": "md" } }}
            />
          </Combobox>
        </>,
      );
      const [first, second] = [...document.querySelectorAll('[data-slot="control"]')];
      expect(first).not.toHaveAttribute("data-size");
      expect(second).toHaveAttribute("data-size", "md");
    });

    it("sends the other props and the ref to the input, and controlProps to the wrapper", () => {
      const ref = createRef<HTMLInputElement>();
      const controlRef = createRef<HTMLDivElement>();
      render(
        <Combobox>
          <ComboboxInput
            aria-label="Fruit"
            ref={ref}
            className="mine"
            placeholder="Search…"
            data-testid="text"
            controlProps={{ className: "wrapper", ref: controlRef }}
          />
        </Combobox>,
      );
      expect(ref.current).toBe(input());
      expect(input()).toHaveClass("mine");
      expect(input()).toHaveAttribute("placeholder", "Search…");
      expect(input()).toHaveAttribute("data-testid", "text");
      expect(controlRef.current).toBe(part("control"));
      expect(part("control")).toHaveClass("wrapper");
      expect(part("control")).not.toHaveClass("mine");
    });

    it("sends hiddenInputProps to the main hidden input", () => {
      render(
        <Combobox name="fruit">
          <ComboboxInput
            aria-label="Fruit"
            hiddenInputProps={{ className: "native", ...{ "data-testid": "native" } }}
          />
        </Combobox>,
      );
      expect(screen.getByTestId("native")).toBe(part("hiddenInput"));
    });

    it("lets a consumer data attribute win over the anatomy attribute of a bundled part", () => {
      render(
        <Combobox>
          <ComboboxInput aria-label="Fruit" data-slot="custom" />
        </Combobox>,
      );
      expect(screen.getByRole("combobox")).toHaveAttribute("data-slot", "custom");
    });

    it("toggles the list with the trigger and keeps focus in the input", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await user.click(part("trigger")!);
      expect(screen.getByRole("listbox")).toBeInTheDocument();
      expect(input()).toHaveFocus();
    });
  });

  describe("the bundled content", () => {
    it("renders the content in a portal with its positioner", async () => {
      const user = userEvent.setup();
      const { container } = render(<Example />);
      await user.click(input());
      const content = part("content")!;
      expect(container.contains(content)).toBe(false);
      expect(content.parentElement).toBe(part("positioner"));
      expect(part("positioner")?.parentElement).toBe(document.body);
      expect(content).toHaveClass("panel");
      expect(screen.getByRole("listbox")).toHaveClass("list");
      expect(content.contains(screen.getByRole("listbox"))).toBe(true);
    });

    it("keeps the content mounted while closed with forceMount, and hides the empty message", () => {
      render(
        <Combobox>
          <ComboboxInput aria-label="Fruit" />
          <ComboboxContent forceMount>
            <ComboboxEmpty forceMount>No results.</ComboboxEmpty>
            <ComboboxList aria-label="Fruits" />
          </ComboboxContent>
        </Combobox>,
      );
      expect(part("content")).toHaveAttribute("data-state", "closed");
      expect(part("positioner")).toHaveAttribute("data-state", "closed");
      expect(part("empty")).toHaveAttribute("hidden");
    });

    it("renders into the container it is given", async () => {
      const user = userEvent.setup();
      const host = document.createElement("div");
      document.body.append(host);
      render(
        <Combobox>
          <ComboboxInput aria-label="Fruit" />
          <ComboboxContent container={host}>
            <ComboboxList aria-label="Fruits" />
          </ComboboxContent>
        </Combobox>,
      );
      await user.click(input());
      expect(host.contains(screen.getByRole("listbox"))).toBe(true);
    });

    it("forwards attributes and refs to the content, and positionerProps to the positioner", async () => {
      const user = userEvent.setup();
      const contentRef = createRef<HTMLDivElement>();
      render(
        <Combobox>
          <ComboboxInput aria-label="Fruit" />
          <ComboboxContent
            ref={contentRef}
            className="panel"
            positionerProps={{ className: "wrapper", ...{ "data-extra": "" } }}
          >
            <ComboboxList aria-label="Fruits" />
          </ComboboxContent>
        </Combobox>,
      );
      await user.click(input());
      expect(contentRef.current).toBe(part("content"));
      expect(contentRef.current).toHaveClass("panel");
      expect(part("positioner")).toHaveClass("wrapper");
      expect(part("positioner")).toHaveAttribute("data-extra", "");
      expect(part("positioner")).not.toHaveClass("panel");
    });
  });

  describe("the bundled item", () => {
    it("wraps the children of an item in its text and adds the indicator", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue={["apple"]} />);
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

    it("names an option by its text, and forwards attributes and refs to the item", async () => {
      const user = userEvent.setup();
      const ref = createRef<HTMLDivElement>();
      const onClick = vi.fn();
      render(
        <Combobox>
          <ComboboxInput aria-label="Fruit" />
          <ComboboxContent>
            <ComboboxList aria-label="Fruits">
              <ComboboxItem value="a" ref={ref} className="row" onClick={onClick}>
                A
              </ComboboxItem>
            </ComboboxList>
          </ComboboxContent>
        </Combobox>,
      );
      await user.click(input());
      expect(ref.current).toBe(item("A"));
      expect(ref.current).toHaveClass("row");
      await user.click(item("A"));
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("names a group with its label and marks a separator as decoration", async () => {
      const user = userEvent.setup();
      render(
        <Combobox>
          <ComboboxInput aria-label="Fruit" />
          <ComboboxContent>
            <ComboboxList aria-label="Fruits">
              <ComboboxItem value="a">A</ComboboxItem>
              <ComboboxSeparator />
              <ComboboxGroup>
                <ComboboxLabel>Stone fruit</ComboboxLabel>
                <ComboboxItem value="plum">Plum</ComboboxItem>
              </ComboboxGroup>
            </ComboboxList>
          </ComboboxContent>
        </Combobox>,
      );
      await user.click(input());
      expect(screen.getByRole("group", { name: "Stone fruit" })).toContainElement(item("Plum"));
      expect(part("separator")).toHaveAttribute("aria-hidden", "true");
    });
  });

  describe("the item renderer", () => {
    it("narrows the options as the user types, through the sugar", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await user.type(input(), "p");
      expect(options()).toEqual(["Apple", "Plum"]);
      await user.keyboard("l");
      await waitFor(() => expect(item("Apple")).toHaveAttribute("data-highlighted", ""));
    });

    it("shows the empty message when nothing matches", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await user.type(input(), "zzz");
      await waitFor(() => expect(part("empty")).toHaveTextContent("No results."));
    });

    it("chooses an option and shows its label, a text a screen reader finds in the input", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example onValueChange={onValueChange} />);
      await user.type(input(), "che");
      await user.keyboard("{Enter}");
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["cherry"]);
      expect(input()).toHaveValue("Cherry");
    });

    it("takes the matcher of the filter prop", async () => {
      const user = userEvent.setup();
      const filter = createComboboxFilter().startsWith;
      render(
        <Combobox items={fruits}>
          <ComboboxInput aria-label="Fruit" />
          <ComboboxContent>
            <ComboboxList aria-label="Fruits" filter={filter}>
              {(fruit) => (
                <ComboboxItem key={fruit.value} value={fruit.value}>
                  {fruit.label}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>,
      );
      await user.type(input(), "p");
      expect(options()).toEqual(["Plum"]);
    });

    it("lets a consumer lay the list out with useComboboxItems", async () => {
      const user = userEvent.setup();
      function Rows() {
        const visible = useComboboxItems();
        return visible.map((fruit) => (
          <ComboboxItem key={fruit.value} value={fruit.value}>
            {fruit.label}
          </ComboboxItem>
        ));
      }
      render(
        <Combobox items={fruits}>
          <ComboboxInput aria-label="Fruit" />
          <ComboboxContent>
            <ComboboxList aria-label="Fruits">
              <Rows />
            </ComboboxList>
          </ComboboxContent>
        </Combobox>,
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
      await user.type(input(), "plu");
      await user.keyboard("{Enter}");
      expect(onSubmit).not.toHaveBeenCalled();
      await user.click(screen.getByRole("button", { name: "Order" }));
      expect(onSubmit.mock.results[0]?.value).toEqual([["fruit", "plum"]]);
    });

    it("submits one entry per value with multiple", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        return new FormData(event.currentTarget).getAll("fruit");
      });
      render(
        <form aria-label="Order" onSubmit={onSubmit}>
          <Example name="fruit" multiple />
          <button type="submit">Order</button>
        </form>,
      );
      await user.click(part("trigger")!);
      await user.click(item("Plum"));
      await user.click(item("Apple"));
      await user.click(screen.getByRole("button", { name: "Order" }));
      expect(onSubmit.mock.results[0]?.value).toEqual(["plum", "apple"]);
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
          <Combobox items={fruits}>
            <ComboboxInput placeholder="Search fruit" />
            <ComboboxContent>
              <ComboboxList>
                {(fruit) => (
                  <ComboboxItem key={fruit.value} value={fruit.value}>
                    {fruit.label}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
          <FieldDescription>Pick one.</FieldDescription>
          <FieldError>Pick a fruit.</FieldError>
        </Field>,
      );
      expect(screen.getByRole("combobox", { name: "Fruit" })).toBe(input());
      expect(input()).toHaveAccessibleDescription("Pick one. Pick a fruit.");
      expect(input()).toHaveAttribute("aria-invalid", "true");
      expect(input()).toHaveAttribute("aria-required", "true");
      expect(input()).toHaveAttribute("data-invalid", "");
      expect(part("control")).toHaveAttribute("data-invalid", "");
      await user.click(input());
      expect(screen.getByRole("listbox", { name: "Fruit" })).toBeInTheDocument();
    });
  });

  it("exposes the api through useCombobox", async () => {
    const user = userEvent.setup();
    function Status() {
      const { value, getValueLabel } = useCombobox();
      return <output>{value.map(getValueLabel).join(", ") || "nothing"}</output>;
    }
    render(
      <Combobox items={fruits}>
        <ComboboxInput aria-label="Fruit" />
        <Status />
        <ComboboxContent>
          <ComboboxList aria-label="Fruits">
            <ComboboxItem value="plum">Plum</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("nothing");
    await user.click(part("trigger")!);
    await user.click(item("Plum"));
    expect(screen.getByRole("status")).toHaveTextContent("Plum");
  });

  it("has no axe violations closed and open", async () => {
    const user = userEvent.setup();
    const { container } = render(<Example defaultValue={["apple"]} />);
    await expectNoAxeViolations(container);
    await user.click(input());
    await waitFor(() => expect(screen.getByRole("listbox")).toBeInTheDocument());
    await expectNoAxeViolations(document.body);
  });

  it("has no axe violations with the clear button and a size", async () => {
    const { container } = render(
      <Combobox items={fruits} defaultValue={["apple"]}>
        <ComboboxInput aria-label="Fruit" size="sm" showClear />
      </Combobox>,
    );
    await expectNoAxeViolations(container);
  });
});
