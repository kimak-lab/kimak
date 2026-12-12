import { sliderAnatomy } from "@kimak/spec";
import { setInputValue, trackFormReset } from "../platform/form.js";
import { getSliderValue, type SliderService } from "./slider.machine.js";
import { stopSliderDrag } from "./slider.pointer.js";

/**
 * Form participation and cleanup for a mounted slider. Framework-agnostic.
 *
 * - Mirrors every thumb's value onto its hidden input (`hiddenInput:<index>` ref), so `FormData`
 *   holds the values.
 * - Reports each user change the way a native range input does: `setInputValue` sets the input
 *   and dispatches bubbling `input` and `change`, so form listeners and framework form bindings
 *   (React `onChange`) see it. Changes through props, `setValue`, or a form reset are mirrored
 *   silently.
 * - Restores the initial values when the owning form is reset.
 * - Moves focus to the matching thumb when a hidden input receives focus (a wrapping `<label>`
 *   focuses its first labelable descendant, which is a hidden input).
 * - Ends a pointer drag that is still running when it stops.
 *
 * Call it once the root and the hidden inputs are mounted, and again when the `form` prop
 * changes (the owning form is looked up once). Without a root it does nothing.
 *
 * @returns A cleanup function that stops every effect.
 *
 * @example
 * ```ts
 * useLayoutEffect(() => trackSlider(service), [service, form]);
 * ```
 */
export function trackSlider(service: SliderService): () => void {
  const root = service.refs.root;
  if (!root) return () => {};

  const getInput = (index: number) =>
    service.refs[`hiddenInput:${index}`] as HTMLInputElement | null | undefined;

  // Plain assignment on purpose: React tracks the last `value` it saw through an instance
  // property, and keeping that tracker current is what lets it report the next user change made
  // through `setInputValue`.
  const mirror = () => {
    const { context, props } = service.getSnapshot();
    getSliderValue(context, props).forEach((entry, index) => {
      const input = getInput(index);
      const text = String(entry);
      if (input && input.value !== text) input.value = text;
    });
  };

  let lastChange = service.getSnapshot().context.lastChange;
  mirror();

  const unsubscribe = service.subscribe(() => {
    const change = service.getSnapshot().context.lastChange;
    if (change && change !== lastChange) {
      change.value.forEach((entry, index) => {
        const input = getInput(index);
        if (input) setInputValue(input, String(entry));
      });
    }
    lastChange = change;
    // Runs after the report too: a controlled parent may not have accepted the change yet (or
    // ever). Its new value arrives with a later notification and is mirrored then.
    mirror();
  });

  const stopReset = trackFormReset(getInput(0) ?? root, () => {
    service.send({ type: "RESET" });
    // The native reset has already set the inputs to their defaults. When the reset changes no
    // machine state (a controlled parent keeps its value), nobody is notified, so mirror here.
    mirror();
  });

  const handleFocusIn = (event: FocusEvent) => {
    const target = event.target as Element | null;
    if (!target?.matches?.(sliderAnatomy.hiddenInput.selector)) return;
    const { context, props } = service.getSnapshot();
    const count = getSliderValue(context, props).length;
    for (let index = 0; index < count; index += 1) {
      if (getInput(index) === target) {
        service.refs[`thumb:${index}`]?.focus();
        return;
      }
    }
  };
  root.addEventListener("focusin", handleFocusIn);

  return () => {
    unsubscribe();
    stopReset();
    root.removeEventListener("focusin", handleFocusIn);
    stopSliderDrag(service);
  };
}
