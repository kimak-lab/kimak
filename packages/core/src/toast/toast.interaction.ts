import type { ToastRegion } from "./toast.region.js";

/**
 * Reports whether the pointer is over the region. `pointerover` bubbles, so one listener on the
 * window sees every move between elements: the pointer is in the region while the element it
 * last entered is inside it, and out when it leaves the window (`pointerout` without a related
 * target). It is also reset when no toast is left, because a toast that disappears under a
 * resting pointer sends no event, and the next toast would otherwise never start its countdown.
 */
export function trackPointerInside(
  region: ToastRegion,
  onChange: (inside: boolean) => void,
): () => void {
  const { view, toaster } = region;
  let inside = false;
  const set = (next: boolean): void => {
    if (inside === next) return;
    inside = next;
    onChange(next);
  };

  const onOver = (event: Event): void => {
    const viewport = region.getViewport();
    set(Boolean(viewport && event.target instanceof Node && viewport.contains(event.target)));
  };
  const onOut = (event: Event): void => {
    if ((event as PointerEvent).relatedTarget === null) set(false);
  };
  const unsubscribe = toaster.subscribe(() => {
    if (inside && region.getRenderedIds().length === 0) set(false);
  });

  view.addEventListener("pointerover", onOver, true);
  view.addEventListener("pointerout", onOut, true);
  return () => {
    view.removeEventListener("pointerover", onOver, true);
    view.removeEventListener("pointerout", onOut, true);
    unsubscribe();
    set(false);
  };
}

/**
 * Reports whether the page is hidden (`document.visibilityState`), starting with the state at the
 * time of the call.
 */
export function trackPageIdle(doc: Document, onChange: (idle: boolean) => void): () => void {
  const report = (): void => {
    onChange(doc.visibilityState === "hidden");
  };
  doc.addEventListener("visibilitychange", report);
  report();
  return () => {
    doc.removeEventListener("visibilitychange", report);
    onChange(false);
  };
}
