import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { defineComponent, h, nextTick, ref } from "vue";
import { describe, expect, it, vi } from "vitest";
import { Input, inputAttrs } from "./index.js";

/**
 * Props the way a template compiles attributes (`<Input readonly>` is `{ readonly: "" }`), which
 * the typed props of `h()` reject.
 */
const templateProps = (props: Record<string, unknown>): Record<string, unknown> => props;

function mountRender(render: () => ReturnType<typeof h>) {
  return mount(defineComponent({ setup: () => render }), { attachTo: document.body });
}

const input = () => document.querySelector("input") as HTMLInputElement;

describe("Input", () => {
  it("renders a native input with the input anatomy and forwards host attributes", () => {
    const instance = ref<{ $el: unknown } | null>(null);
    const wrapper = mountRender(() =>
      h(Input, {
        ref: instance,
        type: "email",
        placeholder: "you@example.com",
        class: "wide",
      }),
    );
    // A template ref on a component holds the instance; `$el` is the `<input>`.
    expect(instance.value?.$el).toBe(input());
    expect(input()).toHaveAttribute("data-scope", "input");
    expect(input()).toHaveAttribute("data-slot", "root");
    expect(input()).toHaveAttribute("type", "email");
    expect(input()).toHaveAttribute("placeholder", "you@example.com");
    expect(input()).toHaveClass("wide");
    wrapper.unmount();
  });

  it("maps the size prop to data-size and lets a host data-size win", async () => {
    const attrs = ref<Record<string, unknown>>({ size: "sm" });
    const wrapper = mountRender(() => h(Input, attrs.value));
    expect(input()).toHaveAttribute("data-size", "sm");
    attrs.value = { size: "sm", "data-size": "lg" };
    await nextTick();
    expect(input()).toHaveAttribute("data-size", "lg");
    wrapper.unmount();
  });

  it("stays plain outside a field", () => {
    const wrapper = mountRender(() => h(Input, { "aria-invalid": true, disabled: true }));
    expect(input()).toHaveAttribute("aria-invalid", "true");
    expect(input()).toBeDisabled();
    expect(input()).not.toHaveAttribute("id");
    expect(input()).not.toHaveAttribute("data-invalid");
    expect(input()).not.toHaveAttribute("aria-describedby");
    wrapper.unmount();
  });

  it("is read-only from the native readonly attribute outside a field", async () => {
    const readonly = ref<string | boolean>("");
    const wrapper = mountRender(() => h(Input, templateProps({ readonly: readonly.value })));
    expect(input()).toHaveAttribute("readonly");
    expect(input()).not.toHaveAttribute("data-readonly");
    readonly.value = false;
    await nextTick();
    expect(input()).not.toHaveAttribute("readonly");
    wrapper.unmount();
  });

  it("binds its value with v-model", async () => {
    const user = userEvent.setup();
    const email = ref("ada");
    const wrapper = mountRender(() =>
      h(Input, {
        modelValue: email.value,
        "onUpdate:modelValue": (value: string) => {
          email.value = value;
        },
      }),
    );
    expect(input()).toHaveValue("ada");
    await user.type(input(), "@example.com");
    expect(email.value).toBe("ada@example.com");
    email.value = "grace@example.com";
    await nextTick();
    expect(input()).toHaveValue("grace@example.com");
    wrapper.unmount();
  });

  it("runs a native @input listener next to v-model", async () => {
    const user = userEvent.setup();
    const email = ref("");
    const onInput = vi.fn((event: Event) => (event.target as HTMLInputElement).value);
    const wrapper = mountRender(() =>
      h(Input, {
        modelValue: email.value,
        "onUpdate:modelValue": (value: string) => {
          email.value = value;
        },
        onInput,
      }),
    );
    await user.type(input(), "ab");
    expect(email.value).toBe("ab");
    expect(onInput).toHaveBeenCalledTimes(2);
    expect(onInput.mock.results.map((result) => result.value as string)).toEqual(["a", "ab"]);
    wrapper.unmount();
  });

  it("applies v-model.trim and v-model.number through the modifiers", async () => {
    const user = userEvent.setup();
    const name = ref("");
    const age = ref<number | string>("");
    const wrapper = mountRender(() =>
      h("div", [
        h(Input, {
          name: "name",
          modelValue: name.value,
          modelModifiers: { trim: true },
          "onUpdate:modelValue": (value: string) => {
            name.value = value;
          },
        }),
        h(Input, {
          name: "age",
          type: "number",
          modelValue: age.value,
          modelModifiers: { number: true },
          "onUpdate:modelValue": (value: number | string) => {
            age.value = value;
          },
        }),
      ]),
    );
    const [nameInput, ageInput] = Array.from(document.querySelectorAll("input"));
    await user.type(nameInput as HTMLInputElement, "  Ada ");
    expect(name.value).toBe("Ada");
    await user.type(ageInput as HTMLInputElement, "36");
    expect(age.value).toBe(36);
    wrapper.unmount();
  });

  it("updates v-model when an IME composition ends, not during it", async () => {
    const email = ref("");
    const onUpdate = vi.fn((value: string) => {
      email.value = value;
    });
    const wrapper = mountRender(() =>
      h(Input, { modelValue: email.value, "onUpdate:modelValue": onUpdate }),
    );
    const element = input();
    element.dispatchEvent(new CompositionEvent("compositionstart"));
    element.value = "か";
    element.dispatchEvent(new InputEvent("input"));
    expect(onUpdate).not.toHaveBeenCalled();
    element.value = "漢";
    element.dispatchEvent(new CompositionEvent("compositionend"));
    expect(onUpdate.mock.calls).toEqual([["漢"]]);
    await nextTick();
    expect(input()).toHaveValue("漢");
    wrapper.unmount();
  });

  it("stays uncontrolled without v-model", async () => {
    const user = userEvent.setup();
    const wrapper = mountRender(() => h(Input, { value: "draft" }));
    await user.type(input(), "s");
    expect(input()).toHaveValue("drafts");
    wrapper.unmount();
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
