import type { Direction } from "@kimak/core";
import type { Snippet } from "svelte";
import { createContext } from "./context.js";

const [readDirection, setDirection] = createContext<() => Direction | undefined>("Direction", {
  fallback: () => undefined,
});

/**
 * Provides a text direction to every Kimak component below the caller.
 * Pass a getter so later changes reach the components; a plain value is
 * fixed for the lifetime of the caller.
 *
 * Call it during component initialisation. `DirectionProvider` wraps it.
 *
 * @example
 * ```ts
 * let { dir } = $props();
 * provideDirection(() => dir);
 * ```
 */
export function provideDirection(dir: Direction | (() => Direction)): void {
  setDirection(typeof dir === "function" ? dir : () => dir);
}

/**
 * Reads the direction provided by the closest `DirectionProvider` (or
 * `provideDirection`). Returns a getter, so reading it inside `$derived`,
 * `$effect`, or a machine's props getter tracks changes to the provider's
 * `dir`. The getter returns `"ltr"` when no provider is above the caller.
 *
 * Call it during component initialisation.
 *
 * @example
 * ```ts
 * const inheritedDir = useDirection();
 * const service = useMachine(createButtonMachine, () => ({
 *   ...machineProps,
 *   dir: machineProps.dir ?? inheritedDir(),
 * }));
 * ```
 */
export function useDirection(): () => Direction {
  const read = readDirection();
  return () => read() ?? "ltr";
}

/** Props of `DirectionProvider`. */
export interface DirectionProviderProps {
  /** Text direction of every Kimak component below the provider. */
  dir: Direction;
  /** The subtree that inherits `dir`. */
  children?: Snippet;
}
