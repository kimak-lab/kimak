import type { CommonProps } from "../types.js";
import type { SelectPart } from "./select.anatomy.js";

/** The side of the trigger the list is placed on. */
export type SelectSide = "top" | "right" | "bottom" | "left";

/** Where the list sits along the edge of the trigger. `start` and `end` follow `dir`. */
export type SelectAlign = "start" | "center" | "end";

/**
 * One option the select knows before its list is ever rendered: the label of a value and
 * whether it can be chosen.
 */
export interface SelectItemData {
  /** The value of the option. It is not empty: an empty value means that nothing is selected. */
  value: string;
  /** The text the trigger shows while the option is selected, and the text typeahead matches. */
  label: string;
  /**
   * The option cannot be chosen by typeahead on the closed trigger. Mirror the `disabled` of the
   * item with the same value.
   * @default false
   */
  disabled?: boolean;
}

/**
 * The props of the select: a button that shows the chosen option and opens a list to choose one
 * from. It is a form control: it submits, resets, and validates with a form through a visually
 * hidden input, and joins the Field it is rendered in.
 *
 * The value is the selected option's value, a `string`. The empty string `""` means that nothing
 * is selected, so option values must not be empty.
 */
export interface SelectProps extends CommonProps {
  /**
   * Overrides generated ids for individual parts. Inside a Field the trigger keeps an `id` or
   * `ids.trigger` you set, and the field's label points at it; with neither, the trigger takes
   * the field's control id.
   */
  ids?: Partial<Record<SelectPart, string>>;
  /**
   * Controlled value of the selected option. Pair with `onValueChange`. Pass `""` to select
   * nothing.
   */
  value?: string;
  /**
   * Initial value of the selected option when uncontrolled. `""` selects nothing.
   * @default ""
   */
  defaultValue?: string;
  /** Controlled open state. Pair with `onOpenChange`. */
  open?: boolean;
  /**
   * Initial open state when uncontrolled.
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * The options with their labels, in the order of the list. With it the trigger shows the right
   * label before the list was ever rendered (server rendering, a default value), and typeahead
   * on the closed trigger can find an option.
   */
  items?: ReadonlyArray<SelectItemData>;
  /** The name the value is submitted under. Without it the select submits nothing. */
  name?: string;
  /** Associates the hidden input with a form by id, for a select rendered outside the form. */
  form?: string;
  /**
   * The `autocomplete` hint of the hidden input, so a browser can fill the select from a saved
   * address or contact.
   */
  autoComplete?: string;
  /**
   * The trigger does not open the list, and the value is left out of the form. Inside a Field it
   * is inherited from the field unless set here.
   * @default false
   */
  disabled?: boolean;
  /**
   * The list can be opened and read, but choosing an option does not change the value: it only
   * closes the list. Typeahead on the closed trigger does not change it either. The value is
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
   * Marks the select as invalid (`aria-invalid`, `data-invalid`). Inside a Field it is inherited
   * from the field unless set here.
   * @default false
   */
  invalid?: boolean;
  /**
   * While open, the page does not scroll and everything outside the list is inert.
   * @default true
   */
  modal?: boolean;
  /**
   * Preferred side of the trigger. Flips to the opposite side when it does not fit.
   * @default "bottom"
   */
  side?: SelectSide;
  /**
   * Alignment against the trigger on the cross axis. `start` / `end` follow `dir`.
   * @default "start"
   */
  align?: SelectAlign;
  /**
   * Gap between the trigger and the positioner, in px.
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
   * Whether the arrow keys wrap from the last item to the first and back.
   * @default false
   */
  loopFocus?: boolean;
  /**
   * Close when Escape is pressed.
   * @default true
   */
  closeOnEscape?: boolean;
  /**
   * Close on a pointer down or a focus move outside the list and its trigger.
   * @default true
   */
  closeOnInteractOutside?: boolean;
}

/** The event callbacks of the select root. */
export interface SelectEvents {
  /**
   * Fired with the value of the option to select when the select requests a change: on a user
   * choice, on typeahead on the closed trigger, on `setValue`, and on a form reset that changes
   * the value. `""` means that nothing is selected.
   */
  onValueChange?: (value: string) => void;
  /** Fired when the list requests an open state change. */
  onOpenChange?: (open: boolean) => void;
}

/** The props of an item. */
export interface SelectItemProps {
  /** The value the select takes when the item is chosen. Not empty. */
  value: string;
  /**
   * The item cannot be highlighted or chosen. The arrow keys and typeahead skip it.
   * @default false
   */
  disabled?: boolean;
  /** The text typeahead matches. Defaults to the text of the item's `item-text` part. */
  textValue?: string;
}

/** The props of the value part. */
export interface SelectValueProps {
  /** The text shown while nothing is selected. */
  placeholder?: string;
}
