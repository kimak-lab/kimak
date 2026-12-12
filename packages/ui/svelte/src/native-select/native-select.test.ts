import { expectNoAxeViolations } from "@kimak/test-utils";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import AttachSelect from "./__fixtures__/attach-select.svelte";
import BoundMultiple from "./__fixtures__/bound-multiple.svelte";
import BoundSelect from "./__fixtures__/bound-select.svelte";
import DataWin from "./__fixtures__/data-win.svelte";
import FieldSelect from "./__fixtures__/field-select.svelte";
import Select from "./__fixtures__/select.svelte";
import { NativeSelect, nativeSelectAttrs, nativeSelectSizes } from "./index.js";

const select = () => screen.getByRole("combobox");

describe("NativeSelect", () => {
  it("renders a native select in a wrapper with a hidden chevron", () => {
    render(Select, { "aria-label": "Country" });
    const root = select().parentElement;
    expect(root?.tagName).toBe("DIV");
    expect(root).toHaveAttribute("data-scope", "native-select");
    expect(root).toHaveAttribute("data-slot", "root");
    expect(root).not.toHaveAttribute("data-size");
    expect(select()).toHaveAttribute("data-slot", "select");
    const icon = root?.querySelector('[data-slot="icon"]');
    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(icon?.textContent).toBe("");
    expect(screen.getAllByRole("option")).toHaveLength(3);
  });

  it.each(nativeSelectSizes)("writes the %s size as data-size on the wrapper", (size) => {
    render(NativeSelect, { "aria-label": "Country", size });
    expect(select().parentElement).toHaveAttribute("data-size", size);
  });

  it("forwards host attributes and class to the select, and rootProps to the wrapper", () => {
    const onNode = vi.fn();
    render(AttachSelect, { onNode });
    expect(onNode).toHaveBeenCalledWith(select());
    expect(select()).toHaveAttribute("name", "country");
    expect(select()).toHaveClass("w-48");
    expect(select().parentElement).toHaveClass("w-full");
    expect(select().parentElement).toHaveAttribute("id", "wrapper");
  });

  it("lets a consumer data-* attribute win", () => {
    render(DataWin);
    expect(select()).toHaveAttribute("data-slot", "custom");
    expect(select().parentElement).toHaveAttribute("data-size", "lg");
  });

  it("stays plain outside a field", () => {
    render(NativeSelect, { "aria-label": "Country", "aria-invalid": true, disabled: true });
    expect(select()).toHaveAttribute("aria-invalid", "true");
    expect(select()).toBeDisabled();
    expect(select()).not.toHaveAttribute("id");
    expect(select()).not.toHaveAttribute("data-invalid");
  });

  it("becomes the field's control inside a Field", () => {
    render(FieldSelect, { invalid: true, required: true });
    expect(screen.getByLabelText("Country")).toBe(select());
    expect(select()).toHaveAttribute("aria-invalid", "true");
    expect(select()).toHaveAttribute("data-invalid", "");
    expect(select()).toBeRequired();
    expect(select()).toHaveAccessibleDescription("Where you live. Pick a country.");
  });

  it("lets its own disabled win over the field's", () => {
    render(FieldSelect, { disabled: true, ownDisabled: false });
    expect(select()).toBeEnabled();
    expect(select()).not.toHaveAttribute("data-disabled");
  });

  it("does not write readonly inside a read-only field", () => {
    render(FieldSelect, { readOnly: true });
    expect(select()).not.toHaveAttribute("readonly");
    expect(select()).toHaveAttribute("data-readonly", "");
  });

  it("updates the value when the user picks an option", async () => {
    const user = userEvent.setup();
    render(BoundSelect);
    expect(select()).toHaveValue("id");
    await user.selectOptions(select(), "jp");
    expect(screen.getByTestId("value")).toHaveTextContent("jp");
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(select()).toHaveValue("nl");
  });

  it("binds several values on a multiple select", async () => {
    const user = userEvent.setup();
    render(BoundMultiple);
    const list = screen.getByRole("listbox");
    expect(
      Array.from((list as HTMLSelectElement).selectedOptions, (option) => option.value),
    ).toEqual(["jp"]);
    await user.selectOptions(list, ["id", "jp"]);
    expect(screen.getByTestId("value")).toHaveTextContent("id,jp");
  });

  it("has no axe violations", async () => {
    const { container } = render(FieldSelect, { invalid: true });
    await expectNoAxeViolations(container);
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
