import { setInputChecked, trackFormReset } from "../platform/form.js";
import {
  getRadioGroupHiddenInputRef,
  getRadioGroupHiddenInputs,
} from "./radio-group.form.js";
import { getRadioGroupValue, type RadioGroupService } from "./radio-group.machine.js";

/**
 * Form participation for a mounted radio group. Framework-agnostic.
 *
 * - Mirrors the value onto the hidden inputs: the input of the checked item is checked, every
 *   other one is not, so `FormData` holds the value and native validation sees `required`.
 * - Reports each user check the way a native radio does: the checked item's input is set and
 *   dispatches bubbling `click`, `input`, and `change`; the input it unchecks fires nothing, as
 *   on native radios. Changes through props, `setValue`, or a form reset are mirrored silently.
 *   A controlled parent that keeps its value still gets the events, then the inputs are set
 *   back.
 * - Restores the initial value when the owning form is reset.
 *
 * It runs one subscription for the whole group and reads the inputs from the service's refs on
 * each change, so items added later are covered; an item's hidden input renders checked when
 * its item is checked, so it is right from its first paint. Focus forwarding from a hidden
 * input to its item lives in the input's `onFocus` (`getHiddenInputProps`).
 *
 * Call it once the root and the items are mounted, and again when the `form` prop changes (the
 * owning form is looked up once, from the first hidden input).
 *
 * @returns A cleanup function that stops every effect.
 *
 * @example
 * ```ts
 * useLayoutEffect(() => trackRadioGroup(service), [service, form]);
 * ```
 */
export function trackRadioGroup(service: RadioGroupService): () => void {
  const getValue = () => {
    const { context, props } = service.getSnapshot();
    return getRadioGroupValue(context, props);
  };

  // Plain assignment on purpose: React tracks the last `checked` it saw through an instance
  // property, and keeping that tracker current is what lets it report the next user change made
  // through `setInputChecked`.
  const mirror = () => {
    const value = getValue();
    for (const [itemValue, input] of getRadioGroupHiddenInputs(service.refs)) {
      input.checked = value !== "" && itemValue === value;
    }
    return value;
  };

  let lastCheck = service.getSnapshot().context.lastCheck;
  let mirrored = mirror();

  const unsubscribe = service.subscribe(() => {
    const check = service.getSnapshot().context.lastCheck;
    const isNewCheck = check !== null && check !== lastCheck;
    lastCheck = check;
    // Focus moves notify too; they change nothing on the inputs.
    if (!isNewCheck && getValue() === mirrored) return;
    if (isNewCheck) {
      const input = service.refs[getRadioGroupHiddenInputRef(check.value)];
      // Checking it unchecks the other inputs of its native group without events, as a click
      // on a native radio does.
      if (input) setInputChecked(input as HTMLInputElement, true);
    }
    // After the report too: a controlled parent may not have accepted the change yet (or ever),
    // and the report unchecked the input of the value it keeps. Its answer arrives with a later
    // notification and is mirrored then.
    mirrored = mirror();
  });

  const [first] = getRadioGroupHiddenInputs(service.refs);
  const stopReset = trackFormReset(first?.[1] ?? service.refs.root, () => {
    service.send({ type: "RESET" });
    // The native reset has already set the inputs to their defaults. When the reset changes no
    // machine state (a controlled parent keeps its value), nobody is notified, so mirror here.
    mirrored = mirror();
  });

  return () => {
    unsubscribe();
    stopReset();
  };
}
