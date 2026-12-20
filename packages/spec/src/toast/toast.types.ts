import type { Direction } from "../types.js";

/** The kinds of toast. The kind sets the live region politeness and the default duration. */
export const toastTypes = ["default", "success", "error", "warning", "info", "loading"] as const;

/** The kind of a toast. */
export type ToastType = (typeof toastTypes)[number];

/**
 * Where the region sits on the screen. `start` and `end` are logical: `end` is the right edge in
 * left-to-right text and the left edge in right-to-left text.
 */
export const toastPlacements = [
  "top-start",
  "top",
  "top-end",
  "bottom-start",
  "bottom",
  "bottom-end",
] as const;

/** Where the region sits on the screen. */
export type ToastPlacement = (typeof toastPlacements)[number];

/** The one button a toast can carry. */
export interface ToastAction {
  /** The text of the button. */
  label: string;
  /** Runs when the button is pressed. The toast is dismissed right after it. */
  onClick: () => void;
}

/**
 * The options of a toaster. They are given once, to `createToaster()`, and documented here as
 * the props of the `Toaster` component that shows it.
 */
export interface ToasterProps {
  /**
   * Text direction of the region and its toasts. When it is not set, the region emits no `dir`
   * and follows the direction of the document, so `start` and `end` placements mirror on a
   * right-to-left page without any option.
   */
  dir?: Direction;
  /**
   * Which edge of the screen the toasts stack against.
   * @default bottom-end
   */
  placement?: ToastPlacement;
  /**
   * How long a toast stays, in ms, when it sets no `duration` of its own. `Infinity` never closes
   * a toast by itself. A `loading` toast defaults to `Infinity`.
   * @default 5000
   */
  duration?: number;
  /**
   * The number of toasts shown at once. Newer toasts wait in a queue, in order, and appear as
   * others leave.
   * @default 3
   */
  max?: number;
  /**
   * The accessible name of the region.
   * @default Notifications
   */
  label?: string;
  /**
   * The accessible name of the close button of every toast, for a page in another language.
   * @default Close
   */
  closeLabel?: string;
  /**
   * The keys that move focus to the region, each written as modifiers and a key joined by `+`
   * (`F8`, `Alt+T`, `Control+Shift+M`). An empty list turns the shortcut off.
   * @default ["F8"]
   */
  hotkey?: string[];
  /**
   * Pause every lifetime while the pointer is over the region or focus is inside it.
   * @default true
   */
  pauseOnInteraction?: boolean;
  /**
   * Pause every lifetime while the page is hidden (another tab or a minimized window).
   * @default true
   */
  pauseOnPageIdle?: boolean;
}

/** The options of one toast, as given to `toast()`, `update()`, and the shorthand methods. */
export interface ToastOptions {
  /**
   * The id of the toast. Generated when omitted. Giving the id of a toast that is still shown
   * updates that toast instead of adding another.
   */
  id?: string;
  /** The main text. */
  title?: string;
  /** Secondary text under the title. */
  description?: string;
  /**
   * The kind of the toast.
   * @default default
   */
  type?: ToastType;
  /**
   * How long the toast stays, in ms. `Infinity` keeps it until it is dismissed. Defaults to the
   * toaster's `duration`, or `Infinity` for a `loading` toast. `update()` restarts the countdown
   * only when `type` or `duration` changes.
   */
  duration?: number;
  /**
   * Whether the user can dismiss the toast: it renders a close button, and Escape closes it.
   * @default true
   */
  dismissible?: boolean;
  /** One button that runs a callback and then dismisses the toast. */
  action?: ToastAction;
  /** Called once when the user or code dismisses the toast. Not called after `onAutoClose`. */
  onDismiss?: () => void;
  /** Called once when the toast closes because its lifetime ran out. Not called after `onDismiss`. */
  onAutoClose?: () => void;
  /**
   * Data of your own, kept on the toast for a custom renderer (an icon, a link). It is ignored
   * without one: the default structure does not read it.
   */
  meta?: Record<string, unknown>;
}
