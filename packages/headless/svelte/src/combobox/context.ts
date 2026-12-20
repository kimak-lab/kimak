import type { ComboboxApi, ComboboxService, FieldControlLinkAttrs } from "@kimak/core";
import { createContext } from "../context.js";
import type { SveltePropTypes } from "../normalize-props.js";

/** The combobox api with Svelte prop bags. */
export type SvelteComboboxApi = ComboboxApi<SveltePropTypes>;

/** What `ComboboxRoot` provides to its parts. */
export interface ComboboxContextValue {
  /**
   * Returns the current combobox api. Reactive on every change of the combobox, the highlight
   * and the text included: parts do not read it, they subscribe to what they render, and only
   * `useCombobox` consumers pay for it.
   */
  getApi: () => SvelteComboboxApi;
  /**
   * The combobox service, a plain object with a non-reactive `getSnapshot()`; `service.refs`
   * holds the mounted part nodes. Core keeps the controller (handlers, registered items) per
   * service object, so `connect()`, `trackCombobox`, and `trackComboboxInput` must receive this
   * one.
   */
  service: ComboboxService;
  /**
   * Returns the attributes the field around the combobox puts on its input: the field's control
   * `ref` and `aria-describedby`. A getter, so a change of the field reaches the input, which is
   * another component than the root that binds the field.
   */
  getFieldAttrs: () => FieldControlLinkAttrs;
}

/** Reads and provides the context of the closest `ComboboxRoot`. */
export const [useComboboxContext, provideComboboxContext] =
  createContext<ComboboxContextValue>("Combobox");

/**
 * Returns the service of the closest combobox. For a component built on the combobox parts that
 * connects the machine itself. Throws outside a root. Most code wants {@link useCombobox}.
 *
 * @example
 * ```ts
 * const service = useComboboxService();
 * const api = $derived.by(() => connectCombobox(tracked(service), normalizeProps));
 * ```
 */
export function useComboboxService(): ComboboxService {
  return useComboboxContext().service;
}

/**
 * Reads the api of the closest combobox from inside `ComboboxRoot` (`open`, `value`,
 * `inputValue`, `filtering`, `empty`, `clearable`, `highlightedValue`, `disabled`, `readOnly`,
 * `required`, `invalid`, `side`, `align`, `getValueLabel`, `setOpen`, `setValue`,
 * `setInputValue`, and the part prop getters). Returns a getter, so reads stay reactive inside
 * `$derived` and markup; they re-run on every change, highlight moves and keystrokes included.
 * Parts do not use it: they subscribe to what they render.
 *
 * Call it during component initialisation.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   const getCombobox = useCombobox();
 * </script>
 *
 * <p>{getCombobox().value.map(getCombobox().getValueLabel).join(", ")}</p>
 * ```
 */
export function useCombobox(): () => SvelteComboboxApi {
  return useComboboxContext().getApi;
}

/** What an item shares with its text and its indicator. A getter, so a change of `value` reaches them. */
export interface ComboboxItemContextValue {
  /** The value of the item. */
  readonly value: string;
}

// The key is private to this file, and a part outside an item has its own message, so the context
// reads `null` there and its `use` function throws.
const [readItem, provideComboboxItemContext] = createContext<ComboboxItemContextValue | null>(
  "ComboboxItem",
  { fallback: null },
);

export { provideComboboxItemContext };

/**
 * Reads the item around an item text or an indicator. Throws
 * `[kimak] <part> must be wrapped in ComboboxItem` outside one.
 *
 * @param part The name of the part that asks, for the message.
 */
export function useComboboxItemContext(part: string): ComboboxItemContextValue {
  const item = readItem();
  if (item === null) throw new Error(`[kimak] ${part} must be wrapped in ComboboxItem`);
  return item;
}

const [readGroupLabelId, provideComboboxGroupContext] = createContext<string | null>(
  "ComboboxGroup",
  { fallback: null },
);

export { provideComboboxGroupContext };

/**
 * Reads the element id of the label of the closest `ComboboxGroup`: the id its label takes and
 * the group references. `null` outside a group.
 */
export function useComboboxGroupLabelId(): string | null {
  return readGroupLabelId();
}
