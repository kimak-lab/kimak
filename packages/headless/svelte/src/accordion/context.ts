import type { AccordionApi, AccordionService } from "@kimak/core";
import { createContext } from "../context.js";
import type { SveltePropTypes } from "../normalize-props.js";

/** The accordion api with Svelte prop bags. */
export type SvelteAccordionApi = AccordionApi<SveltePropTypes>;

/** What `AccordionRoot` provides to its parts. */
export interface AccordionContextValue {
  /**
   * Returns the current accordion api. Reactive on every change of the accordion, for the parts
   * that read it (`useAccordion` consumers): the root does not, and the parts of an item
   * subscribe to their own item's slice through `service`.
   */
  getApi: () => SvelteAccordionApi;
  /**
   * The accordion service, a plain object with a non-reactive `getSnapshot()`; `service.refs` holds
   * the mounted root, trigger, and content nodes.
   */
  service: AccordionService;
}

/** Reads and provides the context of the closest `AccordionRoot`. */
export const [useAccordionContext, provideAccordionContext] =
  createContext<AccordionContextValue>("Accordion");

/**
 * What `AccordionItem` shares with the parts inside it: its own props, as getters, so the header,
 * trigger, and content follow a change of the item's `value` or `disabled`.
 */
export interface AccordionItemContextValue {
  /** The value of the item. */
  readonly value: string;
  /** Whether the item itself is disabled, apart from the accordion. */
  readonly disabled: boolean | undefined;
}

// The key is private to this file, and a part outside an item has its own message, so the context
// reads `null` there and `useAccordionItemContext` throws.
const [readItemContext, provideAccordionItemContext] =
  createContext<AccordionItemContextValue | null>("AccordionItem", { fallback: null });

export { provideAccordionItemContext };

/**
 * Reads the context of the closest `AccordionItem`. Throws
 * `[kimak] Accordion item parts must be wrapped in AccordionItem` outside an item.
 */
export function useAccordionItemContext(): AccordionItemContextValue {
  const item = readItemContext();
  if (item === null) {
    throw new Error("[kimak] Accordion item parts must be wrapped in AccordionItem");
  }
  return item;
}

/**
 * Reads the accordion api from inside `AccordionRoot` (`value`, `multiple`, `disabled`,
 * `orientation`, `setValue`, `toggle`, and the part prop getters). Returns a getter, so reads stay
 * reactive inside `$derived` and markup; they re-run on every change. Item parts do not use it:
 * they subscribe to their own item's slice.
 *
 * Call it during component initialisation.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   const getAccordion = useAccordion();
 * </script>
 *
 * <output>{getAccordion().value.length} open</output>
 * ```
 */
export function useAccordion(): () => SvelteAccordionApi {
  return useAccordionContext().getApi;
}
