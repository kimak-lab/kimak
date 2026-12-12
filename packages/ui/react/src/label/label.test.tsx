import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Label, labelAttrs } from "./index.js";

describe("Label", () => {
  it("renders a native label with the label anatomy", () => {
    render(
      <>
        <Label htmlFor="newsletter" className="caption">
          Subscribe
        </Label>
        <input id="newsletter" type="checkbox" />
      </>,
    );
    const label = screen.getByText("Subscribe");
    expect(label.tagName).toBe("LABEL");
    expect(label).toHaveAttribute("data-scope", "label");
    expect(label).toHaveAttribute("data-slot", "root");
    expect(label).toHaveClass("caption");
    expect(screen.getByLabelText("Subscribe")).toHaveAttribute("id", "newsletter");
  });

  it("composes onto another element with render", () => {
    render(<Label render={<span />}>Caption</Label>);
    const caption = screen.getByText("Caption");
    expect(caption.tagName).toBe("SPAN");
    expect(caption).toHaveAttribute("data-scope", "label");
  });
});

describe("labelAttrs", () => {
  it("emits anatomy selectors", () => {
    expect(labelAttrs()).toEqual({ "data-scope": "label", "data-slot": "root" });
  });
});
