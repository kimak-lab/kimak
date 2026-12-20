import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Profiler, memo, useState, type ComponentProps, type ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { hiddenInput, input } from "./__fixtures__/example.js";
import {
  ComboboxClear,
  ComboboxContent,
  ComboboxControl,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemText,
  ComboboxLabel,
  ComboboxList,
  ComboboxPortal,
  ComboboxPositioner,
  ComboboxRoot,
  ComboboxTrigger,
  type ComboboxRootProps,
} from "./index.js";

const item = (name: string) => screen.getByRole("option", { name });
const options = () => screen.queryAllByRole("option").map((option) => option.textContent);

/** Records the id of every Profiler whose subtree committed. */
function createCommits() {
  const commits: string[] = [];
  return {
    onRender: (id: string) => commits.push(id),
    /** The distinct ids that committed since the last call, sorted. */
    take: () => {
      const ids = [...new Set(commits)].sort();
      commits.length = 0;
      return ids;
    },
  };
}

type Commits = ReturnType<typeof createCommits>;

function Letter({ name, commits }: { name: string; commits: Commits }) {
  return (
    <Profiler id={name} onRender={commits.onRender}>
      <ComboboxItem value={name}>
        <ComboboxItemText>{name}</ComboboxItemText>
      </ComboboxItem>
    </Profiler>
  );
}

/** How often each structural part rendered, counted through its `render` prop. */
interface Renders {
  control: number;
  input: number;
  trigger: number;
  clear: number;
  positioner: number;
  content: number;
  list: number;
  group: number;
}

const newRenders = (): Renders => ({
  control: 0,
  input: 0,
  trigger: 0,
  clear: 0,
  positioner: 0,
  content: 0,
  list: 0,
  group: 0,
});

/** The combobox of the tests: every structural part counts its renders. */
function Counted({
  renders,
  commits,
  names = ["a", "b", "c", "d"],
  ...rootProps
}: Omit<ComboboxRootProps, "children"> & {
  renders: Renders;
  commits: Commits;
  names?: string[];
}) {
  const counted =
    <TTag extends "div" | "input" | "button">(tag: TTag, key: keyof Renders) =>
    (props: ComponentProps<TTag>) => {
      renders[key] += 1;
      const Tag = tag as "div";
      return <Tag {...(props as ComponentProps<"div">)} />;
    };
  return (
    <ComboboxRoot id="letters" {...rootProps}>
      <ComboboxControl render={counted("div", "control")}>
        <ComboboxInput aria-label="Letters" render={counted("input", "input") as never} />
        <ComboboxClear aria-label="Clear" render={counted("button", "clear") as never} />
        <ComboboxTrigger aria-label="Open" render={counted("button", "trigger") as never} />
      </ComboboxControl>
      <ComboboxPortal>
        <ComboboxPositioner render={counted("div", "positioner")}>
          <ComboboxContent render={counted("div", "content")}>
            <ComboboxList aria-label="Letters" render={counted("div", "list")}>
              <ComboboxGroup render={counted("div", "group")}>
                <ComboboxLabel>Letters</ComboboxLabel>
                {names.map((name) => (
                  <Letter key={name} name={name} commits={commits} />
                ))}
              </ComboboxGroup>
            </ComboboxList>
          </ComboboxContent>
        </ComboboxPositioner>
      </ComboboxPortal>
    </ComboboxRoot>
  );
}

