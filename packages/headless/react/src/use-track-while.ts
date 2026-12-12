"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * Runs a core `track<Pascal>(service)` effect while `active` is true: it starts after the parts
 * are mounted and stops when `active` turns false or the component unmounts.
 *
 * Stopping happens in the layout phase of the commit that deactivates, not in an effect
 * cleanup. React runs layout cleanups in the mutation phase and then restores focus to the
 * element that had it before the commit; a part that stays mounted for its exit animation
 * would get focus back, undoing the focus return done by the stop function.
 *
 * @example
 * ```tsx
 * useTrackWhile(api.open, service, trackPopover);
 * ```
 */
export function useTrackWhile<TService>(
  active: boolean,
  service: TService,
  track: (service: TService) => () => void,
): void {
  const stopRef = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    if (active && !stopRef.current) {
      stopRef.current = track(service);
    } else if (!active && stopRef.current) {
      stopRef.current();
      stopRef.current = null;
    }
  }, [active, service, track]);

  useLayoutEffect(
    () => () => {
      stopRef.current?.();
      stopRef.current = null;
    },
    [],
  );
}
