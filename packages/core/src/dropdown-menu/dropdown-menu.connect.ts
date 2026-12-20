import type { DictPropTypes, NormalizeProps, PropTypes } from "../normalize.js";
import { getPositionerStyle } from "../platform/position.js";
import { getPresenceState } from "../platform/presence.js";
import { dataIf } from "../types.js";
import {
  getDropdownMenuController,
  type DropdownMenuController,
  type DropdownMenuItemEntry,
} from "./dropdown-menu.controller.js";
import { getDropdownMenuIds } from "./dropdown-menu.ids.js";
import {
  isDropdownMenuOpen,
  selectDropdownMenuItemState,
  type DropdownMenuService,
} from "./dropdown-menu.machine.js";
import { getDropdownMenuPlacement } from "./dropdown-menu.tree.js";
import type {
  DropdownMenuAlign,
  DropdownMenuCheckboxItemOptions,
  DropdownMenuCheckedState,
  DropdownMenuEntry,
  DropdownMenuGroupOptions,
  DropdownMenuIndicatorOptions,
  DropdownMenuItemOptions,
  DropdownMenuLabelOptions,
  DropdownMenuPoint,
  DropdownMenuRadioItemOptions,
  DropdownMenuSide,
  DropdownMenuSubTriggerOptions,
  DropdownMenuTriggerOptions,
} from "./dropdown-menu.types.js";
import { dropdownMenuVariant, type DropdownMenuVariant } from "./dropdown-menu.variant.js";

/** Options of {@link DropdownMenuApi.setOpen}. */
export interface DropdownMenuSetOpenOptions {
  /** What takes focus once the menu is mounted. Defaults to the content. */
  entry?: DropdownMenuEntry;
  /** Anchors the menu to a point in viewport coordinates instead of its trigger. */
  point?: DropdownMenuPoint;
}

/** What `connectDropdownMenu()` returns: the state, `setOpen`, and the props of every part. */
export interface DropdownMenuApi<T extends PropTypes = DictPropTypes> {
  /** Whether the menu is open. */
  open: boolean;
  /** Side after collision handling. Equals the placement prop until measured. */
  side: DropdownMenuSide;
  align: DropdownMenuAlign;
  /** The element id of the highlighted item, `null` while none is. */
  highlightedId: string | null;
  /** The point the menu is anchored to, `null` while it is anchored to its trigger. */
  anchorPoint: DropdownMenuPoint | null;
  /** The service is a submenu: it has a `parent`. */
  isSubmenu: boolean;
  /**
   * Requests an open state, as a controlled parent would. Opening an open menu with a `point`
   * moves it there.
   */
  setOpen: (open: boolean, options?: DropdownMenuSetOpenOptions) => void;
  /** Props of the trigger button. Its handlers toggle the menu and open it from the keyboard. */
  getTriggerProps: (options?: DropdownMenuTriggerOptions) => T["button"];
  getPositionerProps: () => T["element"];
  /** Props of the menu: `role="menu"`, with the handlers of the keys that act on the items. */
  getContentProps: () => T["element"];
  /** Props of the arrow. Throws under a variant whose anatomy has no `arrow` part. */
  getArrowProps: () => T["element"];
  /**
   * Props of an item. They depend only on `selectDropdownMenuItemState(snapshot, options.id)`
   * and on `options`, so an item can subscribe to that slice alone.
   */
  getItemProps: (options: DropdownMenuItemOptions) => T["element"];
  /** Props of a checkbox item. Same dependencies as {@link DropdownMenuApi.getItemProps}. */
  getCheckboxItemProps: (options: DropdownMenuCheckboxItemOptions) => T["element"];
  getRadioGroupProps: () => T["element"];
  /** Props of a radio item. Same dependencies as {@link DropdownMenuApi.getItemProps}. */
  getRadioItemProps: (options: DropdownMenuRadioItemOptions) => T["element"];
  /** Props of the indicator inside a checkbox or radio item. Render it only while `checked !== false`. */
  getItemIndicatorProps: (options: DropdownMenuIndicatorOptions) => T["element"];
  getGroupProps: (options: DropdownMenuGroupOptions) => T["element"];
  getLabelProps: (options: DropdownMenuLabelOptions) => T["element"];
  getSeparatorProps: () => T["element"];
  /**
   * Props of the sub trigger. Call it on the **submenu's** service. It is an item of the menu
   * around the submenu, so it also depends on `selectDropdownMenuItemState(parentSnapshot,
   * ids["sub-trigger"])`, where `parentSnapshot` is the snapshot of `props.parent`.
   */
  getSubTriggerProps: (options?: DropdownMenuSubTriggerOptions) => T["element"];
  /** Props of the positioner of a submenu. Call it on the submenu's service. */
  getSubPositionerProps: () => T["element"];
  /** Props of the content of a submenu. Call it on the submenu's service. */
  getSubContentProps: () => T["element"];
}

