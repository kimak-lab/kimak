import { expectNoAxeViolations } from "@kimak/test-utils";
import userEvent from "@testing-library/user-event";
import { mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import { describe, expect, it } from "vitest";
import { Field, FieldDescription, FieldError, FieldLabel } from "../field/index.js";
import { NativeSelect, nativeSelectAttrs, nativeSelectSizes } from "./index.js";

/** Props the way a template compiles attributes, which the typed props of `h()` reject. */
const templateProps = (props: Record<string, unknown>): Record<string, unknown> => props;

function mountRender(render: () => ReturnType<typeof h>) {
  return mount(defineComponent({ setup: () => render }), { attachTo: document.body });
}

const options = () => [
  h("option", { value: "id" }, "Indonesia"),
  h("option", { value: "jp" }, "Japan"),
  h("optgroup", { label: "Europe" }, [h("option", { value: "nl" }, "Netherlands")]),
];

const select = () => document.querySelector("select") as HTMLSelectElement;

describe("NativeSelect", () => {
  it("renders a native select in a wrapper with a hidden chevron", () => {
    const wrapper = mountRender(() => h(NativeSelect, { "aria-label": "Country" }, options));
    const root = select().parentElement;
    expect(root?.tagName).toBe("DIV");
    expect(root).toHaveAttribute("data-scope", "native-select");
    expect(root).toHaveAttribute("data-slot", "root");
    expect(root).not.toHaveAttribute("data-size");
    expect(select()).toHaveAttribute("data-slot", "select");
    const icon = root?.querySelector('[data-slot="icon"]');
    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(icon).toBeEmptyDOMElement();
    expect(select().options).toHaveLength(3);
    // Uncontrolled: the browser keeps its first option selected.
    expect(select()).toHaveValue("id");
    wrapper.unmount();
  });

  it.each(nativeSelectSizes)("writes the %s size as data-size on the wrapper", (size) => {
    const wrapper = mountRender(() => h(NativeSelect, { "aria-label": "Country", size }));
    expect(select().parentElement).toHaveAttribute("data-size", size);
    wrapper.unmount();
  });

  it("forwards host attributes and class to the select, and rootProps to the wrapper", () => {
    const instance = ref<{ $el: unknown } | null>(null);
    const wrapper = mountRender(() =>
      h(
        NativeSelect,
        {
          ref: instance,
          "aria-label": "Country",
          name: "country",
          class: "w-48",
          rootProps: { class: "w-full", id: "wrapper" },
        },
        options,
      ),
    );
    // A template ref on a component holds the instance; `$el` is the wrapper.
    expect(instance.value?.$el).toBe(select().parentElement);
    expect(select()).toHaveAttribute("name", "country");
    expect(select()).toHaveClass("w-48");
    expect(select().parentElement).toHaveClass("w-full");
    expect(select().parentElement).toHaveAttribute("id", "wrapper");
    wrapper.unmount();
  });

  it("lets a consumer data-* attribute win", () => {
    const wrapper = mountRender(() =>
      h(NativeSelect, {
        "aria-label": "Country",
        size: "sm",
        "data-slot": "custom",
        rootProps: { "data-size": "lg" },
      }),
    );
    expect(select()).toHaveAttribute("data-slot", "custom");
    expect(select().parentElement).toHaveAttribute("data-size", "lg");
    wrapper.unmount();
  });

  it("stays plain outside a field", () => {
    const wrapper = mountRender(() =>
      h(NativeSelect, { "aria-label": "Country", "aria-invalid": true, disabled: true }),
    );
    expect(select()).toHaveAttribute("aria-invalid", "true");
    expect(select()).toBeDisabled();
    expect(select()).not.toHaveAttribute("id");
    expect(select()).not.toHaveAttribute("data-invalid");
    wrapper.unmount();
  });

  it("becomes the field's control inside a Field", async () => {
    const wrapper = mountRender(() =>
      h(Field, { invalid: true, required: true }, () => [
        h(FieldLabel, null, () => "Country"),
        h(NativeSelect, null, options),
        h(FieldDescription, null, () => "Where you live."),
        h(FieldError, null, () => "Pick a country."),
      ]),
    );
    // The field learns which messages are rendered after they mount.
    await nextTick();
    expect(select()).toHaveAccessibleName("Country");
    expect(document.querySelector("label")).toHaveAttribute("for", select().id);
    expect(select()).toHaveAttribute("aria-invalid", "true");
    expect(select()).toHaveAttribute("data-invalid", "");
    expect(select()).toBeRequired();
    expect(select()).toHaveAccessibleDescription("Where you live. Pick a country.");
    wrapper.unmount();
  });

  it("lets its own disabled win over the field's", () => {
    const wrapper = mountRender(() =>
      h(Field, { disabled: true }, () => [
        h(FieldLabel, null, () => "Country"),
        h(NativeSelect, { disabled: false }),
      ]),
    );
    expect(select()).toBeEnabled();
    expect(select()).not.toHaveAttribute("data-disabled");
    wrapper.unmount();
  });

  it("does not write readonly inside a read-only field", () => {
    const wrapper = mountRender(() =>
      h(Field, templateProps({ readOnly: true }), () => [
        h(FieldLabel, null, () => "Country"),
        h(NativeSelect),
      ]),
    );
    expect(select()).not.toHaveAttribute("readonly");
    expect(select()).toHaveAttribute("data-readonly", "");
    wrapper.unmount();
  });

  it("updates the value when the user picks an option", async () => {
    const user = userEvent.setup();
    const country = ref("id");
    const wrapper = mountRender(() =>
      h(
        NativeSelect,
        {
          "aria-label": "Country",
          modelValue: country.value,
          "onUpdate:modelValue": (value: unknown) => {
            country.value = value as string;
          },
        },
        options,
      ),
    );
    expect(select()).toHaveValue("id");
    await user.selectOptions(select(), "jp");
    expect(country.value).toBe("jp");
    country.value = "nl";
    await nextTick();
    expect(select()).toHaveValue("nl");
    wrapper.unmount();
  });

  it("binds several values on a multiple select", async () => {
    const user = userEvent.setup();
    const countries = ref<string[]>(["jp"]);
    const wrapper = mountRender(() =>
      h(
        NativeSelect,
        {
          "aria-label": "Countries",
          multiple: true,
          modelValue: countries.value,
          "onUpdate:modelValue": (value: unknown) => {
            countries.value = value as string[];
          },
        },
        options,
      ),
    );
    expect(Array.from(select().selectedOptions, (option) => option.value)).toEqual(["jp"]);
    await user.selectOptions(select(), ["id", "jp"]);
    expect(countries.value).toEqual(["id", "jp"]);
    wrapper.unmount();
  });

  it("has no axe violations", async () => {
    const wrapper = mountRender(() =>
      h(Field, { invalid: true }, () => [
        h(FieldLabel, null, () => "Country"),
        h(NativeSelect, null, options),
        h(FieldError, null, () => "Pick a country."),
      ]),
    );
    await expectNoAxeViolations(wrapper.element.parentElement as HTMLElement);
    wrapper.unmount();
  });
});

describe("nativeSelectAttrs", () => {
  it("re-exports the spec look helper", () => {
    expect(nativeSelectAttrs({ size: "lg" })).toEqual({
      "data-scope": "native-select",
      "data-slot": "root",
      "data-size": "lg",
    });
  });
});
