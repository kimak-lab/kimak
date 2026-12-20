import { flushPromises, mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { machinePropKeys } from "@kimak/core";
import { sliderSpec } from "@kimak/spec";
import { expectNoAxeViolations, press } from "@kimak/test-utils";
import {
  createSSRApp,
  defineComponent,
  h,
  nextTick,
  ref,
  type Component,
  type PropType,
} from "vue";
import { renderToString } from "vue/server-renderer";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DirectionProvider } from "../direction.js";
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "../field/index.js";
import {
  Slider,
  SliderRange,
  SliderRoot,
  SliderThumb,
  SliderTrack,
  useSlider,
  type SliderHiddenInputProps,
} from "./index.js";

const LABELS = ["Minimum", "Maximum", "Third"];

/** A slider with one labelled thumb per entry of `defaultValue` (or `value`). Attributes go to the root. */
const Example = defineComponent({
  name: "SliderExample",
  inheritAttrs: false,
  setup(_props, { attrs }) {
    return () => {
      const count = ((attrs.value ?? attrs.defaultValue ?? [0]) as number[]).length;
      return h(SliderRoot, attrs, () => [
        h(SliderTrack, null, () => h(SliderRange)),
        ...Array.from({ length: count }, (_, index) =>
          h(SliderThumb, {
            key: index,
            index,
            "aria-label": count === 1 ? "Volume" : LABELS[index],
          }),
        ),
      ]);
    };
  },
});

/** A form that records what it would submit. Attributes go to the root. */
const FormExample = defineComponent({
  name: "SliderFormExample",
  inheritAttrs: false,
  setup(_props, { attrs }) {
    return () =>
      h("form", { "aria-label": "Settings" }, [
        h(Example, { name: "volume", ...attrs }),
        h("button", { type: "reset" }, "Reset"),
      ]);
  },
});

let unmount: (() => void) | undefined;

function render(component: Component, props: Record<string, unknown> = {}) {
  const wrapper = mount(component, { props, attachTo: document.body });
  unmount = () => wrapper.unmount();
  return wrapper;
}

/** Mounts a render function, like a template, and returns the wrapper. */
function renderTree(tree: () => ReturnType<typeof h> | ReturnType<typeof h>[]) {
  return render(defineComponent({ setup: () => tree }));
}

/**
 * Props the way a template compiles attributes (`<SliderRoot read-only>` is
 * `{ "read-only": "" }`), which the typed props of `h()` reject.
 */
const templateProps = (props: Record<string, unknown>): Record<string, unknown> => props;

const root = () => document.querySelector<HTMLElement>('[data-scope="slider"][data-slot="root"]')!;
const track = () =>
  document.querySelector<HTMLElement>('[data-scope="slider"][data-slot="track"]')!;
const range = () =>
  document.querySelector<HTMLElement>('[data-scope="slider"][data-slot="range"]')!;
const thumbs = () => [...document.querySelectorAll<HTMLElement>('[role="slider"]')];
const thumb = (index = 0) => thumbs()[index]!;
const hiddenInputs = () => [
  ...document.querySelectorAll<HTMLInputElement>('[data-scope="slider"][data-slot="hiddenInput"]'),
];
const inputValues = () => hiddenInputs().map((input) => input.value);
const values = () => thumbs().map((element) => Number(element.getAttribute("aria-valuenow")));
const form = () => document.querySelector("form") as HTMLFormElement;
const output = () => document.querySelector("output");

function byText(text: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("body *")).find(
    (node) => node.children.length === 0 && node.textContent?.trim() === text,
  );
  if (!match) throw new Error(`No element with text ${text}`);
  return match;
}

function button(name: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("button")).find(
    (node) => node.textContent?.trim() === name,
  );
  if (!match) throw new Error(`No button named ${name}`);
  return match;
}

/** Gives the track a 100px box at x = 0 (and y = 0 to 100 when vertical), so px equal percent. */
function stubTrack(rect = new DOMRect(0, 0, 100, 100)) {
  track().getBoundingClientRect = () => rect;
}