/** The `data-state` and `aria-checked` of an item that can be checked. */
export function getDropdownMenuCheckedState(
  checked: DropdownMenuCheckedState,
): "checked" | "unchecked" | "indeterminate" {
  if (checked === "indeterminate") return "indeterminate";
  return checked ? "checked" : "unchecked";
}

/**
 * Connects a dropdown menu service to framework props. One machine serves the root menu and
 * every submenu: connect the root's service and use `getTriggerProps`, `getPositionerProps`, and
 * `getContentProps`; connect a submenu's service (created with the root's service as `parent`)
 * and use `getSubTriggerProps`, `getSubPositionerProps`, and `getSubContentProps`.
 *
 * Focus is real DOM focus that moves between the items, and the handlers read the item order
 * from the DOM. Every handler keeps its identity across calls: the ones shared by all items read
 * the item from the element's `id`, so an item getter allocates no listener.
 *
 * Pass a {@link DropdownMenuVariant} to emit the parts under another anatomy.
 *
 * @example
 * ```ts
 * const api = connectDropdownMenu(service, normalizeProps);
 * api.getTriggerProps(); // { "aria-haspopup": "menu", "aria-expanded": false, … }
 * api.getItemProps({ id: "copy" }); // { role: "menuitem", tabIndex: -1, … }
 * ```
 */
