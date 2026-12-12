import { toggleGroupAnatomy, type Orientation, type ToggleGroupPart } from "@kimak/spec";
import type { DictPropTypes, NormalizeProps, PropTypes } from "../normalize.js";
import { createIds } from "../platform/ids.js";
import {
  getListEntryItem,
  getListItemValue,
  getListMove,
  getNextListItem,
  queryListItems,
  type ListKeyEvent,
} from "../platform/list-navigation.js";
import { dataIf } from "../types.js";
import {
  getToggleGroupValue,
  selectToggleGroupItemState,
  type ToggleGroupService,
} from "./toggle-group.machine.js";
import { toggleGroupDefaults, type ToggleGroupItemProps } from "./toggle-group.types.js";

/** The api of a toggle group: its state, the setters, and the props of each part. */
export interface ToggleGroupApi<T extends PropTypes = DictPropTypes> {
  /** The values of the pressed items, an array whether `multiple` is set or not. */
  value: string[];
  /** Any number of items can be on; otherwise at most one. */
  multiple: boolean;
  /** The whole group is disabled. */
  disabled: boolean;
  /** The axis the arrow keys move along. */
  orientation: Orientation;
  /**
   * Requests a value, as a controlled parent would. Works while disabled. It is not normalized:
   * without `multiple`, pass at most one value.
   */
  setValue: (value: string[]) => void;
  /** Presses the item `value` as a user would. Ignored while the group is disabled. */
  toggle: (value: string) => void;
  /** Props of the `role="group"` root. */
  getRootProps: () => T["element"];
  /**
   * Props of one item `<button>`. They depend only on `selectToggleGroupItemState(snapshot,
   * props.value)` and on `props`, so an item can subscribe to that slice alone.
   */
  getItemProps: (props: ToggleGroupItemProps) => T["button"];
}

/** The id of every toggle group part that has one, from `props.id` merged with `props.ids`. */
export function getToggleGroupIds(props: {
  id?: string;
  ids?: Partial<Record<Extract<ToggleGroupPart, "root">, string>>;
}): Record<Extract<ToggleGroupPart, "root">, string> {
  return { ...createIds(props.id ?? "toggle-group", ["root"] as const), ...props.ids };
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
function queryToggleGroupItems(root: HTMLElement | null | undefined): HTMLElement[] {
  return queryListItems(root, toggleGroupAnatomy.item.selector, {
    rootSelector: toggleGroupAnatomy.root.selector,
  });
}

/**
 * Connects a toggle group service to framework props. The root is a `role="group"` `<div>` and
 * every item a native `<button aria-pressed>`.
 *
 * Focus uses a roving tabindex. While focus is outside the group the root is the only tab stop,
 * and when it receives focus it forwards it to the first pressed item, or to the first enabled
 * item. While an item has focus, that item is the only tab stop. The arrow keys, Home, and End
 * move focus between the enabled items, which the handlers read from the DOM in order.
 *
 * @example
 * ```ts
 * const api = connectToggleGroup(service, normalizeProps);
 * api.getRootProps(); // { role: "group", tabIndex: 0, … }
 * api.getItemProps({ value: "bold" }); // { "aria-pressed": false, "data-value": "bold", … }
 * ```
 */
export function connectToggleGroup<T extends PropTypes>(
  service: ToggleGroupService,
  normalize: NormalizeProps<T>,
): ToggleGroupApi<T> {
  const snapshot = service.getSnapshot();
  const { context, props } = snapshot;
  const value = getToggleGroupValue(context, props);
  const disabled = Boolean(props.disabled);
  const orientation = props.orientation ?? toggleGroupDefaults.orientation;
  const ids = getToggleGroupIds(props);

  /** Moves focus to the item a key press lands on. Reads the live props and the DOM. */
  const moveFocus = (event: KeyLikeEvent) => {
    const live = service.getSnapshot().props;
    const move = getListMove(event, {
      orientation: live.orientation ?? toggleGroupDefaults.orientation,
      dir: live.dir ?? "ltr",
    });
    if (!move) return;
    event.preventDefault();
    const current = event.currentTarget instanceof Element ? event.currentTarget : null;
    const next = getNextListItem(queryToggleGroupItems(service.refs.root), current, move, {
      loop: live.loop ?? toggleGroupDefaults.loop,
    });
    if (next !== current) next?.focus();
  };

  return {
    value,
    multiple: props.multiple ?? toggleGroupDefaults.multiple,
    disabled,
    orientation,
    setValue: (next) => {
      service.send({ type: "SET_VALUE", value: next });
    },
    toggle: (itemValue) => {
      service.send({ type: "TOGGLE", value: itemValue });
    },
    getRootProps: () =>
      normalize.element({
        ...toggleGroupAnatomy.root.attrs(),
        id: ids.root,
        dir: props.dir ?? "ltr",
        role: "group",
        // The root is the tab stop only while no item has focus; then it forwards focus.
        tabIndex: disabled || context.focusedValue !== null ? -1 : 0,
        "data-orientation": orientation,
        "data-disabled": dataIf(disabled),
        ref: service.ref("root"),
        onFocus: (event: FocusLikeEvent) => {
          // React's onFocus bubbles from the items; only focus on the root itself is forwarded.
          if (event.target !== event.currentTarget) return;
          const live = service.getSnapshot();
          if (live.props.disabled) return;
          const pressed = getToggleGroupValue(live.context, live.props);
          getListEntryItem(queryToggleGroupItems(service.refs.root), (item) =>
            pressed.includes(getListItemValue(item) ?? ""),
          )?.focus();
        },
      }),
    getItemProps: ({ value: itemValue, disabled: itemDisabled }) => {
      const state = selectToggleGroupItemState(snapshot, itemValue);
      const isDisabled = state.groupDisabled || Boolean(itemDisabled);
      return normalize.button({
        ...toggleGroupAnatomy.item.attrs(),
        type: "button",
        disabled: isDisabled || undefined,
        tabIndex: state.focused && !isDisabled ? 0 : -1,
        "aria-pressed": state.pressed,
        "data-state": state.pressed ? "on" : "off",
        "data-disabled": dataIf(isDisabled),
        "data-orientation": state.orientation,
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
          service.send({ type: "TOGGLE", value: itemValue });
        },
        onKeyDown: moveFocus,
      });
    },
  };
}
