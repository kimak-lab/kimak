"use client";

import { createContext } from "react";
import type { FieldControlLinkAttrs, SelectService } from "@kimak/core";
import { createServiceContext } from "../create-service-context.js";

const [SelectServiceContext, useSelectService] = createServiceContext<SelectService>("Select");

export { SelectServiceContext, useSelectService };

/** The shared, empty field attributes: a select outside a field links to nothing. */
export const NO_FIELD_ATTRS: FieldControlLinkAttrs = {};

/**
 * The attributes the field around the select puts on its trigger: the field's control `ref`,
 * `aria-describedby`, and `aria-labelledby`. The root binds the field, but the trigger is another
 * component, so they travel next to the service, which keeps its identity for the life of the
 * select.
 */
export const SelectFieldAttrsContext = createContext<FieldControlLinkAttrs>(NO_FIELD_ATTRS);
SelectFieldAttrsContext.displayName = "SelectFieldAttrsContext";

/** What an item shares with its text and its indicator. */
export interface SelectItemValue {
  /** The value of the item. */
  value: string;
}

/**
 * The item around an item text or an indicator. `null` outside one. Only the value travels: the
 * indicator subscribes to the selected state of that value on its own.
 */
export const SelectItemContext = createContext<SelectItemValue | null>(null);
SelectItemContext.displayName = "SelectItemContext";

/** The element id of the label of the group around a label. `null` outside a group. */
export const SelectGroupContext = createContext<string | null>(null);
SelectGroupContext.displayName = "SelectGroupContext";