/** Dispatches a pointer event and lets the change reach the DOM. */
async function pointer(target: EventTarget, type: string, init: PointerEventInit) {
  target.dispatchEvent(
    new PointerEvent(type, { pointerId: 1, button: 0, bubbles: true, cancelable: true, ...init }),
  );
  await nextTick();
}

/** Presses the pointer at `from` on `target`, moves it through `to`, and releases it there. */
async function drag(
  target: Element,
  from: number,
  to: number[],
  axis: "clientX" | "clientY" = "clientX",
) {
  await pointer(target, "pointerdown", { [axis]: from });
  for (const point of to) await pointer(document, "pointermove", { [axis]: point });
  await pointer(document, "pointerup", { [axis]: to.at(-1) ?? from });
}

/** Focuses an element and lets the machine's change reach the DOM. */
async function focus(element: HTMLElement) {
  element.focus();
  await nextTick();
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
  unmount?.();
  unmount = undefined;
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

  it("declares every machine prop from the spec", () => {
    expect(Object.keys(SliderRoot.props)).toEqual(
      expect.arrayContaining([...machinePropKeys(sliderSpec)]),
    );
  });

  it("throws when a part is used outside its root", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => mount(SliderThumb)).toThrow("[kimak] Slider parts must be wrapped in SliderRoot");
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
    expect(root().lastElementChild).toBe(hiddenInputs()[1]);
    expect(inputValues()).toEqual(["20", "80"]);
  });

  it.each(sliderSpec.keyboard)("$key on $slot: $then", async (binding) => {
    const user = userEvent.setup();
    const onValueCommit = vi.fn();
    render(Example, { defaultValue: [50], onValueCommit });
    await focus(thumb());
    await press(user, binding);
    await nextTick();
    expect(values()).toEqual([keyboardOutcome[binding.key]]);
    expect(onValueCommit).toHaveBeenCalledTimes(1);
  });

  it("names each thumb with aria-label and wires the value attributes", () => {
    render(Example, { defaultValue: [20, 80], min: 10, max: 90, id: "price" });
    const minimum = thumb(0);
    expect(minimum).toHaveAccessibleName("Minimum");
    expect(minimum).toHaveAttribute("id", "price:thumb:0");
    expect(minimum).toHaveAttribute("tabindex", "0");
    expect(minimum).toHaveAttribute("aria-valuenow", "20");
    expect(minimum).toHaveAttribute("aria-valuemin", "10");
    expect(minimum).toHaveAttribute("aria-valuemax", "90");
    expect(minimum).toHaveAttribute("aria-orientation", "horizontal");
    expect(minimum).toHaveAttribute("data-index", "0");
    expect(thumb(1)).toHaveAccessibleName("Maximum");
    expect(thumb(1)).toHaveAttribute("aria-valuenow", "80");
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

  it("renders positions and hidden input values on the server, without measuring anything", async () => {
    const touched = [
      vi.spyOn(document, "createElement"),
      vi.spyOn(document, "getElementById"),
      vi.spyOn(document, "querySelector"),
    ];
    const html = await renderToString(
      createSSRApp(Example, { defaultValue: [20, 70], name: "price" }),
    );
    for (const spy of touched) expect(spy).not.toHaveBeenCalled();
    expect(html).toContain("inset-inline-start:20%");
    expect(html).toContain("inset-inline-start:70%");
    expect(html).toContain("inset-inline-end:30%");
    expect(html).toContain('aria-valuenow="70"');
    expect(html).toContain('name="price[]"');
    expect(html).toContain('value="20"');
    expect(html).toContain('value="70"');
  });

  it("renders nothing for a thumb whose index has no value", () => {
    renderTree(() =>
      h(SliderRoot, { defaultValue: [50] }, () => [
        h(SliderThumb, { "aria-label": "Volume" }),
        h(SliderThumb, { index: 1, "aria-label": "Missing" }),
      ]),
    );
    expect(thumbs()).toHaveLength(1);
  });

  describe("pointer", () => {
    it("moves the closest thumb to a pressed point on the track and drags it", async () => {
      const onValueChange = vi.fn();
      render(Example, { defaultValue: [20, 80], onValueChange });
      stubTrack();
      await pointer(track(), "pointerdown", { clientX: 60 });
      expect(values()).toEqual([20, 60]);
      expect(root()).toHaveAttribute("data-dragging", "");
      expect(thumb(1)).toHaveAttribute("data-dragging", "");
      await pointer(document, "pointermove", { clientX: 90 });
      expect(values()).toEqual([20, 90]);
      await pointer(document, "pointerup", { clientX: 90 });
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
      await nextTick();
      expect(event.defaultPrevented).toBe(true);
      expect(root().style.touchAction).toBe("none");
      await pointer(document, "pointerup", {});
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
      await focus(thumb(1));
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
      renderTree(() =>
        h(DirectionProvider, { dir: "rtl" }, () => h(Example, { defaultValue: [50] })),
      );
      expect(root()).toHaveAttribute("dir", "rtl");
      await focus(thumb());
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
      await focus(thumb(1));
      await user.keyboard("{ArrowLeft}");
      expect(values()).toEqual([20, 79]);
      expect(onValueChange).toHaveBeenCalledWith([20, 79]);
    });

    it("follows the controlled value", async () => {
      const user = userEvent.setup();
      const value = ref([30]);
      renderTree(() => [
        h(Example, {
          value: value.value,
          onValueChange: (next: number[]) => {
            value.value = next;
          },
        }),
        h("output", null, value.value.join(",")),
      ]);
      await focus(thumb());
      await user.keyboard("{PageUp}");
      await nextTick();
      expect(values()).toEqual([40]);
      expect(output()).toHaveTextContent("40");
      stubTrack();
      await drag(track(), 75, [80]);
      expect(values()).toEqual([80]);
      expect(output()).toHaveTextContent("80");
    });

    it("follows a controlled v-model:value", async () => {
      const user = userEvent.setup();
      const value = ref([30]);
      renderTree(() => [
        h(Example, {
          value: value.value,
          "onUpdate:value": (next: number[]) => {
            value.value = next;
          },
        }),
        h("output", null, value.value.join(",")),
      ]);
      await focus(thumb());
      await user.keyboard("{PageUp}");
      await nextTick();
      expect(values()).toEqual([40]);
      expect(output()).toHaveTextContent("40");
      expect(inputValues()).toEqual(["40"]);
      value.value = [65];
      await nextTick();
      expect(values()).toEqual([65]);
      await vi.waitFor(() => expect(inputValues()).toEqual(["65"]));
    });

    it("emits update:value and onValueChange once per change", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const onUpdate = vi.fn();
      render(Example, { defaultValue: [20, 80], onValueChange, "onUpdate:value": onUpdate });
      await focus(thumb(1));
      await user.keyboard("{ArrowLeft}");
      expect(onUpdate.mock.calls).toEqual([[[20, 79]]]);
      expect(onValueChange.mock.calls).toEqual([[[20, 79]]]);
      stubTrack();
      await pointer(track(), "pointerdown", { clientX: 30 });
      await pointer(document, "pointerup", { clientX: 30 });
      expect(onUpdate.mock.calls).toEqual([[[20, 79]], [[30, 79]]]);
      expect(onValueChange.mock.calls).toEqual([[[20, 79]], [[30, 79]]]);
    });

    it("stays unchanged when the controlled parent keeps its value", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(FormExample, { value: [30], onValueChange });
      await focus(thumb());
      await user.keyboard("{ArrowRight}");
      expect(onValueChange).toHaveBeenCalledWith([31]);
      expect(values()).toEqual([30]);
      await vi.waitFor(() => expect(hiddenInputs()[0]?.value).toBe("30"));
    });

    it("re-renders useSlider consumers when the value changes", async () => {
      const user = userEvent.setup();
      const Output = defineComponent({
        setup() {
          const getSlider = useSlider();
          return () => h("output", null, getSlider().value.join(","));
        },
      });
      renderTree(() =>
        h(SliderRoot, { defaultValue: [10, 20] }, () => [
          h(SliderThumb, { "aria-label": "Minimum" }),
          h(SliderThumb, { index: 1, "aria-label": "Maximum" }),
          h(Output),
        ]),
      );
      await focus(thumb(1));
      await user.keyboard("{ArrowRight}");
      expect(output()).toHaveTextContent("10,21");
    });
  });

  describe("form participation", () => {
    it("submits the value under its name", async () => {
      const user = userEvent.setup();
      render(FormExample, { defaultValue: [30] });
      expect(new FormData(form()).getAll("volume")).toEqual(["30"]);
      await focus(thumb());
      await user.keyboard("{ArrowUp}");
      expect(new FormData(form()).getAll("volume")).toEqual(["31"]);
    });

    it("submits several values as name[]", () => {
      render(FormExample, { name: "price", defaultValue: [20, 80] });
      expect(new FormData(form()).getAll("price[]")).toEqual(["20", "80"]);
      expect(new FormData(form()).has("price")).toBe(false);
    });

    it("joins a form by id through the form prop", () => {
      renderTree(() => [
        h("form", { id: "settings", "aria-label": "Settings" }),
        h(Example, { name: "volume", form: "settings", defaultValue: [40] }),
      ]);
      expect(new FormData(form()).getAll("volume")).toEqual(["40"]);
    });

    it("follows a form prop that changes after mount", async () => {
      const user = userEvent.setup();
      const formId = ref("first");
      renderTree(() => [
        h("form", { id: "first", "aria-label": "First" }, h("button", { type: "reset" }, "1")),
        h("form", { id: "second", "aria-label": "Second" }, h("button", { type: "reset" }, "2")),
        h(Example, { name: "volume", form: formId.value, defaultValue: [20] }),
      ]);
      formId.value = "second";
      await nextTick();
      expect(hiddenInputs()[0]?.form?.id).toBe("second");
      await focus(thumb());
      await user.keyboard("{End}");
      expect(values()).toEqual([100]);
      // The reset of the old form no longer reaches the slider; the new one does.
      await user.click(button("1"));
      await nextTick();
      expect(values()).toEqual([100]);
      await user.click(button("2"));
      await vi.waitFor(() => expect(values()).toEqual([20]));
    });

    it("restores the initial values when the form resets", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(FormExample, { defaultValue: [20, 80], onValueChange });
      await focus(thumb(0));
      await user.keyboard("{End}");
      expect(values()).toEqual([80, 80]);
      await user.click(button("Reset"));
      await vi.waitFor(() => expect(values()).toEqual([20, 80]));
      expect(inputValues()).toEqual(["20", "80"]);
      expect(onValueChange).toHaveBeenLastCalledWith([20, 80]);
    });

    it("fires native input and change events on the form when the user moves a thumb", async () => {
      const user = userEvent.setup();
      render(FormExample, { defaultValue: [20] });
      const events: string[] = [];
      for (const type of ["input", "change"]) {
        form().addEventListener(type, (event) => {
          events.push(`${type}:${(event.target as HTMLInputElement).value}`);
        });
      }
      await focus(thumb());
      await user.keyboard("{ArrowRight}");
      stubTrack();
      await drag(track(), 40, []);
      expect(events).toEqual(["input:21", "change:21", "input:40", "change:40"]);
    });

    it("does not fire change events for controlled or reset changes", async () => {
      const user = userEvent.setup();
      const wrapper = render(FormExample, { value: [20] });
      const onChange = vi.fn();
      form().addEventListener("change", onChange);
      await wrapper.setProps({ value: [60] });
      await vi.waitFor(() => expect(hiddenInputs()[0]?.value).toBe("60"));
      await user.click(button("Reset"));
      await vi.waitFor(() => expect(hiddenInputs()[0]?.value).toBe("60"));
      expect(onChange).not.toHaveBeenCalled();
    });

    it("reports user changes to the hidden input's onChange", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn((event: Event) => (event.target as HTMLInputElement).value);
      render(FormExample, {
        defaultValue: [20, 80],
        hiddenInputProps: (index: number): SliderHiddenInputProps => ({
          onChange,
          "data-testid": `input-${index}`,
        }),
      });
      expect(document.querySelector('[data-testid="input-1"]')).toBe(hiddenInputs()[1]);
      await focus(thumb(1));
      await user.keyboard("{ArrowLeft}{ArrowLeft}");
      expect(onChange.mock.results.map((result) => result.value)).toEqual(["79", "78"]);
    });

    it("moves focus to the thumb when its hidden input receives focus", async () => {
      render(FormExample, { defaultValue: [20, 80] });
      await nextTick();
      hiddenInputs()[1]?.focus();
      expect(thumb(1)).toHaveFocus();
    });

    it("keeps the hidden input's visually hidden style when hiddenInputProps sets a style string", () => {
      render(FormExample, {
        hiddenInputProps: { style: "outline: none", class: ["a", { b: true }] },
      });
      expect(hiddenInputs()[0]?.style.position).toBe("absolute");
      expect(hiddenInputs()[0]?.style.outline).toBe("none");
      expect(hiddenInputs()[0]).toHaveClass("a", "b");
    });

    it("passes the same hiddenInputProps object to every input", () => {
      render(FormExample, {
        defaultValue: [20, 80],
        hiddenInputProps: { "data-extra": "" },
      });
      expect(hiddenInputs().map((input) => input.hasAttribute("data-extra"))).toEqual([true, true]);
    });
  });

  describe("hidden input value", () => {
    it("seeds the initial value as the value attribute, the default a form reset restores", () => {
      render(FormExample, { defaultValue: [20, 80], min: 10, max: 90 });
      expect(hiddenInputs().map((input) => input.getAttribute("value"))).toEqual(["20", "80"]);
      expect(hiddenInputs().map((input) => input.defaultValue)).toEqual(["20", "80"]);
      expect(inputValues()).toEqual(["20", "80"]);
    });

    it("does not reset an input the user has moved when the root re-renders", async () => {
      // Vue force-patches the `value` prop of an input on every render. The initial value is
      // therefore not a prop, so a re-render leaves the live value to `trackSlider`.
      const user = userEvent.setup();
      const wrapper = render(FormExample, { defaultValue: [20, 80] });
      await focus(thumb(1));
      await user.keyboard("{ArrowLeft}");
      expect(inputValues()).toEqual(["20", "79"]);
      await wrapper.setProps({ class: "changed", name: "other" });
      expect(root()).toHaveClass("changed");
      expect(hiddenInputs()[0]).toHaveAttribute("name", "other[]");
      expect(inputValues()).toEqual(["20", "79"]);
      expect(hiddenInputs()[1]?.getAttribute("value")).toBe("80");
      await user.click(button("Reset"));
      await vi.waitFor(() => expect(values()).toEqual([20, 80]));
      expect(inputValues()).toEqual(["20", "80"]);
    });

    it("keeps the dragged value on the inputs across the re-renders a drag causes", async () => {
      // The root re-renders when a drag starts and when it ends.
      render(FormExample, { defaultValue: [20, 80] });
      stubTrack();
      await drag(thumb(0), 20, [30, 45]);
      expect(values()).toEqual([45, 80]);
      expect(inputValues()).toEqual(["45", "80"]);
    });

    it("adds and removes inputs with the number of controlled values", async () => {
      const wrapper = render(FormExample, { value: [10], onValueChange: () => {} });
      expect(inputValues()).toEqual(["10"]);
      await wrapper.setProps({ value: [10, 90] });
      expect(hiddenInputs()).toHaveLength(2);
      await vi.waitFor(() => expect(inputValues()).toEqual(["10", "90"]));
      expect(hiddenInputs()[1]?.getAttribute("value")).toBe("90");
      await wrapper.setProps({ value: [10] });
      expect(inputValues()).toEqual(["10"]);
      expect(new FormData(form()).getAll("volume")).toEqual(["10"]);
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

    it("makes the slider read-only from the read-only template spelling", () => {
      // `<SliderRoot read-only>` compiles to `{ "read-only": "" }`, which Vue camelizes.
      renderTree(() => h(SliderRoot, templateProps({ defaultValue: [30], "read-only": "" })));
      expect(root()).toHaveAttribute("data-readonly", "");
    });

    it("marks an invalid slider with aria-invalid and data-invalid", () => {
      render(Example, { invalid: true, defaultValue: [30] });
      expect(thumb()).toHaveAttribute("aria-invalid", "true");
      expect(thumb()).toHaveAttribute("data-invalid", "");
      expect(root()).toHaveAttribute("data-invalid", "");
    });
  });

  describe("inside a field", () => {
    const FieldExample = defineComponent({
      name: "SliderFieldExample",
      inheritAttrs: false,
      props: {
        slider: Object as PropType<Record<string, unknown>>,
      },
      setup(props, { attrs }) {
        return () =>
          h("form", { "aria-label": "Settings" }, [
            h(FieldRoot, attrs, () => [
              h(FieldLabel, null, () => "Price"),
              h(SliderRoot, { name: "price", defaultValue: [20, 80], ...props.slider }, () => [
                h(SliderTrack, null, () => h(SliderRange)),
                h(SliderThumb),
                h(SliderThumb, { index: 1 }),
              ]),
              h(FieldDescription, null, () => "Per night."),
              h(FieldError, null, () => "Pick a narrower range."),
            ]),
          ]);
      },
    });

    it("names every thumb with the field's label", async () => {
      render(FieldExample);
      await nextTick();
      expect(thumbs()).toHaveLength(2);
      for (const element of thumbs()) expect(element).toHaveAccessibleName("Price");
      expect(byText("Price")).toHaveAttribute("for", root().id);
    });

    it("names every thumb with the field's label after server rendering and hydration", async () => {
      const container = document.createElement("div");
      container.innerHTML = await renderToString(createSSRApp(FieldExample));
      document.body.append(container);
      const app = createSSRApp(FieldExample);
      app.mount(container);
      unmount = () => app.unmount();
      await nextTick();
      await flushPromises();
      expect(thumbs()).toHaveLength(2);
      for (const element of thumbs()) {
        expect(element).toHaveAttribute("aria-labelledby", byText("Price").id);
        expect(element).toHaveAccessibleName("Price");
      }
    });

    it("lets a thumb's own aria-label win over the field's label", async () => {
      renderTree(() =>
        h(FieldRoot, null, () => [
          h(FieldLabel, null, () => "Price"),
          h(SliderRoot, { defaultValue: [20] }, () => h(SliderThumb, { "aria-labelledby": "own" })),
          h("span", { id: "own" }, "Budget"),
        ]),
      );
      await nextTick();
      expect(thumb()).toHaveAccessibleName("Budget");
    });

    it("describes every thumb with the field's description and, while invalid, its error", async () => {
      const wrapper = render(FieldExample);
      await nextTick();
      for (const element of thumbs()) expect(element).toHaveAccessibleDescription("Per night.");
      await wrapper.setProps({ invalid: true });
      await nextTick();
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
        slider: { disabled: false, invalid: false },
      });
      expect(thumb()).not.toHaveAttribute("aria-disabled");
      expect(thumb()).not.toHaveAttribute("aria-invalid");
      expect(hiddenInputs()[0]).toBeEnabled();
    });

    it("has no axe violations inside an invalid field", async () => {
      const wrapper = render(FieldExample, { invalid: true });
      await nextTick();
      await expectNoAxeViolations(wrapper.element as HTMLElement);
    });
  });

  it("composes the root and a thumb onto other elements with as", async () => {
    const user = userEvent.setup();
    renderTree(() =>
      h(SliderRoot, { defaultValue: [50], as: "section" }, () =>
        h(SliderThumb, { "aria-label": "Volume", as: "b", "data-custom": "" }),
      ),
    );
    expect(root().tagName).toBe("SECTION");
    expect(thumb().tagName).toBe("B");
    expect(thumb()).toHaveAttribute("data-custom", "");
    await focus(thumb());
    await user.keyboard("{ArrowUp}");
    expect(values()).toEqual([51]);
    expect(hiddenInputs()).toHaveLength(1);
  });

  it("forwards host attributes, refs, and handlers to every part", async () => {
    // In Vue a consumer `ref` on a component receives the component instance; `$el` is its
    // element.
    const user = userEvent.setup();
    const rootInstance = ref<{ $el: Element } | null>(null);
    const thumbInstance = ref<{ $el: Element } | null>(null);
    const onKeydown = vi.fn();
    renderTree(() =>
      h(SliderRoot, { defaultValue: [50], ref: rootInstance, class: "slider" }, () => [
        h(SliderTrack, { class: "track" }, () => h(SliderRange, { class: "range" })),
        h(SliderThumb, { "aria-label": "Volume", ref: thumbInstance, class: "thumb", onKeydown }),
      ]),
    );
    expect(root()).toHaveClass("slider");
    expect(track()).toHaveClass("track");
    expect(range()).toHaveClass("range");
    expect(thumb()).toHaveClass("thumb");
    expect(rootInstance.value?.$el).toBe(root());
    expect(thumbInstance.value?.$el).toBe(thumb());
    await focus(thumb());
    await user.keyboard("{ArrowUp}{ArrowUp}");
    expect(onKeydown).toHaveBeenCalledTimes(2);
    expect(values()).toEqual([52]);
  });

  it("re-renders only the dragged thumb while a thumb is dragged", async () => {
    // `onVnodeUpdated` runs after every update of the component it is set on, including an
    // update the component schedules for itself, so it counts a part's renders.
    const updates: string[] = [];
    const probe = (id: string) => ({
      onVnodeUpdated: () => {
        updates.push(id);
      },
    });
    const thumbUpdates = () => [...new Set(updates.filter((id) => id.startsWith("thumb")))];
    // Thumbs with slot content: Vue force-updates a component that receives slot content from a
    // render function whenever its vnode is recreated, which is what the root's re-render at
    // the start and the end of a drag would do without the boundary.
    renderTree(() =>
      h(SliderRoot, { defaultValue: [20, 80], ...probe("root") }, () => [
        h(SliderTrack, probe("track"), () => h(SliderRange, probe("range"))),
        ...[0, 1].map((index) =>
          h(
            SliderThumb,
            { key: index, index, "aria-label": LABELS[index], ...probe(`thumb:${index}`) },
            () => String(index),
          ),
        ),
      ]),
    );
    stubTrack();

    // The press changes the slice of the root and the track (a drag starts) and of the pressed
    // thumb, and re-renders the root.
    await pointer(thumb(0), "pointerdown", { clientX: 20 });
    expect(updates).toEqual(expect.arrayContaining(["root", "track", "thumb:0"]));
    expect(thumbUpdates()).toEqual(["thumb:0"]);

    // Moves change values only. The range follows the whole snapshot, which proves the probe
    // sees self-scheduled updates; the root and the track do not move.
    updates.length = 0;
    for (const point of [25, 30, 35, 40])
      await pointer(document, "pointermove", { clientX: point });
    expect(values()).toEqual([40, 80]);
    expect([...new Set(updates)]).toEqual(["range", "thumb:0"]);

    updates.length = 0;
    await pointer(document, "pointerup", { clientX: 40 });
    expect(updates).toEqual(expect.arrayContaining(["root", "track", "thumb:0"]));
    expect(thumbUpdates()).toEqual(["thumb:0"]);
  });

  it("re-renders only the thumb that a key moves", async () => {
    const user = userEvent.setup();
    const updates: string[] = [];
    renderTree(() =>
      h(SliderRoot, { defaultValue: [20, 80] }, () =>
        [0, 1].map((index) =>
          h(SliderThumb, {
            key: index,
            index,
            "aria-label": LABELS[index],
            onVnodeUpdated: () => {
              updates.push(String(index));
            },
          }),
        ),
      ),
    );
    await focus(thumb(1));
    updates.length = 0;
    await user.keyboard("{ArrowLeft}{PageDown}");
    expect(values()).toEqual([20, 69]);
    expect([...new Set(updates)]).toEqual(["1"]);
  });

  it("re-renders only the thumb whose own props change", async () => {
    const label = ref("Minimum");
    const updates: string[] = [];
    // Stable hooks: a new function on each render would itself be a prop change.
    const onFirstUpdated = () => {
      updates.push("0");
    };
    const onSecondUpdated = () => {
      updates.push("1");
    };
    renderTree(() =>
      h(SliderRoot, { defaultValue: [20, 80] }, () => [
        h(SliderThumb, { "aria-label": label.value, onVnodeUpdated: onFirstUpdated }),
        h(SliderThumb, { index: 1, "aria-label": "Maximum", onVnodeUpdated: onSecondUpdated }),
      ]),
    );
    label.value = "Lowest";
    await nextTick();
    expect(thumb(0)).toHaveAccessibleName("Lowest");
    expect([...new Set(updates)]).toEqual(["0"]);
  });

  it("starts its effects after mount", async () => {
    // `trackSlider` needs the hidden inputs' elements, which do not exist while `setup()` runs.
    // Focus forwarding and the native change report only work once it has started.
    const user = userEvent.setup();
    render(FormExample, { defaultValue: [20, 80] });
    await nextTick();
    hiddenInputs()[1]?.focus();
    expect(thumb(1)).toHaveFocus();
    const onChange = vi.fn();
    form().addEventListener("change", onChange);
    await user.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("renders the initial values into the server-rendered hidden inputs", async () => {
    // Before hydration (or without JavaScript) the form submits from the static markup.
    const container = document.createElement("div");
    container.innerHTML = await renderToString(
      createSSRApp(FormExample, { name: "price", defaultValue: [20, 80], min: 10, max: 90 }),
    );
    document.body.append(container);
    expect(new FormData(form()).getAll("price[]")).toEqual(["20", "80"]);
    expect(inputValues()).toEqual(["20", "80"]);
  });

  it("hydrates server markup without mismatch warnings and keeps working", async () => {
    const user = userEvent.setup();
    const props = { id: "price", name: "price", defaultValue: [20, 80] };
    const container = document.createElement("div");
    container.innerHTML = await renderToString(createSSRApp(FormExample, props));
    document.body.append(container);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const app = createSSRApp(FormExample, props);
    app.mount(container);
    unmount = () => app.unmount();
    await nextTick();
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    expect(new FormData(form()).getAll("price[]")).toEqual(["20", "80"]);
    await focus(thumb(1));
    await user.keyboard("{ArrowLeft}");
    expect(values()).toEqual([20, 79]);
    expect(new FormData(form()).getAll("price[]")).toEqual(["20", "79"]);
    await user.click(button("Reset"));
    await vi.waitFor(() => expect(values()).toEqual([20, 80]));
    expect(new FormData(form()).getAll("price[]")).toEqual(["20", "80"]);
  });

  it.each([
    { name: "one thumb", defaultValue: [40] },
    { name: "two thumbs", defaultValue: [20, 80] },
  ])("has no axe violations with $name", async ({ defaultValue }) => {
    const wrapper = render(FormExample, { defaultValue, invalid: true });
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });
});
