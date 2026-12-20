import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderElement } from "./render-element.js";

describe("renderElement", () => {
  it("renders the default tag with the given props", () => {
    render(
      renderElement({ defaultTagName: "span", props: { "data-testid": "host", children: "Hi" } }),
    );
    const host = screen.getByTestId("host");
    expect(host.tagName).toBe("SPAN");
    expect(host).toHaveTextContent("Hi");
  });

  it("merges the part's props into a render element and composes handlers and refs", () => {
    const partClick = vi.fn();
    const consumerClick = vi.fn();
    const partRef = vi.fn();
    const consumerRef = vi.fn();
    render(
      renderElement({
        defaultTagName: "div",
        render: <button type="button" className="mine" onClick={consumerClick} ref={consumerRef} />,
        props: {
          "data-slot": "root",
          className: "part",
          onClick: partClick,
          ref: partRef,
          children: "Go",
        },
      }),
    );
    const host = screen.getByRole("button", { name: "Go" });
    expect(host).toHaveAttribute("data-slot", "root");
    expect(host).toHaveClass("part", "mine");
    host.click();
    expect(partClick).toHaveBeenCalledTimes(1);
    expect(consumerClick).toHaveBeenCalledTimes(1);
    expect(partRef).toHaveBeenCalledWith(host);
    expect(consumerRef).toHaveBeenCalledWith(host);
  });

  it("passes props and state to a render function", () => {
    render(
      renderElement({
        defaultTagName: "div",
        render: (props, state: { open: boolean }) => (
          <section {...props} data-open={String(state.open)} data-testid="host" />
        ),
        props: { "data-slot": "content" },
        state: { open: true },
      }),
    );
    const host = screen.getByTestId("host");
    expect(host.tagName).toBe("SECTION");
    expect(host).toHaveAttribute("data-slot", "content");
    expect(host).toHaveAttribute("data-open", "true");
  });

  it("drops native button attributes when the result is a link", () => {
    render(
      renderElement({
        defaultTagName: "button",
        render: <a href="/docs" data-testid="host" />,
        props: { type: "button", disabled: true, "aria-disabled": true, children: "Docs" },
      }),
    );
    const host = screen.getByTestId("host");
    expect(host).not.toHaveAttribute("type");
    expect(host).not.toHaveAttribute("disabled");
    expect(host).toHaveAttribute("aria-disabled", "true");
  });

  it("drops native button attributes when the element is another tag, and keeps its own", () => {
    render(
      renderElement({
        defaultTagName: "button",
        render: <span data-testid="host" />,
        props: { type: "button", name: "save", disabled: true, children: "Go" },
      }),
    );
    const host = screen.getByTestId("host");
    for (const name of ["type", "name", "disabled"]) {
      expect(host).not.toHaveAttribute(name);
    }
  });

  it("leaves a render function's result alone unless it is a link", () => {
    render(
      renderElement({
        defaultTagName: "button",
        render: (props) => <span {...props} data-testid="host" />,
        props: { type: "button", children: "Go" },
      }),
    );
    expect(screen.getByTestId("host")).toHaveAttribute("type", "button");
  });

  it("rejects a render prop that is neither an element nor a function", () => {
    expect(() =>
      renderElement({ defaultTagName: "div", render: "span" as never, props: {} }),
    ).toThrow("[kimak] `render` expects a React element or a function");
  });
});
