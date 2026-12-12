import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type FormEvent } from "react";
import { describe, expect, it, vi } from "vitest";
import { buttonSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { Button, ButtonIndicator, ButtonRoot } from "./index.js";

function Example(props: {
  disabled?: boolean;
  loading?: boolean;
  focusableWhenDisabled?: boolean;
  type?: "button" | "submit" | "reset";
  onPress?: () => void;
  name?: string;
  value?: string;
}) {
  return (
    <ButtonRoot {...props}>
      Save
      <ButtonIndicator />
    </ButtonRoot>
  );
}

describe("Button", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Button).toEqual({ Root: ButtonRoot, Indicator: ButtonIndicator });
  });

  it("throws when a part is used outside its root", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<ButtonIndicator />)).toThrow(
      "[kimak] Button parts must be wrapped in ButtonRoot",
    );
    vi.restoreAllMocks();
  });

  it("exposes root anatomy and fires onPress on click", async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    render(<Example onPress={onPress} />);
    const root = screen.getByRole("button", { name: "Save" });
    expect(root).toHaveAttribute("data-scope", "button");
    expect(root).toHaveAttribute("data-slot", "root");
    expect(root).toHaveAttribute("type", "button");
    expect(root.querySelector('[data-slot="indicator"]')).not.toBeNull();
    await user.click(root);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("merges render onto the consumer button", () => {
    render(
      <ButtonRoot render={<button type="button" data-testid="custom" />}>
        Save
        <ButtonIndicator />
      </ButtonRoot>,
    );
    const root = screen.getByTestId("custom");
    expect(root.tagName).toBe("BUTTON");
    expect(root).toHaveAttribute("data-scope", "button");
    expect(root).toHaveAttribute("data-slot", "root");
  });

  it("forwards data-size as a host attribute", () => {
    render(
      <ButtonRoot data-size="sm">
        Save
        <ButtonIndicator />
      </ButtonRoot>,
    );
    expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute("data-size", "sm");
  });

  it("forwards consumer className onto root and indicator", () => {
    render(
      <ButtonRoot className="btn-save">
        Save
        <ButtonIndicator className="btn-spin" />
      </ButtonRoot>,
    );
    const root = screen.getByRole("button", { name: "Save" });
    expect(root).toHaveClass("btn-save");
    expect(root.querySelector('[data-slot="indicator"]')).toHaveClass("btn-spin");
  });

  it("does not fire onPress when disabled", async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    render(<Example disabled onPress={onPress} />);
    const root = screen.getByRole("button", { name: "Save" });
    expect(root).toBeDisabled();
    expect(root).toHaveAttribute("data-disabled");
    expect(root).toHaveAttribute("aria-disabled", "true");
    await user.click(root);
    expect(onPress).not.toHaveBeenCalled();
  });

  it("does not fire onPress when loading", async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    render(<Example loading onPress={onPress} />);
    const root = screen.getByRole("button", { name: "Save" });
    expect(root).not.toBeDisabled();
    expect(root).toHaveAttribute("data-loading");
    expect(root).toHaveAttribute("aria-disabled", "true");
    expect(root).toHaveAttribute("aria-busy", "true");
    expect(root.querySelector('[data-slot="indicator"]')).toHaveAttribute("data-loading");
    await user.click(root);
    expect(onPress).not.toHaveBeenCalled();
  });

  it.each(buttonSpec.keyboard)("$code on $slot presses the button", async (binding) => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    render(<Example onPress={onPress} />);
    screen.getByRole("button", { name: "Save" }).focus();
    await press(user, binding);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("submits the form when type is submit", async () => {
    const user = userEvent.setup();
    let submitted: FormData | undefined;
    render(
      <form
        onSubmit={(event: FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          submitted = new FormData(event.currentTarget);
        }}
      >
        <input name="title" defaultValue="hello" />
        <Example type="submit" />
      </form>,
    );
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(submitted?.get("title")).toBe("hello");
  });

  it("forwards a controlled loading flag", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [loading, setLoading] = useState(false);
      return (
        <ButtonRoot loading={loading} onPress={() => setLoading(true)}>
          Save
          <ButtonIndicator />
        </ButtonRoot>
      );
    }
    render(<Controlled />);
    const root = screen.getByRole("button", { name: "Save" });
    expect(root).not.toHaveAttribute("data-loading");
    await user.click(root);
    expect(root).toHaveAttribute("data-loading");
    expect(root).not.toBeDisabled();
    expect(root).toHaveFocus();
  });

  it("stays focusable when disabled with focusableWhenDisabled", async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    render(<Example disabled focusableWhenDisabled onPress={onPress} />);
    const root = screen.getByRole("button", { name: "Save" });
    expect(root).not.toBeDisabled();
    expect(root).toHaveAttribute("data-disabled");
    expect(root).toHaveAttribute("aria-disabled", "true");
    root.focus();
    expect(root).toHaveFocus();
    await user.click(root);
    expect(onPress).not.toHaveBeenCalled();
  });

  it("does not submit the form when loading", async () => {
    const user = userEvent.setup();
    let submitted = false;
    render(
      <form
        onSubmit={(event: FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          submitted = true;
        }}
      >
        <input name="title" defaultValue="hello" />
        <Example type="submit" loading />
      </form>,
    );
    const root = screen.getByRole("button", { name: "Save" });
    root.focus();
    await user.keyboard("{Enter}");
    expect(submitted).toBe(false);
  });

  it("does not re-attach a consumer ref when the button re-renders", async () => {
    const user = userEvent.setup();
    const ref = vi.fn();
    function Counter() {
      const [count, setCount] = useState(0);
      return (
        <ButtonRoot ref={ref} onPress={() => setCount((current) => current + 1)}>
          Count {count}
          <ButtonIndicator />
        </ButtonRoot>
      );
    }
    render(<Counter />);
    await user.click(screen.getByRole("button", { name: "Count 0" }));
    await user.click(screen.getByRole("button", { name: "Count 1" }));
    expect(ref.mock.calls).toEqual([[screen.getByRole("button", { name: "Count 2" })]]);
  });

  it("has no axe violations", async () => {
    const { container } = render(<Example />);
    await expectNoAxeViolations(container);
  });
});
