"use client";

import { createContext, useContext } from "react";
import {
  dropdownMenuVariant,
  type DropdownMenuCheckedState,
  type DropdownMenuService,
  type DropdownMenuVariant,
} from "@kimak/core";
import { createServiceContext } from "../create-service-context.js";

const [DropdownMenuServiceContext, useDropdownMenuService] =
  createServiceContext<DropdownMenuService>("DropdownMenu");

export { DropdownMenuServiceContext, useDropdownMenuService };

// Next to the service, not inside it: the variant is a prop of the Root, not machine state. The
// default is the plain dropdown menu, so a part outside any variant behaves as before. Submenus
// read the variant of the Root they sit under.
const DropdownMenuVariantContext = createContext<DropdownMenuVariant>(dropdownMenuVariant);
DropdownMenuVariantContext.displayName = "DropdownMenuVariantContext";

export { DropdownMenuVariantContext };

/**
 * Returns the {@link DropdownMenuVariant} of the nearest `DropdownMenuRoot`: the plain dropdown
 * menu unless the root was given a `variant`. A component built on the dropdown menu parts
 * (Context Menu) reads it to connect the machine under its own anatomy.
 *
 * @example
 * ```tsx
 * const service = useDropdownMenuService();
 * const api = connectDropdownMenu(service, normalizeProps, useDropdownMenuVariant());
 * ```
 */
export function useDropdownMenuVariant(): DropdownMenuVariant {
  return useContext(DropdownMenuVariantContext);
}

/** What a radio group shares with its radio items. */
export interface DropdownMenuRadioGroupValue {
  /** The value of the checked radio item. */
  value: string | undefined;
  /** Reports the value of the radio item the user activated. Its identity never changes. */
  onValueChange: (value: string) => void;
}

/** The radio group around a radio item. */
export const DropdownMenuRadioGroupContext = createContext<DropdownMenuRadioGroupValue | null>(
  null,
);
DropdownMenuRadioGroupContext.displayName = "DropdownMenuRadioGroupContext";

/** The element id of the label of the group around a label. `null` outside a group. */
export const DropdownMenuGroupContext = createContext<string | null>(null);
DropdownMenuGroupContext.displayName = "DropdownMenuGroupContext";

/** What a checkbox item or a radio item shares with its indicator. */
export interface DropdownMenuItemValue {
  /** The checked state of the item. */
  checked: DropdownMenuCheckedState;
}

/** The checkbox item or radio item around an indicator. `null` outside one. */
export const DropdownMenuItemContext = createContext<DropdownMenuItemValue | null>(null);
DropdownMenuItemContext.displayName = "DropdownMenuItemContext";
