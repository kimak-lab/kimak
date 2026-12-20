/** Options of {@link trackTriggerScroll}. */
export interface TriggerScrollOptions {
  /** The trigger as it was when the overlay opened. */
  trigger: HTMLElement | null;
  /** Returns the trigger as it is now, for a trigger that was replaced. */
  getTrigger: () => HTMLElement | null | undefined;
  /** Called when a scroll moved the trigger. */
  onMoved: () => void;
}

/**
 * Calls `onMoved` when an ancestor of the trigger scrolls the trigger away from where it rested
 * when tracking started. An overlay that stays while its trigger scrolls away would float over
 * unrelated content.
 *
 * Only a scroll that moves the trigger counts: focusing a trigger that is out of view scrolls it
 * into view, and the scroll event for that arrives after the overlay has opened.
 *
 * @returns A cleanup function that removes the scroll listener.
 */
export function trackTriggerScroll(doc: Document, options: TriggerScrollOptions): () => void {
  const view = doc.defaultView;
  const restingRect = options.trigger?.getBoundingClientRect();
  const onScroll = (event: Event): void => {
    const target = event.target as Partial<Node> | null;
    const anchor = options.getTrigger() ?? options.trigger;
    if (!anchor || !restingRect) return;
    if (target !== (doc as Node) && !target?.contains?.(anchor)) return;
    const rect = anchor.getBoundingClientRect();
    if (rect.top !== restingRect.top || rect.left !== restingRect.left) options.onMoved();
  };
  view?.addEventListener("scroll", onScroll, { capture: true, passive: true });
  return () => {
    view?.removeEventListener("scroll", onScroll, { capture: true });
  };
}
