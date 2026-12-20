import type { RadioGroupApi, RadioGroupService } from "@kimak/core";
import { createContext } from "../context.js";
import type { SveltePropTypes } from "../normalize-props.js";

/** The radio group api with Svelte prop bags. */
export type SvelteRadioGroupApi = RadioGroupApi<SveltePropTypes>;

/** What `RadioGroupRoot` provides to its items. */
export interface RadioGroupContextValue {
  /**
   * Returns the current radio group api. Reactive on every change of the group, focus moves
   * included: items do not read it, they subscribe to their own slice through `service`.
   */
  getApi: () => SvelteRadioGroupApi;
  /**
   * The radio group service, a plain object with a non-reactive `getSnapshot()`; `service.refs`
   * holds the mounted root, item, and hidden input nodes.
   */
  service: RadioGroupService;
}

/** Reads and provides the context of the closest `RadioGroupRoot`. */
export const [useRadioGroupContext, provideRadioGroupContext] =
  createContext<RadioGroupContextValue>("RadioGroup");

/**
 * What `RadioGroupItem` shares with the parts inside it: its own props, as getters, so the
 * indicator follows a change of the item's `value` or `disabled`.
 */
export interface RadioGroupItemContextValue {
  /** The value of the item. */
  readonly value: string;
  /** Whether the item itself is disabled, apart from the group. */
  readonly disabled: boolean | undefined;
}

// The key is private to this file, and an indicator outside an item has its own message, so the
// context reads `null` there and `useRadioGroupItemContext` throws.
const [readItemContext, provideRadioGroupItemContext] =
  createContext<RadioGroupItemContextValue | null>("RadioGroupItem", { fallback: null });

export { provideRadioGroupItemContext };

/**
 * Reads the context of the closest `RadioGroupItem`. Throws
 * `[kimak] RadioGroupIndicator must be wrapped in RadioGroupItem` outside an item.
 */
export function useRadioGroupItemContext(): RadioGroupItemContextValue {
  const item = readItemContext();
  if (item === null) {
    throw new Error("[kimak] RadioGroupIndicator must be wrapped in RadioGroupItem");
  }
  return item;
}

/**
 * Reads the radio group api from inside `RadioGroupRoot` (`value`, `disabled`, `readOnly`,
 * `required`, `invalid`, `orientation`, `setValue`, `check`, and the part prop getters). Returns
 * a getter, so reads stay reactive inside `$derived` and markup; they re-run on every change,
 * focus moves included. Items do not use it: they subscribe to their own slice.
 *
 * Call it during component initialisation.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   const getRadioGroup = useRadioGroup();
 * </script>
 *
 * <output>{getRadioGroup().value || "None"}</output>
 * ```
 */
export function useRadioGroup(): () => SvelteRadioGroupApi {
  return useRadioGroupContext().getApi;
}
