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
import { Example, Option, fruitItems, hiddenInput, input } from "./__fixtures__/example.js";
import {
  ComboboxContent,
  ComboboxControl,
  ComboboxInput,
  ComboboxList,
  ComboboxPortal,
  ComboboxPositioner,
  ComboboxRoot,
  ComboboxTrigger,
} from "./index.js";

const listbox = () => queryByRole("listbox");
const item = (name: string) => getByRole("option", { name });
const part = (slot: string) =>
  document.querySelector<HTMLElement>(`[data-scope="combobox"][data-slot="${slot}"]`)!;

/** A field with a label, a description, and an error around a combobox. Attributes go to the field. */
const FieldExample = defineComponent({
  name: "ComboboxFieldExample",
  inheritAttrs: false,
  props: {
    combobox: Object as PropType<Record<string, unknown>>,
  },
  setup(props, { attrs }) {
    return () =>
      h("form", { "aria-label": "Order" }, [
        h(FieldRoot, attrs, () => [
          h(FieldLabel, null, () => "Fruit"),
          h(ComboboxRoot, { name: "fruit", items: fruitItems, ...props.combobox }, () => [
            h(ComboboxControl, null, () => [
              h(ComboboxInput, { placeholder: "Search fruit" }),
              h(ComboboxTrigger, { "aria-label": "Show options" }),
            ]),
            h(ComboboxPortal, null, () =>
              h(ComboboxPositioner, null, () =>
                h(ComboboxContent, null, () =>
                  h(ComboboxList, null, () => [
                    Option("apple", "Apple"),
                    Option("cherry", "Cherry"),
                  ]),
                ),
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

describe("Combobox inside a field", () => {
  it("is named by the field's label, which points at the input", async () => {
    await renderInto(FieldExample);
    const label = getByText("Fruit");
    expect(label).toHaveAttribute("for", input().id);
    expect(input()).toHaveAccessibleName("Fruit");
  });

  it("names the listbox with the field's label", async () => {
    const user = userEvent.setup();
    await renderInto(FieldExample);
    await user.click(input());
    await settle();
    const label = getByText("Fruit");
    expect(getByRole("listbox", { name: "Fruit" })).toHaveAttribute("aria-labelledby", label.id);
    expect(getByRole("listbox")).toHaveAccessibleName("Fruit");
  });

  it("is described by the field's description and, while invalid, its error", async () => {
    const { wrapper } = await renderInto(FieldExample);
    expect(input()).toHaveAccessibleDescription("Pick the one you like most.");
    await wrapper.setProps({ invalid: true });
    await settle();
    expect(input()).toHaveAccessibleDescription("Pick the one you like most. Pick a fruit.");
  });

  it("inherits disabled, invalid, required, and readOnly from the field", async () => {
    await renderInto(FieldExample, {
      disabled: true,
      invalid: true,
      required: true,
      readOnly: true,
    });
    expect(input()).toBeDisabled();
    expect(input()).toHaveAttribute("aria-invalid", "true");
    expect(input()).toHaveAttribute("aria-required", "true");
    expect(input()).toHaveAttribute("readonly");
    for (const attr of ["data-disabled", "data-invalid", "data-required", "data-readonly"]) {
      expect(input()).toHaveAttribute(attr, "");
      expect(part("control")).toHaveAttribute(attr, "");
    }
    expect(hiddenInput()).toBeRequired();
    expect(hiddenInput()).toBeDisabled();
    expect(part("trigger")).toBeDisabled();
  });

  it("follows a change of the field's flags", async () => {
    const { wrapper } = await renderInto(FieldExample);
    expect(input()).toBeEnabled();
    await wrapper.setProps({ disabled: true, required: true });
    await settle();
    expect(input()).toBeDisabled();
    expect(input()).toHaveAttribute("aria-required", "true");
    expect(hiddenInput()).toBeRequired();
    await wrapper.setProps({ disabled: false, required: false });
    await settle();
    expect(input()).toBeEnabled();
    expect(input()).not.toHaveAttribute("aria-required");
  });

  it("lets its own props win over the field's", async () => {
    await renderInto(FieldExample, {
      disabled: true,
      invalid: true,
      required: true,
      combobox: { disabled: false, invalid: false, required: false },
    });
    expect(input()).toBeEnabled();
    expect(input()).not.toHaveAttribute("aria-invalid");
    expect(input()).not.toHaveAttribute("aria-required");
    expect(hiddenInput()).not.toBeRequired();
  });

  it("follows an explicit id on the combobox: the label points at it", async () => {
    await renderInto(FieldExample, { combobox: { id: "fruit" } });
    expect(input()).toHaveAttribute("id", "fruit");
    await vi.waitFor(() => expect(getByText("Fruit")).toHaveAttribute("for", "fruit"));
    expect(input()).toHaveAccessibleName("Fruit");
  });

  it("follows an explicit ids.input on the combobox", async () => {
    await renderInto(FieldExample, { combobox: { ids: { input: "fruit-text" } } });
    expect(input()).toHaveAttribute("id", "fruit-text");
    await vi.waitFor(() => expect(getByText("Fruit")).toHaveAttribute("for", "fruit-text"));
  });

  it("keeps the ids of the other parts derived from the id of the combobox", async () => {
    const user = userEvent.setup();
    await renderInto(FieldExample, { combobox: { id: "fruit" } });
    await user.click(input());
    expect(input()).toHaveAttribute("aria-controls", "fruit:list");
    expect(part("trigger")).toHaveAttribute("id", "fruit:trigger");
    expect(item("Apple")).toHaveAttribute("id", "fruit:item:apple");
  });

  it("focuses the input when the label is clicked", async () => {
    const user = userEvent.setup();
    const { unmount } = await renderInto(FieldExample);
    await user.click(getByText("Fruit"));
    expect(input()).toHaveFocus();
    unmount();

    await renderInto(Example);
    await user.click(getByText("Fruit"));
    expect(input()).toHaveFocus();
  });

  it("submits the chosen value through the form", async () => {
    const user = userEvent.setup();
    await renderInto(FieldExample);
    await user.click(part("trigger"));
    await user.click(item("Cherry"));
    expect(new FormData(document.querySelector("form")!).getAll("fruit")).toEqual(["cherry"]);
  });

  it("has no axe violations closed and open", async () => {
    const user = userEvent.setup();
    const { container } = await renderInto(FieldExample, { invalid: true });
    await expectNoAxeViolations(container);
    await user.click(input());
    await settle();
    await expectNoAxeViolations(document.body);
  });

  it("does not re-render the field's parts when the combobox opens", async () => {
    const user = userEvent.setup();
    const onRender = vi.fn();
    await renderTree(() =>
      h(FieldRoot, null, () => [
        h(FieldLabel, { onVnodeBeforeUpdate: onRender }, () => "Fruit"),
        h(Example, { label: null, inputProps: { "aria-label": "Fruit" } }),
      ]),
    );
    await settle();
    onRender.mockClear();
    await user.click(input());
    await user.keyboard("pl{ArrowDown}");
    expect(onRender).not.toHaveBeenCalled();
  });

  it("wires the label, the description, and the flags after server rendering and hydration", async () => {
    const props = { invalid: true, required: true, combobox: { defaultValue: ["cherry"] } };
    const container = document.createElement("div");
    container.innerHTML = await renderToString(createSSRApp(FieldExample, props));
    document.body.append(container);
    expect(input()).toHaveValue("Cherry");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const app = createSSRApp(FieldExample, props);
    app.mount(container);
    await nextTick();
    await settle();
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    const label = getByText("Fruit");
    expect(label).toHaveAttribute("for", input().id);
    expect(input()).toHaveAccessibleName("Fruit");
    expect(input()).toHaveAccessibleDescription("Pick the one you like most. Pick a fruit.");
    expect(input()).toHaveAttribute("aria-invalid", "true");
    expect(input()).toHaveAttribute("aria-required", "true");
    expect(input()).toHaveValue("Cherry");
    expect(hiddenInput()).toBeRequired();
    expect(hiddenInput()).toHaveValue("cherry");
    const user = userEvent.setup();
    await user.click(input());
    await settle();
    expect(getByRole("listbox")).toHaveAccessibleName("Fruit");
    app.unmount();
  });
});

describe("Combobox inside a dialog", () => {
  const InDialog = defineComponent({
    props: {
      onValueChange: Function as PropType<(value: string[]) => void>,
      defaultValue: Array as PropType<string[]>,
    },
    setup(props) {
      return () =>
        h(DialogRoot, null, () => [
          h(DialogTrigger, null, () => "Edit"),
          h(DialogPortal, null, () =>
            h(DialogContent, { "aria-label": "Profile" }, () =>
              h(Example, { onValueChange: props.onValueChange, defaultValue: props.defaultValue }),
            ),
          ),
        ]);
    },
  });

  it("closes the list first on Escape, then the dialog on the next", async () => {
    const user = userEvent.setup();
    await renderInto(InDialog);
    await user.click(getButton("Edit"));
    await user.click(input());
    expect(listbox()).not.toBeNull();
    await user.keyboard("{Escape}");
    expect(listbox()).toBeNull();
    expect(getByRole("dialog", { name: "Profile" })).toBeInTheDocument();
    expect(input()).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(queryByRole("dialog")).toBeNull();
  });

  it("closes the dialog with the second Escape when the text typed without a choice is gone", async () => {
    const user = userEvent.setup();
    await renderInto(InDialog);
    await user.click(getButton("Edit"));
    await user.type(input(), "pl");
    await user.keyboard("{Escape}");
    expect(listbox()).toBeNull();
    expect(input()).toHaveValue("");
    expect(getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(queryByRole("dialog")).toBeNull();
  });

  it("clears a selection with the second Escape, and closes the dialog only with the third", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    await renderInto(InDialog, { defaultValue: ["apple"], onValueChange });
    await user.click(getButton("Edit"));
    await user.click(input());
    await user.keyboard("{Escape}");
    expect(listbox()).toBeNull();
    await user.keyboard("{Escape}");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith([]);
    expect(getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(queryByRole("dialog")).toBeNull();
  });

  it("keeps the list usable although the modal dialog made the page inert", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    await renderInto(InDialog, { onValueChange });
    await user.click(getButton("Edit"));
    await user.click(input());
    const list = getByRole("listbox");
    expect(list.closest("[inert]")).toBeNull();
    await user.click(item("Plum"));
    expect(onValueChange).toHaveBeenCalledWith(["plum"]);
    expect(listbox()).toBeNull();
    // The dialog is usable again.
    const dialog = getByRole("dialog", { name: "Profile" });
    expect(dialog.closest("[inert]")).toBeNull();
    expect(input().closest("[inert]")).toBeNull();
  });

  it("keeps focus in the input while the user types and moves the highlight inside a modal dialog", async () => {
    const user = userEvent.setup();
    await renderInto(InDialog);
    await user.click(getButton("Edit"));
    await user.type(input(), "c");
    expect(input()).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(input()).toHaveAttribute("aria-activedescendant", item("Cranberry").id);
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(input()).toHaveFocus();
    expect(listbox()).not.toBeNull();
  });

  it("keeps focus in the input inside the dialog after a choice", async () => {
    const user = userEvent.setup();
    await renderInto(InDialog);
    await user.click(getButton("Edit"));
    await user.click(part("trigger"));
    await user.click(item("Cherry"));
    expect(input()).toHaveFocus();
    expect(getByRole("dialog", { name: "Profile" }).contains(input())).toBe(true);
  });
});