export function connectDropdownMenu<T extends PropTypes>(
  service: DropdownMenuService,
  normalize: NormalizeProps<T>,
  variant: DropdownMenuVariant = dropdownMenuVariant,
): DropdownMenuApi<T> {
  const snapshot = service.getSnapshot();
  const { context, props } = snapshot;
  const open = isDropdownMenuOpen(context, props);
  const state = getPresenceState(open);
  const ids = getDropdownMenuIds(props, variant);
  const placement = getDropdownMenuPlacement(props, variant);
  const side = context.position?.side ?? placement.side;
  const align = context.position?.align ?? placement.align;
  const position = context.position;
  const dir = props.dir ?? "ltr";
  const { anatomy } = variant;
  const controller = getDropdownMenuController(service, variant);
  const itemHandlers = controller.itemHandlers;

  const itemRef = (id: string) =>
    service.ref(`item:${id}`, (rendered) => {
      if (!rendered) controller.items.delete(id);
      service.send({ type: "ITEM_RENDERED", id, rendered });
    });

  /** Registers the item for the shared handlers and returns the props every item has. */
  const getItemBase = (
    part: "item" | "checkbox-item" | "radio-item",
    role: "menuitem" | "menuitemcheckbox" | "menuitemradio",
    id: string,
    entry: DropdownMenuItemEntry,
  ) => {
    controller.items.set(id, entry);
    const { highlighted } = selectDropdownMenuItemState(snapshot, id);
    return {
      ...anatomy[part].attrs(),
      id,
      role,
      // A disabled item cannot take focus, so a click on it leaves focus on the content.
      tabIndex: entry.disabled ? undefined : -1,
      "aria-disabled": entry.disabled ? true : undefined,
      "data-highlighted": dataIf(highlighted),
      "data-disabled": dataIf(entry.disabled),
      ref: itemRef(id),
      onClick: itemHandlers.onClick,
      onPointerMove: itemHandlers.onPointerMove,
      onPointerLeave: itemHandlers.onPointerLeave,
      onFocus: itemHandlers.onFocus,
    };
  };

  const getPositionerBase = (part: "positioner" | "sub-positioner") => ({
    ...anatomy[part].attrs(),
    id: ids[part],
    dir,
    "data-state": state,
    "data-side": side,
    "data-align": align,
    style: getPositionerStyle(position),
    ref: service.ref("positioner"),
  });

  const getContentBase = (part: "content" | "sub-content", labelledBy: string) => {
    const handlers = controller.contentHandlers;
    return {
      ...anatomy[part].attrs(),
      id: ids[part],
      dir,
      role: "menu",
      tabIndex: -1,
      "aria-orientation": "vertical",
      // The trigger is optional (a context menu has none): the label exists only while it is in the DOM.
      "aria-labelledby": context.rendered.trigger ? labelledBy : undefined,
      "data-state": state,
      "data-side": side,
      "data-align": align,
      ref: service.ref("content", (rendered) => {
        service.send({ type: "PART_RENDERED", part: "content", rendered });
      }),
      onKeyDown: handlers.onKeyDown,
      onFocus: handlers.onFocus,
    };
  };

  return {
    open,
    side,
    align,
    highlightedId: context.highlightedId,
    anchorPoint: context.anchorPoint,
    isSubmenu: Boolean(props.parent),
    setOpen: (next, options = {}) => {
      service.send(next ? { type: "OPEN", ...options } : { type: "CLOSE" });
    },
    getTriggerProps: ({ disabled } = {}) => {
      const isDisabled = Boolean(disabled);
      controller.triggerDisabled = isDisabled;
      return normalize.button({
        ...anatomy.trigger.attrs(),
        id: ids.trigger,
        dir,
        type: "button",
        disabled: isDisabled || undefined,
        "data-state": state,
        "data-disabled": dataIf(isDisabled),
        "aria-haspopup": "menu",
        "aria-expanded": open,
        // The content mounts after the menu opens, so the reference waits for it.
        "aria-controls": open && context.rendered.content ? ids.content : undefined,
        ref: service.ref("trigger", (rendered) => {
          service.send({ type: "PART_RENDERED", part: "trigger", rendered });
        }),
        onClick: controller.triggerHandlers.onClick,
        onKeyDown: controller.triggerHandlers.onKeyDown,
        onKeyUp: controller.triggerHandlers.onKeyUp,
      });
    },
    getPositionerProps: () => normalize.element(getPositionerBase("positioner")),
    getContentProps: () => normalize.element(getContentBase("content", ids.trigger)),
    getArrowProps: () => {
      if (!anatomy.arrow) throw new Error("[kimak] This menu has no arrow part");
      return normalize.element({
        ...anatomy.arrow.attrs(),
        id: ids.arrow,
        dir,
        "aria-hidden": true,
        "data-side": side,
        "data-align": align,
        ref: service.ref("arrow"),
      });
    },
    getItemProps: ({ id, disabled, closeOnSelect, textValue }) =>
      normalize.element(
        getItemBase("item", "menuitem", id, {
          kind: "item",
          disabled: Boolean(disabled),
          closeOnSelect: closeOnSelect ?? true,
          textValue,
        }),
      ),
    getCheckboxItemProps: ({
      id,
      checked = false,
      onCheckedChange,
      disabled,
      closeOnSelect,
      textValue,
    }) => {
      const checkedState = getDropdownMenuCheckedState(checked);
      return normalize.element({
        ...getItemBase("checkbox-item", "menuitemcheckbox", id, {
          kind: "checkbox-item",
          disabled: Boolean(disabled),
          closeOnSelect: closeOnSelect ?? false,
          textValue,
          checked,
          onCheckedChange,
        }),
        "aria-checked": checked === "indeterminate" ? "mixed" : checked,
        "data-state": checkedState,
      });
    },
    getRadioGroupProps: () =>
      normalize.element({ ...anatomy["radio-group"].attrs(), role: "group" }),
    getRadioItemProps: ({
      id,
      value,
      groupValue,
      onValueChange,
      disabled,
      closeOnSelect,
      textValue,
    }) => {
      const checked = groupValue !== undefined && groupValue === value;
      return normalize.element({
        ...getItemBase("radio-item", "menuitemradio", id, {
          kind: "radio-item",
          disabled: Boolean(disabled),
          closeOnSelect: closeOnSelect ?? false,
          textValue,
          value,
          groupValue,
          onValueChange,
        }),
        "aria-checked": checked,
        "data-state": getDropdownMenuCheckedState(checked),
      });
    },
    getItemIndicatorProps: ({ checked }) =>
      normalize.element({
        ...anatomy["item-indicator"].attrs(),
        "aria-hidden": true,
        "data-state": getDropdownMenuCheckedState(checked),
      }),
    getGroupProps: ({ labelId }) =>
      normalize.element({
        ...anatomy.group.attrs(),
        role: "group",
        // The label is optional: the group references it only while it is in the DOM.
        "aria-labelledby": context.labels.has(labelId) ? labelId : undefined,
      }),
    getLabelProps: ({ id }) =>
      normalize.element({
        ...anatomy.label.attrs(),
        id,
        ref: service.ref(`label:${id}`, (rendered) => {
          service.send({ type: "LABEL_RENDERED", id, rendered });
        }),
      }),
    getSeparatorProps: () =>
      normalize.element({
        ...anatomy.separator.attrs(),
        role: "separator",
        "aria-orientation": "horizontal",
      }),
    getSubTriggerProps: ({ disabled, textValue } = {}) => {
      const id = ids["sub-trigger"];
      const parent = props.parent;
      const parentController: DropdownMenuController | null = controller.getParentController();
      const isDisabled = Boolean(disabled);
      controller.subTriggerDisabled = isDisabled;
      // The sub trigger is an item of the menu around the submenu: it registers there, so that
      // menu's typeahead finds it, and it is highlighted by that menu's state.
      parentController?.items.set(id, {
        kind: "sub-trigger",
        disabled: isDisabled,
        closeOnSelect: false,
        textValue,
      });
      const highlighted = parent
        ? selectDropdownMenuItemState(parent.getSnapshot(), id).highlighted
        : false;
      const handlers = controller.subTriggerHandlers;
      return normalize.element({
        ...anatomy["sub-trigger"].attrs(),
        id,
        dir,
        role: "menuitem",
        tabIndex: isDisabled ? undefined : -1,
        "aria-haspopup": "menu",
        "aria-expanded": open,
        "aria-controls": open && context.rendered.content ? ids["sub-content"] : undefined,
        "aria-disabled": isDisabled ? true : undefined,
        "data-state": state,
        "data-highlighted": dataIf(highlighted),
        "data-disabled": dataIf(isDisabled),
        ref: service.ref("trigger", (rendered) => {
          service.send({ type: "PART_RENDERED", part: "trigger", rendered });
          parent?.send({ type: "ITEM_RENDERED", id, rendered });
          if (rendered) return;
          parentController?.items.delete(id);
          controller.openIntent.cancel();
        }),
        onClick: handlers.onClick,
        onKeyDown: handlers.onKeyDown,
        onPointerMove: handlers.onPointerMove,
        onPointerLeave: handlers.onPointerLeave,
        onFocus: handlers.onFocus,
      });
    },
    getSubPositionerProps: () => normalize.element(getPositionerBase("sub-positioner")),
    getSubContentProps: () => normalize.element(getContentBase("sub-content", ids["sub-trigger"])),
  };
}
