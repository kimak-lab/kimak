import { getContext, hasContext, setContext } from "svelte";

/** Options for {@link createContext}. */
export interface CreateContextOptions<T> {
  /**
   * Value returned when no ancestor provided the context. Without it, reading
   * the context outside its provider throws.
   */
  fallback?: T;
}

/**
 * Creates the context a component's Root provides and its parts read. The key
 * is a private symbol named `kimak.<name>`, so no key is exported and every
 * component follows the same convention.
 *
 * Returns `[use, provide]`, the order of Svelte's own `createContext`. Both
 * must be called during component initialisation. `use()` throws
 * `[kimak] <name> parts must be wrapped in <name>Root` when no Root is above
 * the caller, unless a `fallback` is given.
 *
 * @param name The component name in PascalCase, as in `PopoverRoot`.
 *
 * @example
 * ```ts
 * export const [usePopoverContext, providePopoverContext] =
 *   createContext<PopoverContextValue>("Popover");
 * ```
 */
export function createContext<T>(
  name: string,
  options: CreateContextOptions<T> = {},
): readonly [use: () => T, provide: (value: T) => T] {
  const key = Symbol(`kimak.${name}`);
  const hasFallback = "fallback" in options;

  const use = (): T => {
    if (hasContext(key)) return getContext<T>(key);
    if (hasFallback) return options.fallback as T;
    throw new Error(`[kimak] ${name} parts must be wrapped in ${name}Root`);
  };

  const provide = (value: T): T => setContext(key, value);

  return [use, provide] as const;
}
