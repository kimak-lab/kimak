import type { FieldControlLinkAttrs, SelectApi, SelectService } from "@kimak/core";
import { createContext } from "../context.js";
import type { SveltePropTypes } from "../normalize-props.js";

/** The select api with Svelte prop bags. */
export type SvelteSelectApi = SelectApi<SveltePropTypes>;

/** What `SelectRoot` provides to its parts. */
export interface SelectContextValue {
  /**
   * Returns the current select api. Reactive on every change of the select, the highlight
   * included: parts do not read it, they subscribe to what they render, and only `useSelect`
   * consumers pay for it.
   */
  getApi: () => SvelteSelectApi;
  /**
   * The select service, a plain object with a non-reactive `getSnapshot()`; `service.refs` holds
   * the mounted part nodes. Core keeps the controller (handlers, registered items) per service
   * object, so `connect()` and `trackSelect` must receive this one.
   */
  service: SelectService;
  /**
   * Returns the attributes the field around the select puts on its trigger: the field's control
   * `ref`, `aria-describedby`, and `aria-labelledby`. A getter, so a change of the field reaches
   * the trigger, which is another component than the root that binds the field.
   */
  getFieldAttrs: () => FieldControlLinkAttrs;
}

/** Reads and provides the context of the closest `SelectRoot`. */
export const [useSelectContext, provideSelectContext] = createContext<SelectContextValue>("Select");

/**
 * Returns the service of the closest select. For a component built on the select parts that
 * connects the machine itself. Throws outside a root. Most code wants {@link useSelect}.
 *
 * @example
 * ```ts
 * const service = useSelectService();
 * const api = $derived.by(() => connectSelect(tracked(service), normalizeProps));
 * ```
 */
export function useSelectService(): SelectService {
  return useSelectContext().service;
}

/**
 * Reads the api of the closest select from inside `SelectRoot` (`open`, `value`, `valueLabel`,
 * `highlightedValue`, `disabled`, `readOnly`, `required`, `invalid`, `side`, `align`, `setOpen`,
 * `setValue`, and the part prop getters). Returns a getter, so reads stay reactive inside
 * `$derived` and markup; they re-run on every change, highlight moves included. Parts do not
 * use it: they subscribe to what they render.
 *
 * Call it during component initialisation.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   const getSelect = useSelect();
 * </script>
 *
 * <output>{getSelect().open ? "Open" : (getSelect().valueLabel ?? "Nothing chosen")}</output>
 * ```
 */
export function useSelect(): () => SvelteSelectApi {
  return useSelectContext().getApi;
}

/** What an item shares with its text and its indicator. A getter, so a change of `value` reaches them. */
export interface SelectItemContextValue {
  /** The value of the item. */
  readonly value: string;
}

// The key is private to this file, and a part outside an item has its own message, so the context
// reads `null` there and its `use` function throws.
const [readItem, provideSelectItemContext] = createContext<SelectItemContextValue | null>(
  "SelectItem",
  { fallback: null },
);

export { provideSelectItemContext };

/**
 * Reads the item around an item text or an indicator. Throws
 * `[kimak] <part> must be wrapped in SelectItem` outside one.
 *
 * @param part The name of the part that asks, for the message.
 */
export function useSelectItemContext(part: string): SelectItemContextValue {
  const item = readItem();
  if (item === null) throw new Error(`[kimak] ${part} must be wrapped in SelectItem`);
  return item;
}

const [readGroupLabelId, provideSelectGroupContext] = createContext<string | null>("SelectGroup", {
  fallback: null,
});

export { provideSelectGroupContext };

/**
 * Reads the element id of the label of the closest `SelectGroup`: the id its label takes and the
 * group references. `null` outside a group.
 */
export function useSelectGroupLabelId(): string | null {
  return readGroupLabelId();
}
