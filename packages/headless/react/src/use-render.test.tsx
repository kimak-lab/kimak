import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { mergeProps, Primitive } from "./index.js";

describe("render / mergeProps", () => {
  it("forwards trigger props onto a consumer button without an extra wrapper", async () => {
    const user = userEvent.setup();
    const order: string[] = [];
    render(
      <Primitive.button
        render={<button type="button" data-testid="host" onClick={() => order.push("consumer")} />}
        data-slot="trigger"
        onClick={() => order.push("library")}
      >
        Open
      </Primitive.button>,
    );
    const host = screen.getByTestId("host");
    expect(host).toHaveAttribute("data-slot", "trigger");
    expect(host).toHaveTextContent("Open");
    expect(document.querySelectorAll("button")).toHaveLength(1);
    await user.click(host);
    expect(order).toEqual(["library", "consumer"]);
  });

  it("lets a render function own the DOM node", () => {
    render(
      <Primitive.button
        data-slot="trigger"
        render={(props) => <a {...props} data-testid="link" href="/open" />}
      >
        Open
      </Primitive.button>,
    );
    const host = screen.getByTestId("link");
    expect(host.tagName).toBe("A");
    expect(host).toHaveAttribute("data-slot", "trigger");
    expect(host).toHaveTextContent("Open");
    expect(host).not.toHaveAttribute("type");
  });

  it("omits native button attributes when a button part is rendered as another element", () => {
    render(
      <Primitive.button
        type="button"
        name="save"
        value="1"
        form="settings"
        disabled
        aria-disabled
        data-slot="trigger"
        render={<span tabIndex={0} data-testid="host" />}
      >
        Open
      </Primitive.button>,
    );
    const host = screen.getByTestId("host");
    expect(host.tagName).toBe("SPAN");
    for (const name of ["type", "name", "value", "form", "disabled"]) {
      expect(host).not.toHaveAttribute(name);
    }
    expect(host).toHaveAttribute("aria-disabled", "true");
    expect(host).toHaveAttribute("data-slot", "trigger");
    expect(host).toHaveAttribute("tabindex", "0");
  });

  it("keeps the native button attributes the render element sets itself", () => {
    render(
      <Primitive.button type="button" render={<input type="checkbox" data-testid="host" />} />,
    );
    expect(screen.getByTestId("host")).toHaveAttribute("type", "checkbox");
  });

  it("keeps native button attributes on a render button and on a component type", () => {
    function Echo(props: Record<string, unknown>) {
      return <i data-testid="echo" {...props} />;
    }
    render(
      <>
        <Primitive.button type="button" render={<button data-testid="button" />} />
        <Primitive.button type="button" render={<Echo />} />
      </>,
    );
    expect(screen.getByTestId("button")).toHaveAttribute("type", "button");
    // A component type cannot be inspected, so it receives the part's props as they are.
    expect(screen.getByTestId("echo")).toHaveAttribute("type", "button");
  });

  it("composes refs and className", () => {
    const merged = mergeProps({ className: "a", ref: () => undefined }, { className: "b" });
    expect(merged.className).toBe("a b");
  });

  it("renders an arbitrary intrinsic element", () => {
    render(
      <Primitive.section aria-label="Settings" data-slot="panel">
        Body
      </Primitive.section>,
    );
    const host = screen.getByRole("region", { name: "Settings" });
    expect(host.tagName).toBe("SECTION");
    expect(host).toHaveAttribute("data-slot", "panel");
    expect(Primitive.section).toBe(Primitive.section);
  });

  it("merges an arbitrary element passed as render", () => {
    render(
      <Primitive.article
        className="part"
        data-slot="panel"
        render={<aside className="consumer" data-testid="host" />}
      >
        Body
      </Primitive.article>,
    );
    const host = screen.getByTestId("host");
    expect(host.tagName).toBe("ASIDE");
    expect(host).toHaveClass("part", "consumer");
    expect(host).toHaveAttribute("data-slot", "panel");
    expect(host).toHaveTextContent("Body");
  });

  it("does not re-attach composed refs when it re-renders", async () => {
    const user = userEvent.setup();
    const partRef = vi.fn();
    const consumerRef = vi.fn();
    function Counter() {
      const [count, setCount] = useState(0);
      return (
        <Primitive.button
          ref={partRef}
          render={<button type="button" ref={consumerRef} />}
          onClick={() => setCount((current) => current + 1)}
        >
          Count {count}
        </Primitive.button>
      );
    }
    render(<Counter />);
    await user.click(screen.getByRole("button", { name: "Count 0" }));
    const host = screen.getByRole("button", { name: "Count 1" });
    expect(partRef.mock.calls).toEqual([[host]]);
    expect(consumerRef.mock.calls).toEqual([[host]]);
  });
});
