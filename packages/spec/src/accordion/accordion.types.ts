import type { CommonProps, Orientation } from "../types.js";
import type { AccordionPart } from "./accordion.anatomy.js";

/**
 * The props of an accordion: a stack of items that each show or hide one region of content.
 *
 * The value is always an array of the open items' values, whether `multiple` is set or not.
 * Without `multiple` it holds at most one value, and `[]` means every item is closed.
 */
export interface AccordionProps extends CommonProps {
  /**
   * Overrides the generated root id (`ids.root`), which is the `id` prop by default. Triggers
   * and contents have no overridable id: theirs derive from `id`, their part, and the item's
   * value. Items, headers, and bodies have no id.
   */
  ids?: Partial<Record<Extract<AccordionPart, "root">, string>>;
  /**
   * Lets any number of items be open. Without it at most one item is open: opening an item
   * closes the others, and pressing the trigger of the open item closes it, so the accordion can
   * always be fully collapsed.
   * @default false
   */
  multiple?: boolean;
  /**
   * Controlled values of the open items, an array whether `multiple` is set or not. Pair with
   * `onValueChange`.
   */
  value?: string[];
  /**
   * Initial values of the open items when uncontrolled. Content that starts open does not play
   * its opening animation.
   * @default []
   */
  defaultValue?: string[];
  /**
   * Stops the user from toggling any item. Every trigger becomes natively disabled and leaves
   * the tab order. The state still follows `value` and `setValue`.
   * @default false
   */
  disabled?: boolean;
  /**
   * The axis the items are laid out along, which decides the arrow keys that move focus between
   * triggers: ArrowUp / ArrowDown when vertical, ArrowLeft / ArrowRight when horizontal. Also
   * written as `data-orientation` for the layout.
   * @default "vertical"
   */
  orientation?: Orientation;
  /**
   * Whether the arrow keys wrap from the last trigger to the first and from the first to the
   * last.
   * @default true
   */
  loop?: boolean;
}

/** The event callbacks of an accordion. */
export interface AccordionEvents {
  /**
   * Fired with the values of the open items when the accordion requests a change: on a user
   * toggle and on `setValue`.
   */
  onValueChange?: (value: string[]) => void;
}

/** The props of one accordion item. */
export interface AccordionItemProps {
  /**
   * The value the item adds to the accordion's value while it is open. Unique within the
   * accordion, and not empty.
   */
  value: string;
  /**
   * Stops the user from toggling this item. Its trigger becomes natively disabled and the arrow
   * keys skip it. The item still follows `value` and `setValue`.
   * @default false
   */
  disabled?: boolean;
}

/** The props of one accordion content. */
export interface AccordionContentProps {
  /**
   * Keeps the content mounted while its item is closed. It then has the `hidden` attribute.
   * Without it the content is never `hidden`, so an exit animation can play before it is removed.
   * @default false
   */
  forceMount?: boolean;
}
