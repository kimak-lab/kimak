import type { ComboboxService, FieldControlLinkAttrs } from "@kimak/core";
import type { InjectionKey } from "vue";
import { createPartContext } from "../part.js";

/** What the root of a combobox provides to the parts below it. */
export interface ComboboxPartContext {
  /** The plain service of the combobox. A part opts into reactivity where it reads. */
  service: ComboboxService;
  /**
   * Reads the attributes the field around the combobox puts on its input: the field's control
   * `ref` and `aria-describedby`. The root binds the field, but the input is another component,
   * so they travel next to the service. A getter, so an input that reads it in render follows a
   * change of the field and of nothing else.
   */
  getFieldAttrs: () => FieldControlLinkAttrs;
}

export const [provideComboboxContext, useComboboxContext] =
  createPartContext<ComboboxPartContext>("Combobox");

/** The shared, empty field attributes: a combobox outside a field links to nothing. */
export const NO_FIELD_ATTRS: FieldControlLinkAttrs = {};

/**
 * Returns the service of the nearest combobox, for a component built on the combobox parts that
 * connects the machine itself. Most code wants `useCombobox()`.
 *
 * @example
 * ```ts
 * const service = useComboboxService();
 * const getApi = () => connectCombobox(tracked(service), normalizeProps);
 * ```
 */
export function useComboboxService(): ComboboxService {
  return useComboboxContext().service;
}

/** What an item shares with its text and its indicator. */
export interface ComboboxItemValue {
  /** The value of the item. */
  value: string;
}

/**
 * The item around an item text or an indicator, as a getter so the inner part follows a change of
 * the item's `value`. Only the value travels: the indicator subscribes to the selected state of
 * that value on its own. Absent outside an item.
 */
export const ComboboxItemKey: InjectionKey<() => ComboboxItemValue> = Symbol("kimak-combobox-item");

/** The element id of the label of the group around a label. Absent outside a group. */
export const ComboboxGroupLabelKey: InjectionKey<string> = Symbol("kimak-combobox-group-label");
