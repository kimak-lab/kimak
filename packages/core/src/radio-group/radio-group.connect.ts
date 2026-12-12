import { radioGroupAnatomy, type Orientation, type RadioGroupPart } from "@kimak/spec";
import { getFieldStateAttrs } from "../field/field.control.js";
import type { DictPropTypes, NormalizeProps, PropTypes } from "../normalize.js";
import { getHiddenCheckableInputProps } from "../platform/form.js";
import { createIds } from "../platform/ids.js";
import {
  getListEntryItem,
  getListItemValue,
  getListMove,
  getNextListItem,
  queryListItems,
  type ListKeyEvent,
} from "../platform/list-navigation.js";
import { getRadioGroupHiddenInputRef, submitFormImplicitly } from "./radio-group.form.js";
import {
  getRadioGroupValue,
  selectRadioGroupItemState,
  type RadioGroupService,
} from "./radio-group.machine.js";
import {
  radioGroupDefaults,
  type RadioGroupItemProps,
  type RadioGroupItemState,
} from "./radio-group.types.js";

/** The api of a radio group: its state, the setters, and the props of each part. */
export interface RadioGroupApi<T extends PropTypes = DictPropTypes> {
  /** The value of the checked item, `""` when no item is checked. */
  value: string;
  /** The whole group is disabled. */
  disabled: boolean;
  /** The group is read-only. */
  readOnly: boolean;
  /** The group is required. */
  required: boolean;
  /** The group is invalid. */
  invalid: boolean;
  /** The direction the items are laid out in. */
  orientation: Orientation;
  /**
   * Requests a value, as a controlled parent would; `""` checks no item. Works while disabled
   * or read-only, and is not reported to the form as a user change.
   */
  setValue: (value: string) => void;
  /**
   * Checks the item `value` as a user would, and reports it to the form. Ignored while the
   * group is disabled or read-only. It does not know about a disabled item.
   */
  check: (value: string) => void;
  /** Props of the `role="radiogroup"` root. */
  getRootProps: () => T["element"];
  /**
   * Props of one item `<button role="radio">`. They depend only on
   * `selectRadioGroupItemState(snapshot, props.value)` and on `props`, so an item can subscribe
   * to that slice alone. The same holds for the indicator and the hidden input.
   */
  getItemProps: (props: RadioGroupItemProps) => T["button"];
  /** Props of the indicator `<span>` inside the item `props.value`. Render it while checked. */
  getIndicatorProps: (props: RadioGroupItemProps) => T["element"];
  /**
   * Props of the visually hidden `<input type="radio">` of the item `props.value`. Render it
   * right after the item, outside it.
   */
  getHiddenInputProps: (props: RadioGroupItemProps) => T["input"];
}

/** The id of every radio group part that has one, from `props.id` merged with `props.ids`. */
export function getRadioGroupIds(props: {
  id?: string;
  ids?: Partial<Record<Extract<RadioGroupPart, "root">, string>>;
}): Record<Extract<RadioGroupPart, "root">, string> {
  return { ...createIds(props.id ?? "radio-group", ["root"] as const), ...props.ids };
}

/** The structural slice of a DOM focus event the focus handlers read. */
interface FocusLikeEvent {
  target: EventTarget | null;
  currentTarget: EventTarget | null;
  relatedTarget?: EventTarget | null;
}

/** The structural slice of a DOM keyboard event the item handler reads. */
interface KeyLikeEvent extends ListKeyEvent {
  currentTarget: EventTarget | null;
  preventDefault: () => void;
}

/**
 * The enabled items of the group mounted at `root`, in DOM order, without the items of a group
 * nested inside it.
 */
function queryRadioGroupItems(root: HTMLElement | null | undefined): HTMLElement[] {
  return queryListItems(root, radioGroupAnatomy.item.selector, {
    rootSelector: radioGroupAnatomy.root.selector,
  });
}

