import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Textarea, textareaAttrs } from "./index.js";

describe("Textarea", () => {
  it("renders a native textarea with the textarea anatomy and forwards host attributes", () => {
    render(<Textarea rows={3} placeholder="Tell us more" className="notes" />);
    const textarea = screen.getByRole("textbox");
    expect(textarea.tagName).toBe("TEXTAREA");
    expect(textarea).toHaveAttribute("data-scope", "textarea");
    expect(textarea).toHaveAttribute("data-slot", "root");
    expect(textarea).toHaveAttribute("rows", "3");
    expect(textarea).toHaveClass("notes");
  });

  it("stays plain outside a field", () => {
    render(<Textarea />);
    expect(screen.getByRole("textbox")).not.toHaveAttribute("id");
  });
});

describe("textareaAttrs", () => {
  it("emits anatomy selectors", () => {
    expect(textareaAttrs()).toEqual({ "data-scope": "textarea", "data-slot": "root" });
  });
});
