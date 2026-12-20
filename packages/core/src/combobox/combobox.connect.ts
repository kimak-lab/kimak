import { comboboxAnatomy } from "@kimak/spec";
import { getFieldStateAttrs } from "../field/field.control.js";
import type { DictPropTypes, NormalizeProps, PropTypes } from "../normalize.js";
import { visuallyHiddenStyle } from "../platform/hidden.js";
import { getPositionerStyle } from "../platform/position.js";
import { getPresenceState } from "../platform/presence.js";
import { dataIf } from "../types.js";
import { getComboboxController } from "./combobox.controller.js";
import { getComboboxHiddenValue } from "./combobox.form.js";
import { getComboboxIds, getComboboxItemId, getComboboxItemTextId } from "./combobox.ids.js";
import { getComboboxValueLabel } from "./combobox.labels.js";
import {
  getComboboxInputValue,
  getComboboxValue,
  isComboboxOpen,
  selectComboboxItemState,
} from "./combobox.machine.js";
import type { ComboboxService } from "./combobox.machine.js";
import { getComboboxPlacement } from "./combobox.placement.js";
import type {
  ComboboxAlign,
  ComboboxGroupOptions,
  ComboboxHiddenInputOptions,
  ComboboxItemIndicatorOptions,
  ComboboxItemOptions,
  ComboboxItemTextOptions,
  ComboboxLabelOptions,
  ComboboxPresenceOptions,
  ComboboxSide,
} from "./combobox.types.js";

/** What `connectCombobox()` returns: the state, its setters, and the props of every part. */
export interface ComboboxApi<T extends PropTypes = DictPropTypes> {
  /** Whether the list is open. */
  open: boolean;
  /** The values of the selected options. Always an array, with or without `multiple`. */
  value: string[];
  /** The text of the input. Filter the items by it. */
  inputValue: string;
  /**
   * Whether the list was opened or last changed by typing. While it is `true`, render the items
   * that match `inputValue`; while it is `false` (the list opened from a key, a click, or the
   * trigger, or an option was just chosen), render every option, so the user can browse the
   * whole list with an option selected.
   *
   * @example
   * ```tsx
   * const visible = api.filtering ? filterComboboxItems(items, api.inputValue) : items;
   * ```
   */
  filtering: boolean;
  /**
   * Whether the list is rendered and holds no items, as last read from the DOM. Render the
   * empty part while it is `true` (the part reads it itself, so a consumer rarely needs it).
   */
  empty: boolean;
  /** Whether there is something to clear: a selection or text. The clear part is rendered only then. */
  clearable: boolean;
  /** The combobox holds several values. */
  multiple: boolean;
  /** The combobox is disabled. */
  disabled: boolean;
  /** The combobox is read-only. */
  readOnly: boolean;
  /** The combobox is required. */
  required: boolean;
  /** The combobox is invalid. */
  invalid: boolean;
  /** The input has focus. */
  focused: boolean;
  /** Side after collision handling. Equals the `side` prop until measured. */
  side: ComboboxSide;
  /** Alignment after collision handling. Equals the `align` prop until measured. */
  align: ComboboxAlign;
  /** The value of the highlighted item, `null` while none is. */
  highlightedValue: string | null;
  /**
   * The values to render one named hidden input each, keyed by value: the selected values with
   * `multiple`, and none without it (the main hidden input carries the single value). Render
   * each with `getHiddenInputProps({ value })`.
   */
  hiddenInputValues: readonly string[];
  /**
   * The label of a value: the label from `items`, else the text of the item as last seen in
   * the DOM, else the value itself. Use it to show the selected values of a `multiple` combobox.
   */
  getValueLabel: (value: string) => string;
  /** Requests an open state, as a controlled parent would. Ignored while disabled or read-only. */
  setOpen: (open: boolean) => void;
  /**
   * Requests values, as a controlled parent would. Works while disabled or read-only, and is not
   * reported to the form as a user change.
   */
  setValue: (value: string[]) => void;
  /** Requests a text, as a controlled parent would. Works while disabled or read-only. */
  setInputValue: (inputValue: string) => void;
  /** Props of the control `<div>` that wraps the input and its buttons. The list is anchored to it. */
  getControlProps: () => T["element"];
  /**
   * Props of the text `<input>`: `value` (the text) and `onInput` (the handler of every edit)
   * are part of them. Render the hidden inputs right after it.
   */
  getInputProps: () => T["input"];
  /** Props of the trigger `<button>`. It is out of the tab order and never takes focus. */
  getTriggerProps: () => T["button"];
  /**
   * Props of the clear `<button>`. Render it while `api.clearable`, or with `forceMount`, in which
   * case it is `hidden` while there is nothing to clear.
   */
  getClearProps: (options?: ComboboxPresenceOptions) => T["button"];
  getPositionerProps: () => T["element"];
  /** Props of the popup surface, which holds the list and the empty message. */
  getContentProps: () => T["element"];
  /** Props of the listbox. Keep it rendered while the popup is open. */
  getListProps: () => T["element"];
  /**
   * Props of an item. They depend only on `selectComboboxItemState(snapshot, options.value)`, on
   * `options`, and on the combobox's `id`, so an item can subscribe to that slice alone.
   */
  getItemProps: (options: ComboboxItemOptions) => T["element"];
  /** Props of the text of an item. */
  getItemTextProps: (options: ComboboxItemTextOptions) => T["element"];
  /** Props of the indicator inside an item. Render it only while `selected` is true, or with `forceMount`. */
  getItemIndicatorProps: (options: ComboboxItemIndicatorOptions) => T["element"];
  /**
   * Props of the empty message. Render it while `api.empty`, or with `forceMount`, in which case
   * it is `hidden` while the list holds items. It is a sibling of the list, not a child.
   */
  getEmptyProps: (options?: ComboboxPresenceOptions) => T["element"];
  getGroupProps: (options: ComboboxGroupOptions) => T["element"];
  getLabelProps: (options: ComboboxLabelOptions) => T["element"];
  getSeparatorProps: () => T["element"];
  /**
   * Props of a visually hidden `<input>`. Without options: the main input, always rendered right
   * after the input. It carries the `name` and the value without `multiple`, and takes part in
   * validation and change events with it. With `{ value }`: the input of one selected value of a
   * `multiple` combobox, keyed by value (`api.hiddenInputValues`).
   */
  getHiddenInputProps: (options?: ComboboxHiddenInputOptions) => T["input"];
}

