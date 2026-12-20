import type { ComponentSpec } from "../types.js";
import { selectAria, selectKeyboard } from "./select.a11y.js";
import type { SelectPart } from "./select.anatomy.js";
import { selectLook } from "./select.look.js";
import { selectParts } from "./select.parts.js";
import type { SelectEvents, SelectProps } from "./select.types.js";

/** The full contract of the select. */
export const selectSpec = {
  name: "select",
  kind: "machine",
  description:
    "A button that shows the chosen option and opens a list of options to choose one from, with groups, labels, and separators. It follows the WAI-ARIA select-only combobox pattern with a listbox popup: focus moves between the options, the arrow keys and typeahead highlight them, and the list closes when an option is chosen, on Escape, or on a press outside. It submits, resets, and validates with a form like a native select through a visually hidden input, and joins the Field it is rendered in.",
  parts: selectParts,
  props: {
    id: {
      type: "string",
      description:
        "The id of the trigger element, so a `<label for>` reaches the select. Every other part derives its id from it as `<id>:<part>`, and an item as `<id>:item:<value>`. Generated when omitted.",
    },
    ids: {
      type: "Partial<Record<SelectPart, string>>",
      description:
        "Overrides generated ids for individual parts. Inside a Field the trigger keeps an `id` or `ids.trigger` you set, and the field's label points at it; with neither, the trigger takes the field's control id.",
    },
    dir: {
      type: '"ltr" | "rtl"',
      description: "Text direction. In `rtl`, `start` and `end` alignment mirror.",
      default: "ltr",
    },
    value: {
      type: "string",
      description:
        'Controlled value of the selected option. Pair with `onValueChange`. Pass `""` to select nothing.',
      controlled: true,
    },
    defaultValue: {
      type: "string",
      description: 'Initial value of the selected option when uncontrolled. `""` selects nothing.',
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
        "The options with their labels, in the order of the list. The trigger shows the label of the selected value from it, so the right text is there before the list was ever rendered (server rendering, a default value). Without it the trigger shows the text of the selected item as last seen in the list, and the value itself until the list has been rendered once. It also lets typeahead select an option while the list is closed. The list is not built from `items`: it only supplies labels, so keep it in step with the rendered `SelectItem`s.",
    },
    name: {
      type: "string",
      description: "The name the value is submitted under. Without it the select submits nothing.",
    },
    form: {
      type: "string",
      description:
        "Associates the hidden input with a form by id, for a select rendered outside the form.",
    },
    autoComplete: {
      type: "string",
      description:
        "The `autocomplete` hint of the hidden input, so a browser can fill the select from a saved address or contact. A filled value is matched against `items` by value, then by label.",
    },
    disabled: {
      type: "boolean",
      description:
        "Natively disables the trigger: it leaves the tab order, nothing opens, and the value is left out of the form. Inherited from a Field unless set.",
      default: "false",
    },
    readOnly: {
      type: "boolean",
      description:
        "Keeps the trigger focusable and the list openable, and the value submitted and validated, but choosing an option only closes the list: the value does not change. Typeahead on the closed trigger does not change it either. A controlled change, `setValue`, or a form reset still changes the value. Inherited from a Field unless set.",
      default: "false",
    },
    required: {
      type: "boolean",
      description:
        "Requires an option to be selected before the form submits (native constraint validation). Inherited from a Field unless set.",
      default: "false",
    },
    invalid: {
      type: "boolean",
      description:
        "Marks the select as invalid with `aria-invalid` and `data-invalid`. Inherited from a Field unless set.",
      default: "false",
    },
    modal: {
      type: "boolean",
      description:
        "While the list is open the page does not scroll and everything outside the list is inert. Without it the page stays interactive.",
      default: "true",
    },
    side: {
      type: '"top" | "right" | "bottom" | "left"',
      description:
        "Preferred side of the trigger. Flips to the opposite side when it does not fit.",
      default: "bottom",
    },
    align: {
      type: '"start" | "center" | "end"',
      description: "Alignment against the trigger on the cross axis. `start` / `end` follow `dir`.",
      default: "start",
    },
    sideOffset: {
      type: "number",
      description: "Gap between the trigger and the positioner, in px.",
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
    loopFocus: {
      type: "boolean",
      description:
        "Whether the arrow keys wrap from the last item to the first and back. By default they stop at the ends.",
      default: "false",
    },
    closeOnEscape: {
      type: "boolean",
      description: "Close when Escape is pressed.",
      default: "true",
    },
    closeOnInteractOutside: {
      type: "boolean",
      description: "Close on a pointer down or a focus move outside the list and its trigger.",
      default: "true",
    },
  },
  events: {
    onValueChange: {
      payload: "string",
      description:
        'Fired with the value of the option to select when the select requests a change: on a user choice, on typeahead on the closed trigger, on `setValue`, and on a form reset that changes the value. `""` means that nothing is selected.',
    },
    onOpenChange: {
      payload: "boolean",
      description: "Fired when the list requests an open state change.",
    },
  },
  keyboard: selectKeyboard,
  aria: selectAria,
  look: selectLook,
  presence: {
    parts: ["positioner", "content", "item-indicator"],
    forceMount: false,
  },
} as const satisfies ComponentSpec<SelectPart, keyof SelectProps, keyof SelectEvents>;
