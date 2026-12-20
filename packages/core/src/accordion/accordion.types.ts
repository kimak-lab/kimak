import type {
  AccordionContentProps as AccordionSpecContentProps,
  AccordionEvents,
  AccordionItemProps,
  AccordionProps as AccordionSpecProps,
  Orientation,
} from "@kimak/spec";
import type { CommonProps } from "../types.js";

export type { AccordionDataState, AccordionItemProps } from "@kimak/spec";

/** The props of the accordion machine: the spec props, `onValueChange`, and `getRootNode`. */
export interface AccordionProps extends AccordionSpecProps, AccordionEvents, CommonProps {}

/** The state of the accordion machine. */
export interface AccordionContext {
  /** Uncontrolled values of the open items. Ignored while `props.value` is defined. */
  value: string[];
  /**
   * The values of the triggers in the DOM. A content references its trigger (`aria-labelledby`)
   * only while it is in this set.
   */
  triggers: ReadonlySet<string>;
  /**
   * The values of the contents in the DOM. A trigger references its content (`aria-controls`)
   * only while it is in this set. A closed content is not rendered unless it has `forceMount`.
   */
  contents: ReadonlySet<string>;
}

/** An event of the accordion machine. */
export type AccordionEvent =
  /**
   * The user toggled the item with this value. Ignored while the accordion is disabled. The
   * handler checks the item's own `disabled` before it sends this.
   */
  | { type: "TOGGLE"; value: string }
  /** A programmatic change (`api.setValue`). Applies while disabled too. */
  | { type: "SET_VALUE"; value: string[] }
  /** The trigger with this value entered or left the DOM. */
  | { type: "TRIGGER_RENDERED"; value: string; rendered: boolean }
  /** The content with this value entered or left the DOM. */
  | { type: "CONTENT_RENDERED"; value: string; rendered: boolean };

/**
 * The slice of the snapshot every part of one item renders from, as
 * `selectAccordionItemState` returns it. Item part props depend only on it and on the item's
 * own props, so an adapter re-renders the parts of an item only when its slice changes.
 */
export interface AccordionItemState {
  /** The item's value is in the accordion's value, so the item is open. */
  open: boolean;
  /** The whole accordion is disabled. */
  accordionDisabled: boolean;
  /** The accordion's orientation, written as `data-orientation`. */
  orientation: Orientation;
  /** The item's trigger is in the DOM, so the content's `aria-labelledby` can reference it. */
  triggerRendered: boolean;
  /** The item's content is in the DOM, so the trigger's `aria-controls` can reference it. */
  contentRendered: boolean;
}

/**
 * The options every item part getter takes: the item's own props. A getter reads only what its
 * part needs from them.
 */
export type AccordionItemOptions = AccordionItemProps;

/** The options `getContentProps()` takes: the item's props and the content's `forceMount`. */
export interface AccordionContentOptions extends AccordionItemOptions, AccordionSpecContentProps {}

/** The defaults of the accordion props. */
export const accordionDefaults = {
  multiple: false,
  disabled: false,
  orientation: "vertical",
  loop: true,
} as const;

/**
 * The CSS custom properties the content size is written to. They match the `cssVars` of the
 * content part in the spec. Pass them to `trackCollapsibleContent`.
 */
export const accordionContentVars = {
  height: "--kimak-accordion-content-height",
  width: "--kimak-accordion-content-width",
} as const;
