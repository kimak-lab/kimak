import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  SliderRange as SliderRangePart,
  SliderRoot as SliderRootPart,
  SliderThumb as SliderThumbPart,
  SliderTrack as SliderTrackPart,
} from "@kimak/headless-react/slider";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { Field, FieldDescription, FieldLabel } from "../field/index.js";
import { Slider, SliderRange, SliderRoot, SliderThumb, SliderTrack } from "./index.js";

const part = (slot: string) => document.querySelector(`[data-scope="slider"][data-slot="${slot}"]`);
const thumbs = () => screen.getAllByRole("slider");
const hiddenInputs = () =>
  document.querySelectorAll<HTMLInputElement>('[data-scope="slider"][data-slot="hiddenInput"]');

describe("Slider sugar", () => {
  it("exposes the headless parts as flat exports and static members", () => {
    expect(Slider.Root).toBe(SliderRootPart);
    expect(Slider.Track).toBe(SliderTrackPart);
    expect(Slider.Range).toBe(SliderRangePart);
    expect(Slider.Thumb).toBe(SliderThumbPart);
    expect(SliderRoot).toBe(SliderRootPart);
    expect(SliderTrack).toBe(SliderTrackPart);
    expect(SliderRange).toBe(SliderRangePart);
    expect(SliderThumb).toBe(SliderThumbPart);
  });

  it("renders the whole tree with one thumb from defaultValue", async () => {
    const user = userEvent.setup();
    render(<Slider aria-label="Volume" name="volume" defaultValue={[50]} />);
    expect(part("root")?.contains(part("track"))).toBe(true);
    expect(part("track")?.contains(part("range"))).toBe(true);
    expect(part("root")?.contains(part("thumb"))).toBe(true);
    expect(thumbs()).toHaveLength(1);
    expect(hiddenInputs()).toHaveLength(1);
    act(() => thumbs()[0]?.focus());
    await user.keyboard("{ArrowRight}");
    expect(thumbs()[0]).toHaveAttribute("aria-valuenow", "51");
    expect(hiddenInputs()[0]?.value).toBe("51");
  });

  it("renders one thumb per value", () => {
    render(<Slider defaultValue={[10, 50, 90]} />);
    expect(thumbs().map((thumb) => thumb.getAttribute("aria-valuenow"))).toEqual([
      "10",
      "50",
      "90",
    ]);
    expect(thumbs().map((thumb) => thumb.getAttribute("data-index"))).toEqual(["0", "1", "2"]);
  });

  it("renders one thumb at min without a value", () => {
    render(<Slider aria-label="Volume" min={20} />);
    expect(screen.getByRole("slider", { name: "Volume" })).toHaveAttribute("aria-valuenow", "20");
  });

  it("follows the number of controlled values", () => {
    const { rerender } = render(<Slider value={[40]} onValueChange={() => {}} />);
    expect(thumbs()).toHaveLength(1);
    rerender(<Slider value={[40, 60]} onValueChange={() => {}} />);
    expect(thumbs()).toHaveLength(2);
    expect(hiddenInputs()).toHaveLength(2);
  });

  it("names every thumb with aria-label instead of the root", () => {
    render(<Slider aria-label="Volume" defaultValue={[50]} />);
    expect(screen.getByRole("slider", { name: "Volume" })).toBeInTheDocument();
    expect(part("root")).not.toHaveAttribute("aria-label");
  });

  it("gives each thumb its own props through a thumbProps function", () => {
    render(
      <Slider
        defaultValue={[20, 80]}
        thumbProps={(index) => ({
          "aria-label": index === 0 ? "Minimum price" : "Maximum price",
          className: `thumb-${index}`,
        })}
      />,
    );
    expect(screen.getByRole("slider", { name: "Minimum price" })).toHaveClass("thumb-0");
    expect(screen.getByRole("slider", { name: "Maximum price" })).toHaveClass("thumb-1");
  });

  it("forwards host attributes to the root and part props to the track, range, and thumbs", () => {
    const ref = vi.fn();
    render(
      <Slider
        aria-label="Volume"
        ref={ref}
        className="slider"
        data-testid="root"
        defaultValue={[50]}
        trackProps={{ className: "track" }}
        rangeProps={{ className: "range" }}
        thumbProps={{ className: "thumb" }}
      />,
    );
    expect(screen.getByTestId("root")).toBe(part("root"));
    expect(part("root")).toHaveClass("slider");
    expect(ref).toHaveBeenCalledWith(part("root"));
    expect(part("track")).toHaveClass("track");
    expect(part("range")).toHaveClass("range");
    expect(part("thumb")).toHaveClass("thumb");
  });

  it("writes no look attributes: the recipe styles the anatomy and the machine state", () => {
    render(<Slider aria-label="Volume" defaultValue={[50]} orientation="vertical" />);
    expect(part("root")).toHaveAttribute("data-orientation", "vertical");
    expect(part("root")).not.toHaveAttribute("data-size");
    expect(part("root")).not.toHaveAttribute("data-variant");
  });

  it("joins a Field", () => {
    render(
      <Field invalid>
        <FieldLabel>Price</FieldLabel>
        <Slider name="price" defaultValue={[20, 80]} />
        <FieldDescription>Per night.</FieldDescription>
      </Field>,
    );
    const named = screen.getAllByRole("slider", { name: "Price" });
    expect(named).toHaveLength(2);
    for (const thumb of named) {
      expect(thumb).toHaveAttribute("aria-invalid", "true");
      expect(thumb).toHaveAccessibleDescription("Per night.");
    }
  });

  it("has no axe violations in a field", async () => {
    const { container } = render(
      <Field>
        <FieldLabel>Volume</FieldLabel>
        <Slider name="volume" defaultValue={[50]} />
      </Field>,
    );
    await expectNoAxeViolations(container);
  });
});
