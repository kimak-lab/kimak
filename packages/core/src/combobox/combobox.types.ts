import type {
  ComboboxAlign,
  ComboboxEvents,
  ComboboxItemProps,
  ComboboxProps as ComboboxSpecProps,
  ComboboxSide,
} from "@kimak/spec";
import type { Position } from "../platform/position.js";
import type { CommonProps } from "../types.js";

export type { ComboboxAlign, ComboboxItemData, ComboboxSide } from "@kimak/spec";

/**
 * The props of the combobox machine: the spec props, `onValueChange`, `onInputValueChange`,
 * `onOpenChange`, and `getRootNode`.
 */
export interface ComboboxProps extends ComboboxSpecProps, ComboboxEvents, CommonProps {
  /**
   * The id of the label that names the combobox, set by the adapter from the field binding
   * (`bindComboboxFieldControl` returns it): the list is labelled by it. Not part of the
   * consumer API.
   */
  labelledBy?: string | undefined;
}

/**
 * Which item the highlight lands on once the list is mounted and has items.
 *
 * - `"selected"`: the selected item, or nothing when none is selected (opened without a key).
 * - `"first"` / `"last"`: the selected item, else the first or last enabled item (opened with
 *   ArrowDown or ArrowUp).
 * - `"auto"`: the first enabled item, again after every change of the item set until the user
 *   moves the highlight (the user typed and `autoHighlight` is on).
 */
export type ComboboxEntry = "selected" | "first" | "last" | "auto";

/** What set the highlight. The pointer's highlight is not scrolled into view. */
export type ComboboxHighlightSource = "keyboard" | "pointer" | "entry";

/** A change of the selection the user made: a choice, Backspace, or the clear button. */
export interface ComboboxChange {
  /** The values the combobox was asked to hold. */
  value: string[];
}

/** Which optional parts are in the DOM, so aria ids never dangle and effects know what to read. */
export interface ComboboxRendered {
  /** The list is mounted. The input's `aria-controls` points at it only then. */
  list: boolean;
  /** The empty message is mounted. `trackCombobox` announces it once it is. */
  empty: boolean;
}

/** The state of the combobox machine. */
export interface ComboboxContext {
  /** Uncontrolled values of the selected options. Ignored while `props.value` is set. */
  value: string[];
  /** The values the combobox had when it was created. A form reset restores them. */
  initialValue: string[];
  /** Uncontrolled text of the input. Ignored while `props.inputValue` is set. */
  inputValue: string;
  /** The text the combobox had when it was created. A form reset restores it. */
  initialInputValue: string;
  /** Uncontrolled open state. Ignored while `props.open` is defined. */
  open: boolean;
  /** Where the highlight lands once the list has items, or `null` when nothing is pending. */
  entry: ComboboxEntry | null;
  /** The value of the highlighted item, or `null` while none is. */
  highlightedValue: string | null;
  /** What set `highlightedValue`, or `null` while none is highlighted. */
  highlightSource: ComboboxHighlightSource | null;
  /**
   * Whether the list was opened or last changed by typing, so the consumer shows the items that
   * match the text. It is `false` after the list opens without typing, after a choice, and when
   * the list closes: the consumer then shows every option.
   */
  filtering: boolean;
  /** The input has focus. */
  focused: boolean;
  /**
   * How many times the user edited the text. `trackCombobox` re-applies `autoHighlight` when it
   * changes, because the consumer renders the items for the new text after the text arrives.
   */
  edits: number;
  /** Last measured placement. `null` until the positioner is measured. */
  position: Position | null;
  /** Which optional parts are in the DOM. */
  rendered: ComboboxRendered;
  /**
   * The number of items in the list as last read from the DOM, or `null` while the list is not
   * mounted or has not been read yet. `api.empty` is `itemCount === 0`.
   */
  itemCount: number | null;
  /** The ids of the group labels that are in the DOM, so a group references its label only then. */
  labels: ReadonlySet<string>;
  /**
   * The text of every item as last seen in the DOM, by value, so the input can keep showing the
   * label of the selected value once the list is unmounted. It is replaced as a whole, once per
   * batch of items read, never once per item.
   */
  itemTexts: ReadonlyMap<string, string>;
  /**
   * The last change of the selection the user made, a new object for each one, or `null` before
   * the first. It is how `trackComboboxInput` tells a user change, which a native control
   * reports with `input` and `change`, from a change through props, `setValue`, or a form reset,
   * which it does not report. Recorded even when a controlled parent keeps its value.
   */
  lastChange: ComboboxChange | null;
}

