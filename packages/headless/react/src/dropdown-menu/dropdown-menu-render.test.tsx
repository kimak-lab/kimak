import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Profiler, memo, useState, type ReactNode } from "react";
import { describe, expect, it } from "vitest";
import {
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuPositioner,
  DropdownMenuRoot,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubPositioner,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./index.js";

const trigger = () => screen.getByText("Actions", { selector: '[data-slot="trigger"]' });
const item = (name: string) => screen.getByRole("menuitem", { name });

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

describe("DropdownMenu render counts", () => {
  it("re-renders only the two items involved when the highlight moves", async () => {
    const user = userEvent.setup();
    const commits = createCommits();
    render(
      <DropdownMenuRoot defaultOpen>
        <DropdownMenuPortal>
          <DropdownMenuPositioner>
            <DropdownMenuContent aria-label="Letters">
              {["a", "b", "c", "d"].map((name) => (
                <Profiler key={name} id={name} onRender={commits.onRender}>
                  <DropdownMenuItem>{name}</DropdownMenuItem>
                </Profiler>
              ))}
            </DropdownMenuContent>
          </DropdownMenuPositioner>
        </DropdownMenuPortal>
      </DropdownMenuRoot>,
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

  it("does not re-render the trigger, the positioner, or the content when the highlight moves", async () => {
    const user = userEvent.setup();
    const renders = { trigger: 0, positioner: 0, content: 0 };
    render(
      <DropdownMenuRoot defaultOpen>
        <DropdownMenuTrigger
          render={(props) => {
            renders.trigger += 1;
            return <button {...props} />;
          }}
        >
          Actions
        </DropdownMenuTrigger>
        <DropdownMenuPortal>
          <DropdownMenuPositioner
            render={(props) => {
              renders.positioner += 1;
              return <div {...props} />;
            }}
          >
            <DropdownMenuContent
              aria-label="Letters"
              render={(props) => {
                renders.content += 1;
                return <div {...props} />;
              }}
            >
              <DropdownMenuItem>a</DropdownMenuItem>
              <DropdownMenuItem>b</DropdownMenuItem>
              <DropdownMenuItem>c</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenuPositioner>
        </DropdownMenuPortal>
      </DropdownMenuRoot>,
    );
    await act(async () => {});
    const before = { ...renders };

    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(item("c")).toHaveFocus();
    await user.hover(item("a"));
    expect(item("a")).toHaveFocus();
    expect(renders).toEqual(before);
  });

  it("does not re-render the items of a menu when a submenu opens or its items are highlighted", async () => {
    const user = userEvent.setup();
    const commits = createCommits();
    const Watched = ({ id, children }: { id: string; children: ReactNode }) => (
      <Profiler id={id} onRender={commits.onRender}>
        <DropdownMenuItem>{children}</DropdownMenuItem>
      </Profiler>
    );
    render(
      <DropdownMenuRoot defaultOpen>
        <DropdownMenuPortal>
          <DropdownMenuPositioner>
            <DropdownMenuContent aria-label="Actions">
              <Watched id="copy">Copy</Watched>
              <DropdownMenuSub>
                <Profiler id="more" onRender={commits.onRender}>
                  <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
                </Profiler>
                <DropdownMenuPortal>
                  <DropdownMenuSubPositioner>
                    <DropdownMenuSubContent>
                      <Watched id="save">Save as</Watched>
                      <Watched id="print">Print</Watched>
                    </DropdownMenuSubContent>
                  </DropdownMenuSubPositioner>
                </DropdownMenuPortal>
              </DropdownMenuSub>
              <Watched id="paste">Paste</Watched>
            </DropdownMenuContent>
          </DropdownMenuPositioner>
        </DropdownMenuPortal>
      </DropdownMenuRoot>,
    );
    commits.take();

    // Highlight "More" and open its submenu: the sub trigger and the new items render, "Copy"
    // and "Paste" do not.
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(item("More")).toHaveFocus();
    commits.take();
    await user.keyboard("{ArrowRight}");
    expect(item("Save as")).toHaveFocus();
    const opened = commits.take();
    expect(opened).toContain("more");
    expect(opened).not.toContain("copy");
    expect(opened).not.toContain("paste");

    // Highlights inside the submenu leave the menu around it alone, the sub trigger included.
    await user.keyboard("{ArrowDown}");
    expect(item("Print")).toHaveFocus();
    expect(commits.take().filter((id) => id !== "save" && id !== "print")).toEqual([]);

    // Closing it with the key gives the highlight back to the sub trigger only.
    await user.keyboard("{ArrowLeft}");
    expect(item("More")).toHaveFocus();
    const closed = commits.take();
    expect(closed).toContain("more");
    expect(closed).not.toContain("copy");
    expect(closed).not.toContain("paste");
  });

  it("re-renders an item when its own props change", async () => {
    const user = userEvent.setup();
    function Toggleable() {
      const [disabled, setDisabled] = useState(false);
      return (
        <DropdownMenuRoot defaultOpen>
          <DropdownMenuPortal>
            <DropdownMenuPositioner>
              <DropdownMenuContent aria-label="Letters">
                <DropdownMenuItem disabled={disabled}>a</DropdownMenuItem>
                <DropdownMenuItem closeOnSelect={false} onClick={() => setDisabled(true)}>
                  Disable a
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenuPositioner>
          </DropdownMenuPortal>
        </DropdownMenuRoot>
      );
    }
    render(<Toggleable />);
    expect(item("a")).not.toHaveAttribute("aria-disabled");
    await user.click(item("Disable a"));
    expect(item("a")).toHaveAttribute("aria-disabled", "true");
    expect(item("a")).toHaveAttribute("data-disabled", "");
  });

  it("updates parts behind React.memo when open is controlled", async () => {
    const MemoTrigger = memo(function MemoTrigger() {
      return <DropdownMenuTrigger>Actions</DropdownMenuTrigger>;
    });
    const MemoContent = memo(function MemoContent() {
      return (
        <DropdownMenuPortal>
          <DropdownMenuPositioner>
            <DropdownMenuContent aria-label="Actions">
              <DropdownMenuItem>Copy</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenuPositioner>
        </DropdownMenuPortal>
      );
    });
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen((current) => !current)}>
            External
          </button>
          <DropdownMenuRoot open={open} onOpenChange={setOpen} modal={false}>
            <MemoTrigger />
            <MemoContent />
          </DropdownMenuRoot>
        </>
      );
    }
    render(<Controlled />);
    // `fireEvent`: a real click would also be a press outside the open menu, which closes it.
    // The root pushes a controlled change to parts behind a memo boundary a microtask after the
    // commit, so the clicks run inside an async `act`.
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "External" }));
    });
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menu", { name: "Actions" })).toBeInTheDocument();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "External" }));
    });
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("updates a checkbox item behind React.memo when its controlled state changes", async () => {
    const MemoItem = memo(function MemoItem({ checked }: { checked: boolean }) {
      return <DropdownMenuCheckboxItem checked={checked}>Toolbar</DropdownMenuCheckboxItem>;
    });
    function Controlled() {
      const [checked, setChecked] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setChecked((current) => !current)}>
            External
          </button>
          <DropdownMenuRoot defaultOpen modal={false}>
            <DropdownMenuPortal>
              <DropdownMenuPositioner>
                <DropdownMenuContent aria-label="View">
                  <MemoItem checked={checked} />
                </DropdownMenuContent>
              </DropdownMenuPositioner>
            </DropdownMenuPortal>
          </DropdownMenuRoot>
        </>
      );
    }
    render(<Controlled />);
    const toolbar = () => screen.getByRole("menuitemcheckbox", { name: "Toolbar" });
    expect(toolbar()).toHaveAttribute("aria-checked", "false");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "External" }));
    });
    expect(toolbar()).toHaveAttribute("aria-checked", "true");
  });
});
