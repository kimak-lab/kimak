import type { KeyBinding } from "../types.js";
import type { SliderPart } from "./slider.anatomy.js";

/**
 * The keys of the slider (WAI-ARIA slider and multi-thumb slider patterns). Every key acts on the
 * focused thumb and only while the slider is neither disabled nor read-only. A thumb never moves
 * past its neighbors. The four arrow keys work in both orientations, as in the APG, Radix, and
 * Base UI; only Arrow Right and Arrow Left mirror in right-to-left text.
 */
export const sliderKeyboard = [
  {
    key: "Arrow Right",
    code: "ArrowRight",
    slot: "thumb",
    when: "A thumb has focus.",
    then: "Increases the thumb's value by `step`. Decreases it instead when `dir` is `rtl` and the slider is horizontal.",
    preventDefault: true,
  },
  {
    key: "Arrow Left",
    code: "ArrowLeft",
    slot: "thumb",
    when: "A thumb has focus.",
    then: "Decreases the thumb's value by `step`. Increases it instead when `dir` is `rtl` and the slider is horizontal.",
    preventDefault: true,
  },
  {
    key: "Arrow Up",
    code: "ArrowUp",
    slot: "thumb",
    when: "A thumb has focus.",
    then: "Increases the thumb's value by `step`.",
    preventDefault: true,
  },
  {
    key: "Arrow Down",
    code: "ArrowDown",
    slot: "thumb",
    when: "A thumb has focus.",
    then: "Decreases the thumb's value by `step`.",
    preventDefault: true,
  },
  {
    key: "Shift + Arrow Right",
    code: "ArrowRight",
    shift: true,
    slot: "thumb",
    when: "A thumb has focus.",
    then: "Increases the thumb's value by `largeStep`. Decreases it instead when `dir` is `rtl` and the slider is horizontal.",
    preventDefault: true,
  },
  {
    key: "Shift + Arrow Left",
    code: "ArrowLeft",
    shift: true,
    slot: "thumb",
    when: "A thumb has focus.",
    then: "Decreases the thumb's value by `largeStep`. Increases it instead when `dir` is `rtl` and the slider is horizontal.",
    preventDefault: true,
  },
  {
    key: "Shift + Arrow Up",
    code: "ArrowUp",
    shift: true,
    slot: "thumb",
    when: "A thumb has focus.",
    then: "Increases the thumb's value by `largeStep`.",
    preventDefault: true,
  },
  {
    key: "Shift + Arrow Down",
    code: "ArrowDown",
    shift: true,
    slot: "thumb",
    when: "A thumb has focus.",
    then: "Decreases the thumb's value by `largeStep`.",
    preventDefault: true,
  },
  {
    key: "Page Up",
    code: "PageUp",
    slot: "thumb",
    when: "A thumb has focus.",
    then: "Increases the thumb's value by `largeStep`.",
    preventDefault: true,
  },
  {
    key: "Page Down",
    code: "PageDown",
    slot: "thumb",
    when: "A thumb has focus.",
    then: "Decreases the thumb's value by `largeStep`.",
    preventDefault: true,
  },
  {
    key: "Home",
    code: "Home",
    slot: "thumb",
    when: "A thumb has focus.",
    then: "Moves the thumb to its lowest value: `min`, or the previous thumb's value plus `minStepsBetweenThumbs` steps.",
    preventDefault: true,
  },
  {
    key: "End",
    code: "End",
    slot: "thumb",
    when: "A thumb has focus.",
    then: "Moves the thumb to its highest value: `max`, or the next thumb's value minus `minStepsBetweenThumbs` steps.",
    preventDefault: true,
  },
] as const satisfies readonly KeyBinding<SliderPart>[];

/** What the slider does for assistive technology. */
export const sliderAria = [
  "Every thumb has role=slider and is a tab stop, in the order of the values. aria-valuenow holds its value, aria-valuemin and aria-valuemax the slider's `min` and `max`, and aria-orientation the slider's orientation.",
  "Name every thumb: with aria-label or aria-labelledby on the thumb, or with a FieldLabel when the slider is inside a Field. A range slider needs a different name per thumb, such as `Minimum price` and `Maximum price`. Inside a Field the field's label names every thumb and wins over a thumb's own aria-label, so use a Field for a slider with one thumb and name the thumbs of a range slider yourself.",
  "Inside a Field, every thumb is labelled by the field's label (aria-labelledby) and described by the field's description and, while invalid, its error (aria-describedby). The field's label cannot point at a thumb with `for`, because a thumb is not a labelable element.",
  "When the number alone does not say what the value means, return a text from `getAriaValueText`, such as `50 percent` or `Monday`; it is written as aria-valuetext.",
  "Thumbs never cross. Each thumb's aria-valuemin and aria-valuemax stay the slider's `min` and `max`; a thumb that reaches its neighbor stops there, and the keys that would move it further do nothing.",
  "A disabled slider sets aria-disabled on every thumb and takes them out of the tab order. A read-only slider sets aria-readonly and keeps the thumbs focusable, but ignores the pointer and the keys.",
  "aria-invalid mirrors `invalid` on every thumb.",
  "The hidden inputs are aria-hidden and out of the tab order. When one receives focus, focus moves to its thumb.",
] as const;
