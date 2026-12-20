import type { CommonProps } from "../types.js";
import type { SelectItemData } from "../select/select.types.js";
import type { ComboboxPart } from "./combobox.anatomy.js";

/** The side of the control the list is placed on. */
export type ComboboxSide = "top" | "right" | "bottom" | "left";

/** Where the list sits along the edge of the control. `start` and `end` follow `dir`. */
export type ComboboxAlign = "start" | "center" | "end";

/**
 * One option the combobox knows before its list is ever rendered: the label of a value and
 * whether it can be chosen. It is the same shape as the options of a Select.
 */
export type ComboboxItemData = SelectItemData;

/**
 * The props of the combobox: a text input with a popup list of options that narrows as the user
 * types (the WAI-ARIA editable combobox with list autocomplete). It is a form control: it
 * submits, resets, and validates with a form through visually hidden inputs, and joins the Field
 * it is rendered in.
 *
 * The component does not filter. It reports the text in `inputValue` and the consumer renders the
 * items that match it, so the options can come from anywhere, a server included.
 *
 * The value is always an array of the selected options' values, whether `multiple` is set or not.
 * Without `multiple` it holds at most one value, and `[]` means that nothing is selected, so
 * option values must not be empty.
 */
export interface ComboboxProps extends CommonProps {
  /**
   * Overrides generated ids for individual parts. Inside a Field the input keeps an `id` or
   * `ids.input` you set, and the field's label points at it; with neither, the input takes the
   * field's control id.
   */
  ids?: Partial<Record<ComboboxPart, string>>;
  /**
   * Lets any number of options be selected. Without it at most one option is selected, and the
   * input shows its label.
   * @default false
   */
  multiple?: boolean;
  /**
   * Controlled values of the selected options. Pair with `onValueChange`. Without `multiple`,
   * pass at most one value: the combobox does not trim a longer array.
   */
  value?: string[];
  /**
   * Initial values of the selected options when uncontrolled.
   * @default []
   */
  defaultValue?: string[];
  /** Controlled text of the input. Pair with `onInputValueChange`. */
  inputValue?: string;
  /**
   * Initial text of the input when uncontrolled. Without it the input starts empty, or, without
   * `multiple`, with the label of the selected option.
   * @default ""
   */
  defaultInputValue?: string;
  /** Controlled open state. Pair with `onOpenChange`. */
  open?: boolean;
  /**
   * Initial open state when uncontrolled.
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * The options with their labels, in the order of the list. The input shows the label of the
   * selected option from it, so the right text is there before the list was ever rendered
   * (server rendering, a default value). Without it the input shows the text of the selected item
   * as last seen in the list, and the value itself until the list has been rendered once.
   */
  items?: ReadonlyArray<ComboboxItemData>;
  /** The name the value is submitted under. Without it the combobox submits nothing. */
  name?: string;
  /** Associates the hidden inputs with a form by id, for a combobox rendered outside the form. */
  form?: string;
  /**
   * The input, the buttons, and the hidden inputs are natively disabled, nothing opens, and the
   * value is left out of the form. Inside a Field it is inherited from the field unless set here.
   * @default false
   */
  disabled?: boolean;
  /**
   * The input is `readonly` and the list does not open, so the value cannot change. The value is
   * still submitted and validated. Inside a Field it is inherited from the field unless set here.
   * @default false
   */
  readOnly?: boolean;
  /**
   * Requires an option to be selected before the form submits (native constraint validation).
   * Inside a Field it is inherited from the field unless set here.
   * @default false
   */
  required?: boolean;
  /**
   * Marks the combobox as invalid (`aria-invalid`, `data-invalid`). Inside a Field it is
   * inherited from the field unless set here.
   * @default false
   */
  invalid?: boolean;
  /**
   * Highlights the first enabled item while the user types, so Enter chooses it. Without it
   * typing leaves nothing highlighted.
   * @default true
   */
  autoHighlight?: boolean;
  /**
   * Opens the list when the input receives focus.
   * @default false
   */
  openOnFocus?: boolean;
  /**
   * Opens the list when the input is clicked.
   * @default true
   */
  openOnClick?: boolean;
  /**
   * Closes the list when an item is chosen. Defaults to `true`, and to `false` with `multiple`.
   */
  closeOnSelect?: boolean;
  /**
   * Whether the arrow keys wrap from the last item to the first and back.
   * @default true
   */
  loopFocus?: boolean;
  /**
   * Preferred side of the control. Flips to the opposite side when it does not fit.
   * @default "bottom"
   */
  side?: ComboboxSide;
  /**
   * Alignment against the control on the cross axis. `start` / `end` follow `dir`.
   * @default "start"
   */
  align?: ComboboxAlign;
  /**
   * Gap between the control and the positioner, in px.
   * @default 4
   */
  sideOffset?: number;
  /**
   * Shift along the cross axis, in px. Positive values move the list away from the aligned edge.
   * @default 0
   */
  alignOffset?: number;
  /**
   * Minimum distance from the viewport edge, in px.
   * @default 8
   */
  collisionPadding?: number;
  /**
   * Close when Escape is pressed.
   * @default true
   */
  closeOnEscape?: boolean;
}

/** The event callbacks of the combobox root. */
export interface ComboboxEvents {
  /**
   * Fired with the values to select when the combobox requests a change: on a user choice, on
   * Backspace in an empty input, on the clear button, on `setValue`, and on a form reset that
   * changes the value.
   */
  onValueChange?: (value: string[]) => void;
  /**
   * Fired with the text the input should show when the combobox requests a change: on typing, on
   * a choice, when the list closes without one, on the clear button, on `setInputValue`, and on a
   * form reset that changes the text.
   */
  onInputValueChange?: (inputValue: string) => void;
  /** Fired when the list requests an open state change. */
  onOpenChange?: (open: boolean) => void;
}

/** The props of an item. */
export interface ComboboxItemProps {
  /** The value the combobox selects when the item is chosen. Unique within the list, not empty. */
  value: string;
  /**
   * The item cannot be highlighted or chosen.
   * @default false
   */
  disabled?: boolean;
  /**
   * The text the input shows once the item is chosen. Defaults to the text of the item's
   * `item-text` part.
   */
  textValue?: string;
}
