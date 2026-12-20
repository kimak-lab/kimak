import { trackCombobox } from "@kimak/core";
import { tick } from "svelte";
import { useComboboxContext } from "./context.js";

/**
 * Runs the combobox behavior (`trackCombobox`) on the closest combobox while it is open, for the
 * positioner: dismissal, positioning against the control, reading the items, the highlight, and
 * the empty announcement. It is the effect the React adapter starts in `useTrackWhile`.
 *
 * The effect keys off the open state, not off the part's mounted state, so it stops when the
 * exit starts: the list is already closed then. The attachments of the positioner and the
 * content are not guaranteed to have run before this effect when the combobox opens, so it
 * waits a tick before `trackCombobox` reads `service.refs`. It gets the service that `connect()`
 * got: core keeps the controller per service object.
 *
 * Call it during component initialisation, inside the positioner.
 *
 * @param getOpen Returns whether the combobox is open. Read reactive values inside it.
 */
export function useTrackCombobox(getOpen: () => boolean): void {
  const { service } = useComboboxContext();

  $effect(() => {
    if (!getOpen()) return;
    let cancelled = false;
    let stop: (() => void) | undefined;
    void tick().then(() => {
      if (!cancelled) stop = trackCombobox(service);
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  });
}
