import userEvent from "@testing-library/user-event";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { createSSRApp, defineComponent, h, nextTick, type PropType } from "vue";
import { renderToString } from "vue/server-renderer";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DialogContent, DialogPortal, DialogRoot, DialogTrigger } from "../dialog/index.js";
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "../field/index.js";
import {
  getButton,
  getByRole,
  getByText,
  queryByRole,
  renderInto,
  renderTree,
  settle,
  unmountAll,
} from "../dropdown-menu/__fixtures__/queries.js";
import { Example, Option, fruitItems, hiddenInput, trigger } from "./__fixtures__/example.js";
import {
  SelectContent,
  SelectIcon,
  SelectPortal,
  SelectPositioner,
  SelectRoot,
  SelectTrigger,
  SelectValue,
} from "./index.js";

const listbox = () => queryByRole("listbox");
const item = (name: string) => getByRole("option", { name });

/** A field with a label, a description, and an error around a select. Attributes go to the field. */
const FieldExample = defineComponent({
  name: "SelectFieldExample",
  inheritAttrs: false,
  props: {
    select: Object as PropType<Record<string, unknown>>,
  },
  setup(props, { attrs }) {
    return () =>
      h("form", { "aria-label": "Order" }, [
        h(FieldRoot, attrs, () => [
          h(FieldLabel, null, () => "Fruit"),
          h(SelectRoot, { name: "fruit", items: fruitItems, ...props.select }, () => [
            h(SelectTrigger, null, () => [
              h(SelectValue, { placeholder: "Pick a fruit" }),
              h(SelectIcon),
            ]),
            h(SelectPortal, null, () =>
              h(SelectPositioner, null, () =>
                h(SelectContent, null, () => [
                  Option("apple", "Apple"),
                  Option("cherry", "Cherry"),
                ]),
              ),
            ),
          ]),
          h(FieldDescription, null, () => "Pick the one you like most."),
          h(FieldError, null, () => "Pick a fruit."),
        ]),
      ]);
  },
});

afterEach(() => {
  unmountAll();
  vi.restoreAllMocks();
});

describe("Select inside a field", () => {
  it("is named by the field's label, which points at the trigger", async () => {
    await renderInto(FieldExample);
    const label = getByText("Fruit");
    expect(label).toHaveAttribute("for", trigger().id);
    expect(trigger()).toHaveAccessibleName("Fruit");
    expect(trigger()).toHaveAttribute("aria-labelledby", label.id);
  });

  it("names the listbox with the field's label", async () => {
    const user = userEvent.setup();
    await renderInto(FieldExample);
    await user.click(trigger());
    await settle();
    expect(getByRole("listbox")).toHaveAccessibleName("Fruit");
  });

  it("is described by the field's description and, while invalid, its error", async () => {
    const { wrapper } = await renderInto(FieldExample);
    expect(trigger()).toHaveAccessibleDescription("Pick the one you like most.");
    await wrapper.setProps({ invalid: true });
    await settle();
    expect(trigger()).toHaveAccessibleDescription("Pick the one you like most. Pick a fruit.");
  });

  it("inherits disabled, invalid, required, and readOnly from the field", async () => {
    await renderInto(FieldExample, {
      disabled: true,
      invalid: true,
      required: true,
      readOnly: true,
    });
    expect(trigger()).toBeDisabled();
    expect(trigger()).toHaveAttribute("aria-invalid", "true");
    expect(trigger()).toHaveAttribute("aria-required", "true");
    expect(trigger()).toHaveAttribute("aria-readonly", "true");
    for (const attr of ["data-disabled", "data-invalid", "data-required", "data-readonly"]) {
      expect(trigger()).toHaveAttribute(attr, "");
    }
    expect(hiddenInput()).toBeRequired();
    expect(hiddenInput()).toBeDisabled();
  });

  it("follows a change of the field's flags", async () => {
    const { wrapper } = await renderInto(FieldExample);
    expect(trigger()).toBeEnabled();
    await wrapper.setProps({ disabled: true, required: true });
    await settle();
    expect(trigger()).toBeDisabled();
    expect(trigger()).toHaveAttribute("aria-required", "true");
    expect(hiddenInput()).toBeRequired();
    await wrapper.setProps({ disabled: false, required: false });
    await settle();
    expect(trigger()).toBeEnabled();
    expect(trigger()).not.toHaveAttribute("aria-required");
  });

  it("lets its own props win over the field's", async () => {
    await renderInto(FieldExample, {
      disabled: true,
      invalid: true,
      required: true,
      select: { disabled: false, invalid: false, required: false },
    });
    expect(trigger()).toBeEnabled();
    expect(trigger()).not.toHaveAttribute("aria-invalid");
    expect(trigger()).not.toHaveAttribute("aria-required");
    expect(hiddenInput()).not.toBeRequired();
  });

  it("follows an explicit id on the select: the label points at it", async () => {
    await renderInto(FieldExample, { select: { id: "fruit" } });
    expect(trigger()).toHaveAttribute("id", "fruit");
    await vi.waitFor(() => expect(getByText("Fruit")).toHaveAttribute("for", "fruit"));
    expect(trigger()).toHaveAccessibleName("Fruit");
  });

  it("follows an explicit ids.trigger on the select", async () => {
    await renderInto(FieldExample, { select: { ids: { trigger: "fruit-button" } } });
    expect(trigger()).toHaveAttribute("id", "fruit-button");
    await vi.waitFor(() => expect(getByText("Fruit")).toHaveAttribute("for", "fruit-button"));
  });

  it("focuses the trigger when the label is clicked, without opening the list", async () => {
    // A native select does the same: the label forwards its click to the button, and the select
    // cancels that, so only focus moves.
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { unmount } = await renderInto(FieldExample, { select: { onOpenChange } });
    await user.click(getByText("Fruit"));
    expect(trigger()).toHaveFocus();
    expect(listbox()).toBeNull();
    expect(onOpenChange).not.toHaveBeenCalled();
    unmount();

    // A plain `<label for>` outside any field.
    await renderInto(Example, { onOpenChange });
    await user.click(getByText("Fruit"));
    expect(trigger()).toHaveFocus();
    expect(listbox()).toBeNull();
    expect(onOpenChange).not.toHaveBeenCalled();
    // The trigger itself still opens it.
    await user.click(trigger());
    expect(listbox()).not.toBeNull();
  });

  it("submits the chosen value through the form", async () => {
    const user = userEvent.setup();
    await renderInto(FieldExample);
    await user.click(trigger());
    await user.click(item("Cherry"));
    expect(new FormData(document.querySelector("form")!).getAll("fruit")).toEqual(["cherry"]);
  });

  it("has no axe violations closed and open", async () => {
    const user = userEvent.setup();
    const { container } = await renderInto(FieldExample, { invalid: true });
    await expectNoAxeViolations(container);
    await user.click(trigger());
    await settle();
    await expectNoAxeViolations(document.body);
  });

  it("does not re-render the field's parts when the select opens", async () => {
    const user = userEvent.setup();
    const onRender = vi.fn();
    await renderTree(() =>
      h(FieldRoot, null, () => [
        h(FieldLabel, { onVnodeBeforeUpdate: onRender }, () => "Fruit"),
        h(Example, { label: null, triggerProps: { "aria-label": "Fruit" } }),
      ]),
    );
    await settle();
    onRender.mockClear();
    await user.click(trigger());
    expect(onRender).not.toHaveBeenCalled();
  });

  it("wires the label, the description, and the flags after server rendering and hydration", async () => {
    const props = { invalid: true, required: true, select: { defaultValue: "cherry" } };
    const container = document.createElement("div");
    container.innerHTML = await renderToString(createSSRApp(FieldExample, props));
    document.body.append(container);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const app = createSSRApp(FieldExample, props);
    app.mount(container);
    await nextTick();
    await settle();
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    const label = getByText("Fruit");
    expect(label).toHaveAttribute("for", trigger().id);
    expect(trigger()).toHaveAttribute("aria-labelledby", label.id);
    expect(trigger()).toHaveAccessibleName("Fruit");
    expect(trigger()).toHaveAccessibleDescription("Pick the one you like most. Pick a fruit.");
    expect(trigger()).toHaveAttribute("aria-invalid", "true");
    expect(trigger()).toHaveAttribute("aria-required", "true");
    expect(hiddenInput()).toBeRequired();
    expect(hiddenInput()).toHaveValue("cherry");
    const user = userEvent.setup();
    await user.click(trigger());
    await settle();
    expect(getByRole("listbox")).toHaveAccessibleName("Fruit");
    app.unmount();
  });
});

