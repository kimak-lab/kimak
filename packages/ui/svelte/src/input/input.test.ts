import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import AttachInput from "./__fixtures__/attach-input.svelte";
import BoundInput from "./__fixtures__/bound-input.svelte";
import { Input, inputAttrs } from "./index.js";

describe("Input", () => {
  it("renders a native input with the input anatomy and forwards host attributes", () => {
    const onNode = vi.fn();
    render(AttachInput, { onNode });
    const input = screen.getByRole("textbox");
    expect(onNode).toHaveBeenCalledWith(input);
    expect(input).toHaveAttribute("data-scope", "input");
    expect(input).toHaveAttribute("data-slot", "root");
    expect(input).toHaveAttribute("type", "email");
    expect(input).toHaveAttribute("placeholder", "you@example.com");
    expect(input).toHaveClass("wide");
  });

  it("maps the size prop to data-size and lets a host data-size win", async () => {
    const view = render(Input, { size: "sm" });
    expect(screen.getByRole("textbox")).toHaveAttribute("data-size", "sm");
    await view.rerender({ "data-size": "lg" });
    expect(screen.getByRole("textbox")).toHaveAttribute("data-size", "lg");
  });

  it("stays plain outside a field", () => {
    render(Input, { "aria-invalid": true, disabled: true });
    const input = screen.getByRole("textbox");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toBeDisabled();
    expect(input).not.toHaveAttribute("id");
    expect(input).not.toHaveAttribute("data-invalid");
    expect(input).not.toHaveAttribute("aria-describedby");
  });

  it("updates a bound value as the user types", async () => {
    const user = userEvent.setup();
    render(BoundInput);
    const input = screen.getByRole("textbox");
    expect(input).toHaveValue("hello");
    await user.clear(input);
    await user.type(input, "Ada");
    expect(screen.getByTestId("value")).toHaveTextContent("Ada");
  });

  it("writes a bound value set from outside to the input", async () => {
    const user = userEvent.setup();
    render(BoundInput);
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByRole("textbox")).toHaveValue("reset");
  });
});

describe("inputAttrs", () => {
  it("emits anatomy selectors and the size attribute", () => {
    expect(inputAttrs({ size: "lg" })).toEqual({
      "data-scope": "input",
      "data-slot": "root",
      "data-size": "lg",
    });
  });
});
