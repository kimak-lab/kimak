import type { ComponentSpec } from "../types.js";
import { comboboxAria, comboboxKeyboard } from "./combobox.a11y.js";
import type { ComboboxPart } from "./combobox.anatomy.js";
import { comboboxLook } from "./combobox.look.js";
import { comboboxParts } from "./combobox.parts.js";
import type { ComboboxEvents, ComboboxProps } from "./combobox.types.js";

/** The full contract of the combobox. */
export const comboboxSpec = {
  name: "combobox",
  kind: "machine",
  description:
    "A text input with a popup list of options that narrows as the user types, to choose one option, or several with `multiple`. It follows the WAI-ARIA editable combobox pattern with list autocomplete: focus stays in the input, the arrow keys move a highlight that is conveyed with `aria-activedescendant`, and the list closes when an option is chosen, on Escape, on Tab, or on a press outside. It does not filter: the consumer renders the items that match the text, so the options can come from anywhere. It submits, resets, and validates with a form through visually hidden inputs, and joins the Field it is rendered in.",
  parts: comboboxParts,
  props: {
    id: {
      type: "string",
      description:
        "The id of the input element, so a `<label for>` reaches the combobox. Every other part derives its id from it as `<id>:<part>`, and an item as `<id>:item:<value>`. Generated when omitted.",
    },
    ids: {
      type: "Partial<Record<ComboboxPart, string>>",
      description:
        "Overrides generated ids for individual parts. Inside a Field the input keeps an `id` or `ids.input` you set, and the field's label points at it; with neither, the input takes the field's control id.",
    },
    dir: {
      type: '"ltr" | "rtl"',
      description: "Text direction. In `rtl`, `start` and `end` alignment mirror.",
      default: "ltr",
    },
    multiple: {
      type: "boolean",
      description:
        "Lets any number of options be selected. Without it at most one option is selected and the input shows its label. With it the input holds only the search text, which empties after each choice, and the list stays open.",
      default: "false",
    },
    value: {
      type: "string[]",
      description:
        "Controlled values of the selected options, an array whether `multiple` is set or not. Pair with `onValueChange`. Without `multiple`, pass at most one value: the combobox does not trim a longer array.",
      controlled: true,
    },
    defaultValue: {
      type: "string[]",
      description: "Initial values of the selected options when uncontrolled.",
      default: "[]",
    },
    inputValue: {
      type: "string",
      description:
        "Controlled text of the input. Pair with `onInputValueChange`. Render the items that match it.",
      controlled: true,
    },
    defaultInputValue: {
      type: "string",
      description:
        "Initial text of the input when uncontrolled. Without it the input starts empty, or, without `multiple`, with the label of the selected option.",
      default: "",
    },
    open: {
      type: "boolean",
      description: "Controlled open state. Pair with `onOpenChange`.",
      controlled: true,
    },
    defaultOpen: {
      type: "boolean",
      description: "Initial open state when uncontrolled.",
      default: "false",
    },
    items: {
      type: "ReadonlyArray<{ value: string; label: string; disabled?: boolean }>",
      description:
        "The options with their labels, in the order of the list. The input shows the label of the selected value from it, so the right text is there before the list was ever rendered (server rendering, a default value). Without it the input shows the text of the selected item as last seen in the list, and the value itself until the list has been rendered once. Keep the array a stable reference. The item renderer of `ComboboxList` and `useComboboxItems()` read it; items you render yourself are not built from it.",
    },
    name: {
      type: "string",
      description:
        "The name the value is submitted under. Without it the combobox submits nothing. With `multiple` every selected value is submitted under it.",
    },
    form: {
      type: "string",
      description:
        "Associates the hidden inputs with a form by id, for a combobox rendered outside the form.",
    },
    disabled: {
      type: "boolean",
      description:
        "Natively disables the input, the buttons, and the hidden inputs: the input leaves the tab order, nothing opens, and the value is left out of the form. Inherited from a Field unless set.",
      default: "false",
    },
    readOnly: {
      type: "boolean",
      description:
        "Makes the input `readonly`: it stays focusable, the list does not open, and the value cannot change. The value is still submitted and validated. A controlled change, `setValue`, or a form reset still changes the value. Inherited from a Field unless set.",
      default: "false",
    },
    required: {
      type: "boolean",
      description:
        "Requires an option to be selected before the form submits (native constraint validation, through the hidden input). Inherited from a Field unless set.",
      default: "false",
    },
    invalid: {
      type: "boolean",
      description:
        "Marks the combobox as invalid with `aria-invalid` and `data-invalid`. Inherited from a Field unless set.",
      default: "false",
    },
    autoHighlight: {
      type: "boolean",
      description:
        "While the user types, highlights the first enabled item once the list has been rendered for the new text, so Enter chooses it. Without it typing leaves nothing highlighted.",
      default: "true",
    },
    openOnFocus: {
      type: "boolean",
      description: "Opens the list when the input receives focus.",
      default: "false",
    },
    openOnClick: {
      type: "boolean",
      description: "Opens the list when the input is clicked.",
      default: "true",
    },
    closeOnSelect: {
      type: "boolean",
      description:
        "Closes the list when an option is chosen. It is `true` without `multiple` and `false` with it, unless you set it.",
    },
    loopFocus: {
      type: "boolean",
      description:
        "Whether the arrow keys wrap from the last item to the first and back, as in the WAI-ARIA combobox examples.",
      default: "true",
    },
    side: {
      type: '"top" | "right" | "bottom" | "left"',
      description:
        "Preferred side of the control. Flips to the opposite side when it does not fit.",
      default: "bottom",
    },
    align: {
      type: '"start" | "center" | "end"',
      description: "Alignment against the control on the cross axis. `start` / `end` follow `dir`.",
      default: "start",
    },
    sideOffset: {
      type: "number",
      description: "Gap between the control and the positioner, in px.",
      default: "4",
    },
    alignOffset: {
      type: "number",
      description:
        "Shift along the cross axis, in px. Positive values move the list away from the aligned edge.",
      default: "0",
    },
    collisionPadding: {
      type: "number",
      description: "Minimum distance from the viewport edge, in px.",
      default: "8",
    },
    closeOnEscape: {
      type: "boolean",
      description: "Close when Escape is pressed.",
      default: "true",
    },
  },
  events: {
    onValueChange: {
      payload: "string[]",
      description:
        "Fired with the values to select when the combobox requests a change: on a user choice, on Backspace in an empty input, on the clear button, on `setValue`, and on a form reset that changes the value.",
    },
    onInputValueChange: {
      payload: "string",
      description:
        "Fired with the text the input should show when the combobox requests a change: on typing, on a choice (the text becomes the label, so a search driven by this event runs once more), when the list closes without one, on the clear button, on `setInputValue`, and on a form reset that changes the text.",
    },
    onOpenChange: {
      payload: "boolean",
      description: "Fired when the list requests an open state change.",
    },
  },
  keyboard: comboboxKeyboard,
  aria: comboboxAria,
  look: comboboxLook,
  presence: {
    parts: ["positioner", "content", "item-indicator", "empty", "clear"],
    forceMount: false,
  },
} as const satisfies ComponentSpec<ComboboxPart, keyof ComboboxProps, keyof ComboboxEvents>;
