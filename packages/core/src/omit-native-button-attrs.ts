/** Attributes that only mean something on a native `<button>`. */
const NATIVE_BUTTON_KEYS = ["type", "name", "value", "form", "disabled"] as const;

/**
 * Returns a copy of `props` without the attributes that are only valid on a
 * native `<button>` (`type`, `name`, `value`, `form`, `disabled`).
 *
 * Adapters call it when a button part is rendered as another element, such as
 * a link (`render={<a href />}` in React, `as="a"` in Vue and Svelte). The
 * machine keeps the control inert through `aria-disabled` and its click
 * handler, so nothing is lost by dropping the native attributes.
 */
export function omitNativeButtonAttrs<T extends Record<string, unknown>>(props: T): T {
  const next = { ...props };
  for (const key of NATIVE_BUTTON_KEYS) {
    delete next[key];
  }
  return next;
}
