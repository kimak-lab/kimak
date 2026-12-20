import { trackDropdownMenu } from "@kimak/core";
import { tick } from "svelte";
import {
  provideDropdownMenuTrackingContext,
  useDropdownMenuContext,
  useDropdownMenuTracking,
} from "./context.js";

/** What {@link useTrackMenu} returns. */
export interface TrackMenu {
  /**
   * Returns whether the menu around this one is running its behavior, so a submenu that is open
   * from its first render can wait for it. Always `true` for the root menu.
   */
  isParentTracking: () => boolean;
}

/**
 * Runs the dropdown menu behavior (`trackDropdownMenu`) on the nearest menu while it is open, for
 * a positioner or a sub positioner. It is the effect the React adapter starts in
 * `useTrackWhile`: positioning, dismissal, focus, and for a modal menu the scroll lock and the
 * inert page.
 *
 * The effect keys off the open state, not off the part's mounted state, so it stops when the
 * exit starts: the menu is already closed then, so the page is usable again and focus has
 * returned. The content's attachment is not guaranteed to have run before this effect when the
 * menu opens, so it waits a tick before `trackDropdownMenu` reads `service.refs`. It gets the
 * service that `connect()` got: core keeps the controller per service object.
 *
 * Call it during component initialisation, inside the positioner.
 *
 * @param getOpen Returns whether the menu is open. Read reactive values inside it.
 */
export function useTrackMenu(getOpen: () => boolean): TrackMenu {
  const { service, getVariant } = useDropdownMenuContext();
  // Read before this menu provides its own flag below, which is what the menus under it read.
  const isParentTracking = useDropdownMenuTracking();
  let tracking = $state(false);
  provideDropdownMenuTrackingContext(() => tracking);

  $effect(() => {
    if (!getOpen()) return;
    // Read here, not in the callback, so a new variant restarts the effect.
    const variant = getVariant();
    let cancelled = false;
    let stop: (() => void) | undefined;
    void tick().then(() => {
      if (cancelled) return;
      stop = trackDropdownMenu(service, variant);
      tracking = true;
    });
    return () => {
      cancelled = true;
      stop?.();
      tracking = false;
    };
  });

  return { isParentTracking };
}
