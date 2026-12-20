import { fieldStateDataAttrs } from "../field/field.parts.js";
import type { PartContract, PropContract } from "../types.js";
import type { ComboboxPart } from "./combobox.anatomy.js";

/** The `data-state` values of the control, the input, the trigger, and the list surfaces. */
export const comboboxOpenStates = ["open", "closed"] as const;

/** The `data-state` values of an item and of the indicator inside it. */
export const comboboxItemStates = ["checked", "unchecked"] as const;

const forceMount = {
  type: "boolean",
  description:
    "Keeps the part mounted while closed, for exit animations driven by your own code or for content that must stay in the DOM.",
  default: "false",
} as const satisfies PropContract;

/** The CSS variables the positioner sets. There is no arrow, so there are no arrow variables. */
const positionerCssVars = {
  "--kimak-available-width": "The width the list can take without leaving the viewport, in px.",
  "--kimak-available-height": "The height the list can take without leaving the viewport, in px.",
  "--kimak-anchor-width":
    "The width of the control, the wrapper of the input and its buttons, in px. Use it as a `width` or `min-width` to make the list as wide as the control.",
  "--kimak-anchor-height": "The height of the control, in px.",
} as const;

/** The part contracts of the combobox. */
export const comboboxParts = {
  control: {
    slot: "control",
    tag: "div",
    description:
      "The wrapper around the input and its buttons. The list is anchored to it, so the list is as wide as the whole control. A press on it that is not on the input keeps focus in the input.",
    dataAttrs: ["data-state", "data-focus", ...fieldStateDataAttrs],
    dataStates: comboboxOpenStates,
  },
  input: {
    slot: "input",
    tag: "input",
    role: "combobox",
    description:
      'The text input, a native `input` with `type="text"` and role combobox. It keeps focus the whole time: the highlighted option is conveyed with `aria-activedescendant`, never by moving focus. Its name comes from a label (a `<label for>` pointing at the combobox\'s `id`, a FieldLabel, `aria-label`, or `aria-labelledby`). It carries the component `id` and never a `name`: the value is submitted through the hidden inputs. Its `placeholder` is the native attribute.',
    dataAttrs: ["data-state", ...fieldStateDataAttrs],
    dataStates: comboboxOpenStates,
    ariaAttrs: [
      "aria-autocomplete",
      "aria-expanded",
      "aria-controls",
      "aria-activedescendant",
      "aria-required",
      "aria-invalid",
      "aria-describedby",
    ],
    props: {
      hiddenInputProps: {
        type: "object",
        description:
          "Attributes and listeners for the main hidden input, such as the `ref` and the change listener of a form library. Its `type`, `name`, and value belong to the combobox.",
      },
    },
  },
  trigger: {
    slot: "trigger",
    tag: "button",
    description:
      "An optional button, usually a chevron, that toggles the list. It is out of the tab order and never takes focus: pressing it keeps focus in the input. It needs an accessible name, so pass an `aria-label`.",
    dataAttrs: ["data-state", "data-disabled", "data-readonly"],
    dataStates: comboboxOpenStates,
    ariaAttrs: ["aria-haspopup", "aria-expanded", "aria-controls"],
  },
  clear: {
    slot: "clear",
    tag: "button",
    description:
      "An optional button that clears the selection and the text and keeps focus in the input. It is out of the tab order, needs an accessible name (pass an `aria-label`), and is rendered only while there is something to clear, unless `forceMount` is set.",
    dataAttrs: ["data-state", "data-disabled", "data-readonly"],
    dataStates: comboboxOpenStates,
    props: { forceMount },
  },
  positioner: {
    slot: "positioner",
    tag: "div",
    description: "The fixed-position wrapper that places the list next to the control.",
    dataAttrs: ["data-state", "data-side", "data-align"],
    dataStates: comboboxOpenStates,
    props: { forceMount },
    cssVars: positionerCssVars,
  },
  content: {
    slot: "content",
    tag: "div",
    description:
      "The popup surface that holds the list and the empty message. A press anywhere on it keeps focus in the input.",
    dataAttrs: ["data-state", "data-side", "data-align"],
    dataStates: comboboxOpenStates,
    props: { forceMount },
  },
  list: {
    slot: "list",
    tag: "div",
    role: "listbox",
    description:
      "The listbox that holds the items, the groups, and the separators. It is labelled by the field's label when a Field provides one, otherwise pass an `aria-label` or `aria-labelledby`. Keep it rendered while the popup is open, even when it holds no items: the empty message is a sibling of it.",
    dataAttrs: [],
    ariaAttrs: ["aria-labelledby", "aria-multiselectable"],
  },
  item: {
    slot: "item",
    tag: "div",
    role: "option",
    description:
      "One option of the list. It never takes focus: the combobox highlights it with `aria-activedescendant`. A click on it, or Enter while it is highlighted, chooses its value.",
    dataAttrs: ["data-state", "data-value", "data-highlighted", "data-disabled"],
    dataStates: comboboxItemStates,
    ariaAttrs: ["aria-selected", "aria-disabled"],
    props: {
      value: {
        type: "string",
        description:
          "The value the combobox selects when the item is chosen. Unique within the list, and not empty.",
        required: true,
      },
      disabled: {
        type: "boolean",
        description:
          "The item cannot be highlighted or chosen. The arrow keys skip it, and a click on it does nothing.",
        default: "false",
      },
      textValue: {
        type: "string",
        description:
          "The text the input shows once the item is chosen. Defaults to the text of the item's `item-text` part, so set it when the label is not plain text.",
      },
    },
  },
  "item-text": {
    slot: "item-text",
    tag: "span",
    description:
      "The label of an item: the text the input shows while the item is selected. Put the icons and badges of an item outside it.",
    dataAttrs: [],
  },
  "item-indicator": {
    slot: "item-indicator",
    tag: "span",
    description:
      "A decorative mark inside an item. It is rendered only inside a selected item, unless `forceMount` is set.",
    dataAttrs: ["data-state"],
    dataStates: comboboxItemStates,
    ariaAttrs: ["aria-hidden"],
    props: { forceMount },
  },
  empty: {
    slot: "empty",
    tag: "div",
    description:
      'The message shown while the list holds no items, such as "No results". It is rendered only then, unless `forceMount` is set (the part is then `hidden` while the list holds items). Render it next to the list, not inside it. Its text is announced once through the shared live region when it appears.',
    dataAttrs: ["data-state"],
    dataStates: comboboxOpenStates,
    props: { forceMount },
  },
  group: {
    slot: "group",
    tag: "div",
    role: "group",
    description: "Groups related items. It is labelled by its label when one is rendered.",
    dataAttrs: [],
    ariaAttrs: ["aria-labelledby"],
  },
  label: {
    slot: "label",
    tag: "div",
    description:
      "The visible name of a group. It is not an item: it cannot be highlighted or chosen.",
    dataAttrs: [],
  },
  separator: {
    slot: "separator",
    tag: "div",
    description:
      "A line between two sets of items. It is decoration and is hidden from assistive technology, because a listbox may contain only options and groups.",
    dataAttrs: [],
    ariaAttrs: ["aria-hidden"],
  },
  hiddenInput: {
    slot: "hiddenInput",
    tag: "input",
    description:
      "The visually hidden native inputs that carry the value, rendered by the input part right after the visible input. Without `multiple` there is one input with the `name` and the selected value. With `multiple` the main input has no `name` and only takes part in validation and change events, and one more input per selected value carries the `name`, which is what a native multiple select submits. They mirror the value so the form submits, resets, and validates (`required`) it. They are not a component of their own, and the main input's props go through the input's `hiddenInputProps`.",
    dataAttrs: [],
    ariaAttrs: ["aria-hidden"],
  },
} as const satisfies Record<ComboboxPart, PartContract<ComboboxPart>>;
