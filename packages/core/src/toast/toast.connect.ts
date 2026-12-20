import { toastAnatomy } from "@kimak/spec";
import type { DictPropTypes, NormalizeProps, PropTypes } from "../normalize.js";
import { dataIf } from "../types.js";
import { getPresenceState } from "../platform/presence.js";
import { formatHotkeys } from "./toast.hotkey.js";
import { getVisibleToasts } from "./toast.select.js";
import type { Toaster } from "./toast.toaster.js";
import type { ToastData, ToastPlacement } from "./toast.types.js";

/** Options of {@link ToasterApi.getCloseProps}. */
export interface ToastCloseOptions {
  /**
   * The accessible name of the close button. Defaults to the `closeLabel` of the toaster, which
   * is `Close` unless it sets another. Use it to name one toast's button differently.
   */
  label?: string;
}

/** What `connectToaster()` returns: the visible toasts and the props of every part. */
export interface ToasterApi<T extends PropTypes = DictPropTypes> {
  /**
   * The toasts that are rendered, in render order: open ones, and closed ones that still play
   * their exit. Queued toasts are not listed. The array is new on every call; each toast object
   * keeps its identity while that toast is unchanged.
   */
  toasts: ToastData[];
  /** Which edge of the screen the toasts stack against. */
  placement: ToastPlacement;
  /** The props of the region that holds the toasts. Render it once. */
  getViewportProps: () => T["element"];
  /** The props of one toast. A live region: `status`, or `alert` for an error. */
  getRootProps: (id: string) => T["element"];
  /** The props of the title of a toast. */
  getTitleProps: (id: string) => T["element"];
  /** The props of the description of a toast. */
  getDescriptionProps: (id: string) => T["element"];
  /** The props of the action button of a toast. Render it only when the toast has an `action`. */
  getActionProps: (id: string) => T["button"];
  /** The props of the close button of a toast. Render it only while the toast is `dismissible`. */
  getCloseProps: (id: string, options?: ToastCloseOptions) => T["button"];
}

interface ToastHandlers {
  dismiss: () => void;
  runAction: () => void;
}

/**
 * Handlers per toaster and toast id, created once, so an adapter that renders each toast in its
 * own component gets the same function on every render. They read the live toast when they run,
 * not the one `connectToaster()` saw, so a toast that did not re-render still acts on its
 * current action.
 */
const handlerCache = new WeakMap<Toaster, Map<string, ToastHandlers>>();

function getHandlers(toaster: Toaster, id: string): ToastHandlers {
  let handlers = handlerCache.get(toaster);
  if (!handlers) {
    handlers = new Map();
    handlerCache.set(toaster, handlers);
  }
  const cached = handlers.get(id);
  if (cached) return cached;

  const created: ToastHandlers = {
    dismiss: () => {
      toaster.dismiss(id);
    },
    runAction: () => {
      const action = toaster.getToast(id)?.action;
      try {
        action?.onClick();
      } finally {
        // The toast is dismissed even when the callback throws, so the button cannot be pressed twice.
        toaster.dismiss(id);
      }
    },
  };
  handlers.set(id, created);
  return created;
}

/** Forgets the handlers of toasts that are gone, so the cache does not grow with every id. */
function pruneHandlers(toaster: Toaster, toasts: readonly ToastData[]): void {
  const handlers = handlerCache.get(toaster);
  if (!handlers || handlers.size <= toasts.length) return;
  const live = new Set(toasts.map((toast) => toast.id));
  for (const id of handlers.keys()) if (!live.has(id)) handlers.delete(id);
}

/**
 * Turns a toaster into the props of its parts. Call it on every render: it reads one snapshot and
 * does constant work, and each part getter takes the id of the toast it is for.
 *
 * @example
 * ```ts
 * const api = connectToaster(toaster, normalizeProps);
 * const viewport = api.getViewportProps();
 * for (const toast of api.toasts) {
 *   const root = api.getRootProps(toast.id);
 *   const close = toast.dismissible ? api.getCloseProps(toast.id) : null;
 * }
 * ```
 */
export function connectToaster<T extends PropTypes>(
  toaster: Toaster,
  normalize: NormalizeProps<T>,
): ToasterApi<T> {
  const { service } = toaster;
  const { context, props } = service.getSnapshot();
  const { placement, dir } = props;
  const anatomy = toastAnatomy;
  // Without a `dir` option the region emits none and inherits the direction of the document: it
  // is a child of `body`, so a right-to-left page mirrors `start` and `end` without any setup.
  const direction = dir === undefined ? {} : { dir };
  pruneHandlers(toaster, context.toasts);

  // A toast can be gone between the render that asked for it and this one; it is then drawn
  // as a closed one with the default look rather than throwing.
  const read = (id: string) => context.toasts.find((toast) => toast.id === id);

  return {
    toasts: getVisibleToasts(context.toasts, placement),
    placement,
    getViewportProps: () =>
      normalize.element({
        ...anatomy.viewport.attrs(),
        ...direction,
        role: "region",
        "aria-label": props.label,
        // The region announces nothing itself: each toast is its own live region. The attribute
        // is what a modal layer looks for to leave this element interactive when it makes the
        // rest of the page inert (see `markOthersInert`).
        "aria-live": "off",
        "aria-keyshortcuts": formatHotkeys(props.hotkey),
        tabIndex: -1,
        "data-placement": placement,
        ref: service.ref("viewport"),
      }),
    getRootProps: (id) => {
      const toast = read(id);
      const type = toast?.type ?? "default";
      const isError = type === "error";
      return normalize.element({
        ...anatomy.root.attrs(),
        ...direction,
        // Only an error interrupts the speech in progress. Everything else waits its turn.
        role: isError ? "alert" : "status",
        "aria-live": isError ? "assertive" : "polite",
        "aria-atomic": true,
        tabIndex: -1,
        "data-state": getPresenceState(toast?.state === "open"),
        "data-type": type,
        "data-placement": placement,
        "data-dismissible": dataIf(toast?.dismissible ?? true),
        ref: service.ref(`toast:${id}`),
      });
    },
    getTitleProps: () => normalize.element({ ...anatomy.title.attrs() }),
    getDescriptionProps: () => normalize.element({ ...anatomy.description.attrs() }),
    getActionProps: (id) =>
      normalize.button({
        ...anatomy.action.attrs(),
        type: "button",
        onClick: getHandlers(toaster, id).runAction,
      }),
    getCloseProps: (id, options = {}) =>
      normalize.button({
        ...anatomy.close.attrs(),
        type: "button",
        "aria-label": options.label ?? props.closeLabel,
        onClick: getHandlers(toaster, id).dismiss,
      }),
  };
}
