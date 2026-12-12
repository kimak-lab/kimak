import type { Dict } from "../types.js";
import { visuallyHiddenStyle } from "./hidden.js";

/** A native form control whose `value` {@link setInputValue} can set. */
export type ValueControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/**
 * Runs `onReset` after the form that owns `control` is reset.
 *
 * The owner is `control.form` (which honors the `form` attribute) or else the closest `form`
 * ancestor. `onReset` runs after the browser has restored the native controls, so it can read
 * their default values back, and not at all when a listener cancels the reset.
 *
 * @param control - The hidden input, or any element inside the form. `null` before mount.
 * @returns A cleanup function. It is a no-op when there is no control or no form.
 *
 * @example
 * const stop = trackFormReset(hiddenInput, () => {
 *   service.send({ type: "SET_CHECKED", checked: hiddenInput.defaultChecked });
 * });
 */
export function trackFormReset(
  control: HTMLElement | null | undefined,
  onReset: () => void,
): () => void {
  const form = control ? getOwnerForm(control) : null;
  if (!form) return () => {};

  let active = true;
  const handleReset = (event: Event): void => {
    // The `reset` event fires before the browser resets the controls, and the whole reset runs
    // in one task, so a microtask lands after the native values are restored. Reading
    // `defaultPrevented` there also respects a listener that cancelled after this one.
    queueMicrotask(() => {
      if (active && !event.defaultPrevented) onReset();
    });
  };

  form.addEventListener("reset", handleReset);
  return () => {
    active = false;
    form.removeEventListener("reset", handleReset);
  };
}

/**
 * Sets `checked` on a native checkbox or radio and reports the change the way a user click
 * would, so form listeners and framework form bindings see it.
 *
 * Call it when the user toggles the custom control that mirrors the hidden input, not when the
 * state changes from a prop. Does nothing when `input.checked` already equals `checked`.
 *
 * @example
 * onCheckedChange: (checked) => setInputChecked(hiddenInput, checked);
 */
export function setInputChecked(input: HTMLInputElement, checked: boolean): void {
  if (input.checked === checked) return;
  setNativeProperty(input, "checked", checked);
  // React builds a checkbox's or radio's `onChange` from `click`, not from `change`. A plain
  // `Event` is not a `MouseEvent`, so the browser does not run the input's activation
  // behavior for it and the input is not toggled a second time.
  input.dispatchEvent(new Event("click", { bubbles: true }));
  dispatchInputEvents(input);
}

/**
 * Sets `value` on a native input, select, or textarea and dispatches bubbling `input` and
 * `change` events, so form listeners and framework form bindings see the change.
 *
 * Call it when the user changes the custom control that mirrors the hidden input, not when the
 * state changes from a prop. Does nothing when `input.value` already equals `value`.
 *
 * @example
 * onValueChange: (value) => setInputValue(hiddenInput, String(value));
 */
export function setInputValue(input: ValueControl, value: string): void {
  if (input.value === value) return;
  setNativeProperty(input, "value", value);
  dispatchInputEvents(input);
}

function getOwnerForm(control: HTMLElement): HTMLFormElement | null {
  const form = (control as { form?: HTMLFormElement | null }).form;
  if (form) return form;
  // A `form` attribute that names no form detaches the control from its ancestor form too.
  if (form === null && control.hasAttribute("form")) return null;
  return control.closest("form");
}