describe("Select inside a dialog", () => {
  const InDialog = defineComponent({
    props: { onValueChange: Function as PropType<(value: string) => void> },
    setup(props) {
      return () =>
        h(DialogRoot, null, () => [
          h(DialogTrigger, null, () => "Edit"),
          h(DialogPortal, null, () =>
            h(DialogContent, { "aria-label": "Profile" }, () =>
              h(Example, { onValueChange: props.onValueChange }),
            ),
          ),
        ]);
    },
  });

  it("closes the list first on Escape, then the dialog on the next", async () => {
    const user = userEvent.setup();
    await renderInto(InDialog);
    await user.click(getButton("Edit"));
    await user.click(trigger());
    expect(listbox()).not.toBeNull();
    await user.keyboard("{Escape}");
    expect(listbox()).toBeNull();
    expect(getByRole("dialog", { name: "Profile" })).toBeInTheDocument();
    expect(trigger()).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(queryByRole("dialog")).toBeNull();
  });

  it("keeps the list usable although the modal dialog made the page inert", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    await renderInto(InDialog, { onValueChange });
    await user.click(getButton("Edit"));
    await user.click(trigger());
    const content = getByRole("listbox");
    expect(content.closest("[inert]")).toBeNull();
    await user.click(item("Plum"));
    expect(onValueChange).toHaveBeenCalledWith("plum");
    expect(listbox()).toBeNull();
    // The dialog is usable again.
    const dialog = getByRole("dialog", { name: "Profile" });
    expect(dialog.closest("[inert]")).toBeNull();
    expect(trigger().closest("[inert]")).toBeNull();
  });

  it("moves focus into the list and keeps it there inside a modal dialog", async () => {
    const user = userEvent.setup();
    await renderInto(InDialog);
    await user.click(getButton("Edit"));
    await user.click(trigger());
    expect(getByRole("listbox")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(item("Apple")).toHaveFocus();
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(item("Apple")).toHaveFocus();
  });

  it("returns focus to the trigger inside the dialog after a choice", async () => {
    const user = userEvent.setup();
    await renderInto(InDialog);
    await user.click(getButton("Edit"));
    await user.click(trigger());
    await user.click(item("Cherry"));
    expect(trigger()).toHaveFocus();
    expect(getByRole("dialog", { name: "Profile" }).contains(trigger())).toBe(true);
  });
});
