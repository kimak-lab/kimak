import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  FieldContent as FieldContentPart,
  FieldControl as FieldControlPart,
  FieldDescription as FieldDescriptionPart,
  FieldError as FieldErrorPart,
  FieldLabel as FieldLabelPart,
  FieldRoot,
} from "@kimak/headless-react/field";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { Input } from "../input/index.js";
import { Textarea } from "../textarea/index.js";
import {
  Field,
  FieldContent,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  fieldAttrs,
  type FieldProps,
} from "./index.js";

function EmailField(props: Omit<FieldProps, "children">) {
  return (
    <Field {...props}>
      <FieldLabel>Email</FieldLabel>
      <Input type="email" />
      <FieldDescription>We never share it.</FieldDescription>
      <FieldError>Enter a valid email.</FieldError>
    </Field>
  );
}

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

  it("writes the orientation look on the root, vertical by default", () => {
    const { container, rerender } = render(<EmailField />);
    const root = container.querySelector('[data-scope="field"][data-slot="root"]');
    expect(root).toHaveAttribute("data-orientation", "vertical");
    rerender(<EmailField orientation="horizontal" />);
    expect(root).toHaveAttribute("data-orientation", "horizontal");
  });

  it("makes an Input the field's control without a wrapper", () => {
    render(<EmailField />);
    expect(screen.getByLabelText("Email")).toBe(input());
    expect(input()).toHaveAttribute("data-scope", "input");
    expect(input()).toHaveAccessibleDescription("We never share it.");
  });

  it("wires an invalid Input to the error and the field state", () => {
    render(<EmailField invalid required />);
    expect(input()).toHaveAttribute("aria-invalid", "true");
    expect(input()).toHaveAttribute("data-invalid", "");
    expect(input()).toBeRequired();
    expect(input()).toHaveAccessibleDescription("We never share it. Enter a valid email.");
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid email.");
  });

  it("lets the Input's own disabled win over the field's", () => {
    render(
      <Field disabled>
        <FieldLabel>Email</FieldLabel>
        <Input disabled={false} />
      </Field>,
    );
    expect(input()).toBeEnabled();
    expect(input()).not.toHaveAttribute("data-disabled");
    expect(screen.getByText("Email")).toHaveAttribute("data-disabled", "");
  });

  it("makes a Textarea the field's control without a wrapper", async () => {
    const user = userEvent.setup();
    render(
      <Field readOnly>
        <FieldLabel>Bio</FieldLabel>
        <Textarea />
        <FieldDescription>Shown on your profile.</FieldDescription>
      </Field>,
    );
    const bio = screen.getByLabelText("Bio");
    expect(bio.tagName).toBe("TEXTAREA");
    expect(bio).toHaveAttribute("data-scope", "textarea");
    expect(bio).toHaveAttribute("readonly");
    expect(bio).toHaveAccessibleDescription("Shown on your profile.");
    await user.click(screen.getByText("Bio"));
    expect(bio).toHaveFocus();
  });

  it("the label follows an explicit id on Input", async () => {
    render(
      <Field>
        <FieldLabel>Email</FieldLabel>
        <Input id="email" type="email" />
      </Field>,
    );
    expect(input()).toHaveAttribute("id", "email");
    await waitFor(() => expect(screen.getByText("Email")).toHaveAttribute("for", "email"));
    expect(screen.getByLabelText("Email")).toBe(input());
  });

  it("the label follows an explicit id on Textarea", async () => {
    render(
      <Field>
        <FieldLabel>Bio</FieldLabel>
        <Textarea id="bio" />
      </Field>,
    );
    await waitFor(() => expect(screen.getByText("Bio")).toHaveAttribute("for", "bio"));
    expect(screen.getByLabelText("Bio")).toBe(screen.getByRole("textbox"));
  });

  it("keeps the field label in the field scope, styled like Label by the recipe", () => {
    render(<EmailField />);
    const label = screen.getByText("Email");
    expect(label.tagName).toBe("LABEL");
    expect(label).toHaveAttribute("data-scope", "field");
    expect(label).toHaveAttribute("data-slot", "label");
  });

  it("composes FieldControl onto a styled native element", () => {
    render(
      <Field>
        <FieldLabel>Country</FieldLabel>
        <FieldControl render={<select />}>
          <option>Indonesia</option>
        </FieldControl>
      </Field>,
    );
    const select = screen.getByRole("combobox", { name: "Country" });
    expect(select).toHaveAttribute("data-slot", "control");
  });

  it("forwards host attributes to the root", () => {
    render(<EmailField className="signup" data-testid="field" />);
    expect(screen.getByTestId("field")).toHaveClass("signup");
  });

  it("has no axe violations when valid", async () => {
    const { container } = render(<EmailField />);
    await expectNoAxeViolations(container);
  });

  it("has no axe violations when invalid", async () => {
    const { container } = render(<EmailField invalid required />);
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
