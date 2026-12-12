import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import {
  FieldContent as FieldContentPart,
  FieldControl as FieldControlPart,
  FieldDescription as FieldDescriptionPart,
  FieldError as FieldErrorPart,
  FieldLabel as FieldLabelPart,
  FieldRoot,
} from "@kimak/headless-vue/field";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { defineComponent, h, nextTick, ref, type Component } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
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
} from "./index.js";

/**
 * Props the way a template compiles attributes (`<Input readonly>` is `{ readonly: "" }`), which
 * the typed props of `h()` reject.
 */
const templateProps = (props: Record<string, unknown>): Record<string, unknown> => props;

const EmailField = defineComponent({
  name: "EmailField",
  inheritAttrs: false,
  setup(_props, { attrs }) {
    return () =>
      h(Field, attrs, () => [
        h(FieldLabel, null, () => "Email"),
        h(Input, { type: "email" }),
        h(FieldDescription, null, () => "We never share it."),
        h(FieldError, null, () => "Enter a valid email."),
      ]);
  },
});

let unmount: (() => void) | undefined;

function render(component: Component, props: Record<string, unknown> = {}) {
  const wrapper = mount(component, { props, attachTo: document.body });
  unmount = () => wrapper.unmount();
  return wrapper;
}

function renderTree(tree: () => ReturnType<typeof h>) {
  return render(defineComponent({ setup: () => tree }));
}

afterEach(() => {
  unmount?.();
  unmount = undefined;
});

const input = () => document.querySelector<HTMLElement>("input") as HTMLElement;

