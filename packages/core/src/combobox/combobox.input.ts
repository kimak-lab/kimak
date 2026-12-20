import { setInputValue, trackFormReset } from "../platform/form.js";
import { getComboboxHiddenValue } from "./combobox.form.js";
import {
  getComboboxInputValue,
  getComboboxValue,
  type ComboboxService,
} from "./combobox.machine.js";

/**
 * Form participation for a mounted combobox. Framework-agnostic.
 *
 * - Mirrors the value onto the main hidden input, so native validation sees `required` (an empty
 *   value is `valueMissing`) and, without `multiple`, `FormData` holds the value. With `multiple`
 *   the named inputs, one per selected value, are rendered by the adapter from
 *   `api.hiddenInputValues`; the main input holds the values joined and has no `name`.
 * - Reports each user change of the selection (a choice, Backspace, the clear button) the way a
 *   native control does: `setInputValue` sets the main input and dispatches bubbling `input` and
 *   `change`, so form listeners and framework form bindings (React `onChange`) see it. Changes
 *   through props, `setValue`, or a form reset are mirrored silently. A controlled parent that
 *   keeps its value still gets the events, then the input is set back.
 * - Restores the initial value and the initial text when the owning form is reset, and reports
 *   both through their callbacks.
 * - Moves focus to the visible input when native validation focuses a hidden input.
 * - Makes the text follow the selection when the value changes from outside (a controlled
 *   parent, `setValue`), unless the user is typing.
 *
 * There is no label-click rule: the visible input is the labelled control, so a click on the
 * label focuses it natively. There is no autofill rule either: the visible input has
 * `autocomplete="off"` and the hidden inputs are not offered to a browser's autofill.
 *
 * Call it once the input and the main hidden input are mounted, and again when the `form` prop
 * changes (the owning form is looked up once). Without a main hidden input it only makes the
 * text follow the selection.
 *
 * @returns A cleanup function that stops every effect.
 *
 * @example
 * ```ts
 * useLayoutEffect(() => trackComboboxInput(service), [service, form]);
 * ```
 */
export function trackComboboxInput(service: ComboboxService): () => void {
  const hidden = service.refs.hiddenInput as HTMLInputElement | null | undefined;

  const getHiddenValue = () => {
    const { context, props } = service.getSnapshot();
    return getComboboxHiddenValue(getComboboxValue(context, props), Boolean(props.multiple));
  };

  // Plain assignment on purpose: React tracks the last `value` it saw through an instance
  // property, and keeping that tracker current is what lets it report the next user change made
  // through `setInputValue`.
  const mirror = () => {
    if (!hidden) return;
    const value = getHiddenValue();
    if (hidden.value !== value) hidden.value = value;
  };

  /** Puts the text of the visible input back to the state, after a reset the machine did not take. */
  const mirrorText = () => {
    const input = service.refs.input as HTMLInputElement | null | undefined;
    if (!input) return;
    const { context, props } = service.getSnapshot();
    const text = getComboboxInputValue(context, props);
    if (input.value !== text) input.value = text;
  };

  let lastChange = service.getSnapshot().context.lastChange;
  let lastValue = getHiddenValue();
  let reporting = false;
  mirror();

  const unsubscribe = service.subscribe(() => {
    const { context } = service.getSnapshot();
    const change = context.lastChange;
    if (change && change !== lastChange && hidden) {
      reporting = true;
      try {
        setInputValue(
          hidden,
          getComboboxHiddenValue(change.value, Boolean(service.getSnapshot().props.multiple)),
        );
      } finally {
        reporting = false;
      }
    }
    lastChange = change;
    // Runs after the report too: a controlled parent may not have accepted the change yet (or
    // ever). Its new value arrives with a later notification and is mirrored then.
    mirror();

    // A value that changed under the text: the text follows it. Our own choices already set
    // the text, so this is a no-op for them.
    const value = getHiddenValue();
    if (value === lastValue) return;
    lastValue = value;
    if (!reporting) service.send({ type: "SYNC_INPUT" });
  });

  const stopReset = trackFormReset(hidden, () => {
    service.send({ type: "RESET" });
    // The native reset has already set the inputs to their defaults. When the reset changes no
    // machine state (a controlled parent keeps its value), nobody is notified, so mirror here.
    mirror();
    mirrorText();
  });

  // `required` makes the browser focus the first invalid control on submit. The main hidden input
  // is the only one that can be invalid, and it is invisible and aria-hidden, so the focus
  // belongs on the visible input.
  const handleFocus = () => {
    service.refs.input?.focus();
  };
  hidden?.addEventListener("focus", handleFocus);

  return () => {
    unsubscribe();
    stopReset();
    hidden?.removeEventListener("focus", handleFocus);
  };
}
