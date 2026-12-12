import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import BoundTextarea from "./__fixtures__/bound-textarea.svelte";
import { Textarea, textareaAttrs } from "./index.js";

describe("Textarea", () => {
  it("renders a native textarea with the textarea anatomy and forwards host attributes", () => {
    render(Textarea, { rows: 3, placeholder: "Tell us more", class: "notes" });
    const textarea = screen.getByRole("textbox");
    expect(textarea.tagName).toBe("TEXTAREA");
    expect(textarea).toHaveAttribute("data-scope", "textarea");
    expect(textarea).toHaveAttribute("data-slot", "root");
    expect(textarea).toHaveAttribute("rows", "3");
    expect(textarea).toHaveAttribute("placeholder", "Tell us more");
    expect(textarea).toHaveClass("notes");
  });

  it("stays plain outside a field", () => {
    render(Textarea);
    expect(screen.getByRole("textbox")).not.toHaveAttribute("id");
  });

  it("updates a bound value as the user types", async () => {
    const user = userEvent.setup();
    render(BoundTextarea);
    const textarea = screen.getByRole("textbox");
    expect(textarea).toHaveValue("hello");
    await user.clear(textarea);
    await user.type(textarea, "Ada");
    expect(screen.getByTestId("value")).toHaveTextContent("Ada");
  });

  it("writes a bound value set from outside to the textarea", async () => {
    const user = userEvent.setup();
    render(BoundTextarea);
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByRole("textbox")).toHaveValue("reset");
  });
});

describe("textareaAttrs", () => {
  it("emits anatomy selectors", () => {
    expect(textareaAttrs()).toEqual({ "data-scope": "textarea", "data-slot": "root" });
  });
});
