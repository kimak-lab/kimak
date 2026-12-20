import { selectAnatomy } from "@kimak/spec";
import { getFieldStateAttrs } from "../field/field.control.js";
import type { DictPropTypes, NormalizeProps, PropTypes } from "../normalize.js";
import { visuallyHiddenStyle } from "../platform/hidden.js";
import { getPositionerStyle } from "../platform/position.js";
import { getPresenceState } from "../platform/presence.js";
import { dataIf } from "../types.js";
import { getSelectController } from "./select.controller.js";
import { getSelectIds, getSelectItemId, getSelectItemTextId } from "./select.ids.js";
import { getSelectValueLabel } from "./select.labels.js";
import { getSelectValue, isSelectOpen, selectSelectItemState } from "./select.machine.js";
import type { SelectService } from "./select.machine.js";
import { getSelectPlacement } from "./select.placement.js";
import type {
  SelectAlign,
  SelectGroupOptions,
  SelectItemIndicatorOptions,
  SelectItemOptions,
  SelectItemTextOptions,
  SelectLabelOptions,
  SelectSide,
} from "./select.types.js";

/** What `connectSelect()` returns: the state, two setters, and the props of every part. */
export interface SelectApi<T extends PropTypes = DictPropTypes> {
  /** Whether the list is open. */
  open: boolean;
  /** The value of the selected option, `""` while nothing is selected. */
  value: string;
  /**
   * The label of the selected option, or `null` while nothing is selected: the label from
   * `items`, else the text of the selected item as last seen in the DOM, else the value. Render
   * `api.valueLabel ?? placeholder` inside the value part.
   */
  valueLabel: string | null;
  /** The select is disabled. */
  disabled: boolean;
  /** The select is read-only. */
  readOnly: boolean;
  /** The select is required. */
  required: boolean;
  /** The select is invalid. */
  invalid: boolean;
  /** Side after collision handling. Equals the `side` prop until measured. */
  side: SelectSide;
  /** Alignment after collision handling. Equals the `align` prop until measured. */
  align: SelectAlign;
  /** The value of the highlighted item, `null` while none is. */
  highlightedValue: string | null;
  /** Requests an open state, as a controlled parent would. Ignored while disabled. */
  setOpen: (open: boolean) => void;
  /**
   * Requests a value, as a controlled parent would. Works while disabled or read-only, and is
   * not reported to the form as a user change.
   */
  setValue: (value: string) => void;
  /** Props of the trigger `<button role="combobox">`. Its handlers toggle the list and open it from the keyboard. */
  getTriggerProps: () => T["button"];
  /** Props of the value `<span>` inside the trigger. It only emits attributes: render the label inside it. */
  getValueProps: () => T["element"];
  getPositionerProps: () => T["element"];
  /** Props of the listbox, with the handlers of the keys that act on the items. */
  getContentProps: () => T["element"];
  /**
   * Props of an item. They depend only on `selectSelectItemState(snapshot, options.value)`, on
   * `options`, and on the select's `id`, so an item can subscribe to that slice alone.
   *
   * @throws When `options.value` is the empty string, which means that nothing is selected.
   */
  getItemProps: (options: SelectItemOptions) => T["element"];
  /** Props of the text of an item. Its mount reports the text for the trigger. */
  getItemTextProps: (options: SelectItemTextOptions) => T["element"];
  /** Props of the indicator inside an item. Render it only while `selected` is true, or with `forceMount`. */
  getItemIndicatorProps: (options: SelectItemIndicatorOptions) => T["element"];
  getGroupProps: (options: SelectGroupOptions) => T["element"];
  getLabelProps: (options: SelectLabelOptions) => T["element"];
  getSeparatorProps: () => T["element"];
  /** Props of the visually hidden `<input>`. Render it right after the trigger, outside of it. */
  getHiddenInputProps: () => T["input"];
}

/**
 * Connects a select service to framework props.
 *
 * Focus is real DOM focus that moves between the items, and the handlers read the item order
 * from the DOM. Every handler keeps its identity across calls: the ones shared by all items read
 * the item from the element's `data-value`, so an item getter allocates no listener.
 *
 * @example
 * ```ts
 * const api = connectSelect(service, normalizeProps);
 * api.getTriggerProps(); // { role: "combobox", "aria-haspopup": "listbox", "aria-expanded": false, … }
 * api.getItemProps({ value: "apple" }); // { role: "option", "aria-selected": false, … }
 * ```
 */
