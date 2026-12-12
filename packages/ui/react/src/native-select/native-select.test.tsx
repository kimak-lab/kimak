import { expectNoAxeViolations } from "@kimak/test-utils";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { describe, expect, it } from "vitest";
import { Field, FieldDescription, FieldError, FieldLabel } from "../field/index.js";
import { NativeSelect, nativeSelectAttrs, nativeSelectSizes } from "./index.js";

const select = () => screen.getByRole("combobox");

function Options() {
  return (
    <>
      <option value="id">Indonesia</option>
      <option value="jp">Japan</option>
      <optgroup label="Europe">
        <option value="nl">Netherlands</option>
      </optgroup>
    </>
  );
}

describe("NativeSelect", () => {
  it("renders a native select in a wrapper with a hidden chevron", () => {
    const { container } = render(
      <NativeSelect aria-label="Country">
        <Options />
      </NativeSelect>,
    );
    const root = container.firstElementChild;
    expect(root?.tagName).toBe("DIV");
    expect(root).toHaveAttribute("data-scope", "native-select");
    expect(root).toHaveAttribute("data-slot", "root");
    expect(root).not.toHaveAttribute("data-size");
    expect(select()).toHaveAttribute("data-slot", "select");
    expect(select().parentElement).toBe(root);
    const icon = root?.querySelector('[data-slot="icon"]');
    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(icon).toBeEmptyDOMElement();
    expect(screen.getAllByRole("option")).toHaveLength(3);
  });

  it.each(nativeSelectSizes)("writes the %s size as data-size on the wrapper", (size) => {
    render(<NativeSelect aria-label="Country" size={size} />);
    expect(select().parentElement).toHaveAttribute("data-size", size);
  });

  it("forwards host attributes and class to the select, and rootProps to the wrapper", () => {
    const ref = createRef<HTMLSelectElement>();
    render(
      <NativeSelect
        ref={ref}
        aria-label="Country"
        name="country"
        className="w-48"
        rootProps={{ className: "w-full", id: "wrapper" }}
      >
        <Options />
      </NativeSelect>,
    );
    expect(ref.current).toBe(select());
    expect(select()).toHaveAttribute("name", "country");
    expect(select()).toHaveClass("w-48");
    expect(select().parentElement).toHaveClass("w-full");
    expect(select().parentElement).toHaveAttribute("id", "wrapper");
  });

  it("lets a consumer data-* attribute win", () => {
    render(
      <NativeSelect
        aria-label="Country"
        size="sm"
        data-slot="custom"
        rootProps={{ "data-size": "lg" } as object}
      />,
    );
    expect(select()).toHaveAttribute("data-slot", "custom");
    expect(select().parentElement).toHaveAttribute("data-size", "lg");
  });

  it("stays plain outside a field", () => {
    render(<NativeSelect aria-label="Country" aria-invalid disabled />);
    expect(select()).toHaveAttribute("aria-invalid", "true");
    expect(select()).toBeDisabled();
    expect(select()).not.toHaveAttribute("id");
    expect(select()).not.toHaveAttribute("data-invalid");
  });

  it("becomes the field's control inside a Field", () => {
    render(
      <Field invalid required>
        <FieldLabel>Country</FieldLabel>
        <NativeSelect>
          <Options />
        </NativeSelect>
        <FieldDescription>Where you live.</FieldDescription>
        <FieldError>Pick a country.</FieldError>
      </Field>,
    );
    expect(screen.getByLabelText("Country")).toBe(select());
    expect(select()).toHaveAttribute("aria-invalid", "true");
    expect(select()).toHaveAttribute("data-invalid", "");
    expect(select()).toBeRequired();
    expect(select()).toHaveAccessibleDescription("Where you live. Pick a country.");
  });

  it("lets its own disabled win over the field's", () => {
    render(
      <Field disabled>
        <FieldLabel>Country</FieldLabel>
        <NativeSelect disabled={false} />
      </Field>,
    );
    expect(select()).toBeEnabled();
    expect(select()).not.toHaveAttribute("data-disabled");
  });

  it("does not write readonly inside a read-only field", () => {
    render(
      <Field readOnly>
        <FieldLabel>Country</FieldLabel>
        <NativeSelect />
      </Field>,
    );
    expect(select()).not.toHaveAttribute("readonly");
    expect(select()).toHaveAttribute("data-readonly", "");
  });

  it("updates the value when the user picks an option", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [country, setCountry] = useState("id");
      return (
        <>
          <NativeSelect
            aria-label="Country"
            value={country}
            onChange={(event) => setCountry(event.target.value)}
          >
            <Options />
          </NativeSelect>
          <output data-testid="value">{country}</output>
          <button type="button" onClick={() => setCountry("nl")}>
            Reset
          </button>
        </>
      );
    }
    render(<Controlled />);
    expect(select()).toHaveValue("id");
    await user.selectOptions(select(), "jp");
    expect(screen.getByTestId("value")).toHaveTextContent("jp");
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(select()).toHaveValue("nl");
  });

  it("binds several values on a multiple select", async () => {
    const user = userEvent.setup();
    function Multiple() {
      const [countries, setCountries] = useState(["jp"]);
      return (
        <>
          <NativeSelect
            aria-label="Countries"
            multiple
            value={countries}
            onChange={(event) =>
              setCountries(Array.from(event.target.selectedOptions, (option) => option.value))
            }
          >
            <Options />
          </NativeSelect>
          <output data-testid="value">{countries.join(",")}</output>
        </>
      );
    }
    render(<Multiple />);
    const list = screen.getByRole("listbox");
    expect(
      Array.from((list as HTMLSelectElement).selectedOptions, (option) => option.value),
    ).toEqual(["jp"]);
    await user.selectOptions(list, ["id", "jp"]);
    expect(screen.getByTestId("value")).toHaveTextContent("id,jp");
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <Field invalid>
        <FieldLabel>Country</FieldLabel>
        <NativeSelect>
          <Options />
        </NativeSelect>
        <FieldError>Pick a country.</FieldError>
      </Field>,
    );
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
