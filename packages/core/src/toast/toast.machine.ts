import { createService, type Service } from "../machine.js";
import { reduceToaster } from "./toast.reducer.js";
import {
  toasterDefaults,
  type ToasterContext,
  type ToasterEvent,
  type ToasterOptions,
  type ToasterProps,
} from "./toast.types.js";

/** The running store of a toaster: a kernel service whose context holds the toasts. */
export type ToasterService = Service<ToasterContext, ToasterProps, ToasterEvent>;

/**
 * Applies the defaults to the options of a toaster. Run once: the result is the props of the
 * service and never changes, so its identity can key caches.
 *
 * `max` is clamped to at least 1, and an invalid duration (`NaN`, negative) falls back to the
 * default.
 */
export function resolveToasterOptions(options: ToasterOptions = {}): ToasterProps {
  const max = options.max ?? toasterDefaults.max;
  const duration = options.duration ?? toasterDefaults.duration;
  return {
    dir: options.dir,
    placement: options.placement ?? toasterDefaults.placement,
    duration: Number.isNaN(duration) || duration < 0 ? toasterDefaults.duration : duration,
    max: Number.isNaN(max) ? toasterDefaults.max : Math.max(1, Math.floor(max)),
    label: options.label ?? toasterDefaults.label,
    closeLabel: options.closeLabel ?? toasterDefaults.closeLabel,
    hotkey: [...(options.hotkey ?? toasterDefaults.hotkey)],
    pauseOnInteraction: options.pauseOnInteraction ?? toasterDefaults.pauseOnInteraction,
    pauseOnPageIdle: options.pauseOnPageIdle ?? toasterDefaults.pauseOnPageIdle,
    getRootNode: options.getRootNode,
  };
}

/**
 * Creates the service behind a toaster. Its context holds every toast; `createToaster()` wraps
 * it with the imperative API. The kernel fits a store that lives outside any component: it has no
 * DOM access, its snapshot only changes identity when a toast changes, and `useSelector`-style
 * adapter bindings can subscribe to it as they do to any machine.
 */
export function createToasterMachine(options: ToasterOptions = {}): ToasterService {
  return createService<ToasterContext, ToasterProps, ToasterEvent>({
    props: resolveToasterOptions(options),
    context: () => ({ toasts: [] }),
    on: (context, event, { props }) => reduceToaster(context, event, props),
  });
}
