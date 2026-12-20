import { trackSelect } from "@kimak/core";
import { tick } from "svelte";
import { useSelectContext } from "./context.js";

/**
 * Runs the select behavior (`trackSelect`) on the closest select while it is open, for the
 * positioner: positioning, dismissal, focus on the selected item, and for a modal select the
 * scroll lock and the inert page. It is the effect the React adapter starts in `useTrackWhile`.
 *
 * The effect keys off the open state, not off the part's mounted state, so it stops when the
 * exit starts: the list is already closed then, so the page is usable again and focus has
 * returned. The content's attachment is not guaranteed to have run before this effect when the
 * select opens, so it waits a tick before `trackSelect` reads `service.refs`. It gets the
 * service that `connect()` got: core keeps the controller per service object.
 *
 * Call it during component initialisation, inside the positioner.
 *
 * @param getOpen Returns whether the select is open. Read reactive values inside it.
 */
export function useTrackSelect(getOpen: () => boolean): void {
  const { service } = useSelectContext();

  $effect(() => {
    if (!getOpen()) return;
    let cancelled = false;
    let stop: (() => void) | undefined;
    void tick().then(() => {
      if (!cancelled) stop = trackSelect(service);
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  });
}
