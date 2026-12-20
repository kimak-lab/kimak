import {
  LOADING_DURATION,
  type ToastData,
  type ToastPatch,
  type ToasterContext,
  type ToasterEvent,
  type ToasterProps,
} from "./toast.types.js";

/**
 * The effective duration of a toast, in ms: its own `duration`, else `Infinity` for a `loading`
 * toast, else the default of the toaster. `Infinity` means the toast never closes by itself.
 */
export function getToastDuration(toast: ToastData, props: Pick<ToasterProps, "duration">): number {
  if (toast.duration !== undefined) return toast.duration;
  return toast.type === "loading" ? LOADING_DURATION : props.duration;
}

function has<TKey extends keyof ToastPatch>(patch: ToastPatch, key: TKey): boolean {
  return Object.prototype.hasOwnProperty.call(patch, key);
}

function createToast(id: string, options: ToastPatch): ToastData {
  return {
    id,
    title: options.title,
    description: options.description,
    type: options.type ?? "default",
    duration: options.duration,
    dismissible: options.dismissible ?? true,
    action: options.action,
    onDismiss: options.onDismiss,
    onAutoClose: options.onAutoClose,
    meta: options.meta,
    state: "queued",
    lifetime: 0,
  };
}

/**
 * Applies a patch to a toast. Returns the same object when nothing changes, so an unchanged toast
 * keeps its identity and its subscribers are not woken. A new `type` or `duration` bumps
 * `lifetime`, which tells the effect to restart the countdown.
 */
function patchToast(toast: ToastData, patch: ToastPatch): ToastData {
  const type = has(patch, "type") ? (patch.type ?? "default") : toast.type;
  const duration = has(patch, "duration") ? patch.duration : toast.duration;
  const next: ToastData = {
    ...toast,
    title: has(patch, "title") ? patch.title : toast.title,
    description: has(patch, "description") ? patch.description : toast.description,
    type,
    duration,
    dismissible: has(patch, "dismissible") ? (patch.dismissible ?? true) : toast.dismissible,
    action: has(patch, "action") ? patch.action : toast.action,
    onDismiss: has(patch, "onDismiss") ? patch.onDismiss : toast.onDismiss,
    onAutoClose: has(patch, "onAutoClose") ? patch.onAutoClose : toast.onAutoClose,
    meta: has(patch, "meta") ? patch.meta : toast.meta,
    lifetime:
      type !== toast.type || duration !== toast.duration ? toast.lifetime + 1 : toast.lifetime,
  };
  const changed = (Object.keys(next) as Array<keyof ToastData>).some(
    (key) => !Object.is(next[key], toast[key]),
  );
  return changed ? next : toast;
}

/**
 * Opens queued toasts, oldest first, while fewer than `max` are open. Closed toasts (still
 * playing their exit) do not count, so a waiting toast appears as soon as another is dismissed.
 * Returns the same array when nothing is promoted.
 */
function promote(toasts: readonly ToastData[], max: number): readonly ToastData[] {
  let open = toasts.filter((toast) => toast.state === "open").length;
  if (open >= max || !toasts.some((toast) => toast.state === "queued")) return toasts;
  return toasts.map((toast) => {
    if (toast.state !== "queued" || open >= max) return toast;
    open += 1;
    return { ...toast, state: "open" };
  });
}

function commit(
  context: ToasterContext,
  toasts: readonly ToastData[],
  props: ToasterProps,
): ToasterContext {
  const promoted = promote(toasts, props.max);
  const unchanged =
    promoted.length === context.toasts.length &&
    promoted.every((toast, index) => toast === context.toasts[index]);
  return unchanged ? context : { toasts: promoted };
}

/**
 * The reducer of the toaster. Pure: callbacks, timers, and the DOM are the toaster's and the
 * effect's business. It returns the same context when nothing changed.
 *
 * - `ADD` with the id of a toast that is queued or open updates that toast; with the id of a
 *   closed toast (still playing its exit) it replaces it with a new one; otherwise it appends a
 *   toast, which opens at once when there is room and waits in the queue when there is not.
 * - `UPDATE` patches a queued or open toast and ignores a closed or unknown one.
 * - `DISMISS` closes an open toast and drops a queued one (it was never shown), for one id or,
 *   without an id, for all of them.
 * - `REMOVE` drops a toast whatever its state.
 */
export function reduceToaster(
  context: ToasterContext,
  event: ToasterEvent,
  props: ToasterProps,
): ToasterContext {
  const { toasts } = context;
  switch (event.type) {
    case "ADD": {
      const existing = toasts.find((toast) => toast.id === event.id);
      if (existing && existing.state !== "closed") {
        return commit(
          context,
          toasts.map((toast) => (toast === existing ? patchToast(toast, event.options) : toast)),
          props,
        );
      }
      const kept = existing ? toasts.filter((toast) => toast !== existing) : toasts;
      return commit(context, [...kept, createToast(event.id, event.options)], props);
    }
    case "UPDATE": {
      const existing = toasts.find((toast) => toast.id === event.id);
      if (!existing || existing.state === "closed") return context;
      return commit(
        context,
        toasts.map((toast) => (toast === existing ? patchToast(toast, event.patch) : toast)),
        props,
      );
    }
    case "DISMISS": {
      const next: ToastData[] = [];
      for (const toast of toasts) {
        if (event.id !== undefined && toast.id !== event.id) next.push(toast);
        else if (toast.state === "open") next.push({ ...toast, state: "closed" });
        else if (toast.state === "closed") next.push(toast);
      }
      return commit(context, next, props);
    }
    case "REMOVE":
      return commit(
        context,
        toasts.filter((toast) => toast.id !== event.id),
        props,
      );
    default: {
      const exhaustive: never = event;
      return exhaustive;
    }
  }
}
