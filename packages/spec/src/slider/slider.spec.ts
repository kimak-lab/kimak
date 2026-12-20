import type { ComponentSpec } from "../types.js";
import { sliderAria, sliderKeyboard } from "./slider.a11y.js";
import type { SliderPart } from "./slider.anatomy.js";
import { sliderParts } from "./slider.parts.js";
import type { SliderEvents, SliderProps } from "./slider.types.js";

/** The full contract of the slider. */
export const sliderSpec = {
  name: "slider",
  kind: "machine",
  description:
    "A control that picks one number, or a range of numbers with several thumbs, from a continuous or stepped interval, by dragging or with the keyboard. It submits and resets with a form through one visually hidden input per thumb, and joins the Field it is rendered in.",
  parts: sliderParts,
  props: {
    id: {
      type: "string",
      description:
        "The id of the root element. Every other part derives its id from it as `<id>:<part>`, and thumb `i` gets `<id>:thumb:<i>`. Generated when omitted.",
    },
    ids: {
      type: "Partial<Record<SliderPart, string>>",
      description:
        "Overrides generated ids for individual parts. `ids.thumb` is a prefix: thumb `i` gets `<ids.thumb>:<i>`. Inside a Field the root takes the field's control id.",
    },
    dir: {
      type: '"ltr" | "rtl"',
      description:
        "Text direction. In `rtl` a horizontal slider has its minimum on the right, and Arrow Left and Arrow Right swap.",
      default: "ltr",
    },
    value: {
      type: "number[]",
      description:
        "Controlled values, one per thumb, in ascending order. Pair with `onValueChange`.",
      controlled: true,
    },
    defaultValue: {
      type: "number[]",
      description:
        "Initial values when uncontrolled, one per thumb. Each is snapped to `step` and kept between `min` and `max`.",
      default: "[min]",
    },
    min: { type: "number", description: "The smallest value.", default: "0" },
    max: {
      type: "number",
      description:
        "The largest value. A thumb can always reach it, also when it is not a whole number of steps from `min`; the last step is then shorter.",
      default: "100",
    },
    step: {
      type: "number",
      description:
        "The distance between two selectable values, counted from `min`. The arrow keys move by one step, and every value the pointer picks is snapped to it.",
      default: "1",
    },
    largeStep: {
      type: "number",
      description:
        "How far Page Up, Page Down, and Shift with an arrow key move a thumb. The result is snapped to `step`.",
      default: "step * 10",
    },
    minStepsBetweenThumbs: {
      type: "number",
      description:
        "The minimum number of steps between two neighboring thumbs. `0` lets thumbs share a value; `1` keeps them at least one step apart.",
      default: "0",
    },
    orientation: {
      type: '"horizontal" | "vertical"',
      description:
        "The axis of the slider, also written as `data-orientation` and `aria-orientation`. A vertical slider has its minimum at the bottom.",
      default: "horizontal",
    },
    disabled: {
      type: "boolean",
      description:
        "Takes the thumbs out of the tab order, ignores the pointer and the keyboard, and leaves the values out of the form. Inherited from a Field unless set.",
      default: "false",
    },
    readOnly: {
      type: "boolean",
      description:
        "Keeps the thumbs focusable and the values submitted, but ignores the pointer and the keys. A controlled change, `setValue`, or a form reset still changes the values. Inherited from a Field unless set.",
      default: "false",
    },
    invalid: {
      type: "boolean",
      description:
        "Marks every thumb with `aria-invalid` and every part that carries the state with `data-invalid`. Inherited from a Field unless set.",
      default: "false",
    },
    name: {
      type: "string",
      description:
        "The name the values are submitted under: `name` with one thumb, `name[]` once per thumb with several. Without it the slider submits nothing.",
    },
    form: {
      type: "string",
      description:
        "Associates the hidden inputs with a form by id, for a slider rendered outside the form.",
    },
    getAriaValueText: {
      type: "(value: number, index: number) => string",
      description:
        "Returns the text a screen reader announces for a thumb instead of the bare number, such as `50 percent`. Written as the thumb's `aria-valuetext`.",
    },
  },
  events: {
    onValueChange: {
      payload: "number[]",
      description:
        "Fired with every thumb's value when the slider requests a change: while the user drags, on each key press that moves a thumb, on `setValue`, and on a form reset that changes the values.",
    },
    onValueCommit: {
      payload: "number[]",
      description:
        "Fired with every thumb's value when the user finishes a change: when the pointer is released after moving a thumb, and on each key press that moves one. Not fired for `setValue`, a controlled change, or a form reset.",
    },
  },
  keyboard: sliderKeyboard,
  aria: sliderAria,
} as const satisfies ComponentSpec<SliderPart, keyof SliderProps, keyof SliderEvents>;
