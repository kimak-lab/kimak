import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Profiler } from "react";
import { describe, expect, it } from "vitest";
import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuPortal,
  ContextMenuPositioner,
  ContextMenuRoot,
  ContextMenuTrigger,
} from "./index.js";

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

describe("ContextMenu render counts", () => {
  it("re-renders only the two items involved when the highlight moves", async () => {
    const user = userEvent.setup();
    const commits = createCommits();
    render(
      <ContextMenuRoot>
        <ContextMenuTrigger>Area</ContextMenuTrigger>
        <ContextMenuPortal>
          <ContextMenuPositioner>
            <ContextMenuContent aria-label="Letters">
              {["a", "b", "c", "d"].map((name) => (
                <Profiler key={name} id={name} onRender={commits.onRender}>
                  <ContextMenuItem>{name}</ContextMenuItem>
                </Profiler>
              ))}
            </ContextMenuContent>
          </ContextMenuPositioner>
        </ContextMenuPortal>
      </ContextMenuRoot>,
    );
    fireEvent.contextMenu(screen.getByText("Area"));
    await act(async () => {});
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
  });

  it("does not re-render the area, the positioner, or the content when the highlight moves", async () => {
    const user = userEvent.setup();
    const renders = { area: 0, positioner: 0, content: 0 };
    render(
      <ContextMenuRoot>
        <ContextMenuTrigger
          render={(props) => {
            renders.area += 1;
            return <div {...props} />;
          }}
        >
          Area
        </ContextMenuTrigger>
        <ContextMenuPortal>
          <ContextMenuPositioner
            render={(props) => {
              renders.positioner += 1;
              return <div {...props} />;
            }}
          >
            <ContextMenuContent
              aria-label="Letters"
              render={(props) => {
                renders.content += 1;
                return <div {...props} />;
              }}
            >
              <ContextMenuItem>a</ContextMenuItem>
              <ContextMenuItem>b</ContextMenuItem>
              <ContextMenuItem>c</ContextMenuItem>
            </ContextMenuContent>
          </ContextMenuPositioner>
        </ContextMenuPortal>
      </ContextMenuRoot>,
    );
    fireEvent.contextMenu(screen.getByText("Area"));
    await act(async () => {});
    const before = { ...renders };

    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(item("c")).toHaveFocus();
    await user.hover(item("a"));
    expect(item("a")).toHaveFocus();
    expect(renders).toEqual(before);
  });
});
