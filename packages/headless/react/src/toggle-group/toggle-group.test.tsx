import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Profiler, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { toggleGroupSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { DirectionProvider } from "../direction.js";
import {
  ToggleGroup,
  ToggleGroupItem,
  ToggleGroupRoot,
  useToggleGroup,
  type ToggleGroupRootProps,
} from "./index.js";

interface ExampleProps extends Omit<ToggleGroupRootProps, "children"> {
  disabledItems?: string[];
}

/** Three alignment items between two plain buttons, so Tab has somewhere to come from and go. */
function Example({ disabledItems = [], ...props }: ExampleProps) {
  return (
    <>
      <button type="button">Before</button>
      <ToggleGroupRoot aria-label="Text alignment" {...props}>
        {["left", "center", "right"].map((value) => (
          <ToggleGroupItem key={value} value={value} disabled={disabledItems.includes(value)}>
            {value}
          </ToggleGroupItem>
        ))}
      </ToggleGroupRoot>
      <button type="button">After</button>
    </>
  );
}

const group = () => screen.getByRole("group", { name: "Text alignment" });
const item = (name: string) => screen.getByRole("button", { name });
const pressed = () =>
  screen
    .getAllByRole("button")
    .filter((button) => button.getAttribute("aria-pressed") === "true")
    .map((button) => button.textContent);

/**
 * What each spec keyboard row does, keyed by `<key>:<slot>`: the props of the group, the element
 * that has focus before the key, and the one that has focus after it. Rows that press an item
 * also give the pressed items afterwards.
 */
const keyboardOutcome: Record<
  string,
  { props?: ExampleProps; from: string; to: string; pressed?: string[] }
> = {
  "Tab:root": { from: "Before", to: "center" },
  "Tab:item": { from: "center", to: "After" },
  "Shift + Tab:item": { from: "center", to: "Before" },
  "Arrow Right:item": { from: "center", to: "right" },
  "Arrow Left:item": { from: "center", to: "left" },
  "Arrow Down:item": { props: { orientation: "vertical" }, from: "center", to: "right" },
  "Arrow Up:item": { props: { orientation: "vertical" }, from: "center", to: "left" },
  "Home:item": { from: "center", to: "left" },
  "End:item": { from: "center", to: "right" },
  "Space:item": { from: "left", to: "left", pressed: ["left"] },
  "Enter:item": { from: "left", to: "left", pressed: ["left"] },
};

describe("ToggleGroup", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(ToggleGroup).toEqual({ Root: ToggleGroupRoot, Item: ToggleGroupItem });
  });

  it("throws when an item is used outside its root", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<ToggleGroupItem value="left" />)).toThrow(
      "[kimak] ToggleGroup parts must be wrapped in ToggleGroupRoot",
    );
    vi.restoreAllMocks();
  });

  it("renders the group and its items with the toggle group anatomy", () => {
    render(<Example />);
    expect(group()).toHaveAttribute("data-scope", "toggle-group");
    expect(group()).toHaveAttribute("data-slot", "root");
    expect(group()).toHaveAttribute("data-orientation", "horizontal");
    expect(item("left")).toHaveAttribute("data-slot", "item");
    expect(item("left")).toHaveAttribute("data-value", "left");
    expect(item("left")).toHaveAttribute("type", "button");
    expect(item("left")).not.toHaveAttribute("role");
  });

  it.each(toggleGroupSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    const outcome = keyboardOutcome[`${binding.key}:${binding.slot}`]!;
    render(<Example defaultValue={["center"]} {...outcome.props} />);
    act(() => item(outcome.from).focus());
    await press(user, binding);
    expect(item(outcome.to)).toHaveFocus();
    if (outcome.pressed) expect(pressed()).toEqual(outcome.pressed);
  });

  describe("ARIA and data-state", () => {
    it("marks pressed items with aria-pressed=true and data-state=on, the others off", () => {
      render(<Example multiple defaultValue={["left", "right"]} />);
      for (const name of ["left", "right"]) {
        expect(item(name)).toHaveAttribute("aria-pressed", "true");
        expect(item(name)).toHaveAttribute("data-state", "on");
      }
      expect(item("center")).toHaveAttribute("aria-pressed", "false");
      expect(item("center")).toHaveAttribute("data-state", "off");
    });

    it("uses aria-pressed, not radio roles, in single mode", () => {
      render(<Example defaultValue={["left"]} />);
      expect(screen.queryByRole("radiogroup")).toBeNull();
      expect(screen.queryAllByRole("radio")).toEqual([]);
      expect(item("left")).toHaveAttribute("aria-pressed", "true");
    });
  });

  describe("single mode", () => {
    it("presses one item at a time", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await user.click(item("left"));
      expect(pressed()).toEqual(["left"]);
      await user.click(item("right"));
      expect(pressed()).toEqual(["right"]);
    });

    it("turns the pressed item off when it is pressed again", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example defaultValue={["left"]} onValueChange={onValueChange} />);
      await user.click(item("left"));
      expect(pressed()).toEqual([]);
      expect(onValueChange).toHaveBeenCalledWith([]);
    });
  });

  describe("multiple mode", () => {
    it("presses several items and releases them independently", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example multiple onValueChange={onValueChange} />);
      await user.click(item("left"));
      await user.click(item("right"));
      expect(pressed()).toEqual(["left", "right"]);
      await user.click(item("left"));
      expect(pressed()).toEqual(["right"]);
      expect(onValueChange).toHaveBeenLastCalledWith(["right"]);
    });
  });

  describe("controlled and uncontrolled", () => {
    it("presses uncontrolled from defaultValue and reports onValueChange", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example defaultValue={["center"]} onValueChange={onValueChange} />);
      expect(pressed()).toEqual(["center"]);
      await user.click(item("left"));
      expect(pressed()).toEqual(["left"]);
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["left"]);
    });

    it("follows the controlled value", async () => {
      const user = userEvent.setup();
      function Controlled() {
        const [value, setValue] = useState(["center"]);
        return (
          <>
            <Example value={value} onValueChange={setValue} />
            <output>{value.join(",")}</output>
          </>
        );
      }
      render(<Controlled />);
      await user.click(item("right"));
      expect(pressed()).toEqual(["right"]);
      expect(screen.getByRole("status")).toHaveTextContent("right");
    });

    it("stays unchanged when the controlled parent keeps its value", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example value={["center"]} onValueChange={onValueChange} />);
      await user.click(item("left"));
      expect(onValueChange).toHaveBeenCalledWith(["left"]);
      expect(pressed()).toEqual(["center"]);
    });
  });

  describe("roving tabindex", () => {
    it("is one tab stop: the root while focus is outside, the focused item while inside", async () => {
      const user = userEvent.setup();
      render(<Example />);
      expect(group()).toHaveAttribute("tabindex", "0");
      for (const name of ["left", "center", "right"]) {
        expect(item(name)).toHaveAttribute("tabindex", "-1");
      }
      act(() => item("center").focus());
      expect(group()).toHaveAttribute("tabindex", "-1");
      expect(item("center")).toHaveAttribute("tabindex", "0");
      await user.keyboard("{ArrowRight}");
      expect(item("center")).toHaveAttribute("tabindex", "-1");
      expect(item("right")).toHaveAttribute("tabindex", "0");
      await user.tab();
      expect(item("After")).toHaveFocus();
      expect(group()).toHaveAttribute("tabindex", "0");
      expect(item("right")).toHaveAttribute("tabindex", "-1");
    });

    it("lands Tab on the first pressed item", async () => {
      const user = userEvent.setup();
      render(<Example multiple defaultValue={["right", "center"]} />);
      act(() => item("Before").focus());
      await user.tab();
      expect(item("center")).toHaveFocus();
    });

    it("lands Tab on the first enabled item when none is pressed", async () => {
      const user = userEvent.setup();
      render(<Example disabledItems={["left"]} />);
      act(() => item("Before").focus());
      await user.tab();
      expect(item("center")).toHaveFocus();
    });

    it("lands Shift+Tab from after the group on the pressed item", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue={["right"]} />);
      act(() => item("After").focus());
      await user.tab({ shift: true });
      expect(item("right")).toHaveFocus();
    });

    it("forgets the focused item when focus leaves, so Tab lands on the pressed item again", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue={["center"]} />);
      act(() => item("center").focus());
      await user.keyboard("{ArrowLeft}");
      expect(item("left")).toHaveFocus();
      await user.tab();
      await user.tab({ shift: true });
      expect(item("center")).toHaveFocus();
    });

    it("makes the clicked item the tab stop", async () => {
      const user = userEvent.setup();
      render(<Example />);
      await user.click(item("right"));
      expect(item("right")).toHaveFocus();
      expect(item("right")).toHaveAttribute("tabindex", "0");
    });

    it("returns the tab stop to the root when the focused item is removed", async () => {
      const user = userEvent.setup();
      function Removable() {
        const [items, setItems] = useState(["left", "center"]);
        return (
          <ToggleGroupRoot aria-label="Text alignment">
            {items.map((value) => (
              <ToggleGroupItem
                key={value}
                value={value}
                onKeyDown={(event) => {
                  if (event.key === "Delete") setItems((all) => all.filter((v) => v !== value));
                }}
              >
                {value}
              </ToggleGroupItem>
            ))}
          </ToggleGroupRoot>
        );
      }
      render(<Removable />);
      act(() => item("center").focus());
      expect(group()).toHaveAttribute("tabindex", "-1");
      await user.keyboard("{Delete}");
      // The ref reports the removal a microtask later.
      await act(async () => {});
      expect(group()).toHaveAttribute("tabindex", "0");
    });
  });

  describe("keyboard", () => {
    it("mirrors ArrowLeft and ArrowRight in rtl", async () => {
      const user = userEvent.setup();
      render(<Example dir="rtl" />);
      act(() => item("center").focus());
      await user.keyboard("{ArrowLeft}");
      expect(item("right")).toHaveFocus();
      await user.keyboard("{ArrowRight}{ArrowRight}");
      expect(item("left")).toHaveFocus();
    });

    it("takes dir from a DirectionProvider", async () => {
      const user = userEvent.setup();
      render(
        <DirectionProvider dir="rtl">
          <Example />
        </DirectionProvider>,
      );
      expect(group()).toHaveAttribute("dir", "rtl");
      act(() => item("center").focus());
      await user.keyboard("{ArrowLeft}");
      expect(item("right")).toHaveFocus();
    });

    it("ignores ArrowLeft and ArrowRight when vertical", async () => {
      const user = userEvent.setup();
      render(<Example orientation="vertical" />);
      expect(group()).toHaveAttribute("data-orientation", "vertical");
      expect(item("left")).toHaveAttribute("data-orientation", "vertical");
      act(() => item("center").focus());
      await user.keyboard("{ArrowLeft}{ArrowRight}");
      expect(item("center")).toHaveFocus();
    });

    it("ignores ArrowUp and ArrowDown when horizontal", async () => {
      const user = userEvent.setup();
      render(<Example />);
      act(() => item("center").focus());
      await user.keyboard("{ArrowUp}{ArrowDown}");
      expect(item("center")).toHaveFocus();
    });

    it("wraps around at the ends while loop is true", async () => {
      const user = userEvent.setup();
      render(<Example />);
      act(() => item("right").focus());
      await user.keyboard("{ArrowRight}");
      expect(item("left")).toHaveFocus();
      await user.keyboard("{ArrowLeft}");
      expect(item("right")).toHaveFocus();
    });

    it("stops at the ends when loop is false", async () => {
      const user = userEvent.setup();
      render(<Example loop={false} />);
      act(() => item("right").focus());
      await user.keyboard("{ArrowRight}");
      expect(item("right")).toHaveFocus();
      await user.keyboard("{Home}{ArrowLeft}");
      expect(item("left")).toHaveFocus();
    });

    it("skips disabled items", async () => {
      const user = userEvent.setup();
      render(<Example disabledItems={["center"]} />);
      act(() => item("left").focus());
      await user.keyboard("{ArrowRight}");
      expect(item("right")).toHaveFocus();
      await user.keyboard("{Home}");
      expect(item("left")).toHaveFocus();
    });

    it("moves between its own items only, not those of a nested group", async () => {
      const user = userEvent.setup();
      render(
        <ToggleGroupRoot aria-label="Outer">
          <ToggleGroupItem value="a">a</ToggleGroupItem>
          <ToggleGroupRoot aria-label="Inner">
            <ToggleGroupItem value="x">x</ToggleGroupItem>
          </ToggleGroupRoot>
          <ToggleGroupItem value="b">b</ToggleGroupItem>
        </ToggleGroupRoot>,
      );
      act(() => item("a").focus());
      await user.keyboard("{ArrowRight}");
      expect(item("b")).toHaveFocus();
      await user.keyboard("{ArrowRight}");
      expect(item("a")).toHaveFocus();
    });
  });

  describe("disabled", () => {
    it("disables every item and leaves the tab order when the group is disabled", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example disabled onValueChange={onValueChange} />);
      expect(group()).toHaveAttribute("data-disabled", "");
      for (const name of ["left", "center", "right"]) {
        expect(item(name)).toBeDisabled();
        expect(item(name)).toHaveAttribute("data-disabled", "");
      }
      act(() => item("Before").focus());
      await user.tab();
      expect(item("After")).toHaveFocus();
      await user.click(item("left"));
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("ignores clicks on a disabled item", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example disabledItems={["left"]} onValueChange={onValueChange} />);
      expect(item("left")).toBeDisabled();
      expect(item("left")).toHaveAttribute("data-disabled", "");
      await user.click(item("left"));
      expect(onValueChange).not.toHaveBeenCalled();
      expect(item("center")).toBeEnabled();
    });
  });

  it("re-renders only the items involved when an item is pressed or focus moves", async () => {
    const user = userEvent.setup();
    const commits: string[] = [];
    const onRender = (id: string) => commits.push(id);
    render(
      <ToggleGroupRoot aria-label="Letters" defaultValue={["a"]}>
        {["a", "b", "c", "d"].map((value) => (
          <Profiler key={value} id={value} onRender={onRender}>
            <ToggleGroupItem value={value}>{value}</ToggleGroupItem>
          </Profiler>
        ))}
      </ToggleGroupRoot>,
    );
    const rendered = () => [...new Set(commits)].sort();

    commits.length = 0;
    act(() => item("b").focus());
    expect(rendered()).toEqual(["b"]);

    commits.length = 0;
    await user.keyboard("{ArrowRight}");
    expect(item("c")).toHaveFocus();
    expect(rendered()).toEqual(["b", "c"]);

    // In single mode pressing c turns a off: a and c change, b and d do not.
    commits.length = 0;
    await user.keyboard(" ");
    expect(pressed()).toEqual(["c"]);
    expect(rendered()).toEqual(["a", "c"]);
  });

  it("re-renders useToggleGroup consumers when the value changes", async () => {
    const user = userEvent.setup();
    function Summary() {
      return <output>{useToggleGroup().value.join(",") || "none"}</output>;
    }
    render(
      <ToggleGroupRoot aria-label="Text alignment" multiple>
        <ToggleGroupItem value="left">left</ToggleGroupItem>
        <ToggleGroupItem value="right">right</ToggleGroupItem>
        <Summary />
      </ToggleGroupRoot>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("none");
    await user.click(item("left"));
    await user.click(item("right"));
    expect(screen.getByRole("status")).toHaveTextContent("left,right");
  });

  it("composes the root and the items onto other elements with render", async () => {
    const user = userEvent.setup();
    render(
      <ToggleGroupRoot aria-label="Text alignment" render={<section />}>
        <ToggleGroupItem value="left" render={(props) => <button {...props} data-custom="" />}>
          left
        </ToggleGroupItem>
      </ToggleGroupRoot>,
    );
    expect(group().tagName).toBe("SECTION");
    expect(group()).toHaveAttribute("data-slot", "root");
    expect(item("left")).toHaveAttribute("data-custom", "");
    await user.click(item("left"));
    expect(item("left")).toHaveAttribute("aria-pressed", "true");
  });

  it("forwards host attributes, refs, and handlers to the root and the items", async () => {
    const user = userEvent.setup();
    const rootRef = vi.fn();
    const itemRef = vi.fn();
    const onClick = vi.fn();
    render(
      <ToggleGroupRoot aria-label="Text alignment" ref={rootRef} className="toolbar">
        <ToggleGroupItem value="left" ref={itemRef} className="item" onClick={onClick}>
          left
        </ToggleGroupItem>
      </ToggleGroupRoot>,
    );
    expect(group()).toHaveClass("toolbar");
    expect(rootRef).toHaveBeenCalledWith(group());
    expect(item("left")).toHaveClass("item");
    expect(itemRef).toHaveBeenCalledWith(item("left"));
    await user.click(item("left"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("has no axe violations in single and multiple mode", async () => {
    const { container } = render(
      <>
        <Example defaultValue={["center"]} />
        <ToggleGroupRoot aria-label="Formatting" multiple defaultValue={["bold"]}>
          <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
          <ToggleGroupItem value="italic" disabled>
            Italic
          </ToggleGroupItem>
        </ToggleGroupRoot>
      </>,
    );
    await expectNoAxeViolations(container);
  });
});
