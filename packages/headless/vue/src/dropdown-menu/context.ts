import {
  type DropdownMenuCheckedState,
  type DropdownMenuService,
  type DropdownMenuVariant,
} from "@kimak/core";
import type { InjectionKey } from "vue";
import { createPartContext } from "../part.js";

/** What the root of a menu or a submenu provides to the parts below it. */
export interface DropdownMenuContext {
  /**
   * The service of the nearest menu: the root's, or the submenu's inside a `DropdownMenuSub`.
   * It is the plain service; a part opts into reactivity where it reads.
   */
  service: DropdownMenuService;
  /**
   * Reads the variant of the root. A getter, so a part that reads it in render follows a change.
   * It is not machine state, so it sits next to the service. A submenu shares the root's.
   */
  getVariant: () => DropdownMenuVariant;
}

export const [provideDropdownMenuContext, useDropdownMenuContext] =
  createPartContext<DropdownMenuContext>("DropdownMenu");

/**
 * Returns the service of the nearest menu or submenu, for a component built on the dropdown menu
 * parts (Context Menu) that connects the machine under its own variant. Most code wants
 * `useDropdownMenu()`.
 *
 * @example
 * ```ts
 * const service = useDropdownMenuService();
 * const getApi = () => connectDropdownMenu(tracked(service), normalizeProps, getVariant());
 * ```
 */
export function useDropdownMenuService(): DropdownMenuService {
  return useDropdownMenuContext().service;
}

/**
 * Returns a getter for the {@link DropdownMenuVariant} of the nearest `DropdownMenuRoot`: the
 * plain dropdown menu unless the root was given a `variant`. A component built on the dropdown
 * menu parts (Context Menu) reads it to connect the machine under its own anatomy. Like
 * `useDropdownMenu()` it returns a getter, so a read in a render function stays reactive.
 *
 * @example
 * ```ts
 * const getVariant = useDropdownMenuVariant();
 * const api = connectDropdownMenu(tracked(service), normalizeProps, getVariant());
 * ```
 */
export function useDropdownMenuVariant(): () => DropdownMenuVariant {
  return useDropdownMenuContext().getVariant;
}

/** What a radio group shares with its radio items. */
export interface DropdownMenuRadioGroupContext {
  /** Reads the value of the checked radio item. */
  getValue: () => string | undefined;
  /** Reports the value of the radio item the user activated. Its identity never changes. */
  onValueChange: (value: string) => void;
}

/**
 * The radio group around a radio item. A getter and a stable callback, so an inline
 * `onValueChange` of the parent does not re-render the radio items; they follow `getValue()`.
 */
export const RadioGroupKey: InjectionKey<DropdownMenuRadioGroupContext> = Symbol(
  "kimak-dropdown-menu-radio-group",
);

/** The element id of the label of the group around a label. Absent outside a group. */
export const GroupLabelKey: InjectionKey<string> = Symbol("kimak-dropdown-menu-group-label");

/**
 * The checked state of the checkbox item or radio item around an indicator, as a getter so the
 * indicator follows the item's props. Absent outside such an item.
 */
export const ItemCheckedKey: InjectionKey<() => DropdownMenuCheckedState> = Symbol(
  "kimak-dropdown-menu-item-checked",
);
