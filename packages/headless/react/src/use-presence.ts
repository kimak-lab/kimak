"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { onAnimationsFinished, shouldMount } from "@kimak/core";

/** Options of {@link usePresence}. */
export interface UsePresenceOptions {
  /**
   * Keeps the part mounted while it is not present, for example to animate it with a
   * JavaScript library or to keep it in the DOM for in-page search.
   *
   * @default false
   */
  forceMount?: boolean;
}

/** What a presence part needs from {@link usePresence}. */
export interface UsePresenceResult {
  /** Whether the part should render its node. When `false`, the part returns `null`. */
  mounted: boolean;
  /**
   * Callback ref to merge onto the part's node. Its identity is stable. The exit wait observes
   * this node and its subtree.
   */
  ref: (node: HTMLElement | null) => void;
}

/**
 * Keeps a presence part (one listed in `spec.presence.parts`) mounted until its exit animation
 * finishes.
 *
 * When `present` turns `false` the part stays mounted in the same render, so it re-renders with
 * `data-state="closed"` and its CSS exit animation can run. Once `onAnimationsFinished` reports
 * that no finite animation is running on the node or its subtree, `mounted` turns `false`.
 * Turning `present` back to `true` during the exit cancels the wait. Without
 * `Element.getAnimations` (jsdom) the part unmounts in the same commit.
 *
 * @example
 * ```tsx
 * const presence = usePresence(api.open, { forceMount });
 * const contentProps = useMergedProps(api.getContentProps(), props, { ref: presence.ref });
 * if (!presence.mounted) return null;
 * return <Primitive.div render={render} {...contentProps} />;
 * ```
 */
export function usePresence(present: boolean, options: UsePresenceOptions = {}): UsePresenceResult {
  const nodeRef = useRef<HTMLElement | null>(null);
  const [previousPresent, setPreviousPresent] = useState(present);
  const [exiting, setExiting] = useState(false);

  // Adjusting state during render (not in an effect) keeps the part mounted in the very render
  // where `present` turns false, so it never disappears for a frame before the exit starts.
  if (present !== previousPresent) {
    setPreviousPresent(present);
    setExiting(!present);
  }

  useLayoutEffect(() => {
    if (!exiting) return undefined;
    const node = nodeRef.current;
    const finish = () => setExiting(false);
    // A part that forwards no node (a `render` function that drops the ref) cannot be observed.
    if (!node) {
      finish();
      return undefined;
    }
    return onAnimationsFinished(node, finish);
  }, [exiting]);

  const ref = useCallback((node: HTMLElement | null) => {
    nodeRef.current = node;
  }, []);

  return {
    mounted: shouldMount({ present: present || exiting, forceMount: options.forceMount }),
    ref,
  };
}
