import type { ToggleSize, ToggleVariant } from "@kimak/spec";
import { getContext, hasContext, setContext } from "svelte";

/** The look a `ToggleGroup` passes down to its items. Read its fields where they are used. */
export interface ToggleGroupLook {
  /** The group's `variant`, the default of every item's. */
  readonly variant: ToggleVariant | undefined;
  /** The group's `size`, the default of every item's. */
  readonly size: ToggleSize | undefined;
}

const KEY = Symbol("kimak.ui.toggle-group.look");
const NO_LOOK: ToggleGroupLook = { variant: undefined, size: undefined };

/**
 * Provides the group's look to the items below. Pass an object with getters, so an item that
 * reads a field updates when the group's prop changes.
 */
export function provideToggleGroupLook(look: ToggleGroupLook): void {
  setContext(KEY, look);
}

/**
 * Reads the look of the closest `ToggleGroup`. A headless `ToggleGroupRoot` provides none, so
 * an item inside one has only its own look.
 */
export function useToggleGroupLook(): ToggleGroupLook {
  return hasContext(KEY) ? getContext<ToggleGroupLook>(KEY) : NO_LOOK;
}
