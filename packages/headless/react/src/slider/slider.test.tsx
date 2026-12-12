import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Profiler, useState, type ChangeEvent } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sliderSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { DirectionProvider } from "../direction.js";
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "../field/index.js";
import {
  Slider,
  SliderRange,
  SliderRoot,
  SliderThumb,
  SliderTrack,
  useSlider,
  type SliderRootProps,
} from "./index.js";

const LABELS = ["Minimum", "Maximum", "Third"];

/** A slider with one labelled thumb per entry of `defaultValue` (or `value`). */
function Example(props: Omit<SliderRootProps, "children">) {
  const count = (props.value ?? props.defaultValue ?? [0]).length;
  return (
    <SliderRoot {...props}>
      <SliderTrack>
        <SliderRange />
      </SliderTrack>
      {Array.from({ length: count }, (_, index) => (
        <SliderThumb
          key={index}
          index={index}
          aria-label={count === 1 ? "Volume" : LABELS[index]}
        />
      ))}
    </SliderRoot>
  );
}

/** A form that records what it would submit. */
function FormExample(props: Omit<SliderRootProps, "children">) {
  return (
    <form aria-label="Settings">
      <Example name="volume" {...props} />
      <button type="reset">Reset</button>
    </form>
  );
}

const root = () => document.querySelector<HTMLElement>('[data-scope="slider"][data-slot="root"]')!;
const track = () =>
  document.querySelector<HTMLElement>('[data-scope="slider"][data-slot="track"]')!;
const range = () =>
  document.querySelector<HTMLElement>('[data-scope="slider"][data-slot="range"]')!;
const thumbs = () => screen.getAllByRole("slider");
const thumb = (index = 0) => thumbs()[index]!;
const hiddenInputs = () => [
  ...document.querySelectorAll<HTMLInputElement>('[data-scope="slider"][data-slot="hiddenInput"]'),
];
const values = () => thumbs().map((element) => Number(element.getAttribute("aria-valuenow")));
const form = () => screen.getByRole("form") as HTMLFormElement;

/** Gives the track a 100px box at x = 0 (and y = 0 to 100 when vertical), so px equal percent. */
function stubTrack(rect = new DOMRect(0, 0, 100, 100)) {
  track().getBoundingClientRect = () => rect;
}

/** Presses the pointer at `from` on `target`, moves it through `to`, and releases it there. */
function drag(
  target: Element,
  from: number,
  to: number[],
  axis: "clientX" | "clientY" = "clientX",
) {
  fireEvent.pointerDown(target, { pointerId: 1, button: 0, [axis]: from });
  for (const point of to) fireEvent.pointerMove(document, { pointerId: 1, [axis]: point });
  fireEvent.pointerUp(document, { pointerId: 1, [axis]: to.at(-1) ?? from });
}

/** What each spec keyboard row does to a thumb at 50 (step 1, largeStep 10), keyed by key. */
const keyboardOutcome: Record<string, number> = {
  "Arrow Right": 51,
  "Arrow Left": 49,
  "Arrow Up": 51,
  "Arrow Down": 49,
  "Shift + Arrow Right": 60,
  "Shift + Arrow Left": 40,
  "Shift + Arrow Up": 60,
  "Shift + Arrow Down": 40,
  "Page Up": 60,
  "Page Down": 40,
  Home: 0,
  End: 100,
};

