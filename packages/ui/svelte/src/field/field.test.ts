import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import {
  FieldContent as FieldContentPart,
  FieldControl as FieldControlPart,
  FieldDescription as FieldDescriptionPart,
  FieldError as FieldErrorPart,
  FieldLabel as FieldLabelPart,
  FieldRoot,
} from "@kimak/headless-svelte/field";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { describe, expect, it } from "vitest";
import BoundField from "./__fixtures__/bound-field.svelte";
import EmailField from "./__fixtures__/email-field.svelte";
import OwnDisabled from "./__fixtures__/own-disabled.svelte";
import OwnId from "./__fixtures__/own-id.svelte";
import SelectField from "./__fixtures__/select-field.svelte";
import TextareaField from "./__fixtures__/textarea-field.svelte";
import {
  Field,
  FieldContent,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  fieldAttrs,
} from "./index.js";

const input = () => screen.getByRole("textbox");

describe("Field sugar", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Field.Root).toBe(FieldRoot);
    expect(Field.Label).toBe(FieldLabel);
    expect(Field.Control).toBe(FieldControl);
    expect(Field.Description).toBe(FieldDescription);
    expect(Field.Error).toBe(FieldError);
    expect(Field.Content).toBe(FieldContent);
    expect(FieldContent).toBe(FieldContentPart);
    expect(FieldLabel).toBe(FieldLabelPart);
    expect(FieldControl).toBe(FieldControlPart);
    expect(FieldDescription).toBe(FieldDescriptionPart);
    expect(FieldError).toBe(FieldErrorPart);
  });

  it("writes the orientation look on the root, vertical by default", async () => {
    const view = render(EmailField);
    const root = view.container.querySelector('[data-scope="field"][data-slot="root"]');
    expect(root).toHaveAttribute("data-orientation", "vertical");
    await view.rerender({ orientation: "horizontal" });
    expect(root).toHaveAttribute("data-orientation", "horizontal");
  });

  it("makes an Input the field's control without a wrapper", () => {
    render(EmailField);
    expect(screen.getByLabelText("Email")).toBe(input());
    expect(input()).toHaveAttribute("data-scope", "input");
    expect(input()).toHaveAccessibleDescription("We never share it.");
  });

  it("wires an invalid Input to the error and the field state", () => {
    render(EmailField, { invalid: true, required: true });
    expect(input()).toHaveAttribute("aria-invalid", "true");
    expect(input()).toHaveAttribute("data-invalid", "");
    expect(input()).toBeRequired();
    expect(input()).toHaveAccessibleDescription("We never share it. Enter a valid email.");
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid email.");
  });

  it("lets the Input's own disabled win over the field's", () => {
    render(OwnDisabled);
    expect(input()).toBeEnabled();
    expect(input()).not.toHaveAttribute("data-disabled");
    expect(screen.getByText("Email")).toHaveAttribute("data-disabled", "");
  });

  it("makes a Textarea the field's control without a wrapper", async () => {
    const user = userEvent.setup();
    render(TextareaField);
    const bio = screen.getByLabelText("Bio");
    expect(bio.tagName).toBe("TEXTAREA");
    expect(bio).toHaveAttribute("data-scope", "textarea");
    expect(bio).toHaveAttribute("readonly");
    expect(bio).toHaveAccessibleDescription("Shown on your profile.");
    await user.click(screen.getByText("Bio"));
    expect(bio).toHaveFocus();
  });

  it("the label follows an explicit id on Input", async () => {
    render(OwnId);
    expect(document.querySelector("input")).toHaveAttribute("id", "email");
    await waitFor(() => expect(screen.getByText("Email")).toHaveAttribute("for", "email"));
    expect(screen.getByLabelText("Email")).toHaveAttribute("id", "email");
  });

  it("the label follows an explicit id on Textarea", async () => {
    render(OwnId);
    await waitFor(() => expect(screen.getByText("Bio")).toHaveAttribute("for", "bio"));
    expect(screen.getByLabelText("Bio").tagName).toBe("TEXTAREA");
  });

  it("keeps the field label in the field scope, styled like Label by the recipe", () => {
    render(EmailField);
    const label = screen.getByText("Email");
    expect(label.tagName).toBe("LABEL");
    expect(label).toHaveAttribute("data-scope", "field");
    expect(label).toHaveAttribute("data-slot", "label");
  });

  it("composes FieldControl onto a styled native element", () => {
    render(SelectField);
    const select = screen.getByRole("combobox", { name: "Country" });
    expect(select.tagName).toBe("SELECT");
    expect(select).toHaveAttribute("data-slot", "control");
  });

  it("forwards host attributes to the root", () => {
    render(EmailField, { class: "signup", "data-testid": "field" });
    expect(screen.getByTestId("field")).toHaveClass("signup");
  });

  it("binds the value of an Input inside a field with bind:value", async () => {
    const user = userEvent.setup();
    render(BoundField);
    await user.type(screen.getByLabelText("Email"), "ada");
    expect(screen.getByTestId("value")).toHaveTextContent("ada");
    expect(input()).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid email.");
    await user.type(input(), "@example.com");
    expect(input()).not.toHaveAttribute("aria-invalid");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("has no axe violations when valid", async () => {
    const { container } = render(EmailField);
    await expectNoAxeViolations(container);
  });

  it("has no axe violations when invalid", async () => {
    const { container } = render(EmailField, { invalid: true, required: true });
    await expectNoAxeViolations(container);
  });
});

describe("fieldAttrs", () => {
  it("emits the root anatomy and the orientation", () => {
    expect(fieldAttrs({ orientation: "horizontal" })).toEqual({
      "data-scope": "field",
      "data-slot": "root",
      "data-orientation": "horizontal",
    });
  });
});
