import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { defineComponent, h, nextTick, ref } from "vue";
import { describe, expect, it, vi } from "vitest";
import { Textarea, textareaAttrs } from "./index.js";

/**
 * Props the way a template compiles attributes (`<Input readonly>` is `{ readonly: "" }`), which
 * the typed props of `h()` reject.
 */
const templateProps = (props: Record<string, unknown>): Record<string, unknown> => props;

function mountRender(render: () => ReturnType<typeof h>) {
  return mount(defineComponent({ setup: () => render }), { attachTo: document.body });
}

const textarea = () => document.querySelector("textarea") as HTMLTextAreaElement;

describe("Textarea", () => {
  it("renders a native textarea with the textarea anatomy and forwards host attributes", () => {
    const wrapper = mountRender(() =>
      h(Textarea, { rows: 3, placeholder: "Tell us more", class: "notes" }),
    );
    expect(textarea().tagName).toBe("TEXTAREA");
    expect(textarea()).toHaveAttribute("data-scope", "textarea");
    expect(textarea()).toHaveAttribute("data-slot", "root");
    expect(textarea()).toHaveAttribute("rows", "3");
    expect(textarea()).toHaveAttribute("placeholder", "Tell us more");
    expect(textarea()).toHaveClass("notes");
    wrapper.unmount();
  });

  it("stays plain outside a field", () => {
    const wrapper = mountRender(() => h(Textarea));
    expect(textarea()).not.toHaveAttribute("id");
    wrapper.unmount();
  });

  it("is read-only from the native readonly attribute outside a field", async () => {
    const readonly = ref<string | boolean>("");
    const wrapper = mountRender(() => h(Textarea, templateProps({ readonly: readonly.value })));
    expect(textarea()).toHaveAttribute("readonly");
    readonly.value = false;
    await nextTick();
    expect(textarea()).not.toHaveAttribute("readonly");
    wrapper.unmount();
  });

  it("binds its value with v-model", async () => {
    const user = userEvent.setup();
    const notes = ref("Hello");
    const wrapper = mountRender(() =>
      h(Textarea, {
        modelValue: notes.value,
        "onUpdate:modelValue": (value: string) => {
          notes.value = value;
        },
      }),
    );
    expect(textarea()).toHaveValue("Hello");
    await user.type(textarea(), "!");
    expect(notes.value).toBe("Hello!");
    notes.value = "Reset";
    await nextTick();
    expect(textarea()).toHaveValue("Reset");
    wrapper.unmount();
  });

  it("runs a native @input listener next to v-model", async () => {
    const user = userEvent.setup();
    const notes = ref("");
    const onInput = vi.fn();
    const wrapper = mountRender(() =>
      h(Textarea, {
        modelValue: notes.value,
        "onUpdate:modelValue": (value: string) => {
          notes.value = value;
        },
        onInput,
      }),
    );
    await user.type(textarea(), "ok");
    expect(notes.value).toBe("ok");
    expect(onInput).toHaveBeenCalledTimes(2);
    wrapper.unmount();
  });
});

describe("textareaAttrs", () => {
  it("emits anatomy selectors", () => {
    expect(textareaAttrs()).toEqual({ "data-scope": "textarea", "data-slot": "root" });
  });
});
