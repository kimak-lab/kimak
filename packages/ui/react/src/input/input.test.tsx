import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import { Input, inputAttrs } from "./index.js";

describe("Input", () => {
  it("renders a native input with the input anatomy and forwards host attributes", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input ref={ref} type="email" placeholder="you@example.com" className="wide" />);
    const input = screen.getByRole("textbox");
    expect(ref.current).toBe(input);
    expect(input).toHaveAttribute("data-scope", "input");
    expect(input).toHaveAttribute("data-slot", "root");
    expect(input).toHaveAttribute("type", "email");
    expect(input).toHaveAttribute("placeholder", "you@example.com");
    expect(input).toHaveClass("wide");
  });

  it("maps the size prop to data-size and lets a host data-size win", () => {
    const { rerender } = render(<Input size="sm" />);
    expect(screen.getByRole("textbox")).toHaveAttribute("data-size", "sm");
    rerender(<Input size="sm" data-size="lg" />);
    expect(screen.getByRole("textbox")).toHaveAttribute("data-size", "lg");
  });

  it("stays plain outside a field", () => {
    render(<Input aria-invalid disabled />);
    const input = screen.getByRole("textbox");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toBeDisabled();
    expect(input).not.toHaveAttribute("id");
    expect(input).not.toHaveAttribute("data-invalid");
    expect(input).not.toHaveAttribute("aria-describedby");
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
