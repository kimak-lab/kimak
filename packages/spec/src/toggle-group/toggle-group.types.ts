import type { CommonProps, Orientation } from "../types.js";
import type { ToggleGroupPart } from "./toggle-group.anatomy.js";

/**
 * The props of a toggle group: a set of toggle buttons that holds on/off state, one or several
 * at a time. For a set of action buttons, use a Button Group.
 *
 * The value is always an array of the pressed items' values, whether `multiple` is set or not.
 * Without `multiple` it holds at most one value, and `[]` means no item is pressed.
 */
export interface ToggleGroupProps extends CommonProps {
  /** Overrides generated ids for individual parts. Items have no generated id. */
  ids?: Partial<Record<Extract<ToggleGroupPart, "root">, string>>;
  /**
   * Lets any number of items be on. Without it at most one item is on: pressing an item turns
   * the pressed one off, and pressing the pressed item turns it off, so the group can end up
   * with no item on.
   * @default false
   */
  multiple?: boolean;
  /** Controlled values of the pressed items. Pair with `onValueChange`. */
  value?: string[];
  /**
   * Initial values of the pressed items when uncontrolled.
   * @default []
   */
  defaultValue?: string[];
  /**
   * Disables every item: they are natively disabled, leave the tab order, and ignore the
   * pointer and the keyboard.
   * @default false
   */
  disabled?: boolean;
  /**
   * The axis the arrow keys move along: ArrowLeft / ArrowRight when horizontal, ArrowUp /
   * ArrowDown when vertical. Also written as `data-orientation` for the layout.
   * @default "horizontal"
   */
  orientation?: Orientation;
  /**
   * Whether the arrow keys wrap from the last item to the first and from the first to the last.
   * @default true
   */
  loop?: boolean;
}

/** The event callbacks of a toggle group. */
export interface ToggleGroupEvents {
  /**
   * Fired with the values of the pressed items when the group requests a change: on a user
   * press and on `setValue`.
   */
  onValueChange?: (value: string[]) => void;
}

/** The props of one toggle group item. */
export interface ToggleGroupItemProps {
  /** The value the item adds to the group's value while it is on. Unique within the group. */
  value: string;
  /**
   * Disables this item: it is natively disabled and the arrow keys skip it.
   * @default false
   */
  disabled?: boolean;
}
