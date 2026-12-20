import type { Snapshot } from "../machine.js";
import { createToastIdGenerator } from "./toast.ids.js";
import { createToasterMachine, type ToasterService } from "./toast.machine.js";
import { runToastPromise, type ToastPromiseMessages } from "./toast.promise.js";
import type {
  ToastData,
  ToastInput,
  ToastOptions,
  ToastPatch,
  ToastShorthandOptions,
  ToasterContext,
  ToasterEvent,
  ToasterOptions,
  ToasterProps,
} from "./toast.types.js";

/** A shorthand method: a toast of one type from a title and optional options. */
export type ToastShorthand = (title: string, options?: ToastShorthandOptions) => string;

/**
 * A toast store that lives outside any component. Create it once, at module level, call it from
 * anywhere, and render one `Toaster` for it.
 *
 * `subscribe` and `getSnapshot` follow the contract of a kernel service, so the selector hooks of
 * the adapters take a toaster as they take a service.
 */
export interface Toaster {
  /** The kernel service that holds the toasts. Adapters pass it to `connectToaster()`. */
  readonly service: ToasterService;
  /**
   * Shows a toast and returns its id. A string is the title. The id of a toast that is still
   * shown updates that toast instead of adding one. When `max` toasts are open the new one waits
   * in the queue and its lifetime starts when it is shown.
   */
  toast: (input: ToastInput) => string;
  /** Shows a `success` toast. */
  success: ToastShorthand;
  /** Shows an `error` toast, announced at once. */
  error: ToastShorthand;
  /** Shows a `warning` toast. */
  warning: ToastShorthand;
  /** Shows an `info` toast. */
  info: ToastShorthand;
  /** Shows a `loading` toast, which stays until it is updated or dismissed. */
  loading: ToastShorthand;
  /**
   * Changes a queued or open toast. A key that is present replaces the value; a key that is
   * absent leaves it. A new `type` or `duration` restarts the lifetime. Ignored for a closed or
   * unknown toast: a dismissed toast never comes back.
   */
  update: (id: string, patch: ToastPatch) => void;
  /**
   * Dismisses one toast, or every toast without an id. An open toast starts its exit (it closes
   * and stays rendered until the adapter removes it); a queued toast is dropped, as it was never
   * shown. Calls `onDismiss` once for each toast it ends.
   */
  dismiss: (id?: string) => void;
  /**
   * Drops a toast at once. Adapters call it when the exit animation of a closed toast is done.
   * Safe to call twice and for an unknown id. Removing a toast that is still open or queued ends
   * it like `dismiss()` does.
   */
  remove: (id: string) => void;
  /**
   * Closes an open toast because its lifetime ran out, and calls `onAutoClose`. `trackToaster()`
   * calls it when a timer ends; it is not meant for application code (use `dismiss`).
   */
  autoClose: (id: string) => void;
  /**
   * Shows a loading toast, then turns the same toast into a success or error toast when the
   * promise settles.
   *
   * @returns A promise that settles with the result or the error of `source`, after the toast has
   * changed.
   */
  promise: <TResult>(
    source: Promise<TResult> | (() => Promise<TResult>),
    messages: ToastPromiseMessages<TResult>,
  ) => Promise<TResult>;
  /** Registers a listener that runs after every change. Returns a function that removes it. */
  subscribe: ToasterService["subscribe"];
  /**
   * The current snapshot: `context.toasts` (every toast, oldest first, including queued and
   * closed ones) and `props` (the options with their defaults). Its identity changes only when a
   * toast changes, and every toast object keeps its identity while that toast is unchanged.
   */
  getSnapshot: () => Snapshot<ToasterContext, ToasterProps>;
  /** One toast by id, in any state, or `undefined`. */
  getToast: (id: string) => ToastData | undefined;
}

/** Runs the callbacks in order and throws the first error after all of them ran. */
function runCallbacks(callbacks: Array<(() => void) | undefined>): void {
  let failed = false;
  let failure: unknown;
  for (const callback of callbacks) {
    try {
      callback?.();
    } catch (error) {
      if (!failed) {
        failed = true;
        failure = error;
      }
    }
  }
  if (failed) throw failure;
}

/**
 * Creates a toaster: the store of toasts, with the functions that add, change, and close them.
 *
 * It touches no DOM, so it can be created at module level, during server rendering, and called
 * from event handlers, a data layer, or code outside the UI framework. Lifetimes are timers that
 * `trackToaster()` creates while a `Toaster` is mounted: toasts added before that (or on a
 * server) wait, and their lifetimes start when the region mounts and they are visible.
 *
 * @example
 * ```ts
 * export const toaster = createToaster({ placement: "bottom-end", max: 3 });
 *
 * toaster.success("Saved");
 * const id = toaster.loading("Uploading…");
 * toaster.update(id, { type: "success", title: "Uploaded" });
 * toaster.promise(save(), { loading: "Saving…", success: "Saved", error: "Could not save" });
 * ```
 */
export function createToaster(options: ToasterOptions = {}): Toaster {
  const service = createToasterMachine(options);
  const getToast = (id: string): ToastData | undefined =>
    service.getSnapshot().context.toasts.find((toast) => toast.id === id);
  const generateId = createToastIdGenerator((id) => getToast(id) !== undefined);

  /**
   * Sends an event, then calls the callbacks of the toasts it ended. They run after the store has
   * settled and its subscribers were told, so a callback may add another toast.
   */
  const dispatch = (event: ToasterEvent, reason: "dismiss" | "auto"): void => {
    const before = service.getSnapshot().context.toasts;
    service.send(event);
    const after = service.getSnapshot().context.toasts;
    if (before === after) return;
    const current = new Map(after.map((toast) => [toast.id, toast]));
    const callbacks: Array<(() => void) | undefined> = [];
    for (const toast of before) {
      if (toast.state === "closed") continue;
      const next = current.get(toast.id);
      if (next && next.state !== "closed") continue;
      callbacks.push(reason === "auto" ? toast.onAutoClose : toast.onDismiss);
    }
    runCallbacks(callbacks);
  };

  const toast = (input: ToastInput): string => {
    const { id: given, ...rest }: ToastOptions =
      typeof input === "string" ? { title: input } : input;
    const id = given ?? generateId();
    dispatch({ type: "ADD", id, options: rest }, "dismiss");
    return id;
  };

  const shorthand =
    (type: "success" | "error" | "warning" | "info" | "loading"): ToastShorthand =>
    (title, shorthandOptions) =>
      toast({ ...shorthandOptions, title, type });

  const toaster: Toaster = {
    service,
    toast,
    success: shorthand("success"),
    error: shorthand("error"),
    warning: shorthand("warning"),
    info: shorthand("info"),
    loading: shorthand("loading"),
    update: (id, patch) => {
      dispatch({ type: "UPDATE", id, patch }, "dismiss");
    },
    dismiss: (id) => {
      dispatch(id === undefined ? { type: "DISMISS" } : { type: "DISMISS", id }, "dismiss");
    },
    remove: (id) => {
      dispatch({ type: "REMOVE", id }, "dismiss");
    },
    autoClose: (id) => {
      if (getToast(id)?.state !== "open") return;
      dispatch({ type: "DISMISS", id }, "auto");
    },
    promise: (source, messages) => runToastPromise(toaster, source, messages),
    subscribe: service.subscribe,
    getSnapshot: service.getSnapshot,
    getToast,
  };
  return toaster;
}
