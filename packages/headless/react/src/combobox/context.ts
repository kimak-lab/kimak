"use client";

import { createContext } from "react";
import type { ComboboxService, FieldControlLinkAttrs } from "@kimak/core";
import { createServiceContext } from "../create-service-context.js";

const [ComboboxServiceContext, useComboboxService] =
  createServiceContext<ComboboxService>("Combobox");

export { ComboboxServiceContext, useComboboxService };

/** The shared, empty field attributes: a combobox outside a field links to nothing. */
export const NO_FIELD_ATTRS: FieldControlLinkAttrs = {};

/**
 * The attributes the field around the combobox puts on its input: the field's control `ref` and
 * `aria-describedby`. The root binds the field, but the input is another component, so they
 * travel next to the service, which keeps its identity for the life of the combobox.
 */
export const ComboboxFieldAttrsContext = createContext<FieldControlLinkAttrs>(NO_FIELD_ATTRS);
ComboboxFieldAttrsContext.displayName = "ComboboxFieldAttrsContext";

/** What an item shares with its text and its indicator. */
export interface ComboboxItemValue {
  /** The value of the item. */
  value: string;
}

/**
 * The item around an item text or an indicator. `null` outside one. Only the value travels: the
 * indicator subscribes to the selected state of that value on its own.
 */
export const ComboboxItemContext = createContext<ComboboxItemValue | null>(null);
ComboboxItemContext.displayName = "ComboboxItemContext";

/** The element id of the label of the group around a label. `null` outside a group. */
export const ComboboxGroupContext = createContext<string | null>(null);
ComboboxGroupContext.displayName = "ComboboxGroupContext";
