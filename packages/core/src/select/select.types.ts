import type {
  SelectAlign,
  SelectEvents,
  SelectItemProps,
  SelectProps as SelectSpecProps,
  SelectSide,
} from "@kimak/spec";
import type { Position } from "../platform/position.js";
import type { CommonProps } from "../types.js";

export type { SelectAlign, SelectItemData, SelectSide } from "@kimak/spec";

/**
 * The props of the select machine: the spec props, `onValueChange`, `onOpenChange`, and
 * `getRootNode`.
 */
export interface SelectProps extends SelectSpecProps, SelectEvents, CommonProps {
  /**
   * The id of the label that names the select, set by the adapter from the field binding
   * (`bindSelectFieldControl` returns it): the listbox is labelled by it instead of by the
   * trigger. Not part of the consumer API.
   */
  labelledBy?: string | undefined;
}

/**
 * What takes focus when the list opens and the selected item cannot take it (nothing is selected,
 * or the selected item is disabled).
 *
 * - `"content"`: the content itself, with nothing highlighted (opened with the pointer).
 * - `"first"` / `"last"`: the first or last enabled item (opened with the keyboard).
 */
export type SelectEntry = "content" | "first" | "last";

/** A value the user chose: a click, Enter, Space, or typeahead on the closed trigger. */
export interface SelectChange {
  /** The value the user chose. */
  value: string;
}

/** Which optional parts are in the DOM, so aria ids never dangle. */
export interface SelectRendered {
  /** The trigger is mounted. The content is labelled by it only then. */
  trigger: boolean;
  /** The content is mounted. The trigger's `aria-controls` points at it only then. */
  content: boolean;
}

/** The state of the select machine. */
export interface SelectContext {
  /** Uncontrolled value of the selected option, `""` for none. Ignored while `props.value` is set. */
  value: string;
  /**
   * The value the select had when it was created (`value`, else `defaultValue`, else `""`). A
   * form reset restores it, as a native select restores its default.
   */
  initialValue: string;
  /** Uncontrolled open state. Ignored while `props.open` is defined. */
  open: boolean;
  /** What takes focus once the list is mounted and the selected item cannot. Set by the event that opens it. */
  entry: SelectEntry;
  /** The value of the highlighted item (the one with focus), or `null` while none is. */
  highlightedValue: string | null;
  /** Last measured placement. `null` until the positioner is measured. */
  position: Position | null;
  /** Which optional parts are in the DOM. */
  rendered: SelectRendered;
  /** The ids of the group labels that are in the DOM, so a group references its label only then. */
  labels: ReadonlySet<string>;
  /**
   * The text of every item as last seen in the DOM, by value, so the trigger can keep showing
   * the label of the selected value once the list is unmounted, and show it again when another
   * value is selected later. It is replaced as a whole, once per batch of items read, never
   * once per item: a notification per mounted item would make opening a long list quadratic.
   */
  itemTexts: ReadonlyMap<string, string>;
  /**
   * The last value the user chose, a new object for each one, or `null` before the first. It is
   * how `trackSelectInput` tells a user change, which a native control reports with `input` and
   * `change`, from a change through props, `setValue`, or a form reset, which it does not report.
   * Recorded even when a controlled parent keeps its value: the user still chose.
   */
  lastChange: SelectChange | null;
}

/** An event of the select machine. */
export type SelectEvent =
  /** Opens the list. `entry` says what takes focus when no item is selected (default `"content"`). Ignored while disabled. */
  | { type: "OPEN"; entry?: SelectEntry }
  | { type: "CLOSE" }
  /** Opens a closed list with `entry`, closes an open one. */
  | { type: "TOGGLE"; entry?: SelectEntry }
  /**
   * The user chose `value`: a click, Enter, Space, or typeahead on the closed trigger. Changes
   * the value (not while read-only) and closes the list. Ignored while disabled. `label` is the
   * text of the chosen item, when the handler could read it.
   */
  | { type: "SELECT"; value: string; label?: string }
  /** A programmatic change (`api.setValue`). Applies while disabled or read-only too. */
  | { type: "SET_VALUE"; value: string }
  /** The owning form was reset: restore `initialValue`. */
  | { type: "RESET" }
  /** The item with this value is highlighted (`null`: none). */
  | { type: "HIGHLIGHT"; value: string | null }
  | { type: "POSITION"; position: Position }
  | { type: "PART_RENDERED"; part: keyof SelectRendered; rendered: boolean }
  /** An item entered or left the DOM. A highlighted item that leaves clears the highlight. */
  | { type: "ITEM_RENDERED"; value: string; rendered: boolean }
  /** The texts of items (`[value, text]`) were read from the DOM. A batch is one change. */
  | { type: "ITEM_TEXTS"; entries: ReadonlyArray<readonly [value: string, text: string]> }
  /** A group label entered or left the DOM. */
  | { type: "LABEL_RENDERED"; id: string; rendered: boolean };

/**
 * The slice of the snapshot one item renders from, as `selectSelectItemState` returns it. Item
 * props depend only on it, on the item's own options, and on the select's `id`, so an adapter
 * re-renders an item only when its slice changes.
 */
export interface SelectItemState {
  /** The item's value is the select's value. */
  selected: boolean;
  /** The item is the highlighted one: it has focus, so it is the one the keys act on. */
  highlighted: boolean;
}

/** What the adapter passes to the getter of an item. */
export type SelectItemOptions = SelectItemProps;

/** What the adapter passes to the getter of an item's text. */
export interface SelectItemTextOptions {
  /** The value of the item the text belongs to. */
  value: string;
}

/** What the adapter passes to the getter of an item indicator. */
export interface SelectItemIndicatorOptions {
  /** Whether the item the indicator is in is the selected one. */
  selected: boolean;
}

/** What the adapter passes to the getter of a group. */
export interface SelectGroupOptions {
  /** The element id of the group's label. The group references it only while the label is rendered. */
  labelId: string;
}

/** What the adapter passes to the getter of a group label. */
export interface SelectLabelOptions {
  /** The element id of the label. */
  id: string;
}

/** The behavior props that have a default. */
export interface SelectDefaults {
  /** The value a select without `value` and `defaultValue` starts with: nothing. */
  defaultValue: string;
  /** Whether the select blocks the page while it is open. */
  modal: boolean;
  /** The preferred side of the trigger. */
  side: SelectSide;
  /** The alignment against the trigger. */
  align: SelectAlign;
  /** The gap between the trigger and the list, in px. */
  sideOffset: number;
  /** The shift along the cross axis, in px. */
  alignOffset: number;
  /** The minimum distance from the viewport edge, in px. */
  collisionPadding: number;
  /** Whether the arrow keys wrap at the ends. */
  loopFocus: boolean;
  /** Whether Escape closes the list. */
  closeOnEscape: boolean;
  /** Whether a press or a focus move outside closes the list. */
  closeOnInteractOutside: boolean;
}

/** The defaults of the select props. */
export const selectDefaults: Readonly<SelectDefaults> = {
  defaultValue: "",
  modal: true,
  side: "bottom",
  align: "start",
  sideOffset: 4,
  alignOffset: 0,
  collisionPadding: 8,
  loopFocus: false,
  closeOnEscape: true,
  closeOnInteractOutside: true,
};
