import type { CommonProps, Orientation } from "../types.js";
import type { TabsPart } from "./tabs.anatomy.js";

/** Every value of the `activationMode` prop. */
export const tabsActivationModes = ["automatic", "manual"] as const;

/** When a tab becomes the selected one: as soon as it receives focus, or only on request. */
export type TabsActivationMode = (typeof tabsActivationModes)[number];

/**
 * The props of tabs: a list of tab triggers and the panels they show, one panel at a time.
 *
 * The value is the selected tab's value, a `string`. Give the tabs a `defaultValue`: without a
 * value no tab is selected and no panel shows.
 */
export interface TabsProps extends CommonProps {
  /**
   * Overrides the generated root id (`ids.root`), which is the `id` prop by default, and the
   * list id (`ids.list`). Triggers and panels have no overridable id: theirs derive from `id`
   * and the tab's value.
   */
  ids?: Partial<Record<Extract<TabsPart, "root" | "list">, string>>;
  /**
   * Controlled value of the selected tab. Pair with `onValueChange`. An empty string selects no
   * tab, so a controlled parent can clear the selection.
   */
  value?: string;
  /**
   * Initial value of the selected tab when uncontrolled. Without it no tab is selected.
   */
  defaultValue?: string;
  /**
   * The axis the tabs are laid out along, which decides the arrow keys that move focus:
   * ArrowLeft / ArrowRight when horizontal, ArrowUp / ArrowDown when vertical. Also written as
   * `data-orientation` and `aria-orientation` for the layout.
   * @default "horizontal"
   */
  orientation?: Orientation;
  /**
   * Whether the arrow keys wrap from the last tab to the first and from the first to the last.
   * @default true
   */
  loop?: boolean;
  /**
   * When a tab is selected. With `automatic` a tab is selected as soon as it receives focus, so
   * the arrow keys switch panels. With `manual` focus and selection are separate: the arrow keys
   * only move focus, and Space, Enter, or a click selects. Prefer `manual` when showing a panel
   * is slow.
   * @default "automatic"
   */
  activationMode?: TabsActivationMode;
}

/** The event callbacks of tabs. */
export interface TabsEvents {
  /**
   * Fired with the value of the tab the tabs request to select: on a user selection and on
   * `setValue`. It does not fire when the requested tab is already selected.
   */
  onValueChange?: (value: string) => void;
}

/** The props of one tab trigger. */
export interface TabsTriggerProps {
  /**
   * The value that identifies the tab. Unique within the tabs, and not empty: an empty value is
   * never selected. The panel with the same value is the one this tab shows.
   */
  value: string;
  /**
   * Makes the trigger natively disabled: it cannot be selected and the arrow keys skip it.
   * @default false
   */
  disabled?: boolean;
}

/** The props of one tab panel. */
export interface TabsContentProps {
  /** The value of the tab that shows this panel. Not empty: an empty value is never selected. */
  value: string;
  /**
   * Keeps the panel mounted while its tab is not selected. It then has the `hidden` attribute.
   * Without it the panel is never `hidden`, so an exit animation can play before it is removed.
   * @default false
   */
  forceMount?: boolean;
}
