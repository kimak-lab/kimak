import { trackCheckableInput } from "../platform/form.js";
import { isSwitchChecked, type SwitchService } from "./switch.machine.js";

/**
 * Form participation for a mounted switch. Framework-agnostic.
 *
 * It hands the switch's hidden input to `trackCheckableInput`, which:
 *
 * - mirrors the on state onto the hidden input's `checked`, so `FormData` holds the value while
 *   on and native validation sees `required`;
 * - reports each user toggle the way a native checkbox does (bubbling `click`, `input`, and
 *   `change`), while changes through props, `setChecked`, or a form reset are mirrored silently;
 * - restores the initial state when the owning form is reset;
 * - moves focus to the root when native validation focuses the hidden input.
 *
 * Call it once the root and the hidden input are mounted, and again when the `form` prop changes
 * (the owning form is looked up once). Without a hidden input it does nothing.
 *
 * @returns A cleanup function that stops every effect.
 *
 * @example
 * ```ts
 * useLayoutEffect(() => trackSwitch(service), [service, form]);
 * ```
 */
export function trackSwitch(service: SwitchService): () => void {
  const input = service.refs.hiddenInput as HTMLInputElement | null | undefined;
  if (!input) return () => {};

  const getChecked = () => {
    const { context, props } = service.getSnapshot();
    return isSwitchChecked(context, props);
  };

  return trackCheckableInput({
    input,
    getControl: () => service.refs.root,
    subscribe: service.subscribe,
    getChecked,
    getLastToggle: () => service.getSnapshot().context.lastToggle,
    onReset: () => {
      service.send({ type: "RESET" });
    },
  });
}