/**
 * Connects a combobox service to framework props.
 *
 * Focus stays in the input and the handlers read the item order from the DOM. Every handler
 * keeps its identity across calls: the ones shared by all items read the item from the element's
 * `data-value`, so an item getter allocates no listener.
 *
 * @example
 * ```ts
 * const api = connectCombobox(service, normalizeProps);
 * api.getInputProps(); // { role: "combobox", "aria-autocomplete": "list", "aria-expanded": false, … }
 * api.getItemProps({ value: "apple" }); // { role: "option", "aria-selected": false, … }
 * ```
 */
export function connectCombobox<T extends PropTypes>(
  service: ComboboxService,
  normalize: NormalizeProps<T>,
): ComboboxApi<T> {
  const snapshot = service.getSnapshot();
  const { context, props } = snapshot;
  const open = isComboboxOpen(context, props);
  const value = getComboboxValue(context, props);
  const inputValue = getComboboxInputValue(context, props);
  const state = getPresenceState(open);
  const ids = getComboboxIds(props);
  const placement = getComboboxPlacement(props);
  const position = context.position;
  const side = position?.side ?? placement.side;
  const align = position?.align ?? placement.align;
  const dir = props.dir ?? "ltr";
  const multiple = Boolean(props.multiple);
  const disabled = Boolean(props.disabled);
  const readOnly = Boolean(props.readOnly);
  const required = Boolean(props.required);
  const invalid = Boolean(props.invalid);
  const empty = context.rendered.list && context.itemCount === 0;
  const clearable = inputValue !== "" || value.length > 0;
  const controller = getComboboxController(service);
  const { inputHandlers, itemHandlers, pressHandlers } = controller;

  /** `hidden` for a force-mounted part that is not present: the part stays in the DOM, unseen. */
  const hiddenWhileAbsent = (present: boolean, options?: ComboboxPresenceOptions) =>
    options?.forceMount && !present ? true : undefined;

  return {
    open,
    value,
    inputValue,
    filtering: context.filtering,
    empty,
    clearable,
    multiple,
    disabled,
    readOnly,
    required,
    invalid,
    focused: context.focused,
    side,
    align,
    highlightedValue: context.highlightedValue,
    hiddenInputValues: multiple ? value : [],
    getValueLabel: (itemValue) => getComboboxValueLabel(context, props, itemValue),
    setOpen: (next) => {
      service.send({ type: next ? "OPEN" : "CLOSE" });
    },
    setValue: (next) => {
      service.send({ type: "SET_VALUE", value: next });
    },
    setInputValue: (next) => {
      service.send({ type: "SET_INPUT_VALUE", value: next });
    },
    getControlProps: () =>
      normalize.element({
        ...comboboxAnatomy.control.attrs(),
        ...getFieldStateAttrs({ invalid, disabled, required, readOnly }),
        id: ids.control,
        dir,
        "data-state": state,
        "data-focus": dataIf(context.focused),
        ref: service.ref("control"),
        onPointerDown: pressHandlers.onControlPress,
        onMouseDown: pressHandlers.onControlPress,
      }),
    getInputProps: () =>
      normalize.input({
        ...comboboxAnatomy.input.attrs(),
        ...getFieldStateAttrs({ invalid, disabled, required, readOnly }),
        id: ids.input,
        dir,
        type: "text",
        role: "combobox",
        // The text is state, so the input is a controlled one in every framework. It has no
        // `name` and no native `required`: the hidden inputs submit and validate the value, and
        // a `multiple` combobox with values selected still has an empty text.
        value: inputValue,
        disabled: disabled || undefined,
        readOnly: readOnly || undefined,
        autoComplete: "off",
        autoCorrect: "off",
        spellCheck: false,
        "data-state": state,
        "aria-autocomplete": "list",
        "aria-expanded": open,
        // The list mounts after the popup opens, so the reference waits for it.
        "aria-controls": context.rendered.list ? ids.list : undefined,
        "aria-activedescendant":
          open && context.highlightedValue !== null
            ? getComboboxItemId(props, context.highlightedValue)
            : undefined,
        "aria-required": required || undefined,
        "aria-invalid": invalid || undefined,
        // Filled by the adapter from the field binding, which knows the rendered messages.
        "aria-describedby": undefined,
        ref: service.ref("input"),
        onKeyDown: inputHandlers.onKeyDown,
        onInput: inputHandlers.onInput,
        onFocus: inputHandlers.onFocus,
        onBlur: inputHandlers.onBlur,
        onClick: inputHandlers.onClick,
      }),
    getTriggerProps: () =>
      normalize.button({
        ...comboboxAnatomy.trigger.attrs(),
        id: ids.trigger,
        dir,
        type: "button",
        // The input is the tab stop: the button is for the pointer, and never takes focus.
        tabIndex: -1,
        disabled: disabled || undefined,
        "data-state": state,
        "data-disabled": dataIf(disabled),
        "data-readonly": dataIf(readOnly),
        "aria-haspopup": "listbox",
        "aria-expanded": open,
        "aria-controls": context.rendered.list ? ids.list : undefined,
        ref: service.ref("trigger"),
        onClick: pressHandlers.onTriggerClick,
        onPointerDown: pressHandlers.onPress,
        onMouseDown: pressHandlers.onPress,
      }),
    getClearProps: (options) =>
      normalize.button({
        ...comboboxAnatomy.clear.attrs(),
        id: ids.clear,
        dir,
        type: "button",
        tabIndex: -1,
        disabled: disabled || undefined,
        hidden: hiddenWhileAbsent(clearable, options),
        "data-state": getPresenceState(clearable),
        "data-disabled": dataIf(disabled),
        "data-readonly": dataIf(readOnly),
        ref: service.ref("clear"),
        onClick: pressHandlers.onClearClick,
        onPointerDown: pressHandlers.onPress,
        onMouseDown: pressHandlers.onPress,
      }),
    getPositionerProps: () =>
      normalize.element({
        ...comboboxAnatomy.positioner.attrs(),
        id: ids.positioner,
        dir,
        "data-state": state,
        "data-side": side,
        "data-align": align,
        style: getPositionerStyle(position),
        ref: service.ref("positioner"),
      }),
    getContentProps: () =>
      normalize.element({
        ...comboboxAnatomy.content.attrs(),
        id: ids.content,
        dir,
        "data-state": state,
        "data-side": side,
        "data-align": align,
        ref: service.ref("content"),
        // A press on the popup must not blur the input.
        onPointerDown: pressHandlers.onPress,
        onMouseDown: pressHandlers.onPress,
      }),
    getListProps: () =>
      normalize.element({
        ...comboboxAnatomy.list.attrs(),
        id: ids.list,
        dir,
        role: "listbox",
        // Only a field gives the list a name of its own; otherwise the consumer passes `aria-label`.
        "aria-labelledby": props.labelledBy,
        "aria-multiselectable": multiple || undefined,
        ref: service.ref("list", (rendered) => {
          service.send({ type: "PART_RENDERED", part: "list", rendered });
        }),
      }),
    getItemProps: ({ value: itemValue, disabled: itemDisabled, textValue }) => {
      const isDisabled = Boolean(itemDisabled);
      controller.items.set(itemValue, { disabled: isDisabled, textValue });
      const { selected, highlighted } = selectComboboxItemState(snapshot, itemValue);
      return normalize.element({
        ...comboboxAnatomy.item.attrs(),
        id: getComboboxItemId(props, itemValue),
        role: "option",
        "aria-selected": selected,
        "aria-disabled": isDisabled ? true : undefined,
        "data-value": itemValue,
        "data-state": selected ? "checked" : "unchecked",
        "data-highlighted": dataIf(highlighted),
        "data-disabled": dataIf(isDisabled),
        ref: service.ref(`item:${itemValue}`, (rendered) => {
          if (!rendered) controller.items.delete(itemValue);
          service.send({ type: "ITEM_RENDERED", value: itemValue, rendered });
        }),
        onClick: itemHandlers.onClick,
        onPointerMove: itemHandlers.onPointerMove,
        onPointerLeave: itemHandlers.onPointerLeave,
      });
    },
    getItemTextProps: ({ value: itemValue }) => {
      const name = `item-text:${itemValue}`;
      return normalize.element({
        ...comboboxAnatomy["item-text"].attrs(),
        id: getComboboxItemTextId(props, itemValue),
        // The text is what the input shows once the list is gone. `trackCombobox` reads every
        // item's text in one batch; this covers a list kept in the DOM while closed
        // (`forceMount`), and only for a selected value, so mounting N items sends no event.
        ref: service.ref(name, (rendered) => {
          if (!rendered) return;
          const { context: current, props: currentProps } = service.getSnapshot();
          const text = service.refs[name]?.textContent?.trim();
          if (text == null || !getComboboxValue(current, currentProps).includes(itemValue)) return;
          service.send({ type: "ITEMS", entries: [[itemValue, text]] });
        }),
      });
    },
    getItemIndicatorProps: ({ selected }) =>
      normalize.element({
        ...comboboxAnatomy["item-indicator"].attrs(),
        "aria-hidden": true,
        "data-state": selected ? "checked" : "unchecked",
      }),
    getEmptyProps: (options) =>
      normalize.element({
        ...comboboxAnatomy.empty.attrs(),
        id: ids.empty,
        hidden: hiddenWhileAbsent(empty, options),
        "data-state": getPresenceState(empty),
        ref: service.ref("empty", (rendered) => {
          service.send({ type: "PART_RENDERED", part: "empty", rendered });
        }),
      }),
    getGroupProps: ({ labelId }) =>
      normalize.element({
        ...comboboxAnatomy.group.attrs(),
        role: "group",
        // The label is optional: the group references it only while it is in the DOM.
        "aria-labelledby": context.labels.has(labelId) ? labelId : undefined,
      }),
    getLabelProps: ({ id }) =>
      normalize.element({
        ...comboboxAnatomy.label.attrs(),
        id,
        ref: service.ref(`label:${id}`, (rendered) => {
          service.send({ type: "LABEL_RENDERED", id, rendered });
        }),
      }),
    getSeparatorProps: () =>
      normalize.element({
        ...comboboxAnatomy.separator.attrs(),
        // A listbox may contain only options and groups, so the line is decoration.
        "aria-hidden": true,
      }),
    getHiddenInputProps: (options) => {
      const base = {
        ...comboboxAnatomy.hiddenInput.attrs(),
        type: "text",
        form: props.form,
        disabled: disabled || undefined,
        tabIndex: -1,
        "aria-hidden": true,
        style: visuallyHiddenStyle,
      };
      if (options) {
        // One input per selected value, keyed by it: its value never changes, so nothing
        // mirrors it. The browser must not ask for it to be edited, hence `readOnly`.
        return normalize.input({ ...base, name: props.name, value: options.value, readOnly: true });
      }
      return normalize.input({
        ...base,
        // With `multiple` the per-value inputs submit; this one only takes part in validation.
        name: multiple ? undefined : props.name,
        required: required || undefined,
        // The initial value is set once, so a native reset restores it; the live value belongs to
        // `trackComboboxInput`. No `readOnly`: a read-only input is exempt from native validation.
        defaultValue: getComboboxHiddenValue(context.initialValue, multiple),
        ref: service.ref("hiddenInput"),
      });
    },
  };
}
