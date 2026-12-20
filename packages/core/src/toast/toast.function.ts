import type { Toaster, ToastShorthand } from "./toast.toaster.js";
import type { ToastOptions, ToastTitleOptions } from "./toast.types.js";

/**
 * The callable facade of a toaster, in the style of shadcn and Sonner: `toast("Saved")` shows a
 * toast, and the methods cover the rest (`toast.success()`, `toast.promise()`, `toast.dismiss()`).
 * Each method is the one of the toaster it was made for, so the facade and the toaster share their
 * toasts.
 */
export interface ToastFunction {
  /**
   * Shows a toast from its options and returns its id. Same as `toaster.toast()`.
   *
   * @example
   * ```ts
   * toast({ title: "Saved", description: "All changes are stored", type: "success" });
   * ```
   */
  (options: ToastOptions): string;
  /**
   * Shows a toast from a title and the rest of its options, like the shorthand methods, and
   * returns its id. `toast("Saved")` is the title alone.
   *
   * @example
   * ```ts
   * toast("Saved", { description: "All changes are stored", type: "success" });
   * ```
   */
  (title: string, options?: ToastTitleOptions): string;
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
  /** Shows a loading toast and turns it into a success or error toast when the promise settles. */
  promise: Toaster["promise"];
  /** Changes a queued or open toast. */
  update: Toaster["update"];
  /** Dismisses one toast, or every toast without an id. */
  dismiss: Toaster["dismiss"];
}

/**
 * Wraps a toaster in a callable facade. It touches no DOM, so it can be created at module level
 * and on a server.
 *
 * @example
 * ```ts
 * const toaster = createToaster({ placement: "top" });
 * export const toast = createToastFunction(toaster);
 *
 * toast("Saved");
 * toast.error("Could not save", { description: "Try again later" });
 * toast.dismiss();
 * ```
 */
export function createToastFunction(toaster: Toaster): ToastFunction {
  // A new function, not `toaster.toast` itself: the methods are assigned onto it, and the
  // toaster's own object must stay free of them.
  const toast = (input: string | ToastOptions, options?: ToastTitleOptions): string =>
    // Options after an options object are not part of the signature; they are ignored, not merged,
    // so a call that slipped past the types does not half-apply.
    typeof input === "string" ? toaster.toast({ ...options, title: input }) : toaster.toast(input);
  return Object.assign(toast, {
    success: toaster.success,
    error: toaster.error,
    warning: toaster.warning,
    info: toaster.info,
    loading: toaster.loading,
    promise: toaster.promise,
    update: toaster.update,
    dismiss: toaster.dismiss,
  });
}
