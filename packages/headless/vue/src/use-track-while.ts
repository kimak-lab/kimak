import { computed, watchPostEffect } from "vue";
import { untracked } from "./use-machine.js";

/**
 * Runs a core `track<Pascal>(service)` effect while `active()` is true: it starts after the
 * parts are in the DOM and stops when `active()` turns false or the component unmounts.
 *
 * It runs in a post-flush effect, so the part refs are set before `track` reads them, and it
 * never runs during `setup()` or on the server. (`watch` with `immediate: true` calls back
 * during `setup()`, before mount and during SSR, whatever its `flush`.) `active` is wrapped in
 * a computed and `track` gets the untracked service, so the effect restarts when the flag
 * flips, not on every snapshot change.
 *
 * Call it in the `setup()` of a part that is mounted whenever the behavior can be active.
 *
 * @param active - Whether the behavior is active. Pass `() => true` for an effect that lasts as
 *   long as the part is mounted.
 * @param service - The machine service.
 * @param track - The core effect. It returns its cleanup.
 * @param restartOn - A reactive value the effect looks up only once per run, such as the `form`
 *   id a form control resolves its form from. The effect restarts when it changes.
 *
 * @example
 * ```ts
 * useTrackWhile(() => getApi().open, service, trackPopover);
 * useTrackWhile(() => true, service, trackCheckbox, () => props.form);
 * ```
 */
export function useTrackWhile<TService extends object>(
  active: () => boolean,
  service: TService,
  track: (service: TService) => () => void,
  restartOn?: () => unknown,
): void {
  const isActive = computed(active);
  const restartKey = computed(() => restartOn?.());
  watchPostEffect((onCleanup) => {
    // Read before the early return, so the effect also depends on it while inactive.
    void restartKey.value;
    if (!isActive.value) return;
    onCleanup(track(untracked(service)));
  });
}
