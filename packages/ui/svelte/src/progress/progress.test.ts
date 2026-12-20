import { expectNoAxeViolations } from "@kimak/test-utils";
import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import A11yFixture from "./__fixtures__/progress-a11y.svelte";
import LabelFixture from "./__fixtures__/progress-label.svelte";
import { Progress, progressAttrs, progressSizes } from "./index.js";

const variable = (element: HTMLElement) => element.style.getPropertyValue("--kimak-progress-value");

describe("Progress", () => {
  it("renders a progressbar div with the root anatomy and the indicator inside", () => {
    render(Progress, { value: 42, "aria-label": "Upload" });
    const bar = screen.getByRole("progressbar", { name: "Upload" });
    expect(bar.tagName).toBe("DIV");
    expect(bar).toHaveAttribute("data-scope", "progress");
    expect(bar).toHaveAttribute("data-slot", "root");
    expect(bar.children).toHaveLength(1);
    const indicator = bar.firstElementChild as HTMLElement;
    expect(indicator.tagName).toBe("DIV");
    expect(indicator).toHaveAttribute("data-scope", "progress");
    expect(indicator).toHaveAttribute("data-slot", "indicator");
    expect(indicator).toBeEmptyDOMElement();
  });

  it("writes the value, the state, and the variable while loading", () => {
    render(Progress, { value: 42, "aria-label": "Upload" });
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
    expect(bar).toHaveAttribute("aria-valuenow", "42");
    expect(bar).toHaveAttribute("data-state", "loading");
    expect(bar).toHaveAttribute("data-value", "42");
    expect(bar).toHaveAttribute("data-max", "100");
    expect(variable(bar)).toBe("42%");
  });

  it("is complete at max", () => {
    render(Progress, { value: 100, "aria-label": "Upload" });
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("data-state", "complete");
    expect(bar).toHaveAttribute("aria-valuenow", "100");
    expect(variable(bar)).toBe("100%");
  });

  it.each([
    ["without a value", {}],
    ["with null", { value: null }],
  ])("is indeterminate %s", (_name, props) => {
    render(Progress, { ...props, "aria-label": "Loading" });
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("data-state", "indeterminate");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
    expect(bar).not.toHaveAttribute("aria-valuenow");
    expect(bar).not.toHaveAttribute("data-value");
    expect(variable(bar)).toBe("");
  });

  it("clamps a value outside the range", async () => {
    const { rerender } = render(Progress, { value: 250, "aria-label": "Upload" });
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
    await rerender({ value: -4 });
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("aria-valuenow", "0");
    expect(bar).toHaveAttribute("data-state", "loading");
    expect(variable(bar)).toBe("0%");
  });

  it("measures the value against max", () => {
    render(Progress, { value: 3, max: 4, "aria-label": "Steps" });
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("aria-valuemax", "4");
    expect(bar).toHaveAttribute("aria-valuenow", "3");
    expect(bar).toHaveAttribute("data-max", "4");
    expect(variable(bar)).toBe("75%");
  });

  it("falls back to indeterminate on invalid input", async () => {
    const { rerender } = render(Progress, { value: 5, max: 0, "aria-label": "Upload" });
    expect(screen.getByRole("progressbar")).toHaveAttribute("data-state", "indeterminate");
    await rerender({ value: Number.NaN, max: undefined });
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("data-state", "indeterminate");
    expect(bar).not.toHaveAttribute("aria-valuenow");
  });

  it("follows a value that changes", async () => {
    const { rerender } = render(Progress, { value: null, "aria-label": "Upload" });
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("data-state", "indeterminate");
    await rerender({ value: 60 });
    expect(bar).toHaveAttribute("data-state", "loading");
    expect(variable(bar)).toBe("60%");
    await rerender({ value: null });
    expect(bar).toHaveAttribute("data-state", "indeterminate");
    expect(variable(bar)).toBe("");
  });

  it.each(progressSizes)("writes the %s size as data-size", (size) => {
    render(Progress, { value: 1, size, "aria-label": "Upload" });
    expect(screen.getByRole("progressbar")).toHaveAttribute("data-size", size);
  });

  it("writes no data-size when size is omitted", () => {
    render(Progress, { value: 1, "aria-label": "Upload" });
    expect(screen.getByRole("progressbar")).not.toHaveAttribute("data-size");
  });

  it("forwards host attributes and class, and keeps aria-valuetext for the consumer", () => {
    render(Progress, {
      value: 2,
      max: 5,
      "aria-label": "Upload",
      "aria-valuetext": "Step 2 of 5",
      id: "steps",
      title: "Steps",
      class: "my-4",
      style: "width: 10rem",
    });
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("id", "steps");
    expect(bar).toHaveAttribute("title", "Steps");
    expect(bar).toHaveClass("my-4");
    expect(bar).toHaveAttribute("aria-valuetext", "Step 2 of 5");
    // A consumer `style` string extends the variable instead of replacing it.
    expect(bar.style.width).toBe("10rem");
    expect(variable(bar)).toBe("40%");
  });

  it("keeps the variable when the consumer style and the value change", async () => {
    const { rerender } = render(Progress, {
      value: 25,
      "aria-label": "Upload",
      style: "width: 10rem",
    });
    const bar = screen.getByRole("progressbar");
    await rerender({ value: 50, style: "height: 1rem" });
    expect(variable(bar)).toBe("50%");
    expect(bar.style.height).toBe("1rem");
    expect(bar.style.width).toBe("");
  });

  it("names the bar with aria-labelledby", () => {
    render(LabelFixture);
    expect(screen.getByRole("progressbar", { name: "Syncing" })).toBeInTheDocument();
  });

  it("lets a consumer attribute win", () => {
    render(Progress, {
      value: 10,
      "aria-label": "Upload",
      "data-state": "custom",
      "data-size": "sm",
    });
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("data-state", "custom");
    expect(bar).toHaveAttribute("data-size", "sm");
  });

  it("renders as another element and keeps the indicator", () => {
    render(Progress, { value: 10, "aria-label": "Upload", as: "section" });
    const bar = screen.getByRole("progressbar");
    expect(bar.tagName).toBe("SECTION");
    expect(bar).toHaveAttribute("data-scope", "progress");
    expect(bar.firstElementChild).toHaveAttribute("data-slot", "indicator");
  });

  it("has no axe violations with a label", async () => {
    const { container } = render(A11yFixture);
    await expectNoAxeViolations(container);
  });
});

describe("progress helpers", () => {
  it("re-exports the spec attrs helper", () => {
    expect(progressAttrs({ value: 42 })).toMatchObject({
      role: "progressbar",
      "aria-valuenow": 42,
      "data-state": "loading",
      style: { "--kimak-progress-value": "42%" },
    });
  });
});
