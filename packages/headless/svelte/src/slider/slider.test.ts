import { fireEvent, render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { sliderSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import { flushSync, tick } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AsExample from "./__fixtures__/as-example.svelte";
import BoundExample from "./__fixtures__/bound-example.svelte";
import CountedExample from "./__fixtures__/counted-example.svelte";
import DirectionExample from "./__fixtures__/direction-example.svelte";
import Example from "./__fixtures__/example.svelte";
import FieldExample from "./__fixtures__/field-example.svelte";
import FieldOwnLabelExample from "./__fixtures__/field-own-label-example.svelte";
import FormExample from "./__fixtures__/form-example.svelte";
import FormIdExample from "./__fixtures__/form-id-example.svelte";
import HostExample from "./__fixtures__/host-example.svelte";
import KeptExample from "./__fixtures__/kept-example.svelte";
import MissingThumbExample from "./__fixtures__/missing-thumb-example.svelte";
import RenamedExample from "./__fixtures__/renamed-example.svelte";
import RootCountedExample from "./__fixtures__/root-counted-example.svelte";
import SummaryExample from "./__fixtures__/summary-example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";
import UnsetBoundExample from "./__fixtures__/unset-bound-example.svelte";
import { Slider, SliderRange, SliderRoot, SliderThumb, SliderTrack } from "./index.js";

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
const form = (name = "Settings") => screen.getByRole("form", { name }) as HTMLFormElement;

/**
 * `trackSlider` starts a tick after the root mounts (the guide's `$effect` + `tick()`), so a test
 * that reads what it does right after `render` waits for that tick first.
 */
const tracked = () => tick();

/** Gives the track a 100px box at x = 0 (and y = 0 to 100 when vertical), so px equal percent. */
function stubTrack(rect = new DOMRect(0, 0, 100, 100)) {
  track().getBoundingClientRect = () => rect;
}

/** Presses the pointer at `from` on `target`, moves it through `to`, and releases it there. */
async function drag(
  target: Element,
  from: number,
  to: number[],
  axis: "clientX" | "clientY" = "clientX",
) {
  await fireEvent.pointerDown(target, { pointerId: 1, button: 0, [axis]: from });
  for (const point of to) await fireEvent.pointerMove(document, { pointerId: 1, [axis]: point });
  await fireEvent.pointerUp(document, { pointerId: 1, [axis]: to.at(-1) ?? from });
}

/** Focuses synchronously, so the next key press reads up-to-date `tabindex` attributes. */
function focus(element: HTMLElement) {
  flushSync(() => element.focus());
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
    expect(() => render(SliderThumb)).toThrow("[kimak] Slider parts must be wrapped in SliderRoot");
  });

  it("renders the root, the track, the range, the thumbs, and the hidden inputs with the slider anatomy", () => {
    render(Example, { defaultValue: [20, 80] });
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
    render(Example, { defaultValue: [20, 80] });
    expect(hiddenInputs()).toHaveLength(2);
    for (const input of hiddenInputs()) {
      expect(input.parentElement).toBe(root());
      expect(input).toHaveAttribute("type", "range");
      expect(input).toHaveAttribute("aria-hidden", "true");
      expect(input).toHaveAttribute("tabindex", "-1");
      expect(input).not.toHaveAttribute("id");
    }
    expect(hiddenInputs().map((input) => input.value)).toEqual(["20", "80"]);
    // The inputs are the last children of the root, so a thumb never follows one.
    expect([...root().children].slice(-2)).toEqual(hiddenInputs());
  });

  it.each(sliderSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    const onValueCommit = vi.fn();
    render(Example, { defaultValue: [50], onValueCommit });
    focus(thumb());
    await press(user, binding);
    expect(values()).toEqual([keyboardOutcome[binding.key]]);
    expect(onValueCommit).toHaveBeenCalledTimes(1);
  });

  it("names each thumb with aria-label and wires the value attributes", () => {
    render(Example, { defaultValue: [20, 80], min: 10, max: 90, id: "price" });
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
    render(Example, { defaultValue: [20, 80], getAriaValueText: (value: number) => `$${value}` });
    expect(thumb(0)).toHaveAttribute("aria-valuetext", "$20");
    expect(thumb(1)).toHaveAttribute("aria-valuetext", "$80");
  });

  it("places the thumbs and the range with inline styles from the value", () => {
    render(Example, { defaultValue: [20, 70] });
    expect(thumb(0).style.position).toBe("absolute");
    expect(thumb(0).style.getPropertyValue("inset-inline-start")).toBe("20%");
    expect(thumb(1).style.getPropertyValue("inset-inline-start")).toBe("70%");
    expect(range().style.getPropertyValue("inset-inline-start")).toBe("20%");
    expect(range().style.getPropertyValue("inset-inline-end")).toBe("30%");
  });

  it("renders nothing for a thumb whose index has no value", () => {
    render(MissingThumbExample);
    expect(thumbs()).toHaveLength(1);
  });

  describe("pointer", () => {
    it("moves the closest thumb to a pressed point on the track and drags it", async () => {
      const onValueChange = vi.fn();
      render(Example, { defaultValue: [20, 80], onValueChange });
      stubTrack();
      await fireEvent.pointerDown(track(), { pointerId: 1, button: 0, clientX: 60 });
      expect(values()).toEqual([20, 60]);
      expect(root()).toHaveAttribute("data-dragging", "");
      expect(thumb(1)).toHaveAttribute("data-dragging", "");
      await fireEvent.pointerMove(document, { pointerId: 1, clientX: 90 });
      expect(values()).toEqual([20, 90]);
      await fireEvent.pointerUp(document, { pointerId: 1, clientX: 90 });
      expect(root()).not.toHaveAttribute("data-dragging");
      expect(onValueChange).toHaveBeenLastCalledWith([20, 90]);
    });

    it("focuses the pressed thumb", async () => {
      render(Example, { defaultValue: [20, 80] });
      stubTrack();
      await drag(track(), 30, []);
      expect(thumb(0)).toHaveFocus();
      await drag(thumb(1), 80, [85]);
      expect(thumb(1)).toHaveFocus();
    });

    it("commits once when the pointer is released", async () => {
      const onValueCommit = vi.fn();
      render(Example, { defaultValue: [20], onValueCommit });
      stubTrack();
      await drag(thumb(), 20, [30, 40, 45]);
      expect(onValueCommit.mock.calls).toEqual([[[45]]]);
    });

    it("prevents the default of the press, so the page neither selects text nor scrolls", async () => {
      render(Example, { defaultValue: [20] });
      stubTrack();
      const event = new PointerEvent("pointerdown", {
        pointerId: 1,
        clientX: 40,
        bubbles: true,
        cancelable: true,
      });
      track().dispatchEvent(event);
      await tick();
      expect(event.defaultPrevented).toBe(true);
      // jsdom's `style` object drops `touch-action`, so the server test reads it from the HTML.
      await fireEvent.pointerUp(document, { pointerId: 1 });
    });

    it("keeps thumbs from crossing", async () => {
      render(Example, { defaultValue: [20, 50] });
      stubTrack();
      await drag(thumb(0), 20, [90]);
      expect(values()).toEqual([50, 50]);
    });

    it("keeps minStepsBetweenThumbs steps between the thumbs", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: [20, 50], minStepsBetweenThumbs: 5 });
      stubTrack();
      await drag(thumb(0), 20, [90]);
      expect(values()).toEqual([45, 50]);
      focus(thumb(1));
      await user.keyboard("{Home}");
      expect(values()).toEqual([45, 50]);
    });
  });

  describe("direction and orientation", () => {
    it("measures from the right and mirrors the arrow keys in rtl", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: [50], dir: "rtl" });
      expect(root()).toHaveAttribute("dir", "rtl");
      stubTrack();
      await drag(track(), 30, []);
      expect(values()).toEqual([70]);
      await user.keyboard("{ArrowRight}");
      expect(values()).toEqual([69]);
      await user.keyboard("{ArrowLeft}{ArrowLeft}");
      expect(values()).toEqual([71]);
    });

    it("takes dir from a DirectionProvider", async () => {
      const user = userEvent.setup();
      render(DirectionExample, { dir: "rtl" });
      expect(root()).toHaveAttribute("dir", "rtl");
      focus(thumb());
      await user.keyboard("{ArrowLeft}");
      expect(values()).toEqual([51]);
    });

    it("measures a vertical slider from the bottom and does not mirror its arrow keys", async () => {
      const user = userEvent.setup();
      render(Example, { defaultValue: [50], orientation: "vertical", dir: "rtl" });
      expect(thumb()).toHaveAttribute("aria-orientation", "vertical");
      expect(track()).toHaveAttribute("data-orientation", "vertical");
      expect(thumb().style.getPropertyValue("inset-block-end")).toBe("50%");
      stubTrack();
      await drag(track(), 30, [], "clientY");
      expect(values()).toEqual([70]);
      await user.keyboard("{ArrowRight}{ArrowUp}");
      expect(values()).toEqual([72]);
    });
  });

  describe("value", () => {
    it("changes uncontrolled from defaultValue and reports onValueChange", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(Example, { defaultValue: [20, 80], onValueChange });
      focus(thumb(1));
      await user.keyboard("{ArrowLeft}");
      expect(values()).toEqual([20, 79]);
      expect(onValueChange).toHaveBeenCalledWith([20, 79]);
    });

    it("follows the controlled value", async () => {
      const user = userEvent.setup();
      render(BoundExample);
      focus(thumb());
      await user.keyboard("{PageUp}");
      expect(values()).toEqual([40]);
      expect(screen.getByRole("status")).toHaveTextContent("40");
      stubTrack();
      await drag(track(), 75, [80]);
      expect(values()).toEqual([80]);
      expect(screen.getByRole("status")).toHaveTextContent("80");
    });

    // The Svelte form of a parent that keeps its value is a function binding whose getter does not
    // change. A plain `value={[30]}` without a binding is a prop the root may override locally,
    // as with any Svelte bindable prop.
    it("stays unchanged when the controlled parent keeps its value", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(KeptExample, { onValueChange });
      await tracked();
      focus(thumb());
      await user.keyboard("{ArrowRight}");
      expect(onValueChange).toHaveBeenCalledWith([31]);
      expect(values()).toEqual([30]);
      await waitFor(() => expect(hiddenInputs()[0]?.value).toBe("30"));
    });

    it("follows a bind:value that the parent changes from outside", async () => {
      const user = userEvent.setup();
      render(BoundExample);
      await tracked();
      const onChange = vi.fn();
      form().addEventListener("change", onChange);
      await user.click(screen.getByRole("button", { name: "Set to 70 from outside" }));
      expect(values()).toEqual([70]);
      expect(new FormData(form()).getAll("volume")).toEqual(["70"]);
      // A change from the parent is mirrored silently, like a controlled change.
      expect(onChange).not.toHaveBeenCalled();
    });

    it("updates a bind:value variable that starts undefined", async () => {
      const user = userEvent.setup();
      render(UnsetBoundExample);
      expect(screen.getByRole("status")).toHaveTextContent("undefined");
      expect(values()).toEqual([0]);
      focus(thumb());
      await user.keyboard("{ArrowRight}");
      expect(screen.getByRole("status")).toHaveTextContent("1");
      expect(values()).toEqual([1]);
      await user.keyboard("{End}");
      expect(screen.getByRole("status")).toHaveTextContent("100");
    });

    it("re-renders useSlider consumers when the value changes", async () => {
      const user = userEvent.setup();
      render(SummaryExample);
      focus(thumb(1));
      await user.keyboard("{ArrowRight}");
      expect(screen.getByRole("status")).toHaveTextContent("10,21");
    });
  });

  describe("form participation", () => {
    it("submits the value under its name", async () => {
      const user = userEvent.setup();
      render(FormExample, { defaultValue: [30] });
      await tracked();
      expect(new FormData(form()).getAll("volume")).toEqual(["30"]);
      focus(thumb());
      await user.keyboard("{ArrowUp}");
      expect(new FormData(form()).getAll("volume")).toEqual(["31"]);
    });

    it("submits several values as name[]", () => {
      render(FormExample, { name: "price", defaultValue: [20, 80] });
      expect(new FormData(form()).getAll("price[]")).toEqual(["20", "80"]);
      expect(new FormData(form()).has("price")).toBe(false);
    });

    it("joins a form by id through the form prop", () => {
      render(FormIdExample);
      expect(new FormData(form()).getAll("volume")).toEqual(["40"]);
    });

    it("follows a new form id to the form it names", async () => {
      const user = userEvent.setup();
      const view = render(FormIdExample);
      await tracked();
      await view.rerender({ form: "profile" });
      expect(new FormData(form("Profile")).getAll("volume")).toEqual(["40"]);
      expect(new FormData(form("Settings")).getAll("volume")).toEqual([]);
      focus(thumb());
      await user.keyboard("{ArrowRight}");
      expect(new FormData(form("Profile")).getAll("volume")).toEqual(["41"]);

      // `trackSlider` restarted on the new form: its reset restores the slider, the old form's
      // reset no longer does.
      await user.click(screen.getByRole("button", { name: "Reset settings" }));
      await tick();
      expect(values()).toEqual([41]);
      await user.click(screen.getByRole("button", { name: "Reset profile" }));
      await waitFor(() => expect(values()).toEqual([40]));
    });

    it("restores the initial values when the form resets", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(FormExample, { defaultValue: [20, 80], onValueChange });
      await tracked();
      focus(thumb(0));
      await user.keyboard("{End}");
      expect(values()).toEqual([80, 80]);
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await waitFor(() => expect(values()).toEqual([20, 80]));
      expect(hiddenInputs().map((input) => input.value)).toEqual(["20", "80"]);
      expect(onValueChange).toHaveBeenLastCalledWith([20, 80]);
    });

    it("fires native input and change events on the form when the user moves a thumb", async () => {
      const user = userEvent.setup();
      render(FormExample, { defaultValue: [20] });
      await tracked();
      const events: string[] = [];
      for (const type of ["input", "change"]) {
        form().addEventListener(type, (event) => {
          events.push(`${type}:${(event.target as HTMLInputElement).value}`);
        });
      }
      focus(thumb());
      await user.keyboard("{ArrowRight}");
      stubTrack();
      await drag(track(), 40, []);
      expect(events).toEqual(["input:21", "change:21", "input:40", "change:40"]);
    });

    // Without a binding the root writes the reset back over the `value` prop locally, as with any
    // Svelte bindable prop, so the hidden input follows the reset to the initial `[20]`.
    it("does not fire change events for controlled or reset changes", async () => {
      const user = userEvent.setup();
      const view = render(FormExample, { value: [20] });
      await tracked();
      const onChange = vi.fn();
      form().addEventListener("change", onChange);
      await view.rerender({ value: [60] });
      await waitFor(() => expect(hiddenInputs()[0]?.value).toBe("60"));
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await waitFor(() => expect(hiddenInputs()[0]?.value).toBe("20"));
      expect(onChange).not.toHaveBeenCalled();
    });

    it("keeps the controlled value on the hidden input when the parent ignores a form reset", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const view = render(KeptExample, { value: [20], onValueChange });
      await tracked();
      await view.rerender({ value: [60], onValueChange });
      await waitFor(() => expect(hiddenInputs()[0]?.value).toBe("60"));
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await waitFor(() => expect(onValueChange).toHaveBeenCalledWith([20]));
      expect(values()).toEqual([60]);
      expect(hiddenInputs()[0]?.value).toBe("60");
      expect(new FormData(form()).getAll("volume")).toEqual(["60"]);
    });

    it("does not reset a hidden input the user has moved when the root re-renders", async () => {
      const user = userEvent.setup();
      render(RenamedExample);
      await tracked();
      focus(thumb(0));
      await user.keyboard("{ArrowRight}{ArrowRight}");
      expect(hiddenInputs().map((input) => input.value)).toEqual(["22", "80"]);
      // Record every write to `value` and `defaultValue` from here on: Svelte must make none.
      const writes: string[] = [];
      for (const input of hiddenInputs()) {
        for (const property of ["value", "defaultValue"] as const) {
          const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, property)!;
          Object.defineProperty(input, property, {
            configurable: true,
            get: () => descriptor.get!.call(input),
            set: (next: string) => {
              writes.push(`${property}:${next}`);
              descriptor.set!.call(input, next);
            },
          });
        }
      }
      // A new `name` and a new `hiddenInputProps` re-derive the props of every hidden input.
      await user.click(screen.getByRole("button", { name: "Rename" }));
      expect(hiddenInputs()[0]).toHaveClass("hidden-input");
      expect(hiddenInputs().map((input) => input.value)).toEqual(["22", "80"]);
      expect(values()).toEqual([22, 80]);
      expect(writes).toEqual([]);
      expect(new FormData(form()).getAll("renamed[]")).toEqual(["22", "80"]);
    });

    it("reports user changes to the hidden input's onchange", async () => {
      const user = userEvent.setup();
      const onchange = vi.fn((event: Event) => (event.target as HTMLInputElement).value);
      render(FormExample, {
        defaultValue: [20, 80],
        hiddenInputProps: (index: number) => ({ onchange, "data-testid": `input-${index}` }),
      });
      await tracked();
      expect(screen.getByTestId("input-1")).toBe(hiddenInputs()[1]);
      focus(thumb(1));
      await user.keyboard("{ArrowLeft}{ArrowLeft}");
      expect(onchange.mock.results.map((result) => result.value)).toEqual(["79", "78"]);
    });

    it("moves focus to the thumb when its hidden input receives focus", async () => {
      render(FormExample, { defaultValue: [20, 80] });
      await tracked();
      focus(hiddenInputs()[1]!);
      expect(thumb(1)).toHaveFocus();
    });
  });

  describe("disabled and read-only", () => {
    it("ignores the pointer and the keyboard while disabled and leaves the values out", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(FormExample, { disabled: true, defaultValue: [30], onValueChange });
      expect(thumb()).toHaveAttribute("aria-disabled", "true");
      expect(thumb()).not.toHaveAttribute("tabindex");
      for (const element of [root(), track(), range(), thumb()]) {
        expect(element).toHaveAttribute("data-disabled", "");
      }
      await user.tab();
      expect(thumb()).not.toHaveFocus();
      stubTrack();
      await drag(track(), 80, [90]);
      expect(values()).toEqual([30]);
      expect(onValueChange).not.toHaveBeenCalled();
      expect(hiddenInputs()[0]).toBeDisabled();
      expect(new FormData(form()).getAll("volume")).toEqual([]);
    });

    it("stays focusable but ignores the pointer and the keys while read-only, and submits the values", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(FormExample, { readOnly: true, defaultValue: [30], onValueChange });
      expect(thumb()).toHaveAttribute("aria-readonly", "true");
      expect(thumb()).toHaveAttribute("data-readonly", "");
      await user.tab();
      expect(thumb()).toHaveFocus();
      await user.keyboard("{ArrowRight}{End}");
      stubTrack();
      await drag(track(), 80, [90]);
      expect(values()).toEqual([30]);
      expect(onValueChange).not.toHaveBeenCalled();
      expect(new FormData(form()).getAll("volume")).toEqual(["30"]);
    });

    it("marks an invalid slider with aria-invalid and data-invalid", () => {
      render(Example, { invalid: true, defaultValue: [30] });
      expect(thumb()).toHaveAttribute("aria-invalid", "true");
      expect(thumb()).toHaveAttribute("data-invalid", "");
      expect(root()).toHaveAttribute("data-invalid", "");
    });
  });

  describe("inside a field", () => {
    it("names every thumb with the field's label", () => {
      render(FieldExample);
      expect(screen.getAllByRole("slider", { name: "Price" })).toHaveLength(2);
      expect(screen.getByText("Price")).toHaveAttribute("for", root().id);
    });

    it("lets a thumb's own aria-label win over the field's label", () => {
      render(FieldOwnLabelExample);
      expect(screen.getByRole("slider", { name: "Budget" })).toBe(thumb());
    });

    it("describes every thumb with the field's description and, while invalid, its error", async () => {
      const view = render(FieldExample);
      for (const element of thumbs()) expect(element).toHaveAccessibleDescription("Per night.");
      await view.rerender({ invalid: true });
      for (const element of thumbs()) {
        expect(element).toHaveAccessibleDescription("Per night. Pick a narrower range.");
      }
    });

    it("inherits disabled, invalid, and readOnly from the field", () => {
      render(FieldExample, { disabled: true, invalid: true, readOnly: true });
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
      render(FieldExample, {
        disabled: true,
        invalid: true,
        sliderProps: { disabled: false, invalid: false },
      });
      expect(thumb()).not.toHaveAttribute("aria-disabled");
      expect(thumb()).not.toHaveAttribute("aria-invalid");
      expect(hiddenInputs()[0]).toBeEnabled();
    });

    it("has no axe violations inside an invalid field", async () => {
      const { container } = render(FieldExample, { invalid: true });
      await expectNoAxeViolations(container);
    });
  });

  it("composes the root and a thumb onto other elements with as", async () => {
    const user = userEvent.setup();
    render(AsExample);
    expect(root().tagName).toBe("SECTION");
    expect(thumb().tagName).toBe("B");
    expect(thumb()).toHaveAttribute("data-custom", "");
    focus(thumb());
    await user.keyboard("{ArrowUp}");
    expect(values()).toEqual([51]);
    expect(hiddenInputs()).toHaveLength(1);
  });

  it("forwards host attributes, refs, and handlers to every part", async () => {
    const user = userEvent.setup();
    const rootRef = vi.fn();
    const thumbRef = vi.fn();
    const onkeydown = vi.fn();
    render(HostExample, { rootRef, thumbRef, onkeydown });
    expect(root()).toHaveClass("slider");
    expect(track()).toHaveClass("track");
    expect(range()).toHaveClass("range");
    expect(thumb()).toHaveClass("thumb");
    expect(rootRef).toHaveBeenCalledWith(root());
    focus(thumb());
    await user.keyboard("{ArrowUp}{ArrowUp}");
    expect(onkeydown).toHaveBeenCalledTimes(2);
    // The thumb's props re-derived on each key; its refs were not attached again.
    expect(thumbRef.mock.calls).toEqual([[thumb()]]);
    expect(rootRef.mock.calls).toEqual([[root()]]);
  });

  it("gives each root its own id from $props.id()", () => {
    render(TwinExample);
    const first = document.querySelectorAll('[data-slot="root"]')[0]!;
    const second = document.querySelectorAll('[data-slot="root"]')[1]!;
    expect(first.id).toMatch(/^kimak-.+/);
    expect(first.id).not.toContain(":");
    expect(first.id).not.toBe(second.id);
    expect(screen.getByRole("slider", { name: "First" }).id).toBe(`${first.id}:thumb:0`);
    expect(screen.getByRole("slider", { name: "Second" }).id).toBe(`${second.id}:thumb:0`);
  });

  // Svelte has no render pass to profile. What a thumb costs is the derivation of its props: when
  // it runs, the thumb's attributes are spread onto its element again, and when it does not, the
  // element is not touched. The fixture's probe counts those derivations per thumb.
  async function expectOnlyThumb(index: number, props: { bound?: boolean } = {}) {
    const user = userEvent.setup();
    const computed: number[] = [];
    render(CountedExample, {
      ...props,
      onCompute: (thumbIndex: number) => computed.push(thumbIndex),
    });
    const rendered = () => [...new Set(computed)].sort();
    expect(rendered()).toEqual([0, 1]);
    stubTrack();
    if (index === 0) {
      computed.length = 0;
      await drag(thumb(0), 20, [25, 30, 35, 40]);
      expect(values()).toEqual([40, 80]);
      expect(rendered()).toEqual([0]);
    } else {
      focus(thumb(1));
      computed.length = 0;
      await user.keyboard("{ArrowLeft}{PageDown}");
      expect(values()).toEqual([20, 69]);
      expect(rendered()).toEqual([1]);
    }
  }

  it("re-renders only the dragged thumb while a thumb is dragged", async () => {
    await expectOnlyThumb(0);
  });

  it("re-renders only the thumb that a key moves", async () => {
    await expectOnlyThumb(1);
  });

  // With `bind:value` every move writes a new array back to the parent's `$state`, which reaches
  // the machine as a new prop; the thumbs still update by their slice only.
  it("re-renders only the dragged thumb with bind:value", async () => {
    await expectOnlyThumb(0, { bound: true });
  });

  it("re-renders only the thumb that a key moves with bind:value", async () => {
    await expectOnlyThumb(1, { bound: true });
  });

  it("does not re-derive the root or the track while a thumb is dragged", async () => {
    const user = userEvent.setup();
    const computed: string[] = [];
    render(RootCountedExample, { onCompute: (part: "root" | "track") => computed.push(part) });
    expect([...new Set(computed)].sort()).toEqual(["root", "track"]);
    stubTrack();
    computed.length = 0;
    await drag(thumb(0), 20, [25, 30, 35, 40]);
    // The press and the release flip `data-dragging`; the moves in between change no flag.
    const during = computed.length;
    computed.length = 0;
    await drag(thumb(0), 40, [41]);
    expect(computed.length).toBe(during);
    computed.length = 0;
    focus(thumb(1));
    await user.keyboard("{ArrowLeft}{PageDown}");
    expect(values()).toEqual([41, 69]);
    expect(computed).toEqual([]);
  });

  it.each([
    { name: "one thumb", defaultValue: [40] },
    { name: "two thumbs", defaultValue: [20, 80] },
  ])("has no axe violations with $name", async ({ defaultValue }) => {
    const { container } = render(FormExample, { defaultValue, invalid: true });
    await expectNoAxeViolations(container);
  });
});
