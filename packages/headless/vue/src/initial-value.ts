import type { ObjectDirective } from "vue";

/**
 * Seeds a hidden form input with its initial value, exactly once. Used by the Slider thumbs, the
 * Select, and the Combobox.
 *
 * Core emits the initial value as `defaultValue`, which Vue has no prop for. A `value` prop does
 * not work: Vue patches `value` as a DOM property and force-patches it on every render, which
 * would overwrite what the `track<Name>()` effect (it owns the live value) has written. A
 * directive hook runs once, when the element is created, and the prop bag never contains the
 * value, so no later patch can touch it. It sets the `value` attribute, because a property is
 * not enough in two places: a native form reset puts an input back to its `value` attribute, and
 * server-rendered HTML only carries attributes. The hook runs after the props are patched, so
 * `min` and `max` of a number input are in place when the browser sanitizes the value. The
 * server writes the same attribute through `getSSRProps`, so the static markup submits the
 * initial value before hydration, and hydration (which does not run `beforeMount`) leaves it as
 * it is.
 *
 * @example
 * ```ts
 * withDirectives(h("input", inputProps), [[vInitialValue, initial]]);
 * ```
 */
export const vInitialValue: ObjectDirective<HTMLInputElement, string> = {
  beforeMount(el, { value }) {
    el.setAttribute("value", value);
  },
  getSSRProps({ value }) {
    return { value };
  },
};
