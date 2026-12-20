import type { FieldControlLinkAttrs, SelectService } from "@kimak/core";
import type { InjectionKey } from "vue";
import { createPartContext } from "../part.js";

/** What the root of a select provides to the parts below it. */
export interface SelectPartContext {
  /** The plain service of the select. A part opts into reactivity where it reads. */
  service: SelectService;
  /**
   * Reads the attributes the field around the select puts on its trigger: the field's control
   * `ref`, `aria-describedby`, and `aria-labelledby`. The root binds the field, but the trigger is
   * another component, so they travel next to the service. A getter, so a trigger that reads it
   * in render follows a change of the field and of nothing else.
   */
  getFieldAttrs: () => FieldControlLinkAttrs;
}

export const [provideSelectContext, useSelectContext] =
  createPartContext<SelectPartContext>("Select");

/** The shared, empty field attributes: a select outside a field links to nothing. */
export const NO_FIELD_ATTRS: FieldControlLinkAttrs = {};

/**
 * Returns the service of the nearest select, for a component built on the select parts that
 * connects the machine itself. Most code wants `useSelect()`.
 *
 * @example
 * ```ts
 * const service = useSelectService();
 * const getApi = () => connectSelect(tracked(service), normalizeProps);
 * ```
 */
export function useSelectService(): SelectService {
  return useSelectContext().service;
}

/** What an item shares with its text and its indicator. */
export interface SelectItemValue {
  /** The value of the item. */
  value: string;
}

/**
 * The item around an item text or an indicator, as a getter so the inner part follows a change of
 * the item's `value`. Only the value travels: the indicator subscribes to the selected state of
 * that value on its own. Absent outside an item.
 */
export const SelectItemKey: InjectionKey<() => SelectItemValue> = Symbol("kimak-select-item");

/** The element id of the label of the group around a label. Absent outside a group. */
export const SelectGroupLabelKey: InjectionKey<string> = Symbol("kimak-select-group-label");