function dispatchInputEvents(input: Element): void {
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

/**
 * Writes `key` through the setter on the element's prototype chain instead of the instance.
 *
 * React tracks the last value it set by defining its own `value` / `checked` property on the
 * instance. Assigning `input.checked = x` would go through that tracker, so React would think it
 * made the change itself and drop the next `click` / `input` event as "no change".
 */
function setNativeProperty(element: Element, key: "checked" | "value", value: unknown): void {
  let proto: object | null = Object.getPrototypeOf(element);
  while (proto) {
    const setter = Object.getOwnPropertyDescriptor(proto, key)?.set;
    if (setter) {
      setter.call(element, value);
      return;
    }
    proto = Object.getPrototypeOf(proto);
  }
  (element as unknown as Record<string, unknown>)[key] = value;
}

/** What {@link trackCheckableInput} needs from the machine that owns a checkable control. */
export interface CheckableInputOptions {
  /** The visually hidden native checkbox or radio that carries the form value. */
  input: HTMLInputElement;
  /** The element the user interacts with. It gets focus when native validation focuses the input. */
  getControl: () => HTMLElement | null | undefined;
  /** Registers a listener that runs after every state change. Returns a function that removes it. */
  subscribe: (listener: () => void) => () => void;
  /** Whether the control is checked right now, with a controlled prop already applied. */
  getChecked: () => boolean;
  /** Whether the control is indeterminate right now. Only tri-state checkboxes pass it. */
  getIndeterminate?: () => boolean;
  /**
   * The latest change the user made: a new object for every toggle, `null` before the first.
   * Programmatic changes (a controlled prop, a setter, a form reset) do not produce one.
   */
  getLastToggle: () => { checked: boolean } | null;
  /** Runs after the form that owns the input was reset. */
  onReset: () => void;
}

/**
 * Form participation for a custom checkable control (checkbox, switch, radio) through its
 * visually hidden native input. Framework-agnostic.
 *
 * - Mirrors the state onto the input (`checked`, and `indeterminate` when given), so `FormData`
 *   holds the value while checked and native validation sees `required`.
 * - Reports each user toggle the way a native control does: `setInputChecked` sets the input
 *   and dispatches bubbling `click`, `input`, and `change`, so form listeners and framework
 *   form bindings (React `onChange`) see it. Programmatic changes are mirrored silently. A
 *   controlled parent that keeps its old state still gets the events (as with a native
 *   controlled input), then the input is set back.
 * - Calls `onReset` when the owning form is reset ({@link trackFormReset}).
 * - Moves focus to the control when native validation focuses the hidden input.
 *
 * The owning form is looked up once, so call it again when the control's `form` prop changes.
 *
 * @returns A cleanup function that stops every effect.
 *
 * @example
 * ```ts
 * export function trackSwitch(service: SwitchService): () => void {
 *   const input = service.refs.hiddenInput as HTMLInputElement | null | undefined;
 *   if (!input) return () => {};
 *   return trackCheckableInput({
 *     input,
 *     getControl: () => service.refs.root,
 *     subscribe: service.subscribe,
 *     getChecked: () => {
 *       const { context, props } = service.getSnapshot();
 *       return isSwitchChecked(context, props);
 *     },
 *     getLastToggle: () => service.getSnapshot().context.lastToggle,
 *     onReset: () => service.send({ type: "RESET" }),
 *   });
 * }
 * ```
 */
export function trackCheckableInput(options: CheckableInputOptions): () => void {
  const { input, getControl, subscribe, getChecked, getIndeterminate, getLastToggle, onReset } =
    options;

  // Plain assignment on purpose: React tracks the last `checked` it saw through an instance
  // property, and keeping that tracker current is what lets it report the next user change made
  // through `setInputChecked`.
  const mirror = () => {
    if (getIndeterminate) input.indeterminate = getIndeterminate();
    input.checked = getChecked();
  };

  let lastToggle = getLastToggle();
  mirror();

  const unsubscribe = subscribe(() => {
    const toggle = getLastToggle();
    if (toggle && toggle !== lastToggle) {
      input.indeterminate = false;
      setInputChecked(input, toggle.checked);
    }
    lastToggle = toggle;
    // Runs after the report too: a controlled parent may not have accepted the change yet (or
    // ever). Its new state arrives with a later notification and is mirrored then.
    mirror();
  });

  const stopReset = trackFormReset(input, () => {
    onReset();
    // The native reset has already set the input to its default. When the reset changes no
    // machine state (a controlled parent keeps its value), nobody is notified, so mirror here:
    // otherwise the input would keep the default and submit the wrong value.
    mirror();
  });

  // `required` makes the browser focus the first invalid control on submit. The hidden input is
  // invisible and aria-hidden, so the focus belongs on the control.
  const handleFocus = () => {
    getControl()?.focus();
  };
  input.addEventListener("focus", handleFocus);

  return () => {
    unsubscribe();
    stopReset();
    input.removeEventListener("focus", handleFocus);
  };
}

/** What {@link getHiddenCheckableInputProps} needs from the machine that owns the control. */
export interface HiddenCheckableInputOptions {
  /**
   * The native input type.
   *
   * @default "checkbox"
   */
  type?: "checkbox" | "radio";
  /** The form field name. Without it the control is not submitted. */
  name: string | undefined;
  /** The value submitted while the control is checked. */
  value: string;
  /** The id of the form the control belongs to, when it is not a descendant of it. */
  form: string | undefined;
  /** Whether native validation requires the control to be checked. */
  required: boolean;
  /** Whether the control is disabled. A disabled input is left out of the form data. */
  disabled: boolean;
  /** The checked state the control was created with. A native form reset restores it. */
  initialChecked: boolean;
  /** The stable ref callback of the input, from `service.ref("hiddenInput")`. */
  ref: (node: HTMLElement | null) => void;
}

/**
 * The props of the visually hidden native input that carries the form value of a custom
 * checkable control (checkbox, switch, radio), in the dialect `connect()` emits. Spread the
 * part's anatomy attrs before it.
 *
 * - It has no `id`: a `<label for>` must point at the control. A label pointing at the input
 *   would toggle it natively and bypass the machine.
 * - `defaultChecked` is set once, so a native reset restores the initial state. The live
 *   `checked` property belongs to {@link trackCheckableInput}; a framework-controlled
 *   `checked` would fight it.
 * - It is out of the tab order and hidden from assistive technology; the control is what the
 *   user reaches.
 *
 * @example
 * ```ts
 * getHiddenInputProps: () =>
 *   normalize.input({
 *     ...switchAnatomy.hiddenInput.attrs(),
 *     ...getHiddenCheckableInputProps({
 *       name: props.name,
 *       value: props.value ?? switchDefaults.value,
 *       form: props.form,
 *       required,
 *       disabled,
 *       initialChecked: context.initialChecked,
 *       ref: service.ref("hiddenInput"),
 *     }),
 *   }),
 * ```
 */
export function getHiddenCheckableInputProps(options: HiddenCheckableInputOptions): Dict {
  return {
    type: options.type ?? "checkbox",
    name: options.name,
    value: options.value,
    form: options.form,
    required: options.required || undefined,
    disabled: options.disabled || undefined,
    defaultChecked: options.initialChecked,
    tabIndex: -1,
    "aria-hidden": true,
    style: visuallyHiddenStyle,
    ref: options.ref,
    onClick: (event: { stopPropagation: () => void }) => {
      // The `click` that `setInputChecked` dispatches only exists so React's `onChange` sees
      // the change. The user's click on the control already reached the ancestors; a second one
      // would, for example, toggle a clickable table row twice.
      event.stopPropagation();
    },
  };
}
