import type {
  ToastAction,
  ToastOptions as SpecToastOptions,
  ToastPlacement,
  ToasterProps as SpecToasterProps,
  ToastType,
} from "@kimak/spec";

export type { ToastAction, ToastPlacement, ToastType };

/** The options of a toaster: the spec props, plus the core-only `getRootNode`. */
export interface ToasterOptions extends SpecToasterProps {
  /**
   * Returns the document (or shadow root) the region lives in, for a page that renders the region
   * in another document or inside a shadow root. Defaults to the global `document`.
   */
  getRootNode?: () => Document | ShadowRoot;
}

/** The options of one toast, as given to `toaster.toast()` and `toaster.update()`. */
export type ToastOptions = SpecToastOptions;

/** What `toaster.toast()` accepts: a title, or the options of the toast. */
export type ToastInput = string | ToastOptions;

/**
 * The options of `toast(title, options)`, the call that takes the title apart from the rest: the
 * options of one toast without `title`. The shorthand methods take the same options, except that
 * they fix `type`.
 */
export type ToastTitleOptions = Omit<ToastOptions, "title">;

/** The options the shorthand methods (`success`, `error`, …) take: everything but the title and type. */
export type ToastShorthandOptions = Omit<ToastOptions, "title" | "type">;

/**
 * What `toaster.update()` accepts: the options of the toast except `id`. A key that is present
 * replaces the value, even when it is `undefined` (which clears the text, the action, a callback,
 * or `duration`, and puts `type` and `dismissible` back to their defaults); a key that is absent
 * leaves the value alone.
 */
export type ToastPatch = Omit<ToastOptions, "id">;

/** Where a toast is in its life. `queued` toasts are not shown yet. */
export type ToastState = "queued" | "open" | "closed";

/**
 * One toast, as the store keeps it. The object is replaced, never mutated, and it keeps its
 * identity for as long as the toast does not change, so an adapter can re-render one toast
 * without re-rendering the others.
 *
 * It holds the consumer's callbacks. That bends the rule that a machine context holds state only,
 * on purpose: they are the toast's data, they are set and replaced together with its text, and
 * keeping them in a second table would only add a place to forget one.
 */
export interface ToastData {
  /** The id. Unique in the toaster. */
  readonly id: string;
  /** The main text. */
  readonly title: string | undefined;
  /** Secondary text. */
  readonly description: string | undefined;
  /** The kind. */
  readonly type: ToastType;
  /**
   * The duration the consumer set, in ms, or `undefined` for the default of the toaster (or
   * `Infinity` for a `loading` toast). Use `getToastDuration()` for the effective value.
   */
  readonly duration: number | undefined;
  /** Whether the user can dismiss it: a close button, and Escape. */
  readonly dismissible: boolean;
  /** The action button, if any. */
  readonly action: ToastAction | undefined;
  /** Called once when the user or code dismisses the toast. */
  readonly onDismiss: (() => void) | undefined;
  /** Called once when the lifetime ran out. */
  readonly onAutoClose: (() => void) | undefined;
  /** The consumer's own data. */
  readonly meta: Readonly<Record<string, unknown>> | undefined;
  /** `queued` (waiting for room, not rendered), `open`, or `closed` (rendered for its exit). */
  readonly state: ToastState;
  /**
   * Counts the restarts of the lifetime: it grows when `update()` changes `type` or `duration`.
   * The effect restarts the countdown when it sees a new value.
   */
  readonly lifetime: number;
}

/**
 * The options of the toaster with every default applied: the props of its service. The object is
 * created once, so its identity is stable for the life of the toaster.
 */
export interface ToasterProps {
  /**
   * Text direction of the region, or `undefined` when the option was not given: the region then
   * emits no `dir` and follows the document.
   */
  readonly dir: "ltr" | "rtl" | undefined;
  /** Which edge of the screen the toasts stack against. */
  readonly placement: ToastPlacement;
  /** The default duration of a toast, in ms. */
  readonly duration: number;
  /** The number of toasts shown at once. At least 1. */
  readonly max: number;
  /** The accessible name of the region. */
  readonly label: string;
  /** The accessible name of the close button of a toast. */
  readonly closeLabel: string;
  /** The keys that move focus to the region. */
  readonly hotkey: readonly string[];
  /** Whether the pointer and focus pause the lifetimes. */
  readonly pauseOnInteraction: boolean;
  /** Whether a hidden page pauses the lifetimes. */
  readonly pauseOnPageIdle: boolean;
  /** Returns the document the region lives in. */
  readonly getRootNode: (() => Document | ShadowRoot) | undefined;
}

/** The state of the toaster: every toast it still knows, oldest first. */
export interface ToasterContext {
  /** Queued, open, and closed toasts in creation order. Replaced when any of them changes. */
  readonly toasts: readonly ToastData[];
}

/**
 * The events of the toaster reducer. `ADD` carries the options as the consumer wrote them, so the
 * reducer can tell an omitted key from an explicit `undefined` when it updates an existing id.
 */
export type ToasterEvent =
  | { type: "ADD"; id: string; options: ToastPatch }
  | { type: "UPDATE"; id: string; patch: ToastPatch }
  | { type: "DISMISS"; id?: string }
  | { type: "REMOVE"; id: string };

/**
 * The defaults of the toaster options. `dir` has none: the region follows the document. A `loading` toast with no `duration` of its own is the one
 * exception to `duration`: it never closes by itself.
 */
export const toasterDefaults: Readonly<Omit<ToasterProps, "dir" | "getRootNode">> = {
  placement: "bottom-end",
  duration: 5000,
  max: 3,
  label: "Notifications",
  closeLabel: "Close",
  hotkey: ["F8"],
  pauseOnInteraction: true,
  pauseOnPageIdle: true,
};

/** The duration of a toast that sets none: how long a `loading` toast stays. */
export const LOADING_DURATION = Number.POSITIVE_INFINITY;
