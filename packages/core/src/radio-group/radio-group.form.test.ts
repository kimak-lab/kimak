// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { getRadioGroupHiddenInputs, submitFormImplicitly } from "./radio-group.form.js";

function form(html: string) {
  const element = document.createElement("form");
  element.innerHTML = html;
  document.body.append(element);
  const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
  element.addEventListener("submit", onSubmit);
  return { element, onSubmit };
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("submitFormImplicitly", () => {
  it("clicks the first submit button", () => {
    const { element, onSubmit } = form(
      '<button type="button">Other</button><button>Save</button><input type="submit" value="Go">',
    );
    const onClick = vi.fn();
    element.querySelector("button:not([type])")!.addEventListener("click", onClick);
    submitFormImplicitly(element);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0]?.[0].submitter?.textContent).toBe("Save");
  });

  it("does nothing when the first submit button is disabled", () => {
    const { element, onSubmit } = form("<button disabled>Save</button><button>Other</button>");
    submitFormImplicitly(element);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits a form without a submit button that has at most one text field", () => {
    const { element, onSubmit } = form('<input name="email" type="email"><input type="radio">');
    submitFormImplicitly(element);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("does not submit a form without a submit button that has two text fields", () => {
    const { element, onSubmit } = form('<input name="first"><input name="last" type="text">');
    submitFormImplicitly(element);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("validates before submitting", () => {
    const { element, onSubmit } = form('<input type="radio" name="plan" required>');
    submitFormImplicitly(element);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("does nothing without a form", () => {
    expect(() => submitFormImplicitly(null)).not.toThrow();
  });
});

describe("getRadioGroupHiddenInputs", () => {
  it("lists the mounted hidden inputs by item value", () => {
    const input = document.createElement("input");
    expect(
      getRadioGroupHiddenInputs({
        root: document.createElement("div"),
        "item:pro": document.createElement("button"),
        "hiddenInput:pro": input,
        "hiddenInput:free": null,
      }),
    ).toEqual([["pro", input]]);
  });
});
