import type { PlacementOptions } from "../platform/position.js";
import { isDropdownMenuOpen, type DropdownMenuService } from "./dropdown-menu.machine.js";
import type {
  DropdownMenuAlign,
  DropdownMenuDefaults,
  DropdownMenuProps,
  DropdownMenuSide,
} from "./dropdown-menu.types.js";
import { getDropdownMenuDefaults, type DropdownMenuVariant } from "./dropdown-menu.variant.js";

/** The menu a submenu belongs to, or `null` for the root menu. */
export function getDropdownMenuParent(service: DropdownMenuService): DropdownMenuService | null {
  return service.getSnapshot().props.parent ?? null;
}

/** The root menu of the tree `service` belongs to: `service` itself unless it is a submenu. */
export function getDropdownMenuRoot(service: DropdownMenuService): DropdownMenuService {
  let current = service;
  for (
    let parent = getDropdownMenuParent(current);
    parent;
    parent = getDropdownMenuParent(parent)
  ) {
    current = parent;
  }
  return current;
}

/**
 * Whether the menu is open and every menu around it is too. A menu that is not (a controlled one
 * that was told to close, or a submenu whose parent closed) may still be mounted for an exit
 * animation: its elements exist, but nothing in it may react to the pointer or take focus.
 */
export function isDropdownMenuTreeOpen(service: DropdownMenuService): boolean {
  for (let current: DropdownMenuService | null = service; current;) {
    const { context, props } = current.getSnapshot();
    if (!isDropdownMenuOpen(context, props)) return false;
    current = getDropdownMenuParent(current);
  }
  return true;
}

/**
 * Closes the menu and every menu around it, deepest first, so each one reports `onOpenChange`
 * and a controlled root that refuses to close does not keep a submenu open.
 */
export function closeDropdownMenuTree(service: DropdownMenuService): void {
  const chain: DropdownMenuService[] = [];
  for (let current: DropdownMenuService | null = service; current;) {
    chain.push(current);
    current = getDropdownMenuParent(current);
  }
  for (const menu of chain) menu.send({ type: "CLOSE" });
}

/** The behavior props that the root of a tree decides for every menu in it. */
export type DropdownMenuTreeBehavior = Pick<
  DropdownMenuDefaults,
  "modal" | "closeOnEscape" | "closeOnInteractOutside"
>;

/**
 * Resolves the behavior props of the tree `service` belongs to: the root's prop when set, else
 * the variant's default, else the dropdown menu's. A submenu has no such props of its own.
 */
export function getDropdownMenuBehavior(
  service: DropdownMenuService,
  variant: DropdownMenuVariant,
): DropdownMenuTreeBehavior {
  const { props } = getDropdownMenuRoot(service).getSnapshot();
  const defaults = getDropdownMenuDefaults(variant);
  return {
    modal: props.modal ?? defaults.modal,
    closeOnEscape: props.closeOnEscape ?? defaults.closeOnEscape,
    closeOnInteractOutside: props.closeOnInteractOutside ?? defaults.closeOnInteractOutside,
  };
}

/** The placement props of a menu, resolved against the defaults. */
export interface DropdownMenuPlacement extends Required<
  Pick<PlacementOptions, "sideOffset" | "alignOffset" | "collisionPadding">
> {
  side: DropdownMenuSide;
  align: DropdownMenuAlign;
}

/**
 * Resolves where a menu is placed. A submenu opens on the inline-end side of its sub trigger
 * (left in `rtl`), aligned to its start; the root menu uses its `side` and `align`.
 */
export function getDropdownMenuPlacement(
  props: DropdownMenuProps,
  variant: DropdownMenuVariant,
): DropdownMenuPlacement {
  const defaults = getDropdownMenuDefaults(variant);
  if (props.parent) {
    return {
      side: props.dir === "rtl" ? "left" : "right",
      align: "start",
      sideOffset: props.sideOffset ?? defaults.subSideOffset,
      alignOffset: props.alignOffset ?? defaults.subAlignOffset,
      collisionPadding: props.collisionPadding ?? defaults.collisionPadding,
    };
  }
  return {
    side: props.side ?? defaults.side,
    align: props.align ?? defaults.align,
    sideOffset: props.sideOffset ?? defaults.sideOffset,
    alignOffset: props.alignOffset ?? defaults.alignOffset,
    collisionPadding: props.collisionPadding ?? defaults.collisionPadding,
  };
}
