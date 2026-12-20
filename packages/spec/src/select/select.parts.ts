import { fieldStateDataAttrs } from "../field/field.parts.js";
import type { PartContract, PropContract } from "../types.js";
import type { SelectPart } from "./select.anatomy.js";

/** The `data-state` values of the trigger, the positioner, and the content. */
export const selectOpenStates = ["open", "closed"] as const;

/** The `data-state` values of an item and of the indicator inside it. */
export const selectItemStates = ["checked", "unchecked"] as const;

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
    "The width of the trigger, in px. Use it as a `min-width` to make the list at least as wide as the trigger.",
  "--kimak-anchor-height": "The height of the trigger, in px.",
} as const;

/** The part contracts of the select. */
export const selectParts = {
  trigger: {
    slot: "trigger",
    tag: "button",
    role: "combobox",
    description:
      "The button that shows the selected option and opens the list. It is a native button with role combobox, so its name comes from a label (a `<label for>` pointing at the select's `id`, a FieldLabel, `aria-label`, or `aria-labelledby`), not from its content: the content is the combobox value. It carries the component `id`.",
    dataAttrs: ["data-state", "data-placeholder", ...fieldStateDataAttrs],
    dataStates: selectOpenStates,
    ariaAttrs: [
      "aria-haspopup",
      "aria-expanded",
      "aria-controls",
      "aria-required",
      "aria-readonly",
      "aria-invalid",
    ],
    props: {
      hiddenInputProps: {
        type: "object",
        description:
          "Attributes and listeners for the hidden input, such as the `ref` and the change listener of a form library. Its `type` and value belong to the select.",
      },
    },
  },
  value: {
    slot: "value",
    tag: "span",
    description:
      "Inside the trigger: shows the label of the selected option, or the placeholder while nothing is selected. Its children replace both.",
    dataAttrs: ["data-placeholder"],
    props: {
      placeholder: {
        type: "string",
        description: "The text shown while nothing is selected.",
      },
    },
  },
  icon: {
    slot: "icon",
    tag: "span",
    owner: "adapter",
    description:
      "A decorative slot inside the trigger for the chevron. It is hidden from assistive technology and has no behavior.",
    dataAttrs: [],
    ariaAttrs: ["aria-hidden"],
  },
  positioner: {
    slot: "positioner",
    tag: "div",
    description: "The fixed-position wrapper that places the list next to the trigger.",
    dataAttrs: ["data-state", "data-side", "data-align"],
    dataStates: selectOpenStates,
    props: { forceMount },
    cssVars: positionerCssVars,
  },
  content: {
    slot: "content",
    tag: "div",
    role: "listbox",
    description:
      "The list of options. It is labelled by the select's label when a Field provides one, else by the trigger. It takes focus when the list is opened without a selected option, and nothing is highlighted while it has focus. When an option is selected, that option takes focus instead, and it is scrolled into view, also in a long list that only gets its height once it has been positioned.",
    dataAttrs: ["data-state", "data-side", "data-align"],
    dataStates: selectOpenStates,
    ariaAttrs: ["aria-labelledby"],
    props: { forceMount },
  },
  item: {
    slot: "item",
    tag: "div",
    role: "option",
    description:
      "One option of the list. A click, Enter, or Space on it selects its value and closes the list.",
    dataAttrs: ["data-state", "data-value", "data-highlighted", "data-disabled"],
    dataStates: selectItemStates,
    ariaAttrs: ["aria-selected", "aria-disabled"],
    props: {
      value: {
        type: "string",
        description:
          "The value the select takes when the item is chosen. Unique within the list, and not empty: an empty value means that nothing is selected.",
        required: true,
      },
      disabled: {
        type: "boolean",
        description:
          "The item cannot be highlighted or chosen. The arrow keys and typeahead skip it, and a click on it does nothing.",
        default: "false",
      },
      textValue: {
        type: "string",
        description:
          "The text typeahead matches against. Defaults to the text of the item's `item-text` part, so set it when the label is not plain text.",
      },
    },
  },
  "item-text": {
    slot: "item-text",
    tag: "span",
    description:
      "The label of an item: the text the trigger shows while the item is selected and the text typeahead matches. Put the icons and badges of an item outside it.",
    dataAttrs: [],
  },
  "item-indicator": {
    slot: "item-indicator",
    tag: "span",
    description:
      "A decorative mark inside an item. It is rendered only inside the selected item, unless `forceMount` is set.",
    dataAttrs: ["data-state"],
    dataStates: selectItemStates,
    ariaAttrs: ["aria-hidden"],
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
      "A visually hidden native text input after the trigger, with the select's `name` and its value. It mirrors the value so the form submits, resets, and validates it (`required`), and it reports user changes with native input events. The trigger renders it; it is not a component of its own, and its props go through the trigger's `hiddenInputProps`.",
    dataAttrs: [],
    ariaAttrs: ["aria-hidden"],
  },
} as const satisfies Record<SelectPart, PartContract<SelectPart>>;
