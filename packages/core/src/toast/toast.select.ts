import type { Snapshot } from "../machine.js";
import type { ToastData, ToastPlacement, ToasterContext, ToasterProps } from "./toast.types.js";

type ToasterSnapshot = Snapshot<ToasterContext, ToasterProps>;

/**
 * Whether the placement stacks against the top edge. The newest toast is the one nearest the edge,
 * so a top placement lists the newest first and a bottom placement lists it last.
 */
export function isTopPlacement(placement: ToastPlacement): boolean {
  return placement.startsWith("top");
}

/**
 * The toasts that are rendered (open, or closed and still playing their exit), in the order they
 * appear on screen from top to bottom, which is also the DOM order and the Tab order.
 *
 * The store keeps creation order, oldest first. A bottom placement renders it as it is, so the
 * newest toast sits at the bottom edge; a top placement reverses it, so the newest sits at the top
 * edge. Queued toasts are left out.
 */
export function getVisibleToasts(
  toasts: readonly ToastData[],
  placement: ToastPlacement,
): ToastData[] {
  const visible = toasts.filter((toast) => toast.state !== "queued");
  return isTopPlacement(placement) ? visible.reverse() : visible;
}

/**
 * The rendered toasts in render order. Returns a new array on every call: pass it to a selector
 * hook that compares arrays shallowly (`useSelector` does), and prefer {@link selectToastIds} for
 * the list component.
 */
export function selectToasterToasts(snapshot: ToasterSnapshot): ToastData[] {
  return getVisibleToasts(snapshot.context.toasts, snapshot.props.placement);
}

/**
 * The ids of the rendered toasts in render order. The list component subscribes to this and
 * renders one child per id, so a change to one toast does not re-render the others.
 */
export function selectToastIds(snapshot: ToasterSnapshot): string[] {
  return selectToasterToasts(snapshot).map((toast) => toast.id);
}

/**
 * One toast by id, or `undefined` once it is gone. The object is the store's own, so it keeps its
 * identity until that toast changes: a toast component subscribes to this and re-renders only for
 * its own changes.
 */
export function selectToast(snapshot: ToasterSnapshot, id: string): ToastData | undefined {
  return snapshot.context.toasts.find((toast) => toast.id === id);
}