/** The field state flags of an item, its indicator, and the parts inside it. */
function getItemStateAttrs(state: RadioGroupItemState, disabled: boolean) {
  return {
    "data-state": state.checked ? "checked" : "unchecked",
    ...getFieldStateAttrs({
      invalid: state.invalid,
      disabled,
      required: state.required,
      readOnly: state.readOnly,
    }),
  };
}

/**
 * Connects a radio group service to framework props. The root is a `role="radiogroup"` `<div>`,
 * every item a `<button role="radio">`, and each item has a visually hidden native radio after
 * it that carries the form value.
 *
 * Focus uses a roving tabindex. While focus is outside the group the root is the only tab stop,
 * and when it receives focus it forwards it to the checked item, or to the first enabled item,
 * without checking it. Every arrow key moves focus to the next or previous enabled item, read
 * from the DOM in order, and checks it. Space checks the focused item through the button's
 * native click. Enter is prevented, so it does not check, and submits the form implicitly.
 *
 * @example
 * ```ts
 * const api = connectRadioGroup(service, normalizeProps);
 * api.getRootProps(); // { role: "radiogroup", tabIndex: 0, … }
 * api.getItemProps({ value: "pro" }); // { role: "radio", "aria-checked": false, … }
 * ```
 */
export function connectRadioGroup<T extends PropTypes>(
  service: RadioGroupService,
  normalize: NormalizeProps<T>,
): RadioGroupApi<T> {
  const snapshot = service.getSnapshot();
  const { context, props } = snapshot;
  const value = getRadioGroupValue(context, props);
  const disabled = Boolean(props.disabled);
  const readOnly = Boolean(props.readOnly);
  const required = Boolean(props.required);
  const invalid = Boolean(props.invalid);
  const orientation = props.orientation ?? radioGroupDefaults.orientation;
  const ids = getRadioGroupIds(props);

  /** Moves focus to the item a key lands on and checks it. Reads the live props and the DOM. */
  const handleKeyDown = (itemValue: string, event: KeyLikeEvent) => {
    if (event.key === "Enter") {
      // A native button checks on Enter, a radio must not (WAI-ARIA radio group pattern). A
      // native radio submits its form on Enter instead, so the item does too.
      event.preventDefault();
      const input = service.refs[getRadioGroupHiddenInputRef(itemValue)] as
        HTMLInputElement | null | undefined;
      submitFormImplicitly(input?.form);
      return;
    }
    const live = service.getSnapshot().props;
    // Every arrow key moves in both orientations, as on native radios and in the WAI-ARIA
    // pattern. Home and End are not part of the pattern, and native radios ignore them.
    const move = getListMove(event, {
      orientation: "both",
      dir: live.dir ?? "ltr",
      homeEnd: false,
    });
    if (!move) return;
    event.preventDefault();
    const current = event.currentTarget instanceof Element ? event.currentTarget : null;
    const next = getNextListItem(queryRadioGroupItems(service.refs.root), current, move, {
      loop: live.loop ?? radioGroupDefaults.loop,
    });
    if (!next || next === current) return;
    next.focus();
    const nextValue = getListItemValue(next);
    if (nextValue) service.send({ type: "CHECK", value: nextValue });
  };

  return {
    value,
    disabled,
    readOnly,
    required,
    invalid,
    orientation,
    setValue: (next) => {
      service.send({ type: "SET_VALUE", value: next });
    },
    check: (itemValue) => {
      service.send({ type: "CHECK", value: itemValue });
    },
    getRootProps: () =>
      normalize.element({
        ...radioGroupAnatomy.root.attrs(),
        id: ids.root,
        dir: props.dir ?? "ltr",
        role: "radiogroup",
        // The root is the tab stop only while no item has focus; then it forwards focus.
        tabIndex: disabled || context.focusedValue !== null ? -1 : 0,
        "aria-orientation": orientation,
        "aria-required": required || undefined,
        "aria-readonly": readOnly || undefined,
        "aria-invalid": invalid || undefined,
        "data-orientation": orientation,
        ...getFieldStateAttrs({ invalid, disabled, required, readOnly }),
        ref: service.ref("root"),
        onFocus: (event: FocusLikeEvent) => {
          // React's onFocus bubbles from the items; only focus on the root itself is forwarded.
          if (event.target !== event.currentTarget) return;
          const live = service.getSnapshot();
          if (live.props.disabled) return;
          const checked = getRadioGroupValue(live.context, live.props);
          getListEntryItem(
            queryRadioGroupItems(service.refs.root),
            (item) => checked !== "" && getListItemValue(item) === checked,
          )?.focus();
        },
      }),
    getItemProps: ({ value: itemValue, disabled: itemDisabled }) => {
      const state = selectRadioGroupItemState(snapshot, itemValue);
      const isDisabled = state.groupDisabled || Boolean(itemDisabled);
      return normalize.button({
        ...radioGroupAnatomy.item.attrs(),
        type: "button",
        role: "radio",
        disabled: isDisabled || undefined,
        tabIndex: state.focused && !isDisabled ? 0 : -1,
        "aria-checked": state.checked,
        "aria-invalid": state.invalid || undefined,
        ...getItemStateAttrs(state, isDisabled),
        "data-value": itemValue,
        ref: service.ref(`item:${itemValue}`, (rendered) => {
          service.send({ type: "ITEM_RENDERED", value: itemValue, rendered });
        }),
        onFocus: () => {
          service.send({ type: "FOCUS", value: itemValue });
        },
        // On the item, not the root: `blur` does not bubble outside React, and every adapter
        // must see focus leave the group the same way.
        onBlur: (event: FocusLikeEvent) => {
          const next = event.relatedTarget;
          const root = service.refs.root;
          if (root && next instanceof Node && root.contains(next)) return;
          service.send({ type: "BLUR" });
        },
        onClick: (event: { currentTarget: { focus: () => void } }) => {
          if (isDisabled) return;
          // Safari does not focus a button on click; the clicked item must become the tab stop.
          event.currentTarget.focus();
          service.send({ type: "CHECK", value: itemValue });
        },
        onKeyDown: (event: KeyLikeEvent) => {
          handleKeyDown(itemValue, event);
        },
      });
    },
    getIndicatorProps: ({ value: itemValue, disabled: itemDisabled }) => {
      const state = selectRadioGroupItemState(snapshot, itemValue);
      return normalize.element({
        ...radioGroupAnatomy.indicator.attrs(),
        ...getItemStateAttrs(state, state.groupDisabled || Boolean(itemDisabled)),
        // The state is announced from the item's aria-checked; an icon or text in the mark
        // would otherwise leak into the item's accessible name.
        "aria-hidden": true,
      });
    },
    getHiddenInputProps: ({ value: itemValue, disabled: itemDisabled }) => {
      const state = selectRadioGroupItemState(snapshot, itemValue);
      return normalize.input({
        ...radioGroupAnatomy.hiddenInput.attrs(),
        ...getHiddenCheckableInputProps({
          type: "radio",
          name: state.name,
          value: itemValue,
          form: state.form,
          required: state.inputRequired,
          disabled: state.groupDisabled || Boolean(itemDisabled),
          // The checked state at render, not at creation: an item mounted after the value
          // changed must not check its input against the group's value, and a native reset
          // restores whatever this says before `trackRadioGroup` restores the initial value.
          initialChecked: state.checked,
          ref: service.ref(getRadioGroupHiddenInputRef(itemValue)),
        }),
        onFocus: () => {
          // `required` makes the browser focus the first invalid input on submit. The input is
          // invisible and aria-hidden, so the focus belongs on its item.
          service.refs[`item:${itemValue}`]?.focus();
        },
      });
    },
  };
}
