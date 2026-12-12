import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import LabelFixture from "./__fixtures__/label.svelte";
import { Label, labelAttrs } from "./index.js";

describe("Label", () => {
  it("renders a native label with the label anatomy", () => {
    render(LabelFixture);
    const label = screen.getByText("Subscribe");
    expect(label.tagName).toBe("LABEL");
    expect(label).toHaveAttribute("data-scope", "label");
    expect(label).toHaveAttribute("data-slot", "root");
    expect(label).toHaveClass("caption");
    expect(screen.getByLabelText("Subscribe")).toHaveAttribute("id", "newsletter");
  });

  it("composes onto another element with as", () => {
    render(Label, { as: "span", "data-testid": "caption" });
    const caption = screen.getByTestId("caption");
    expect(caption.tagName).toBe("SPAN");
    expect(caption).toHaveAttribute("data-scope", "label");
  });
});

describe("labelAttrs", () => {
  it("emits anatomy selectors", () => {
    expect(labelAttrs()).toEqual({ "data-scope": "label", "data-slot": "root" });
  });
});