function byText(text: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("body *")).find(
    (node) => node.children.length === 0 && node.textContent?.trim() === text,
  );
  if (!match) throw new Error(`No element with text ${text}`);
  return match;
}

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
    expect(FieldRoot).not.toHaveProperty("Label");
  });

  it("writes the orientation look on the root, vertical by default", async () => {
    const wrapper = render(EmailField);
    const root = document.querySelector('[data-scope="field"][data-slot="root"]');
    expect(root).toHaveAttribute("data-orientation", "vertical");
    await wrapper.setProps({ orientation: "horizontal" });
    expect(root).toHaveAttribute("data-orientation", "horizontal");
  });

  it("makes an Input the field's control without a wrapper", async () => {
    render(EmailField);
    await nextTick();
    expect(input()).toHaveAccessibleName("Email");
    expect(byText("Email")).toHaveAttribute("for", input().id);
    expect(input()).toHaveAttribute("data-scope", "input");
    expect(input()).toHaveAccessibleDescription("We never share it.");
  });

  it("wires an invalid Input to the error and the field state", async () => {
    render(EmailField, { invalid: true, required: true });
    await nextTick();
    expect(input()).toHaveAttribute("aria-invalid", "true");
    expect(input()).toHaveAttribute("data-invalid", "");
    expect(input()).toBeRequired();
    expect(input()).toHaveAccessibleDescription("We never share it. Enter a valid email.");
    expect(document.querySelector('[role="alert"]')).toHaveTextContent("Enter a valid email.");
  });

  it("lets the Input's own disabled win over the field's", () => {
    renderTree(() =>
      h(Field, { disabled: true }, () => [
        h(FieldLabel, null, () => "Email"),
        h(Input, { disabled: false }),
      ]),
    );
    expect(input()).toBeEnabled();
    expect(input()).not.toHaveAttribute("data-disabled");
    expect(byText("Email")).toHaveAttribute("data-disabled", "");
  });

  it("makes a Textarea the field's control without a wrapper", async () => {
    const user = userEvent.setup();
    renderTree(() =>
      h(Field, { readOnly: true }, () => [
        h(FieldLabel, null, () => "Bio"),
        h(Textarea),
        h(FieldDescription, null, () => "Shown on your profile."),
      ]),
    );
    await nextTick();
    const bio = document.querySelector("textarea") as HTMLElement;
    expect(bio).toHaveAccessibleName("Bio");
    expect(bio).toHaveAttribute("data-scope", "textarea");
    expect(bio).toHaveAttribute("readonly");
    expect(bio).toHaveAccessibleDescription("Shown on your profile.");
    await user.click(byText("Bio"));
    expect(bio).toHaveFocus();
  });

  it("binds an Input inside a Field with v-model and validates from the model", async () => {
    const user = userEvent.setup();
    const email = ref("ada");
    renderTree(() =>
      h(Field, { invalid: !email.value.includes("@") }, () => [
        h(FieldLabel, null, () => "Email"),
        h(Input, {
          modelValue: email.value,
          "onUpdate:modelValue": (value: string) => {
            email.value = value;
          },
        }),
        h(FieldError, null, () => "Enter a valid email."),
      ]),
    );
    await nextTick();
    expect(input()).toHaveAttribute("aria-invalid", "true");
    expect(input()).toHaveAccessibleDescription("Enter a valid email.");
    await user.type(input(), "@example.com");
    await nextTick();
    expect(email.value).toBe("ada@example.com");
    expect(input()).toHaveAccessibleName("Email");
    expect(input()).not.toHaveAttribute("aria-invalid");
    expect(document.querySelector('[role="alert"]')).toBeNull();
  });

  it("the label follows an explicit id on Input", async () => {
    renderTree(() =>
      h(Field, null, () => [h(FieldLabel, null, () => "Email"), h(Input, { id: "email" })]),
    );
    expect(input()).toHaveAttribute("id", "email");
    await vi.waitFor(() => expect(byText("Email")).toHaveAttribute("for", "email"));
    expect(input()).toHaveAccessibleName("Email");
  });

  it("the label follows an explicit id on Textarea", async () => {
    renderTree(() =>
      h(Field, null, () => [h(FieldLabel, null, () => "Bio"), h(Textarea, { id: "bio" })]),
    );
    await vi.waitFor(() => expect(byText("Bio")).toHaveAttribute("for", "bio"));
    expect(document.querySelector("textarea")).toHaveAccessibleName("Bio");
  });

  it.each([
    ["readonly", ""],
    ["readonly", "readonly"],
    ["read-only", ""],
  ])("makes the field read-only from %s=%o on Field", (name, value) => {
    // `<Field readonly>` compiles to `{ readonly: "" }`.
    renderTree(() =>
      h(Field, templateProps({ [name]: value, "data-testid": "field" }), () => [
        h(FieldLabel, null, () => "Email"),
        h(Input),
      ]),
    );
    const root = document.querySelector('[data-testid="field"]') as HTMLElement;
    expect(root).not.toHaveAttribute("readonly");
    expect(root).toHaveAttribute("data-readonly", "");
    expect(byText("Email")).toHaveAttribute("data-readonly", "");
    expect(input()).toHaveAttribute("readonly");
  });

  it("keeps the field label in the field scope, styled like Label by the recipe", () => {
    render(EmailField);
    const label = byText("Email");
    expect(label.tagName).toBe("LABEL");
    expect(label).toHaveAttribute("data-scope", "field");
    expect(label).toHaveAttribute("data-slot", "label");
  });

  it("composes FieldControl onto a styled native element", () => {
    renderTree(() =>
      h(Field, null, () => [
        h(FieldLabel, null, () => "Country"),
        h(FieldControl, { as: "select" }, () => h("option", "Indonesia")),
      ]),
    );
    const select = document.querySelector("select") as HTMLElement;
    expect(select).toHaveAccessibleName("Country");
    expect(select).toHaveAttribute("data-slot", "control");
  });

  it("casts root props written as template attributes", () => {
    // `<Field disabled read-only>` compiles to these props.
    renderTree(() =>
      h(Field, { disabled: "", "read-only": "" }, () => [
        h(FieldLabel, null, () => "Email"),
        h(Input),
      ]),
    );
    expect(input()).toBeDisabled();
    expect(input()).toHaveAttribute("readonly");
    expect(byText("Email")).toHaveAttribute("data-readonly", "");
  });

  it("makes Input and Textarea read-only from the native readonly attribute, as their own flag", () => {
    // `<Input readonly>` and `<Textarea readonly="readonly">` compile to these props.
    renderTree(() =>
      h(Field, null, () => [
        h(FieldLabel, null, () => "Email"),
        h(Input, templateProps({ readonly: "" })),
        h(Textarea, templateProps({ readonly: "readonly" })),
      ]),
    );
    const bio = document.querySelector("textarea") as HTMLElement;
    for (const element of [input(), bio]) {
      expect(element).toHaveAttribute("readonly");
      expect(element).toHaveAttribute("data-readonly", "");
    }
    expect(byText("Email")).not.toHaveAttribute("data-readonly");
  });

  it("lets :readonly=false on Input and Textarea override a read-only field", () => {
    renderTree(() =>
      h(Field, { readOnly: true }, () => [
        h(FieldLabel, null, () => "Email"),
        h(Input, { readonly: false }),
        h(Textarea, { readonly: false }),
      ]),
    );
    const bio = document.querySelector("textarea") as HTMLElement;
    for (const element of [input(), bio]) {
      expect(element).not.toHaveAttribute("readonly");
      expect(element).not.toHaveAttribute("data-readonly");
    }
    expect(byText("Email")).toHaveAttribute("data-readonly", "");
  });

  it("casts disabled and required written as template attributes on Input", () => {
    renderTree(() =>
      h(Field, null, () => [
        h(FieldLabel, null, () => "Email"),
        h(Input, templateProps({ disabled: "", required: "" })),
      ]),
    );
    expect(input()).toBeDisabled();
    expect(input()).toBeRequired();
    expect(input()).toHaveAttribute("data-disabled", "");
    expect(input()).toHaveAttribute("data-required", "");
  });

  it("forwards host attributes to the root", () => {
    render(EmailField, { class: "signup", "data-testid": "field" });
    expect(document.querySelector('[data-testid="field"]')).toHaveClass("signup");
  });

  it("has no axe violations when valid", async () => {
    const wrapper = render(EmailField);
    await nextTick();
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });

  it("has no axe violations when invalid", async () => {
    const wrapper = render(EmailField, { invalid: true, required: true });
    await nextTick();
    await expectNoAxeViolations(wrapper.element as HTMLElement);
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
