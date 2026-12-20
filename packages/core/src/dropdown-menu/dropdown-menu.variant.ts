import {
  dropdownMenuAnatomy,
  type AnatomyPart,
  type AnatomyPartAttrs,
  type DropdownMenuPart,
} from "@kimak/spec";
import type { DropdownMenuService } from "./dropdown-menu.machine.js";
import { dropdownMenuDefaults, type DropdownMenuDefaults } from "./dropdown-menu.types.js";

/** One part of an anatomy, as the menu reads it: its `attrs()` and its `selector`. */
type AnatomyPartLike = Pick<AnatomyPart<string>, "selector"> & { attrs: () => AnatomyPartAttrs };

/**
 * Any anatomy that has the dropdown menu's parts, each with `attrs()` and a `selector`. The
 * anatomy of a component built on the dropdown menu (Context Menu) satisfies it, and it may have
 * more parts. It may leave out the `arrow`: the menu of a component without one never asks for
 * its props.
 */
export type DropdownMenuAnatomyLike = Record<Exclude<DropdownMenuPart, "arrow">, AnatomyPartLike> &
  Partial<Record<"arrow", AnatomyPartLike>>;

/**
 * What a component built on the dropdown menu machine changes: the anatomy its parts are emitted
 * under (so `data-scope`, the ids, and the selectors the handlers query are its own) and the
 * defaults of the behavior props. Pass it to `connectDropdownMenu()`, `getDropdownMenuIds()`,
 * and `trackDropdownMenu()`; the machine itself is shared.
 */
export interface DropdownMenuVariant {
  /** The anatomy the parts are emitted under. It must have the dropdown menu's part names. */
  anatomy: DropdownMenuAnatomyLike;
  /** Behavior defaults that differ from the dropdown menu's (a context menu has no gap to its anchor). */
  defaults?: Partial<DropdownMenuDefaults>;
  /**
   * Elements besides the content and the trigger that belong to the root menu's dismissable
   * layer: a press on one of them is not a press outside. Read on every event, so it may answer
   * differently from one press to the next (a context menu exempts its area only for a press
   * with the secondary button, which moves the menu instead of closing it). Not asked for a
   * submenu, whose layer has nothing to add.
   */
  getLayerElements?: (service: DropdownMenuService) => Array<Element | null | undefined>;
  /**
   * Extra effects that run while a menu or a submenu of the variant is open. It is called with
   * the service of the menu that opened, once its content is mounted, right after the layer is
   * registered, and its cleanup runs with the menu's own.
   */
  track?: (service: DropdownMenuService) => () => void;
}

/** The variant of the plain dropdown menu: its own anatomy and the dropdown menu defaults. */
export const dropdownMenuVariant: DropdownMenuVariant = {
  anatomy: dropdownMenuAnatomy,
};

/**
 * The defaults of a variant: the dropdown menu's, overridden by the variant's.
 *
 * @example
 * ```ts
 * const { side, align } = getDropdownMenuDefaults(contextMenuVariant);
 * ```
 */
export function getDropdownMenuDefaults(
  variant: DropdownMenuVariant = dropdownMenuVariant,
): DropdownMenuDefaults {
  return { ...dropdownMenuDefaults, ...variant.defaults };
}