beforeEach(() => {
  // Moves are batched per animation frame; run each frame at once so a test reads the result.
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
    callback(performance.now());
    return 0;
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Slider", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Slider).toEqual({
      Root: SliderRoot,
      Track: SliderTrack,
      Range: SliderRange,
      Thumb: SliderThumb,
    });
  });

  it("throws when a part is used outside its root", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<SliderThumb />)).toThrow(
      "[kimak] Slider parts must be wrapped in SliderRoot",
    );
  });

  it("renders the root, the track, the range, the thumbs, and the hidden inputs with the slider anatomy", () => {
    render(<Example defaultValue={[20, 80]} />);
    const parts = document.querySelectorAll('[data-scope="slider"]');
    expect([...parts].map((part) => [part.tagName, part.getAttribute("data-slot")])).toEqual([
      ["DIV", "root"],
      ["DIV", "track"],
      ["DIV", "range"],
      ["SPAN", "thumb"],
      ["SPAN", "thumb"],
      ["INPUT", "hiddenInput"],
      ["INPUT", "hiddenInput"],
    ]);
  });

  it("renders one hidden range input per value inside the root, after the parts", () => {
    render(<Example defaultValue={[20, 80]} />);
    expect(hiddenInputs()).toHaveLength(2);
    for (const input of hiddenInputs()) {
      expect(input.parentElement).toBe(root());
      expect(input).toHaveAttribute("type", "range");
      expect(input).toHaveAttribute("aria-hidden", "true");
      expect(input).toHaveAttribute("tabindex", "-1");
      expect(input).not.toHaveAttribute("id");
    }
    expect(hiddenInputs().map((input) => input.value)).toEqual(["20", "80"]);
  });

  it.each(sliderSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    const onValueCommit = vi.fn();
    render(<Example defaultValue={[50]} onValueCommit={onValueCommit} />);
    act(() => thumb().focus());
    await press(user, binding);
    expect(values()).toEqual([keyboardOutcome[binding.key]]);
    expect(onValueCommit).toHaveBeenCalledTimes(1);
  });

  it("names each thumb with aria-label and wires the value attributes", () => {
    render(<Example defaultValue={[20, 80]} min={10} max={90} id="price" />);
    const minimum = screen.getByRole("slider", { name: "Minimum" });
    expect(minimum).toHaveAttribute("id", "price:thumb:0");
    expect(minimum).toHaveAttribute("tabindex", "0");
    expect(minimum).toHaveAttribute("aria-valuenow", "20");
    expect(minimum).toHaveAttribute("aria-valuemin", "10");
    expect(minimum).toHaveAttribute("aria-valuemax", "90");
    expect(minimum).toHaveAttribute("aria-orientation", "horizontal");
    expect(minimum).toHaveAttribute("data-index", "0");
    expect(screen.getByRole("slider", { name: "Maximum" })).toHaveAttribute("aria-valuenow", "80");
    expect(root()).toHaveAttribute("id", "price");
    expect(root()).toHaveAttribute("data-orientation", "horizontal");
  });

  it("writes aria-valuetext from getAriaValueText", () => {
    render(<Example defaultValue={[20, 80]} getAriaValueText={(value) => `$${value}`} />);
    expect(thumb(0)).toHaveAttribute("aria-valuetext", "$20");
    expect(thumb(1)).toHaveAttribute("aria-valuetext", "$80");
  });

  it("places the thumbs and the range with inline styles from the value", () => {
    render(<Example defaultValue={[20, 70]} />);
    expect(thumb(0).style.position).toBe("absolute");
    expect(thumb(0).style.getPropertyValue("inset-inline-start")).toBe("20%");
    expect(thumb(1).style.getPropertyValue("inset-inline-start")).toBe("70%");
    expect(range().style.getPropertyValue("inset-inline-start")).toBe("20%");
    expect(range().style.getPropertyValue("inset-inline-end")).toBe("30%");
  });

  it("renders positions and hidden input values on the server, without measuring anything", () => {
    const html = renderToString(<Example defaultValue={[20, 70]} name="price" />);
    expect(html).toContain("inset-inline-start:20%");
    expect(html).toContain("inset-inline-start:70%");
    expect(html).toContain("inset-inline-end:30%");
    expect(html).toContain('aria-valuenow="70"');
    expect(html).toContain('name="price[]"');
    expect(html).toContain('value="20"');
  });

  it("renders nothing for a thumb whose index has no value", () => {
    render(
      <SliderRoot defaultValue={[50]}>
        <SliderThumb aria-label="Volume" />
        <SliderThumb index={1} aria-label="Missing" />
      </SliderRoot>,
    );
    expect(thumbs()).toHaveLength(1);
  });

  describe("pointer", () => {
    it("moves the closest thumb to a pressed point on the track and drags it", () => {
      const onValueChange = vi.fn();
      render(<Example defaultValue={[20, 80]} onValueChange={onValueChange} />);
      stubTrack();
      fireEvent.pointerDown(track(), { pointerId: 1, button: 0, clientX: 60 });
      expect(values()).toEqual([20, 60]);
      expect(root()).toHaveAttribute("data-dragging", "");
      expect(thumb(1)).toHaveAttribute("data-dragging", "");
      fireEvent.pointerMove(document, { pointerId: 1, clientX: 90 });
      expect(values()).toEqual([20, 90]);
      fireEvent.pointerUp(document, { pointerId: 1, clientX: 90 });
      expect(root()).not.toHaveAttribute("data-dragging");
      expect(onValueChange).toHaveBeenLastCalledWith([20, 90]);
    });

    it("focuses the pressed thumb", () => {
      render(<Example defaultValue={[20, 80]} />);
      stubTrack();
      drag(track(), 30, []);
      expect(thumb(0)).toHaveFocus();
      drag(thumb(1), 80, [85]);
      expect(thumb(1)).toHaveFocus();
    });

    it("commits once when the pointer is released", () => {
      const onValueCommit = vi.fn();
      render(<Example defaultValue={[20]} onValueCommit={onValueCommit} />);
      stubTrack();
      drag(thumb(), 20, [30, 40, 45]);
      expect(onValueCommit.mock.calls).toEqual([[[45]]]);
    });

    it("prevents the default of the press, so the page neither selects text nor scrolls", () => {
      render(<Example defaultValue={[20]} />);
      stubTrack();
      const event = new PointerEvent("pointerdown", {
        pointerId: 1,
        clientX: 40,
        bubbles: true,
        cancelable: true,
      });
      act(() => {
        track().dispatchEvent(event);
      });
      expect(event.defaultPrevented).toBe(true);
      expect(root().style.touchAction).toBe("none");
      fireEvent.pointerUp(document, { pointerId: 1 });
    });

    it("keeps thumbs from crossing", () => {
      render(<Example defaultValue={[20, 50]} />);
      stubTrack();
      drag(thumb(0), 20, [90]);
      expect(values()).toEqual([50, 50]);
    });

    it("keeps minStepsBetweenThumbs steps between the thumbs", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue={[20, 50]} minStepsBetweenThumbs={5} />);
      stubTrack();
      drag(thumb(0), 20, [90]);
      expect(values()).toEqual([45, 50]);
      act(() => thumb(1).focus());
      await user.keyboard("{Home}");
      expect(values()).toEqual([45, 50]);
    });
  });

  describe("direction and orientation", () => {
    it("measures from the right and mirrors the arrow keys in rtl", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue={[50]} dir="rtl" />);
      expect(root()).toHaveAttribute("dir", "rtl");
      stubTrack();
      drag(track(), 30, []);
      expect(values()).toEqual([70]);
      await user.keyboard("{ArrowRight}");
      expect(values()).toEqual([69]);
      await user.keyboard("{ArrowLeft}{ArrowLeft}");
      expect(values()).toEqual([71]);
    });

    it("takes dir from a DirectionProvider", async () => {
      const user = userEvent.setup();
      render(
        <DirectionProvider dir="rtl">
          <Example defaultValue={[50]} />
        </DirectionProvider>,
      );
      expect(root()).toHaveAttribute("dir", "rtl");
      act(() => thumb().focus());
      await user.keyboard("{ArrowLeft}");
      expect(values()).toEqual([51]);
    });

    it("measures a vertical slider from the bottom and does not mirror its arrow keys", async () => {
      const user = userEvent.setup();
      render(<Example defaultValue={[50]} orientation="vertical" dir="rtl" />);
      expect(thumb()).toHaveAttribute("aria-orientation", "vertical");
      expect(track()).toHaveAttribute("data-orientation", "vertical");
      expect(thumb().style.getPropertyValue("inset-block-end")).toBe("50%");
      stubTrack();
      drag(track(), 30, [], "clientY");
      expect(values()).toEqual([70]);
      await user.keyboard("{ArrowRight}{ArrowUp}");
      expect(values()).toEqual([72]);
    });
  });

  describe("value", () => {
    it("changes uncontrolled from defaultValue and reports onValueChange", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example defaultValue={[20, 80]} onValueChange={onValueChange} />);
      act(() => thumb(1).focus());
      await user.keyboard("{ArrowLeft}");
      expect(values()).toEqual([20, 79]);
      expect(onValueChange).toHaveBeenCalledWith([20, 79]);
    });

    it("follows the controlled value", async () => {
      const user = userEvent.setup();
      function Controlled() {
        const [value, setValue] = useState([30]);
        return (
          <>
            <Example value={value} onValueChange={setValue} />
            <output>{value.join(",")}</output>
          </>
        );
      }
      render(<Controlled />);
      act(() => thumb().focus());
      await user.keyboard("{PageUp}");
      expect(values()).toEqual([40]);
      expect(screen.getByRole("status")).toHaveTextContent("40");
      stubTrack();
      drag(track(), 75, [80]);
      expect(values()).toEqual([80]);
      expect(screen.getByRole("status")).toHaveTextContent("80");
    });

    it("stays unchanged when the controlled parent keeps its value", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<FormExample value={[30]} onValueChange={onValueChange} />);
      act(() => thumb().focus());
      await user.keyboard("{ArrowRight}");
      expect(onValueChange).toHaveBeenCalledWith([31]);
      expect(values()).toEqual([30]);
      await waitFor(() => expect(hiddenInputs()[0]?.value).toBe("30"));
    });

    it("re-renders useSlider consumers when the value changes", async () => {
      const user = userEvent.setup();
      function Output() {
        return <output>{useSlider().value.join(",")}</output>;
      }
      render(
        <SliderRoot defaultValue={[10, 20]}>
          <SliderThumb aria-label="Minimum" />
          <SliderThumb index={1} aria-label="Maximum" />
          <Output />
        </SliderRoot>,
      );
      act(() => thumb(1).focus());
      await user.keyboard("{ArrowRight}");
      expect(screen.getByRole("status")).toHaveTextContent("10,21");
    });
  });

  describe("form participation", () => {
    it("submits the value under its name", async () => {
      const user = userEvent.setup();
      render(<FormExample defaultValue={[30]} />);
      expect(new FormData(form()).getAll("volume")).toEqual(["30"]);
      act(() => thumb().focus());
      await user.keyboard("{ArrowUp}");
      expect(new FormData(form()).getAll("volume")).toEqual(["31"]);
    });

    it("submits several values as name[]", () => {
      render(<FormExample name="price" defaultValue={[20, 80]} />);
      expect(new FormData(form()).getAll("price[]")).toEqual(["20", "80"]);
      expect(new FormData(form()).has("price")).toBe(false);
    });

    it("joins a form by id through the form prop", () => {
      render(
        <>
          <form id="settings" aria-label="Settings" />
          <Example name="volume" form="settings" defaultValue={[40]} />
        </>,
      );
      expect(new FormData(form()).getAll("volume")).toEqual(["40"]);
    });

    it("restores the initial values when the form resets", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<FormExample defaultValue={[20, 80]} onValueChange={onValueChange} />);
      act(() => thumb(0).focus());
      await user.keyboard("{End}");
      expect(values()).toEqual([80, 80]);
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await waitFor(() => expect(values()).toEqual([20, 80]));
      expect(hiddenInputs().map((input) => input.value)).toEqual(["20", "80"]);
      expect(onValueChange).toHaveBeenLastCalledWith([20, 80]);
    });

    it("fires native input and change events on the form when the user moves a thumb", async () => {
      const user = userEvent.setup();
      render(<FormExample defaultValue={[20]} />);
      const events: string[] = [];
      for (const type of ["input", "change"]) {
        form().addEventListener(type, (event) => {
          events.push(`${type}:${(event.target as HTMLInputElement).value}`);
        });
      }
      act(() => thumb().focus());
      await user.keyboard("{ArrowRight}");
      stubTrack();
      drag(track(), 40, []);
      expect(events).toEqual(["input:21", "change:21", "input:40", "change:40"]);
    });

    it("does not fire change events for controlled or reset changes", async () => {
      const user = userEvent.setup();
      const { rerender } = render(<FormExample value={[20]} />);
      const onChange = vi.fn();
      form().addEventListener("change", onChange);
      rerender(<FormExample value={[60]} />);
      await waitFor(() => expect(hiddenInputs()[0]?.value).toBe("60"));
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await waitFor(() => expect(hiddenInputs()[0]?.value).toBe("60"));
      expect(onChange).not.toHaveBeenCalled();
    });

    it("reports user changes to the hidden input's onChange", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn((event: ChangeEvent<HTMLInputElement>) => event.target.value);
      render(
        <FormExample
          defaultValue={[20, 80]}
          hiddenInputProps={(index) =>
            ({
              onChange,
              "data-testid": `input-${index}`,
            }) as never
          }
        />,
      );
      expect(screen.getByTestId("input-1")).toBe(hiddenInputs()[1]);
      act(() => thumb(1).focus());
      await user.keyboard("{ArrowLeft}{ArrowLeft}");
      expect(onChange.mock.results.map((result) => result.value)).toEqual(["79", "78"]);
    });

    it("moves focus to the thumb when its hidden input receives focus", () => {
      render(<FormExample defaultValue={[20, 80]} />);
      act(() => hiddenInputs()[1]?.focus());
      expect(thumb(1)).toHaveFocus();
    });
  });

  describe("disabled and read-only", () => {
    it("ignores the pointer and the keyboard while disabled and leaves the values out", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<FormExample disabled defaultValue={[30]} onValueChange={onValueChange} />);
      expect(thumb()).toHaveAttribute("aria-disabled", "true");
      expect(thumb()).not.toHaveAttribute("tabindex");
      for (const element of [root(), track(), range(), thumb()]) {
        expect(element).toHaveAttribute("data-disabled", "");
      }
      await user.tab();
      expect(thumb()).not.toHaveFocus();
      stubTrack();
      drag(track(), 80, [90]);
      expect(values()).toEqual([30]);
      expect(onValueChange).not.toHaveBeenCalled();
      expect(hiddenInputs()[0]).toBeDisabled();
      expect(new FormData(form()).getAll("volume")).toEqual([]);
    });

    it("stays focusable but ignores the pointer and the keys while read-only, and submits the values", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<FormExample readOnly defaultValue={[30]} onValueChange={onValueChange} />);
      expect(thumb()).toHaveAttribute("aria-readonly", "true");
      expect(thumb()).toHaveAttribute("data-readonly", "");
      await user.tab();
      expect(thumb()).toHaveFocus();
      await user.keyboard("{ArrowRight}{End}");
      stubTrack();
      drag(track(), 80, [90]);
      expect(values()).toEqual([30]);
      expect(onValueChange).not.toHaveBeenCalled();
      expect(new FormData(form()).getAll("volume")).toEqual(["30"]);
    });

    it("marks an invalid slider with aria-invalid and data-invalid", () => {
      render(<Example invalid defaultValue={[30]} />);
      expect(thumb()).toHaveAttribute("aria-invalid", "true");
      expect(thumb()).toHaveAttribute("data-invalid", "");
      expect(root()).toHaveAttribute("data-invalid", "");
    });
  });

  describe("inside a field", () => {
    function FieldExample(
      props: Omit<Parameters<typeof FieldRoot>[0], "children"> & {
        slider?: Omit<SliderRootProps, "children">;
      },
    ) {
      const { slider, ...fieldProps } = props;
      return (
        <form aria-label="Settings">
          <FieldRoot {...fieldProps}>
            <FieldLabel>Price</FieldLabel>
            <SliderRoot name="price" defaultValue={[20, 80]} {...slider}>
              <SliderTrack>
                <SliderRange />
              </SliderTrack>
              <SliderThumb />
              <SliderThumb index={1} />
            </SliderRoot>
            <FieldDescription>Per night.</FieldDescription>
            <FieldError>Pick a narrower range.</FieldError>
          </FieldRoot>
        </form>
      );
    }

    it("names every thumb with the field's label", () => {
      render(<FieldExample />);
      expect(screen.getAllByRole("slider", { name: "Price" })).toHaveLength(2);
      expect(screen.getByText("Price")).toHaveAttribute("for", root().id);
    });

    it("lets a thumb's own aria-label win over the field's label", () => {
      render(
        <FieldRoot>
          <FieldLabel>Price</FieldLabel>
          <SliderRoot defaultValue={[20]}>
            <SliderThumb aria-labelledby="own" />
          </SliderRoot>
          <span id="own">Budget</span>
        </FieldRoot>,
      );
      expect(screen.getByRole("slider", { name: "Budget" })).toBe(thumb());
    });

    it("describes every thumb with the field's description and, while invalid, its error", () => {
      const { rerender } = render(<FieldExample />);
      for (const element of thumbs()) expect(element).toHaveAccessibleDescription("Per night.");
      rerender(<FieldExample invalid />);
      for (const element of thumbs()) {
        expect(element).toHaveAccessibleDescription("Per night. Pick a narrower range.");
      }
    });

    it("inherits disabled, invalid, and readOnly from the field", () => {
      render(<FieldExample disabled invalid readOnly />);
      for (const element of thumbs()) {
        expect(element).toHaveAttribute("aria-disabled", "true");
        expect(element).toHaveAttribute("aria-invalid", "true");
        expect(element).toHaveAttribute("aria-readonly", "true");
      }
      for (const attr of ["data-disabled", "data-invalid", "data-readonly"]) {
        expect(root()).toHaveAttribute(attr, "");
      }
      expect(hiddenInputs()[0]).toBeDisabled();
    });

    it("lets its own props win over the field's", () => {
      render(<FieldExample disabled invalid slider={{ disabled: false, invalid: false }} />);
      expect(thumb()).not.toHaveAttribute("aria-disabled");
      expect(thumb()).not.toHaveAttribute("aria-invalid");
      expect(hiddenInputs()[0]).toBeEnabled();
    });

    it("has no axe violations inside an invalid field", async () => {
      const { container } = render(<FieldExample invalid />);
      await expectNoAxeViolations(container);
    });
  });

  it("composes the root and a thumb onto other elements with render", async () => {
    const user = userEvent.setup();
    render(
      <SliderRoot defaultValue={[50]} render={<section />}>
        <SliderThumb aria-label="Volume" render={(props) => <b {...props} data-custom="" />} />
      </SliderRoot>,
    );
    expect(root().tagName).toBe("SECTION");
    expect(thumb().tagName).toBe("B");
    expect(thumb()).toHaveAttribute("data-custom", "");
    act(() => thumb().focus());
    await user.keyboard("{ArrowUp}");
    expect(values()).toEqual([51]);
    expect(hiddenInputs()).toHaveLength(1);
  });

  it("forwards host attributes, refs, and handlers to every part", async () => {
    const user = userEvent.setup();
    const rootRef = vi.fn();
    const thumbRef = vi.fn();
    const onKeyDown = vi.fn();
    render(
      <SliderRoot defaultValue={[50]} ref={rootRef} className="slider">
        <SliderTrack className="track">
          <SliderRange className="range" />
        </SliderTrack>
        <SliderThumb aria-label="Volume" ref={thumbRef} className="thumb" onKeyDown={onKeyDown} />
      </SliderRoot>,
    );
    expect(root()).toHaveClass("slider");
    expect(track()).toHaveClass("track");
    expect(range()).toHaveClass("range");
    expect(thumb()).toHaveClass("thumb");
    expect(rootRef).toHaveBeenCalledWith(root());
    act(() => thumb().focus());
    await user.keyboard("{ArrowUp}{ArrowUp}");
    expect(onKeyDown).toHaveBeenCalledTimes(2);
    expect(thumbRef.mock.calls).toEqual([[thumb()]]);
  });

  it("re-renders only the dragged thumb while a thumb is dragged", () => {
    const commits: string[] = [];
    const onRender = (id: string) => commits.push(id);
    render(
      <SliderRoot defaultValue={[20, 80]}>
        <SliderTrack>
          <SliderRange />
        </SliderTrack>
        {[0, 1].map((index) => (
          <Profiler key={index} id={String(index)} onRender={onRender}>
            <SliderThumb index={index} aria-label={LABELS[index]} />
          </Profiler>
        ))}
      </SliderRoot>,
    );
    stubTrack();
    commits.length = 0;
    drag(thumb(0), 20, [25, 30, 35, 40]);
    expect(values()).toEqual([40, 80]);
    expect([...new Set(commits)]).toEqual(["0"]);
  });

  it("re-renders only the thumb that a key moves", async () => {
    const user = userEvent.setup();
    const commits: string[] = [];
    const onRender = (id: string) => commits.push(id);
    render(
      <SliderRoot defaultValue={[20, 80]}>
        {[0, 1].map((index) => (
          <Profiler key={index} id={String(index)} onRender={onRender}>
            <SliderThumb index={index} aria-label={LABELS[index]} />
          </Profiler>
        ))}
      </SliderRoot>,
    );
    act(() => thumb(1).focus());
    commits.length = 0;
    await user.keyboard("{ArrowLeft}{PageDown}");
    expect(values()).toEqual([20, 69]);
    expect([...new Set(commits)]).toEqual(["1"]);
  });

  it.each([
    { name: "one thumb", defaultValue: [40] },
    { name: "two thumbs", defaultValue: [20, 80] },
  ])("has no axe violations with $name", async ({ defaultValue }) => {
    const { container } = render(<FormExample defaultValue={defaultValue} invalid />);
    await expectNoAxeViolations(container);
  });
});