describe("Combobox render counts", () => {
  it("re-renders only the two items involved when the highlight moves", async () => {
    const user = userEvent.setup();
    const commits = createCommits();
    render(<Counted defaultOpen renders={newRenders()} commits={commits} />);
    act(() => input().focus());
    commits.take();

    await user.keyboard("{ArrowDown}");
    expect(input()).toHaveAttribute("aria-activedescendant", item("a").id);
    expect(commits.take()).toEqual(["a"]);

    await user.keyboard("{ArrowDown}");
    expect(input()).toHaveAttribute("aria-activedescendant", item("b").id);
    expect(commits.take()).toEqual(["a", "b"]);

    await user.hover(item("d"));
    expect(item("d")).toHaveAttribute("data-highlighted", "");
    expect(commits.take()).toEqual(["b", "d"]);

    await user.unhover(item("d"));
    expect(commits.take()).toEqual(["d"]);
  });

  it("does not re-render the control, the buttons, the positioner, the content, the list, or a group when the highlight moves", async () => {
    const user = userEvent.setup();
    const renders = newRenders();
    render(<Counted defaultOpen renders={renders} commits={createCommits()} />);
    act(() => input().focus());
    await act(async () => {});
    const before = { ...renders };

    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(input()).toHaveAttribute("aria-activedescendant", item("c").id);
    await user.hover(item("a"));
    expect(item("a")).toHaveAttribute("data-highlighted", "");
    expect({ ...renders, input: before.input }).toEqual(before);
  });

  it("re-renders the input once for each move of the highlight, because it names the highlighted option", async () => {
    const user = userEvent.setup();
    const renders = newRenders();
    render(<Counted defaultOpen renders={renders} commits={createCommits()} />);
    act(() => input().focus());
    await act(async () => {});
    const before = renders.input;
    await user.keyboard("{ArrowDown}");
    expect(renders.input).toBe(before + 1);
    await user.keyboard("{ArrowDown}");
    expect(renders.input).toBe(before + 2);
  });

  it("re-renders the input and the clear button, and not the control, the trigger, the content, or the list, while typing", async () => {
    const user = userEvent.setup();
    const renders = newRenders();
    render(<Counted renders={renders} commits={createCommits()} />);
    await user.click(input());
    await act(async () => {});
    const before = { ...renders };

    await user.keyboard("a");
    expect(input()).toHaveValue("a");
    expect(renders.input).toBeGreaterThan(before.input);
    expect(renders.clear).toBeGreaterThan(before.clear);
    const after = { ...renders };
    for (const key of ["control", "trigger", "positioner", "content", "list", "group"] as const) {
      expect(after[key], key).toBe(before[key]);
    }

    // The clear button already shows: a second character changes nothing it renders.
    const clearBefore = renders.clear;
    await user.keyboard("b");
    expect(renders.clear).toBe(clearBefore);
  });

  it("re-renders the two items involved and the input when a choice changes the selection", async () => {
    const commits = createCommits();
    const renders = newRenders();
    // `open` is held by the parent, so the list stays mounted and the choice shows what it changes.
    render(<Counted open defaultValue={["a"]} renders={renders} commits={commits} />);
    await act(async () => {});
    commits.take();
    const before = { ...renders };

    // `fireEvent`: a real click would first move the highlight, which is another change.
    fireEvent.click(item("c"));
    expect(commits.take()).toEqual(["a", "c"]);
    expect(renders.input).toBeGreaterThan(before.input);
    expect(input()).toHaveValue("c");
    expect(hiddenInput()).toHaveValue("c");
    expect(renders.control).toBe(before.control);
    expect(renders.trigger).toBe(before.trigger);
    expect(renders.list).toBe(before.list);
  });

  it("does not re-render an item that stays in the list when typing narrows it", async () => {
    const user = userEvent.setup();
    const commits = createCommits();
    const entries = [
      { value: "apple", label: "Apple" },
      { value: "apricot", label: "Apricot" },
      { value: "avocado", label: "Avocado" },
      { value: "banana", label: "Banana" },
      { value: "cherry", label: "Cherry" },
    ];
    render(
      <ComboboxRoot id="fruit" items={entries} autoHighlight={false}>
        <ComboboxInput aria-label="Fruit" />
        <ComboboxPortal>
          <ComboboxPositioner>
            <ComboboxContent>
              <ComboboxList aria-label="Fruits">
                {(entry) => (
                  <Profiler id={entry.value} onRender={commits.onRender}>
                    <ComboboxItem value={entry.value}>
                      <ComboboxItemText>{entry.label}</ComboboxItemText>
                    </ComboboxItem>
                  </Profiler>
                )}
              </ComboboxList>
            </ComboboxContent>
          </ComboboxPositioner>
        </ComboboxPortal>
      </ComboboxRoot>,
    );
    await user.click(input());
    await user.keyboard("a");
    expect(options()).toEqual(["Apple", "Apricot", "Avocado", "Banana"]);
    commits.take();

    await user.keyboard("p");
    expect(options()).toEqual(["Apple", "Apricot"]);
    // Nothing stays in need of a render: the two that stay were not touched, the others left.
    expect(commits.take()).toEqual([]);

    await user.keyboard("{Backspace}");
    expect(options()).toEqual(["Apple", "Apricot", "Avocado", "Banana"]);
    // Only the options that came back are new; the two that stayed did not render again.
    expect(commits.take()).toEqual(["avocado", "banana"]);
  });

  it("renders an item again when its position among the visible options changes", async () => {
    const user = userEvent.setup();
    const commits = createCommits();
    const entries = [
      { value: "apple", label: "Apple" },
      { value: "banana", label: "Banana" },
      { value: "cherry", label: "Cherry" },
    ];
    render(
      <ComboboxRoot id="fruit" items={entries} autoHighlight={false}>
        <ComboboxInput aria-label="Fruit" />
        <ComboboxPortal>
          <ComboboxPositioner>
            <ComboboxContent>
              <ComboboxList aria-label="Fruits">
                {(entry, index) => (
                  <Profiler id={entry.value} onRender={commits.onRender}>
                    <ComboboxItem value={entry.value} data-index={index}>
                      <ComboboxItemText>{entry.label}</ComboboxItemText>
                    </ComboboxItem>
                  </Profiler>
                )}
              </ComboboxList>
            </ComboboxContent>
          </ComboboxPositioner>
        </ComboboxPortal>
      </ComboboxRoot>,
    );
    await user.click(input());
    commits.take();
    await user.keyboard("r");
    // "Cherry" moved from the third position to the first: its `index` changed.
    expect(options()).toEqual(["Cherry"]);
    expect(item("Cherry")).toHaveAttribute("data-index", "0");
    expect(commits.take()).toContain("cherry");
  });

  it("re-renders an item when its own props change", async () => {
    const user = userEvent.setup();
    function Toggleable() {
      const [disabled, setDisabled] = useState(false);
      return (
        <ComboboxRoot defaultOpen>
          <ComboboxInput aria-label="Letters" />
          <ComboboxPortal>
            <ComboboxPositioner>
              <ComboboxContent>
                <ComboboxList aria-label="Letters">
                  <ComboboxItem value="a" disabled={disabled}>
                    <ComboboxItemText>a</ComboboxItemText>
                  </ComboboxItem>
                </ComboboxList>
                <button type="button" onClick={() => setDisabled(true)}>
                  Disable a
                </button>
              </ComboboxContent>
            </ComboboxPositioner>
          </ComboboxPortal>
        </ComboboxRoot>
      );
    }
    render(<Toggleable />);
    expect(item("a")).not.toHaveAttribute("aria-disabled");
    await user.click(screen.getByRole("button", { name: "Disable a" }));
    expect(item("a")).toHaveAttribute("aria-disabled", "true");
    expect(item("a")).toHaveAttribute("data-disabled", "");
  });

  it("updates parts behind React.memo when open is controlled", async () => {
    const MemoControl = memo(function MemoControl() {
      return (
        <ComboboxControl>
          <ComboboxInput aria-label="Letters" />
          <ComboboxTrigger aria-label="Open" />
        </ComboboxControl>
      );
    });
    const MemoContent = memo(function MemoContent() {
      return (
        <ComboboxPortal>
          <ComboboxPositioner>
            <ComboboxContent>
              <ComboboxList aria-label="Letters">
                <ComboboxItem value="a">
                  <ComboboxItemText>a</ComboboxItemText>
                </ComboboxItem>
              </ComboboxList>
            </ComboboxContent>
          </ComboboxPositioner>
        </ComboboxPortal>
      );
    });
    function Controlled(): ReactNode {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen((current) => !current)}>
            External
          </button>
          <ComboboxRoot open={open} onOpenChange={setOpen}>
            <MemoControl />
            <MemoContent />
          </ComboboxRoot>
        </>
      );
    }
    render(<Controlled />);
    // `fireEvent`: a real click would also be a press outside the open list, which closes it.
    // The root pushes a controlled change to parts behind a memo boundary a microtask after the
    // commit, so the clicks run inside an async `act`.
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "External" }));
    });
    expect(input()).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "External" }));
    });
    expect(input()).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("updates an item and the input behind React.memo when the controlled value changes", async () => {
    const MemoItems = memo(function MemoItems() {
      return (
        <ComboboxPortal>
          <ComboboxPositioner>
            <ComboboxContent>
              <ComboboxList aria-label="Letters">
                <ComboboxItem value="a">
                  <ComboboxItemText>a</ComboboxItemText>
                </ComboboxItem>
                <ComboboxItem value="b">
                  <ComboboxItemText>b</ComboboxItemText>
                </ComboboxItem>
              </ComboboxList>
            </ComboboxContent>
          </ComboboxPositioner>
        </ComboboxPortal>
      );
    });
    const MemoInput = memo(function MemoInput() {
      return <ComboboxInput aria-label="Letters" />;
    });
    function Controlled() {
      const [current, setCurrent] = useState(["a"]);
      return (
        <>
          <button type="button" onClick={() => setCurrent(["b"])}>
            External
          </button>
          <ComboboxRoot
            value={current}
            items={[
              { value: "a", label: "a" },
              { value: "b", label: "b" },
            ]}
            defaultOpen
          >
            <MemoInput />
            <MemoItems />
          </ComboboxRoot>
        </>
      );
    }
    render(<Controlled />);
    expect(item("a")).toHaveAttribute("aria-selected", "true");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "External" }));
    });
    expect(item("a")).toHaveAttribute("aria-selected", "false");
    expect(item("b")).toHaveAttribute("aria-selected", "true");
    expect(input()).toHaveValue("b");
    expect(hiddenInput()).toHaveValue("b");
  });

  it("updates the input behind React.memo when the controlled inputValue changes", async () => {
    const MemoInput = memo(function MemoInput() {
      return <ComboboxInput aria-label="Letters" />;
    });
    function Controlled() {
      const [text, setText] = useState("one");
      return (
        <>
          <button type="button" onClick={() => setText("two")}>
            External
          </button>
          <ComboboxRoot inputValue={text} onInputValueChange={setText}>
            <MemoInput />
          </ComboboxRoot>
        </>
      );
    }
    render(<Controlled />);
    expect(input()).toHaveValue("one");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "External" }));
    });
    expect(input()).toHaveValue("two");
  });
});
