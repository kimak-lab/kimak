import { contextMenuAnatomy } from "@kimak/spec";
import {
  connectDropdownMenu,
  type DropdownMenuApi,
} from "../dropdown-menu/dropdown-menu.connect.js";
import { getDropdownMenuController } from "../dropdown-menu/dropdown-menu.controller.js";
import type { DictPropTypes, NormalizeProps, PropTypes } from "../normalize.js";
import { getPresenceState } from "../platform/presence.js";
import { dataIf } from "../types.js";
import { getContextMenuArea } from "./context-menu.area.js";
import { getContextMenuIds } from "./context-menu.ids.js";
import type { ContextMenuService } from "./context-menu.machine.js";
import type { ContextMenuTriggerOptions } from "./context-menu.types.js";
import { contextMenuVariant } from "./context-menu.variant.js";

/**
 * What `connectContextMenu()` returns: the dropdown menu api under the context menu variant,
 * with the trigger replaced by the area the menu opens from and without the arrow.
 */
export interface ContextMenuApi<T extends PropTypes = DictPropTypes> extends Omit<
  DropdownMenuApi<T>,
  "getTriggerProps" | "getArrowProps"
> {
  /**
   * Props of the area the menu opens from. A `div` without ARIA: its handlers open the menu at
   * the pointer on a `contextmenu` event, and on a long press of a touch or a pen. The area is
   * not focusable, so focus never goes to it.
   */
  getTriggerProps: (options?: ContextMenuTriggerOptions) => T["element"];
}

/**
 * Turns a context menu service into the props of its parts: the dropdown menu's, emitted under
 * the `context-menu` scope, plus the area the menu opens from. One machine serves the menu and
 * every submenu, as in the dropdown menu: a submenu is a service created with this one as its
 * `parent`, connected with this function too, and it uses `getSubTriggerProps`,
 * `getSubPositionerProps`, and `getSubContentProps`.
 *
 * Run `trackContextMenu()` while the menu is open.
 *
 * @example
 * ```ts
 * const api = connectContextMenu(service, normalizeProps);
 * api.getTriggerProps(); // { "data-scope": "context-menu", onContextMenu, … }
 * api.getContentProps(); // { role: "menu", tabIndex: -1, … }
 * ```
 */
export function connectContextMenu<T extends PropTypes>(
  service: ContextMenuService,
  normalize: NormalizeProps<T>,
): ContextMenuApi<T> {
  const menu = connectDropdownMenu(service, normalize, contextMenuVariant);
  const { props } = service.getSnapshot();
  const ids = getContextMenuIds(props);
  const dir = props.dir ?? "ltr";
  const state = getPresenceState(menu.open);
  const area = getContextMenuArea(service, getDropdownMenuController(service, contextMenuVariant));

  return {
    open: menu.open,
    side: menu.side,
    align: menu.align,
    highlightedId: menu.highlightedId,
    anchorPoint: menu.anchorPoint,
    isSubmenu: menu.isSubmenu,
    setOpen: menu.setOpen,
    getTriggerProps: ({ disabled } = {}) => {
      const isDisabled = Boolean(disabled);
      area.disabled = isDisabled;
      return normalize.element({
        ...contextMenuAnatomy.trigger.attrs(),
        id: ids.trigger,
        dir,
        "data-state": state,
        "data-disabled": dataIf(isDisabled),
        // Not the `trigger` ref of the dropdown menu: the area is neither labelling the content
        // nor the element focus returns to.
        ref: service.ref("area", (rendered) => {
          if (!rendered) area.dispose();
        }),
        onContextMenu: area.handlers.onContextMenu,
        onPointerDown: area.handlers.onPointerDown,
        onPointerMove: area.handlers.onPointerMove,
        onPointerUp: area.handlers.onPointerUp,
        onPointerCancel: area.handlers.onPointerCancel,
      });
    },
    getPositionerProps: menu.getPositionerProps,
    getContentProps: menu.getContentProps,
    getItemProps: menu.getItemProps,
    getCheckboxItemProps: menu.getCheckboxItemProps,
    getRadioGroupProps: menu.getRadioGroupProps,
    getRadioItemProps: menu.getRadioItemProps,
    getItemIndicatorProps: menu.getItemIndicatorProps,
    getGroupProps: menu.getGroupProps,
    getLabelProps: menu.getLabelProps,
    getSeparatorProps: menu.getSeparatorProps,
    getSubTriggerProps: menu.getSubTriggerProps,
    getSubPositionerProps: menu.getSubPositionerProps,
    getSubContentProps: menu.getSubContentProps,
  };
}
