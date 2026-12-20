import { setInputValue, trackFormReset } from "../platform/form.js";
import { resolveSelectInputValue } from "./select.form.js";
import { getSelectValue, type SelectService } from "./select.machine.js";

/** What counts as a control of its own inside a label: a click on it must keep its meaning. */
const INTERACTIVE_SELECTOR =
  'a[href], area[href], button, input, select, textarea, summary, [role="button"], [role="link"]';

/** Whether `label` labels `element`: its `control` where the browser has it, else `for` or nesting. */
function labelsElement(label: HTMLLabelElement, element: HTMLElement): boolean {
  // Typed as optional: an engine without `control` leaves it undefined.
  const { control } = label as { control?: HTMLElement | null };
  if (control !== undefined) return control === element;
  return label.htmlFor ? label.htmlFor === element.id : label.contains(element);
}

/**
 * Form participation for a mounted select. Framework-agnostic.
 *
 * - Mirrors the value onto the hidden input, so `FormData` holds it and native validation sees
 *   `required` (an empty value is `valueMissing`).
 * - Reports each user choice the way a native control does: `setInputValue` sets the input and
 *   dispatches bubbling `input` and `change`, so form listeners and framework form bindings
 *   (React `onChange`) see it. Changes through props, `setValue`, or a form reset are mirrored
 *   silently. A controlled parent that keeps its value still gets the events, then the input is
 *   set back.
 * - Restores the initial value when the owning form is reset.
 * - Moves focus to the trigger when native validation focuses the hidden input.
 * - Makes a click on the select's `<label>` focus the trigger and nothing more, as a native
 *   `<select>` does. A label forwards its click to the labelable element it names, and a button
 *   is one, so the browser would toggle the list; one capture listener on the trigger's root
 *   node cancels that and focuses the trigger. A click inside the trigger, on a link or another
 *   control the author put in the label, and on the label of a disabled select is left alone.
 * - Accepts a value that a browser fills into the input (autofill), when it matches an option of
 *   `items` by value or label; any other text is put back.
 *
 * Call it once the trigger and the hidden input are mounted, and again when the `form` prop
 * changes (the owning form is looked up once). Without a hidden input it does nothing.
 *
 * @returns A cleanup function that stops every effect.
 *
 * @example
 * ```ts
 * useLayoutEffect(() => trackSelectInput(service), [service, form]);
 * ```
 */
export function trackSelectInput(service: SelectService): () => void {
  const input = service.refs.hiddenInput as HTMLInputElement | null | undefined;
  if (!input) return () => {};

  const getValue = () => {
    const { context, props } = service.getSnapshot();
    return getSelectValue(context, props);
  };

  // Plain assignment on purpose: React tracks the last `value` it saw through an instance
  // property, and keeping that tracker current is what lets it report the next user change made
  // through `setInputValue`.
  const mirror = () => {
    const value = getValue();
    if (input.value !== value) input.value = value;
  };

  let lastChange = service.getSnapshot().context.lastChange;
  let reporting = false;
  mirror();

  const unsubscribe = service.subscribe(() => {
    const change = service.getSnapshot().context.lastChange;
    if (change && change !== lastChange) {
      reporting = true;
      try {
        setInputValue(input, change.value);
      } finally {
        reporting = false;
      }
    }
    lastChange = change;
    // Runs after the report too: a controlled parent may not have accepted the change yet (or
    // ever). Its new value arrives with a later notification and is mirrored then.
    mirror();
  });

  const stopReset = trackFormReset(input, () => {
    service.send({ type: "RESET" });
    // The native reset has already set the input to its default. When the reset changes no
    // machine state (a controlled parent keeps its value), nobody is notified, so mirror here.
    mirror();
  });

  // A browser fills a form field by writing its value and dispatching `input` and `change`.
  const handleExternalChange = () => {
    if (reporting || input.value === getValue()) return;
    const match = resolveSelectInputValue(service.getSnapshot().props, input.value);
    if (match !== null) service.send({ type: "SELECT", value: match });
    mirror();
  };
  input.addEventListener("input", handleExternalChange);
  input.addEventListener("change", handleExternalChange);

  // `required` makes the browser focus the first invalid control on submit. The hidden input is
  // invisible and aria-hidden, so the focus belongs on the trigger.
  const handleFocus = () => {
    service.refs.trigger?.focus();
  };
  input.addEventListener("focus", handleFocus);

  // A label forwards its click to the button it names, which would toggle the list.
  const trigger = service.refs.trigger;
  const rootNode = trigger?.getRootNode();
  const labelHost =
    rootNode && (rootNode.nodeType === 9 || rootNode.nodeType === 11)
      ? rootNode
      : trigger?.ownerDocument;
  const handleLabelClick = (event: Event) => {
    if (!trigger || service.getSnapshot().props.disabled) return;
    const target = event.target;
    if (!(target instanceof Element) || trigger.contains(target)) return;
    const label = target.closest("label");
    if (!label || !labelsElement(label, trigger)) return;
    // A link or a control the author put in the label does its own work. The hidden input is
    // part of the select, so a click on it counts as a click on the label.
    const interactive = target.closest(INTERACTIVE_SELECTOR);
    if (interactive && interactive !== input && label.contains(interactive)) return;
    event.preventDefault();
    trigger.focus();
  };
  labelHost?.addEventListener("click", handleLabelClick, true);

  return () => {
    labelHost?.removeEventListener("click", handleLabelClick, true);
    unsubscribe();
    stopReset();
    input.removeEventListener("input", handleExternalChange);
    input.removeEventListener("change", handleExternalChange);
    input.removeEventListener("focus", handleFocus);
  };
}
