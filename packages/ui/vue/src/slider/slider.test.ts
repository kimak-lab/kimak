import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import {
  SliderRange as SliderRangePart,
  SliderRoot as SliderRootPart,
  SliderThumb as SliderThumbPart,
  SliderTrack as SliderTrackPart,
} from "@kimak/headless-vue/slider";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { defineComponent, h, nextTick, ref, type Component } from "vue";
import { afterEach, describe, expect, it } from "vitest";
import { Field, FieldDescription, FieldLabel } from "../field/index.js";
import { Slider, SliderRange, SliderRoot, SliderThumb, SliderTrack } from "./index.js";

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

afterEach(() => {
  unmount?.();
  unmount = undefined;
});

const part = (slot: string) => document.querySelector(`[data-scope="slider"][data-slot="${slot}"]`);
const thumbs = () => [...document.querySelectorAll<HTMLElement>('[role="slider"]')];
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
    expect(SliderRootPart).not.toHaveProperty("Thumb");
  });

  it("renders the whole tree with one thumb from defaultValue", async () => {
    const user = userEvent.setup();
    render(Slider, { "aria-label": "Volume", name: "volume", defaultValue: [50] });
    expect(part("root")?.contains(part("track") as Node)).toBe(true);
    expect(part("track")?.contains(part("range") as Node)).toBe(true);
    expect(part("root")?.contains(part("thumb") as Node)).toBe(true);
    expect(thumbs()).toHaveLength(1);
    expect(hiddenInputs()).toHaveLength(1);
    thumbs()[0]?.focus();
    await user.keyboard("{ArrowRight}");
    expect(thumbs()[0]).toHaveAttribute("aria-valuenow", "51");
    expect(hiddenInputs()[0]?.value).toBe("51");
  });

  it("renders one thumb per value", () => {
    render(Slider, { defaultValue: [10, 50, 90] });
    expect(thumbs().map((thumb) => thumb.getAttribute("aria-valuenow"))).toEqual([
      "10",
      "50",
      "90",
    ]);
    expect(thumbs().map((thumb) => thumb.getAttribute("data-index"))).toEqual(["0", "1", "2"]);
  });

  it("renders one thumb at min without a value", () => {
    render(Slider, { "aria-label": "Volume", min: 20 });
    expect(thumbs()[0]).toHaveAccessibleName("Volume");
    expect(thumbs()[0]).toHaveAttribute("aria-valuenow", "20");
  });

  it("follows the number of controlled values", async () => {
    const wrapper = render(Slider, { value: [40], onValueChange: () => {} });
    expect(thumbs()).toHaveLength(1);
    await wrapper.setProps({ value: [40, 60] });
    expect(thumbs()).toHaveLength(2);
    expect(hiddenInputs()).toHaveLength(2);
  });

  it("names every thumb with aria-label instead of the root", () => {
    render(Slider, { "aria-label": "Volume", defaultValue: [50] });
    expect(thumbs()[0]).toHaveAccessibleName("Volume");
    expect(part("root")).not.toHaveAttribute("aria-label");
  });

  it("names every thumb with aria-labelledby", () => {
    renderTree(() => [
      h("span", { id: "name" }, "Volume"),
      h(Slider, { "aria-labelledby": "name", defaultValue: [20, 80] }),
    ]);
    for (const thumb of thumbs()) expect(thumb).toHaveAccessibleName("Volume");
    expect(part("root")).not.toHaveAttribute("aria-labelledby");
  });

  it("gives each thumb its own props through a thumbProps function", () => {
    render(Slider, {
      defaultValue: [20, 80],
      thumbProps: (index: number) => ({
        "aria-label": index === 0 ? "Minimum price" : "Maximum price",
        class: `thumb-${index}`,
      }),
    });
    expect(thumbs()[0]).toHaveAccessibleName("Minimum price");
    expect(thumbs()[0]).toHaveClass("thumb-0");
    expect(thumbs()[1]).toHaveAccessibleName("Maximum price");
    expect(thumbs()[1]).toHaveClass("thumb-1");
  });

  it("forwards host attributes to the root and part props to the track, range, and thumbs", () => {
    // In Vue a consumer `ref` on a component receives the component instance; `$el` is its
    // element, which is the root.
    const instance = ref<{ $el: Element } | null>(null);
    renderTree(() =>
      h(Slider, {
        "aria-label": "Volume",
        ref: instance,
        class: "slider",
        "data-testid": "root",
        defaultValue: [50],
        trackProps: { class: "track" },
        rangeProps: { class: "range" },
        thumbProps: { class: "thumb" },
      }),
    );
    expect(document.querySelector('[data-testid="root"]')).toBe(part("root"));
    expect(part("root")).toHaveClass("slider");
    expect(instance.value?.$el).toBe(part("root"));
    expect(part("track")).toHaveClass("track");
    expect(part("range")).toHaveClass("range");
    expect(part("thumb")).toHaveClass("thumb");
  });

  it("renders its default slot after the thumbs, inside the root", () => {
    renderTree(() =>
      h(Slider, { defaultValue: [50] }, () => h("output", { "data-testid": "label" }, "50%")),
    );
    const label = document.querySelector('[data-testid="label"]');
    expect(part("root")?.contains(label)).toBe(true);
    expect(part("thumb")?.compareDocumentPosition(label as Node)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it("writes no look attributes: the recipe styles the anatomy and the machine state", () => {
    render(Slider, { "aria-label": "Volume", defaultValue: [50], orientation: "vertical" });
    expect(part("root")).toHaveAttribute("data-orientation", "vertical");
    expect(part("root")).not.toHaveAttribute("data-size");
    expect(part("root")).not.toHaveAttribute("data-variant");
  });

  it("supports v-model:value", async () => {
    const user = userEvent.setup();
    const value = ref([30]);
    renderTree(() =>
      h(Slider, {
        "aria-label": "Volume",
        value: value.value,
        "onUpdate:value": (next: number[]) => {
          value.value = next;
        },
      }),
    );
    thumbs()[0]?.focus();
    await user.keyboard("{PageUp}");
    expect(value.value).toEqual([40]);
    await nextTick();
    expect(thumbs()[0]).toHaveAttribute("aria-valuenow", "40");
    value.value = [10, 90];
    await nextTick();
    expect(thumbs().map((thumb) => thumb.getAttribute("aria-valuenow"))).toEqual(["10", "90"]);
  });

  it("joins a Field", async () => {
    renderTree(() =>
      h(Field, { invalid: true }, () => [
        h(FieldLabel, null, () => "Price"),
        h(Slider, { name: "price", defaultValue: [20, 80] }),
        h(FieldDescription, null, () => "Per night."),
      ]),
    );
    await nextTick();
    expect(thumbs()).toHaveLength(2);
    for (const thumb of thumbs()) {
      expect(thumb).toHaveAccessibleName("Price");
      expect(thumb).toHaveAttribute("aria-invalid", "true");
      expect(thumb).toHaveAccessibleDescription("Per night.");
    }
  });

  it("has no axe violations in a field", async () => {
    const wrapper = renderTree(() =>
      h("div", null, [
        h(Field, null, () => [
          h(FieldLabel, null, () => "Volume"),
          h(Slider, { name: "volume", defaultValue: [50] }),
        ]),
      ]),
    );
    await nextTick();
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });
});
