import { getListMove, getNextListItem, type ListKeyEvent } from "../platform/list-navigation.js";
import { isTypeaheadEvent } from "../platform/typeahead.js";
import type { DropdownMenuController } from "./dropdown-menu.controller.js";
import {
  focusMenuEntry,
  getMenuItemOf,
  isOwnMenuEvent,
  queryMenuItems,
} from "./dropdown-menu.dom.js";
import { isDropdownMenuOpen } from "./dropdown-menu.machine.js";
import { closeDropdownMenuTree } from "./dropdown-menu.tree.js";
import { getDropdownMenuDefaults } from "./dropdown-menu.variant.js";

/** The slice of a DOM keyboard event that the handlers read. */
export interface MenuKeyEvent extends ListKeyEvent {
  /** The element that has focus: an item, or the content itself. */
  target: EventTarget | null;
  /** The element the handler is on. */
  currentTarget: EventTarget | null;
  /** A handler that ran before this one already dealt with the key. */
  defaultPrevented?: boolean;
  preventDefault: () => void;
}

/** The slice of a DOM focus event that the content handler reads. */
export interface MenuFocusEvent {
  target: EventTarget | null;
  currentTarget: EventTarget | null;
}

/** The handlers of the trigger. */
export interface DropdownMenuTriggerHandlers {
  /** Toggles the menu. A pointer click focuses the content. */
  onClick: (event: { currentTarget: EventTarget | null }) => void;
  /** Enter, Space, ArrowDown, and ArrowUp open the menu from the keyboard. */
  onKeyDown: (event: MenuKeyEvent) => void;
  /** Keeps a browser that clicks a button on Space's key up from toggling the menu again. */
  onKeyUp: (event: MenuKeyEvent) => void;
}

/** The handlers of the content of a menu or a submenu. */
export interface DropdownMenuContentHandlers {
  /** Arrow keys, Home, End, Enter, Space, Tab, typeahead, and the key that closes a submenu. */
  onKeyDown: (event: MenuKeyEvent) => void;
  /** The content itself took focus: nothing is highlighted. */
  onFocus: (event: MenuFocusEvent) => void;
}

function hasModifier(event: ListKeyEvent): boolean {
  return Boolean(event.altKey || event.ctrlKey || event.metaKey || event.shiftKey);
}

/** Creates the handlers of the trigger. */
export function createTriggerHandlers(
  controller: DropdownMenuController,
): DropdownMenuTriggerHandlers {
  const { service, variant } = controller;

  return {
    onClick() {
      if (controller.triggerDisabled) return;
      service.send({ type: "TOGGLE", entry: "content" });
    },
    onKeyDown(event) {
      if (controller.triggerDisabled || hasModifier(event)) return;
      const { context, props } = service.getSnapshot();
      const open = isDropdownMenuOpen(context, props);
      switch (event.key) {
        case "Enter":
        case " ":
          event.preventDefault();
          service.send(open ? { type: "CLOSE" } : { type: "OPEN", entry: "first" });
          break;
        case "ArrowDown":
          event.preventDefault();
          if (open) focusMenuEntry(service, variant, "first");
          else service.send({ type: "OPEN", entry: "first" });
          break;
        case "ArrowUp":
          event.preventDefault();
          if (open) focusMenuEntry(service, variant, "last");
          else service.send({ type: "OPEN", entry: "last" });
          break;
        default:
          break;
      }
    },
    onKeyUp(event) {
      if (event.key === " " && !controller.triggerDisabled) event.preventDefault();
    },
  };
}

/** Creates the handlers of the content of a menu or a submenu. */
export function createContentHandlers(
  controller: DropdownMenuController,
): DropdownMenuContentHandlers {
  const { service, variant, typeahead } = controller;

  /** Highlights the item whose text starts with what was typed. */
  const search = (
    content: HTMLElement,
    key: string,
    current: HTMLElement | null,
  ): HTMLElement | null => {
    const items = queryMenuItems(content, variant);
    const match = typeahead.search(
      key,
      items.map((item) => ({
        value: item.id,
        label: controller.items.get(item.id)?.textValue ?? item.textContent ?? "",
      })),
      current?.id ?? null,
    );
    return match === null ? null : (items.find((item) => item.id === match) ?? null);
  };

  return {
    onKeyDown(event) {
      // The sub trigger took the key (it opens its submenu on Enter, Space, and the arrow).
      if (event.defaultPrevented) return;
      // The key comes from a submenu: that menu's own content handler acts on it.
      if (!isOwnMenuEvent(event, variant)) return;
      const content = event.currentTarget as HTMLElement;
      const { props } = service.getSnapshot();
      const dir = props.dir ?? "ltr";

      if (event.key === "Tab" && !event.altKey && !event.ctrlKey && !event.metaKey) {
        // Tab would leave the menu with its items still open and unreachable.
        event.preventDefault();
        closeDropdownMenuTree(service);
        return;
      }
      if (event.altKey || event.ctrlKey || event.metaKey) return;

      if (
        props.parent &&
        !event.shiftKey &&
        event.key === (dir === "rtl" ? "ArrowRight" : "ArrowLeft")
      ) {
        event.preventDefault();
        service.send({ type: "CLOSE" });
        service.refs.trigger?.focus();
        return;
      }

      const current = getMenuItemOf(event.target, content, variant);

      if (event.key === "Enter" || (event.key === " " && !typeahead.isActive())) {
        if (event.shiftKey || !current) return;
        // The item's click handler does the work, so a click, a key, and a link all agree.
        event.preventDefault();
        current.click();
        return;
      }

      const move = getListMove(event, { orientation: "vertical", dir });
      if (move) {
        event.preventDefault();
        const next = getNextListItem(queryMenuItems(content, variant), current, move, {
          loop: props.loopFocus ?? getDropdownMenuDefaults(variant).loopFocus,
        });
        if (next && next !== current) next.focus();
        return;
      }

      const extendsSearch = event.key === " " && typeahead.isActive();
      // Modifiers were ruled out above, so only the key decides.
      const isCharacter = isTypeaheadEvent({
        key: event.key,
        ctrlKey: false,
        metaKey: false,
        altKey: false,
      });
      if (extendsSearch || isCharacter) {
        // Space belongs to the search while it lasts: it must neither scroll nor activate.
        if (extendsSearch) event.preventDefault();
        search(content, event.key, current)?.focus();
      }
    },
    onFocus(event) {
      // Focus on an item reaches the content too in React, where `focus` bubbles; only focus on
      // the content itself means that nothing is highlighted.
      if (event.target !== event.currentTarget) return;
      service.send({ type: "HIGHLIGHT", id: null });
    },
  };
}
