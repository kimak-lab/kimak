import type { Toaster } from "./toast.toaster.js";
import type { ToastOptions, ToastPatch } from "./toast.types.js";

/** The options a loading, success, or error message may set: all of a toast's but `id` and `type`. */
export type ToastMessageOptions = Omit<ToastOptions, "id" | "type">;

/**
 * What a settled promise shows: a title, the options of the toast, or a function that builds either
 * from the result (or the error).
 */
export type ToastPromiseMessage<TValue> =
  string | ToastMessageOptions | ((value: TValue) => string | ToastMessageOptions);

/** The three messages of `toaster.promise()`. */
export interface ToastPromiseMessages<TResult> {
  /**
   * The loading toast: a title, or its options. Set `id` to know the toast's id. The loading toast
   * has no `duration` unless you set one.
   */
  loading: string | Omit<ToastOptions, "type">;
  /** The toast the same toast turns into when the promise resolves. Omit it to close the toast instead. */
  success?: ToastPromiseMessage<TResult>;
  /** The toast the same toast turns into when the promise rejects. Omit it to close the toast instead. */
  error?: ToastPromiseMessage<unknown>;
}

function resolveMessage<TValue>(
  message: ToastPromiseMessage<TValue>,
  value: TValue,
): ToastMessageOptions {
  const resolved = typeof message === "function" ? message(value) : message;
  return typeof resolved === "string" ? { title: resolved } : resolved;
}

/**
 * Builds the patch that turns the loading toast into its final toast. Every field is set, so
 * nothing of the loading toast (its description, action, callbacks, a custom duration) survives
 * into the result, and the lifetime restarts with the default duration of the new type.
 */
function settledPatch(type: "success" | "error", options: ToastMessageOptions): ToastPatch {
  return {
    title: options.title,
    description: options.description,
    type,
    duration: options.duration,
    dismissible: options.dismissible,
    action: options.action,
    onDismiss: options.onDismiss,
    onAutoClose: options.onAutoClose,
    meta: options.meta,
  };
}

/**
 * Shows a loading toast, then turns that same toast into a success or an error toast when the
 * promise settles. A loading toast the user dismissed in the meantime stays dismissed: the update
 * is ignored.
 *
 * @returns A promise that settles like `source`, after the toast changed, so a caller can chain.
 */
export function runToastPromise<TResult>(
  toaster: Toaster,
  source: Promise<TResult> | (() => Promise<TResult>),
  messages: ToastPromiseMessages<TResult>,
): Promise<TResult> {
  const loading =
    typeof messages.loading === "string" ? { title: messages.loading } : messages.loading;
  const id = toaster.toast({ ...loading, type: "loading" });

  const settle = (
    type: "success" | "error",
    message: ToastPromiseMessage<never> | undefined,
    value: unknown,
  ): void => {
    if (message === undefined) {
      toaster.dismiss(id);
      return;
    }
    const options = resolveMessage(message as ToastPromiseMessage<unknown>, value);
    toaster.update(id, settledPatch(type, options));
  };

  // `new Promise` turns a function that throws before it returns a promise into a rejection.
  const started =
    typeof source === "function"
      ? new Promise<TResult>((resolve) => {
          resolve(source());
        })
      : source;

  return started.then(
    (result) => {
      settle("success", messages.success as ToastPromiseMessage<never> | undefined, result);
      return result;
    },
    (error: unknown) => {
      settle("error", messages.error as ToastPromiseMessage<never> | undefined, error);
      throw error;
    },
  );
}
