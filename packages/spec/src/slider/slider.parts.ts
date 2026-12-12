import type { PartContract } from "../types.js";
import type { SliderPart } from "./slider.anatomy.js";

/** The part contracts of the slider. */
export const sliderParts = {
  root: {
    slot: "root",
    tag: "div",
    description:
      "The container of the track, the thumbs, and the hidden inputs. Pressing anywhere on it moves the closest thumb to the pointer and starts dragging it. It is the positioning context of the thumbs, so give it `position: relative`.",
    dataAttrs: [
      "data-orientation",
      "data-disabled",
      "data-readonly",
      "data-invalid",
      "data-dragging",
    ],
  },
  track: {
    slot: "track",
    tag: "div",
    description:
      "The bar the thumbs move along. Its box is measured to turn a pointer position into a value, so it must span the root's full length. It is the positioning context of the range.",
    dataAttrs: ["data-orientation", "data-disabled"],
  },
  range: {
    slot: "range",
    tag: "div",
    description:
      "The filled part of the track: from the minimum to the thumb with one thumb, from the first thumb to the last with several. Its inline style places it with `position: absolute` and logical insets in percent, so it renders on the server without measuring anything.",
    dataAttrs: ["data-orientation", "data-disabled"],
  },
  thumb: {
    slot: "thumb",
    tag: "span",
    role: "slider",
    description:
      "One handle per value, with role slider. It takes focus, moves with the arrow keys, Page Up, Page Down, Home, and End, and is centered on its value by an inline style (`position: absolute`, a logical inset in percent, and `translate`). Name each thumb with `aria-label` or `aria-labelledby`.",
    dataAttrs: [
      "data-orientation",
      "data-disabled",
      "data-readonly",
      "data-invalid",
      "data-dragging",
      "data-index",
    ],
    ariaAttrs: [
      "aria-valuenow",
      "aria-valuemin",
      "aria-valuemax",
      "aria-valuetext",
      "aria-orientation",
      "aria-disabled",
      "aria-readonly",
      "aria-invalid",
    ],
    props: {
      index: {
        type: "number",
        description:
          "The index of the value this thumb shows and moves. Give every thumb of a range slider its own index, starting from `0`, in the order of the values. Required for more than one thumb.",
        default: "0",
      },
    },
  },
  hiddenInput: {
    slot: "hiddenInput",
    tag: "input",
    description:
      'One visually hidden native `<input type="range">` per value, rendered by the root. It carries its thumb\'s value so the form submits and resets it, and it reports user changes with native `input` and `change` events.',
    dataAttrs: [],
    ariaAttrs: ["aria-hidden"],
  },
} as const satisfies Record<SliderPart, PartContract<SliderPart>>;
