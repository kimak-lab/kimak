import {
  createFieldControlSelector,
  type FieldApi,
  type FieldControlBinding,
  type FieldService,
} from "@kimak/core";
import { createContext } from "../context.js";
import type { SveltePropTypes } from "../normalize-props.js";
import { useSelector } from "../use-selector.svelte.js";

/** The field api with Svelte prop bags. */
export type SvelteFieldApi = FieldApi<SveltePropTypes>;

/** What `FieldRoot` provides to its parts and to the controls inside it. */
export interface FieldContextValue {
  /** Returns the current field api. Reactive: read it inside `$derived` or markup. */
  getApi: () => SvelteFieldApi;
  /** The field service. Plain object, a plain object with a non-reactive `getSnapshot()`. */
  service: FieldService;
}

// Controls (Input, Checkbox, …) read the field context outside a field too, so the context has a
// `null` fallback and the parts throw themselves.
const [readFieldContext, provideFieldContextValue] = createContext<FieldContextValue | null>(
  "Field",
  { fallback: null },
);

/** Provides the field context. Called once by `FieldRoot`. */
export function provideFieldContext(value: FieldContextValue): FieldContextValue {
  provideFieldContextValue(value);
  return value;
}

/**
 * Reads the context of the closest `FieldRoot`. Throws
 * `[kimak] Field parts must be wrapped in FieldRoot` outside a field.
 */
export function useFieldContext(): FieldContextValue {
  const context = readFieldContext();
  if (!context) throw new Error("[kimak] Field parts must be wrapped in FieldRoot");
  return context;
}

/**
 * Reads the api of the closest `FieldRoot` (`invalid`, `disabled`, `required`, `readOnly`, `ids`,
 * the control binding, and the part prop getters). Returns a getter, so reads stay reactive
 * inside `$derived` and markup. Throws outside a field; controls use `useFieldControl()`
 * instead, which reads `null` there.
 *
 * Call it during component initialisation.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   let { value }: { value: string } = $props();
 *   const getField = useField();
 * </script>
 *
 * <span data-invalid={getField().invalid ? "" : undefined}>{value.length} / 280</span>
 * ```
 */
export function useField(): () => SvelteFieldApi {
  return useFieldContext().getApi;
}

const NO_FIELD = (): null => null;

/**
 * Returns what a form control needs to join the `FieldRoot` it is rendered in: the control id
 * the label points at, the field's control `ref`, the `aria-describedby` value, and the
 * `disabled` / `invalid` / `required` / `readOnly` flags. Returns a getter that reads `null`
 * outside a field.
 *
 * Reading the getter inside `$derived` re-runs it only when one of those values changes, not on
 * every field change. Pass the binding to `bindFieldControl` (controls with a machine) or
 * `getFieldControlAttrs` (native elements).
 *
 * Call it during component initialisation.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   let { children, ...props }: CheckboxRootProps = $props();
 *   const split = $derived(splitProps(props, CHECKBOX_MACHINE_KEYS));
 *   const getField = useFieldControl();
 *   const bound = $derived(bindFieldControl(getField(), split[0], { part: "root" }));
 *   const service = useMachine(createCheckboxMachine, () => ({
 *     ...bound.props,
 *     id: bound.props.id ?? uid,
 *   }));
 *   const api = $derived.by(() => connectCheckbox(tracked(service), normalizeProps));
 *   const merged = $derived(mergeProps(api.getRootProps(), bound.attrs, split[1]));
 * </script>
 * ```
 */
export function useFieldControl(): () => FieldControlBinding | null {
  const context = readFieldContext();
  // Whether a control is inside a field is fixed for its lifetime, so outside one there is
  // nothing to subscribe to.
  if (!context) return NO_FIELD;
  return useSelector(context.service, createFieldControlSelector(context.service));
}
