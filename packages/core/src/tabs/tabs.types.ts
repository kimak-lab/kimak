import type { Orientation, TabsEvents, TabsProps as TabsSpecProps } from "@kimak/spec";
import type { CommonProps } from "../types.js";

export type { TabsContentProps, TabsTriggerProps } from "@kimak/spec";

/** The props of the tabs machine: the spec props, `onValueChange`, and `getRootNode`. */
export interface TabsProps extends TabsSpecProps, TabsEvents, CommonProps {}

/** The state of the tabs machine. */
export interface TabsContext {
  /** Uncontrolled value of the selected tab, `null` while none is. Ignored while `props.value` is defined. */
  value: string | null;
  /**
   * The value of the tab that has focus, or `null` while focus is outside the list. It is the
   * roving tab stop: that trigger has `tabIndex=0`. While it is `null` the list is the tab stop
   * and forwards focus into the tabs.
   */
  focusedValue: string | null;
  /**
   * The values of the triggers in the DOM. A panel references its trigger (`aria-labelledby`)
   * only while it is in this set.
   */
  triggers: ReadonlySet<string>;
  /**
   * The values of the panels in the DOM. A trigger references its panel (`aria-controls`) only
   * while it is in this set. An unselected panel is not rendered unless it has `forceMount`.
   */
  contents: ReadonlySet<string>;
}

/** An event of the tabs machine. */
export type TabsEvent =
  /** The user selected the tab with this value. The handler checks `disabled` before it sends this. */
  | { type: "SELECT"; value: string }
  /** A programmatic change (`api.setValue`). */
  | { type: "SET_VALUE"; value: string }
  /** The trigger with this value received focus. */
  | { type: "FOCUS"; value: string }
  /** Focus left the list. */
  | { type: "BLUR" }
  /**
   * The trigger with this value entered or left the DOM. A trigger removed while it has focus
   * fires no blur, so this is what returns the tab stop to the list.
   */
  | { type: "TRIGGER_RENDERED"; value: string; rendered: boolean }
  /** The panel with this value entered or left the DOM. */
  | { type: "CONTENT_RENDERED"; value: string; rendered: boolean };

/**
 * The slice of the snapshot one trigger renders from, as `selectTabsTriggerState` returns it.
 * Trigger props depend only on it and on the trigger's own props, so an adapter re-renders a
 * trigger only when its slice changes.
 */
export interface TabsTriggerState {
  /** The trigger's tab is the selected one. */
  active: boolean;
  /** The trigger has focus, so it is the roving tab stop. */
  focused: boolean;
  /** The trigger's panel is in the DOM, so `aria-controls` can reference it. */
  contentRendered: boolean;
  /** The tabs' orientation, written as the trigger's `data-orientation`. */
  orientation: Orientation;
}

/**
 * The slice of the snapshot one panel renders from, as `selectTabsContentState` returns it.
 * Panel props depend only on it and on the panel's own props.
 */
export interface TabsContentState {
  /** The panel's tab is the selected one, so the panel shows. */
  active: boolean;
  /** The panel's trigger is in the DOM, so `aria-labelledby` can reference it. */
  triggerRendered: boolean;
  /** The tabs' orientation, written as the panel's `data-orientation`. */
  orientation: Orientation;
}

/** The defaults of the tabs props. */
export const tabsDefaults = {
  orientation: "horizontal",
  loop: true,
  activationMode: "automatic",
} as const;
