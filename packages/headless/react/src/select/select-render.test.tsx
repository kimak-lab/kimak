import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Profiler, memo, useState, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { trigger } from "./__fixtures__/example.js";
import {
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectItemText,
  SelectLabel,
  SelectPortal,
  SelectPositioner,
  SelectRoot,
  SelectTrigger,
  SelectValue,
} from "./index.js";

const item = (name: string) => screen.getByRole("option", { name });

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

function Letter({ name, commits }: { name: string; commits: ReturnType<typeof createCommits> }) {
  return (
    <Profiler id={name} onRender={commits.onRender}>
      <SelectItem value={name}>
        <SelectItemText>{name}</SelectItemText>
      </SelectItem>
    </Profiler>
  );
}

describe("Select render counts", () => {
  it("re-renders only the two items involved when the highlight moves", async () => {
    const user = userEvent.setup();
    const commits = createCommits();
    render(
      <SelectRoot defaultOpen modal={false}>
        <SelectTrigger aria-label="Letters" />
        <SelectPortal>
          <SelectPositioner>
            <SelectContent>
              {["a", "b", "c", "d"].map((name) => (
                <Letter key={name} name={name} commits={commits} />
              ))}
            </SelectContent>
          </SelectPositioner>
        </SelectPortal>
      </SelectRoot>,
    );
    commits.take();

    await user.keyboard("{ArrowDown}");
    expect(item("a")).toHaveFocus();
    expect(commits.take()).toEqual(["a"]);

    await user.keyboard("{ArrowDown}");
    expect(item("b")).toHaveFocus();
    expect(commits.take()).toEqual(["a", "b"]);

    await user.hover(item("d"));
    expect(item("d")).toHaveFocus();
    expect(commits.take()).toEqual(["b", "d"]);

    await user.unhover(item("d"));
    expect(commits.take()).toEqual(["d"]);
  });

  it("does not re-render the trigger, the value, the positioner, or the content when the highlight moves", async () => {
    const user = userEvent.setup();
    const renders = { trigger: 0, value: 0, positioner: 0, content: 0, group: 0 };
    render(
      <SelectRoot defaultOpen modal={false} defaultValue="a" items={[{ value: "a", label: "a" }]}>
        <SelectTrigger
          aria-label="Letters"
          render={(props) => {
            renders.trigger += 1;
            return <button {...props} />;
          }}
        >
          <SelectValue
            render={(props) => {
              renders.value += 1;
              return <span {...props} />;
            }}
          />
        </SelectTrigger>
        <SelectPortal>
          <SelectPositioner
            render={(props) => {
              renders.positioner += 1;
              return <div {...props} />;
            }}
          >
            <SelectContent
              render={(props) => {
                renders.content += 1;
                return <div {...props} />;
              }}
            >
              <SelectGroup
                render={(props) => {
                  renders.group += 1;
                  return <div {...props} />;
                }}
              >
                <SelectLabel>Letters</SelectLabel>
                <SelectItem value="a">
                  <SelectItemText>a</SelectItemText>
                </SelectItem>
                <SelectItem value="b">
                  <SelectItemText>b</SelectItemText>
                </SelectItem>
                <SelectItem value="c">
                  <SelectItemText>c</SelectItemText>
                </SelectItem>
              </SelectGroup>
            </SelectContent>
          </SelectPositioner>
        </SelectPortal>
      </SelectRoot>,
    );
    await act(async () => {});
    const before = { ...renders };

    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(item("c")).toHaveFocus();
    await user.hover(item("a"));
    expect(item("a")).toHaveFocus();
    expect(renders).toEqual(before);
  });

  it("re-renders the two items involved and the value when a choice changes the selection", async () => {
    const commits = createCommits();
    const renders = { trigger: 0, value: 0 };
    // `open` is held by the parent, so the list stays mounted and the choice shows what it changes.
    render(
      <SelectRoot open modal={false} defaultValue="a">
        <SelectTrigger
          aria-label="Letters"
          render={(props) => {
            renders.trigger += 1;
            return <button {...props} />;
          }}
        >
          <Profiler id="value" onRender={commits.onRender}>
            <SelectValue
              render={(props) => {
                renders.value += 1;
                return <span {...props} />;
              }}
            />
          </Profiler>
        </SelectTrigger>
        <SelectPortal>
          <SelectPositioner>
            <SelectContent>
              {["a", "b", "c"].map((name) => (
                <Letter key={name} name={name} commits={commits} />
              ))}
            </SelectContent>
          </SelectPositioner>
        </SelectPortal>
      </SelectRoot>,
    );
    await act(async () => {});
    commits.take();
    const before = { ...renders };

    // `fireEvent`: a real click would first move the highlight, which is another change.
    fireEvent.click(item("c"));
    expect(commits.take()).toEqual(["a", "c", "value"]);
    expect(renders.value).toBeGreaterThan(before.value);
    expect(renders.trigger).toBe(before.trigger);
    expect(screen.getByRole("combobox", { hidden: true })).toHaveTextContent("c");
  });

  it("re-renders the value, not the trigger, when the label changes", async () => {
    const renderTrigger = vi.fn();
    const renderValue = vi.fn();
    const labels = [
      { value: "a", label: "Alpha" },
      { value: "b", label: "Beta" },
    ];
    // Behind a memo boundary, so only the select's own subscriptions can reach the parts.
    const MemoTrigger = memo(function MemoTrigger() {
      return (
        <SelectTrigger
          aria-label="Letters"
          render={(props) => {
            renderTrigger();
            return <button {...props} />;
          }}
        >
          <SelectValue
            render={(props) => {
              renderValue();
              return <span {...props} />;
            }}
          />
        </SelectTrigger>
      );
    });
    function Harness() {
      const [current, setCurrent] = useState("a");
      return (
        <>
          <button type="button" onClick={() => setCurrent("b")}>
            Change
          </button>
          <SelectRoot value={current} items={labels}>
            <MemoTrigger />
          </SelectRoot>
        </>
      );
    }
    render(<Harness />);
    await act(async () => {});
    renderTrigger.mockClear();
    renderValue.mockClear();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Change" }));
    });
    expect(trigger()).toHaveTextContent("Beta");
    expect(renderValue).toHaveBeenCalled();
    expect(renderTrigger).not.toHaveBeenCalled();
  });

  it("re-renders an item when its own props change", async () => {
    const user = userEvent.setup();
    function Toggleable() {
      const [disabled, setDisabled] = useState(false);
      return (
        <SelectRoot defaultOpen modal={false}>
          <SelectTrigger aria-label="Letters" />
          <SelectPortal>
            <SelectPositioner>
              <SelectContent>
                <SelectItem value="a" disabled={disabled}>
                  <SelectItemText>a</SelectItemText>
                </SelectItem>
                <button type="button" onClick={() => setDisabled(true)}>
                  Disable a
                </button>
              </SelectContent>
            </SelectPositioner>
          </SelectPortal>
        </SelectRoot>
      );
    }
    render(<Toggleable />);
    expect(item("a")).not.toHaveAttribute("aria-disabled");
    await user.click(screen.getByRole("button", { name: "Disable a" }));
    expect(item("a")).toHaveAttribute("aria-disabled", "true");
    expect(item("a")).toHaveAttribute("data-disabled", "");
  });

  it("updates parts behind React.memo when open is controlled", async () => {
    const MemoTrigger = memo(function MemoTrigger() {
      return (
        <SelectTrigger aria-label="Letters">
          <SelectValue placeholder="Pick" />
        </SelectTrigger>
      );
    });
    const MemoContent = memo(function MemoContent() {
      return (
        <SelectPortal>
          <SelectPositioner>
            <SelectContent>
              <SelectItem value="a">
                <SelectItemText>a</SelectItemText>
              </SelectItem>
            </SelectContent>
          </SelectPositioner>
        </SelectPortal>
      );
    });
    function Controlled(): ReactNode {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen((current) => !current)}>
            External
          </button>
          <SelectRoot open={open} onOpenChange={setOpen} modal={false}>
            <MemoTrigger />
            <MemoContent />
          </SelectRoot>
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
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "External" }));
    });
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("updates an item and the value behind React.memo when the controlled value changes", async () => {
    const MemoItems = memo(function MemoItems() {
      return (
        <SelectPortal>
          <SelectPositioner>
            <SelectContent>
              <SelectItem value="a">
                <SelectItemText>a</SelectItemText>
              </SelectItem>
              <SelectItem value="b">
                <SelectItemText>b</SelectItemText>
              </SelectItem>
            </SelectContent>
          </SelectPositioner>
        </SelectPortal>
      );
    });
    const MemoValue = memo(function MemoValue() {
      return (
        <SelectTrigger aria-label="Letters">
          <SelectValue />
        </SelectTrigger>
      );
    });
    function Controlled() {
      const [current, setCurrent] = useState("a");
      return (
        <>
          <button type="button" onClick={() => setCurrent("b")}>
            External
          </button>
          <SelectRoot value={current} defaultOpen modal={false}>
            <MemoValue />
            <MemoItems />
          </SelectRoot>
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
    expect(trigger()).toHaveTextContent("b");
  });
});
