import {
  createFieldControlSelector,
  type FieldApi,
  type FieldControlBinding,
  type FieldService,
} from "@kimak/core";
import { inject, provide, type InjectionKey } from "vue";
import type { VuePropTypes } from "../normalize-props.js";
import { createPartContext } from "../part.js";
import { useSelector } from "../use-selector.js";

// Kept apart from the parts so a control that joins a field (Input, Checkbox, …) imports this
// module and one selector, not the field parts.

/** What `FieldRoot` provides to its parts. */
export interface FieldContextValue {
  /** Builds the field api from the current snapshot. Reactive when read in render. */
  getApi: () => FieldApi<VuePropTypes>;
  /** The field service. */
  service: FieldService;
}

/** Provides the field to its parts, and reads it in a part (throws outside `FieldRoot`). */
export const [provideFieldContext, useFieldContext] = createPartContext<FieldContextValue>("Field");

// A separate key from the part context: controls read it optionally, and `createPartContext`
// throws outside the root by design.
const FieldControlKey: InjectionKey<() => FieldControlBinding | null> =
  Symbol("kimak-field-control");

const readNoField = (): FieldControlBinding | null => null;

/**
 * Provides the field's control binding to every control below `FieldRoot`. Call it once in the
 * root's `setup()`. The binding is one cached slice of the snapshot shared by all controls, so a
 * field change that leaves it equal (a new `dir`) re-renders none of them.
 */
export function provideFieldControl(service: FieldService): void {
  const binding = useSelector(service, createFieldControlSelector(service));
  provide(FieldControlKey, () => binding.value);
}

/**
 * Returns a getter for what a form control needs to join the `FieldRoot` it is rendered in: the
 * control id the label points at, the field's control `ref`, the `aria-describedby` value, and
 * the `disabled` / `invalid` / `required` / `readOnly` flags. The getter returns `null` outside a
 * field.
 *
 * Call it in `setup()` and call the getter where the binding is read (a `computed`, a machine's
 * `getProps`, or render). A reader re-runs only when one of the binding's values changes, not on
 * every field change. Pass the result to core `bindFieldControl` (controls with a machine) or
 * `getFieldControlAttrs` (native elements).
 *
 * @example
 * ```ts
 * setup(props, { attrs, slots }) {
 *   const field = useFieldControl();
 *   const bound = computed(() =>
 *     bindFieldControl(field(), splitProps(props, CHECKBOX_MACHINE_KEYS)[0], { part: "root" }),
 *   );
 *   const service = useMachine(createCheckboxMachine, () => ({
 *     ...bound.value.props,
 *     id: bound.value.props.id ?? defaultId,
 *     dir: dir(),
 *   }));
 *   return () =>
 *     h("button", mergeProps(getApi().getRootProps(), bound.value.attrs, attrs), slots.default?.());
 * }
 * ```
 */
export function useFieldControl(): () => FieldControlBinding | null {
  return inject(FieldControlKey, readNoField);
}
