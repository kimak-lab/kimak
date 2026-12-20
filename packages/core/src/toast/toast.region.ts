import { getOwnerDocument } from "../platform/dom.js";
import { getVisibleToasts } from "./toast.select.js";
import type { Toaster } from "./toast.toaster.js";

/**
 * What the effects of a toaster know about the DOM: the document it lives in and the elements the
 * adapter registered through the `ref`s of `connectToaster()`. Read lazily, on every event, so a
 * region that mounts after `trackToaster()` started (a portal renders after the first commit) is
 * picked up without restarting anything.
 */
export interface ToastRegion {
  /** The toaster the region shows. */
  toaster: Toaster;
  /** The document of the region. */
  doc: Document;
  /** The target for window-level listeners: the document's window, else the document. */
  view: Window | Document;
  /** The element of the viewport, or `null` while it is not mounted. */
  getViewport: () => HTMLElement | null;
  /** The element of one toast, or `null` while it is not mounted. */
  getToastElement: (id: string) => HTMLElement | null;
  /** The id of the toast that contains `node`, or `null` when it is in no toast. */
  getToastId: (node: Node | null) => string | null;
  /** The ids of the toasts that are rendered, in render order (open and closed). */
  getRenderedIds: () => string[];
}

/** Builds the {@link ToastRegion} of a toaster. */
export function createToastRegion(toaster: Toaster): ToastRegion {
  const { service } = toaster;
  const doc = getOwnerDocument(service.getSnapshot().props.getRootNode);
  return {
    toaster,
    doc,
    view: doc.defaultView ?? doc,
    getViewport: () => service.refs.viewport ?? null,
    getToastElement: (id) => service.refs[`toast:${id}`] ?? null,
    getToastId: (node) => {
      if (!node) return null;
      for (const toast of service.getSnapshot().context.toasts) {
        if (service.refs[`toast:${toast.id}`]?.contains(node)) return toast.id;
      }
      return null;
    },
    getRenderedIds: () => {
      const { context, props } = service.getSnapshot();
      return getVisibleToasts(context.toasts, props.placement).map((toast) => toast.id);
    },
  };
}