/** An event of the combobox machine. */
export type ComboboxEvent =
  /** Opens the list. `entry` says where the highlight lands (default `"selected"`). Ignored while disabled or read-only. */
  | { type: "OPEN"; entry?: ComboboxEntry }
  /**
   * Closes the list and settles the text: without `multiple` the input shows the label of the
   * selected value again (or nothing), with `multiple` it empties. `leaving` says that focus is
   * going elsewhere (Tab, a press outside): an emptied input then clears a single selection.
   */
  | { type: "CLOSE"; leaving?: boolean }
  /** Opens a closed list with `entry`, closes an open one. */
  | { type: "TOGGLE"; entry?: ComboboxEntry }
  /**
   * The user edited the text. Reports it, opens the list, resets the highlight (to the first
   * enabled item with `autoHighlight`), and starts `filtering`. Ignored while disabled or
   * read-only.
   */
  | { type: "INPUT"; value: string }
  /** A programmatic change of the text (`api.setInputValue`). Applies while disabled or read-only too. */
  | { type: "SET_INPUT_VALUE"; value: string }
  /**
   * The user chose `value`: a click, or Enter on the highlighted item. Selects it, or toggles it
   * with `multiple`, and sets or empties the text. `label` is the text of the chosen item, when
   * the handler could read it. Ignored while disabled or read-only.
   */
  | { type: "SELECT"; value: string; label?: string }
  /** The user removed the last selected value (Backspace in an empty input, `multiple`). */
  | { type: "REMOVE_LAST" }
  /**
   * The user cleared the text (the clear button, Escape on a closed list). `value` says whether
   * the selection is cleared too. Ignored while disabled or read-only.
   */
  | { type: "CLEAR"; value: boolean }
  /** A programmatic change of the selection (`api.setValue`). Applies while disabled or read-only too. */
  | { type: "SET_VALUE"; value: string[] }
  /** The resolved value changed from outside: the text follows the label of the selection. */
  | { type: "SYNC_INPUT" }
  /** The owning form was reset: restore `initialValue` and `initialInputValue`. */
  | { type: "RESET" }
  /** The input received focus. With `openOnFocus` it opens the list. */
  | { type: "FOCUS" }
  /** Focus left the control and the popup: closes the list and settles the text, as `CLOSE` with `leaving`. */
  | { type: "BLUR" }
  /** The item with this value is highlighted (`null`: none). `source` says what moved it. */
  | { type: "HIGHLIGHT"; value: string | null; source: ComboboxHighlightSource }
  | { type: "POSITION"; position: Position }
  | { type: "PART_RENDERED"; part: keyof ComboboxRendered; rendered: boolean }
  /** An item entered or left the DOM. A highlighted item that leaves clears the highlight. */
  | { type: "ITEM_RENDERED"; value: string; rendered: boolean }
  /**
   * The items of the list were read from the DOM: their texts and, when the whole list was read,
   * how many there are. A batch is one change.
   */
  | {
      type: "ITEMS";
      count?: number;
      entries: ReadonlyArray<readonly [value: string, text: string]>;
    }
  /** A group label entered or left the DOM. */
  | { type: "LABEL_RENDERED"; id: string; rendered: boolean };

/**
 * The slice of the snapshot one item renders from, as `selectComboboxItemState` returns it. Item
 * props depend only on it, on the item's own options, and on the combobox's `id`, so an adapter
 * re-renders an item only when its slice changes.
 */
export interface ComboboxItemState {
  /** The item's value is one of the selected values. */
  selected: boolean;
  /** The item is the highlighted one while the list is open. */
  highlighted: boolean;
}

/** What the adapter passes to the getter of an item. */
export type ComboboxItemOptions = ComboboxItemProps;

/** What the adapter passes to the getter of an item's text. */
export interface ComboboxItemTextOptions {
  /** The value of the item the text belongs to. */
  value: string;
}

/** What the adapter passes to the getter of an item indicator. */
export interface ComboboxItemIndicatorOptions {
  /** Whether the item the indicator is in is selected. */
  selected: boolean;
}

/** What the adapter passes to the getter of a group. */
export interface ComboboxGroupOptions {
  /** The element id of the group's label. The group references it only while the label is rendered. */
  labelId: string;
}

/** What the adapter passes to the getter of a group label. */
export interface ComboboxLabelOptions {
  /** The element id of the label. */
  id: string;
}

/** What the adapter passes to the getter of a presence part that can be force-mounted. */
export interface ComboboxPresenceOptions {
  /** The part's `forceMount` prop. While the part is not present, a force-mounted part is `hidden`. */
  forceMount?: boolean | undefined;
}

/** What the adapter passes to the getter of a per-value hidden input. */
export interface ComboboxHiddenInputOptions {
  /** One of `api.hiddenInputValues`. Render the input with the value as its key. */
  value: string;
}

/** The behavior props that have a default. */
export interface ComboboxDefaults {
  /** Whether the combobox holds several values. */
  multiple: boolean;
  /** The values a combobox without `value` and `defaultValue` starts with: none. */
  defaultValue: readonly string[];
  /** The text a combobox without a value, `inputValue`, and `defaultInputValue` starts with. */
  defaultInputValue: string;
  /** Whether typing highlights the first enabled item. */
  autoHighlight: boolean;
  /** Whether focusing the input opens the list. */
  openOnFocus: boolean;
  /** Whether clicking the input opens the list. */
  openOnClick: boolean;
  /** Whether the arrow keys wrap at the ends. */
  loopFocus: boolean;
  /** The preferred side of the control. */
  side: ComboboxSide;
  /** The alignment against the control. */
  align: ComboboxAlign;
  /** The gap between the control and the list, in px. */
  sideOffset: number;
  /** The shift along the cross axis, in px. */
  alignOffset: number;
  /** The minimum distance from the viewport edge, in px. */
  collisionPadding: number;
  /** Whether Escape closes the list. */
  closeOnEscape: boolean;
}

/**
 * The defaults of the combobox props. `closeOnSelect` has none here: it is `true` without
 * `multiple` and `false` with it (see `shouldCloseOnSelect`).
 */
export const comboboxDefaults: Readonly<ComboboxDefaults> = {
  multiple: false,
  defaultValue: [],
  defaultInputValue: "",
  autoHighlight: true,
  openOnFocus: false,
  openOnClick: true,
  loopFocus: true,
  side: "bottom",
  align: "start",
  sideOffset: 4,
  alignOffset: 0,
  collisionPadding: 8,
  closeOnEscape: true,
};