export function connectSelect<T extends PropTypes>(
  service: SelectService,
  normalize: NormalizeProps<T>,
): SelectApi<T> {
  const snapshot = service.getSnapshot();
  const { context, props } = snapshot;
  const open = isSelectOpen(context, props);
  const value = getSelectValue(context, props);
  const state = getPresenceState(open);
  const ids = getSelectIds(props);
  const placement = getSelectPlacement(props);
  const position = context.position;
  const side = position?.side ?? placement.side;
  const align = position?.align ?? placement.align;
  const dir = props.dir ?? "ltr";
  const disabled = Boolean(props.disabled);
  const readOnly = Boolean(props.readOnly);
  const required = Boolean(props.required);
  const invalid = Boolean(props.invalid);
  const placeholder = value === "";
  const controller = getSelectController(service);
  const itemHandlers = controller.itemHandlers;

  return {
    open,
    value,
    valueLabel: getSelectValueLabel(context, props),
    disabled,
    readOnly,
    required,
    invalid,
    side,
    align,
    highlightedValue: context.highlightedValue,
    setOpen: (next) => {
      service.send({ type: next ? "OPEN" : "CLOSE" });
    },
    setValue: (next) => {
      service.send({ type: "SET_VALUE", value: next });
    },
    getTriggerProps: () =>
      normalize.button({
        ...selectAnatomy.trigger.attrs(),
        ...getFieldStateAttrs({ invalid, disabled, required, readOnly }),
        id: ids.trigger,
        dir,
        type: "button",
        role: "combobox",
        disabled: disabled || undefined,
        "data-state": state,
        "data-placeholder": dataIf(placeholder),
        "aria-haspopup": "listbox",
        "aria-expanded": open,
        // The content mounts after the list opens, so the reference waits for it.
        "aria-controls": open && context.rendered.content ? ids.content : undefined,
        "aria-required": required || undefined,
        "aria-readonly": readOnly || undefined,
        "aria-invalid": invalid || undefined,
        ref: service.ref("trigger", (rendered) => {
          service.send({ type: "PART_RENDERED", part: "trigger", rendered });
        }),
        onClick: controller.triggerHandlers.onClick,
        onKeyDown: controller.triggerHandlers.onKeyDown,
        onKeyUp: controller.triggerHandlers.onKeyUp,
      }),
    getValueProps: () =>
      normalize.element({
        ...selectAnatomy.value.attrs(),
        id: ids.value,
        "data-placeholder": dataIf(placeholder),
      }),
    getPositionerProps: () =>
      normalize.element({
        ...selectAnatomy.positioner.attrs(),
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
        ...selectAnatomy.content.attrs(),
        id: ids.content,
        dir,
        role: "listbox",
        tabIndex: -1,
        // A field's label names the select; without one the trigger does, as long as it is in the DOM.
        "aria-labelledby": props.labelledBy ?? (context.rendered.trigger ? ids.trigger : undefined),
        "data-state": state,
        "data-side": side,
        "data-align": align,
        ref: service.ref("content", (rendered) => {
          service.send({ type: "PART_RENDERED", part: "content", rendered });
        }),
        onKeyDown: controller.contentHandlers.onKeyDown,
        onFocus: controller.contentHandlers.onFocus,
      }),
    getItemProps: ({ value: itemValue, disabled: itemDisabled, textValue }) => {
      // The empty string is the value of "nothing selected": such an item could never be shown as
      // selected, and choosing it would clear the select. A mistake of the code, like a missing
      // root, so it fails at once instead of rendering an item that does not work.
      if (itemValue === "") {
        throw new Error(
          '[kimak] A select item needs a non-empty value: "" means that nothing is selected',
        );
      }
      const isDisabled = Boolean(itemDisabled);
      controller.items.set(itemValue, { disabled: isDisabled, textValue });
      const { selected, highlighted } = selectSelectItemState(snapshot, itemValue);
      return normalize.element({
        ...selectAnatomy.item.attrs(),
        id: getSelectItemId(props, itemValue),
        role: "option",
        // A disabled item cannot take focus, so a click on it leaves focus on the content.
        tabIndex: isDisabled ? undefined : -1,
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
        onFocus: itemHandlers.onFocus,
      });
    },
    getItemTextProps: ({ value: itemValue }) => {
      const name = `item-text:${itemValue}`;
      return normalize.element({
        ...selectAnatomy["item-text"].attrs(),
        id: getSelectItemTextId(props, itemValue),
        // The text is what the trigger shows once the list is gone. `trackSelect` reads every
        // item's text in one batch; this covers a list kept in the DOM while closed
        // (`forceMount`), and only for the selected value, so mounting N items sends no event.
        ref: service.ref(name, (rendered) => {
          if (!rendered) return;
          const { context, props: current } = service.getSnapshot();
          const text = service.refs[name]?.textContent?.trim();
          if (text == null || getSelectValue(context, current) !== itemValue) return;
          service.send({ type: "ITEM_TEXTS", entries: [[itemValue, text]] });
        }),
      });
    },
    getItemIndicatorProps: ({ selected }) =>
      normalize.element({
        ...selectAnatomy["item-indicator"].attrs(),
        "aria-hidden": true,
        "data-state": selected ? "checked" : "unchecked",
      }),
    getGroupProps: ({ labelId }) =>
      normalize.element({
        ...selectAnatomy.group.attrs(),
        role: "group",
        // The label is optional: the group references it only while it is in the DOM.
        "aria-labelledby": context.labels.has(labelId) ? labelId : undefined,
      }),
    getLabelProps: ({ id }) =>
      normalize.element({
        ...selectAnatomy.label.attrs(),
        id,
        ref: service.ref(`label:${id}`, (rendered) => {
          service.send({ type: "LABEL_RENDERED", id, rendered });
        }),
      }),
    getSeparatorProps: () =>
      normalize.element({
        ...selectAnatomy.separator.attrs(),
        // A listbox may contain only options and groups, so the line is decoration.
        "aria-hidden": true,
      }),
    getHiddenInputProps: () =>
      normalize.input({
        ...selectAnatomy.hiddenInput.attrs(),
        type: "text",
        name: props.name,
        form: props.form,
        autoComplete: props.autoComplete,
        required: required || undefined,
        disabled: disabled || undefined,
        // The initial value is set once, so a native reset restores it; the live value belongs to
        // `trackSelectInput`. No `readOnly`: a read-only input is exempt from native validation.
        defaultValue: context.initialValue,
        tabIndex: -1,
        "aria-hidden": true,
        style: visuallyHiddenStyle,
        ref: service.ref("hiddenInput"),
      }),
  };
}
