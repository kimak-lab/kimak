import { getListMove, getNextListItem, type ListKeyEvent } from "../platform/list-navigation.js";
import { isTypeaheadEvent } from "../platform/typeahead.js";
import type { SelectController } from "./select.controller.js";
import {
  focusSelectEntry,
  getSelectItemOf,
  getSelectItemText,
  getSelectItemValue,
  querySelectItems,
} from "./select.dom.js";
import { getSelectValue, isSelectOpen } from "./select.machine.js";
import { selectDefaults } from "./select.types.js";

/** The slice of a DOM keyboard event that the handlers read. */
export interface SelectKeyEvent extends ListKeyEvent {
  /** The element that has focus: an item, or the content itself. */
  target: EventTarget | null;
  /** The element the handler is on. */
  currentTarget: EventTarget | null;
  preventDefault: () => void;
}

/** The slice of a DOM focus event that the content handler reads. */
export interface SelectFocusEvent {
  target: EventTarget | null;
  currentTarget: EventTarget | null;
}

/** The handlers of the trigger. */
export interface SelectTriggerHandlers {
  /** Toggles the list. A pointer click focuses the selected item, or the content. */
  onClick: (event: { currentTarget: EventTarget | null }) => void;
  /** Enter, Space, ArrowDown, and ArrowUp open the list; characters select by typeahead. */
  onKeyDown: (event: SelectKeyEvent) => void;
  /** Keeps a browser that clicks a button on Space's key up from toggling the list again. */
  onKeyUp: (event: SelectKeyEvent) => void;
}

/** The handlers of the content. */
export interface SelectContentHandlers {
  /** Arrow keys, Home, End, Enter, Space, Tab, and typeahead. */
  onKeyDown: (event: SelectKeyEvent) => void;
  /** The content itself took focus: nothing is highlighted. */
  onFocus: (event: SelectFocusEvent) => void;
}

/** Creates the handlers of the trigger. */
export function createTriggerHandlers(controller: SelectController): SelectTriggerHandlers {
  const { service, typeahead } = controller;

  /**
   * Selects the next option whose label starts with what was typed, without opening the list.
   * It only works while the labels are known, which is what `items` is for. Returns whether the
   * key was a typeahead key, so the caller can keep the browser from acting on it.
   */
  const searchClosed = (key: string): boolean => {
    const { context, props } = service.getSnapshot();
    const options = (props.items ?? []).filter((item) => !item.disabled);
    if (options.length === 0) return false;
    const current = getSelectValue(context, props);
    const match = typeahead.search(
      key,
      options.map(({ value, label }) => ({ value, label })),
      current === "" ? null : current,
    );
    if (match !== null && match !== current && !props.readOnly) {
      service.send({
        type: "SELECT",
        value: match,
        label: options.find((item) => item.value === match)?.label,
      });
    }
    return true;
  };

  return {
    onClick() {
      if (service.getSnapshot().props.disabled) return;
      service.send({ type: "TOGGLE", entry: "content" });
    },
    onKeyDown(event) {
      const { context, props } = service.getSnapshot();
      if (props.disabled || event.altKey || event.ctrlKey || event.metaKey) return;
      const open = isSelectOpen(context, props);

      if (event.key === " " && typeahead.isActive() && !open) {
        // Space belongs to the search while it lasts: it must neither scroll nor open the list.
        event.preventDefault();
        searchClosed(event.key);
        return;
      }
      if (!event.shiftKey) {
        switch (event.key) {
          case "Enter":
          case " ":
            event.preventDefault();
            service.send(open ? { type: "CLOSE" } : { type: "OPEN", entry: "first" });
            return;
          case "ArrowDown":
            event.preventDefault();
            if (open) focusSelectEntry(service, "first");
            else service.send({ type: "OPEN", entry: "first" });
            return;
          case "ArrowUp":
            event.preventDefault();
            if (open) focusSelectEntry(service, "last");
            else service.send({ type: "OPEN", entry: "last" });
            return;
          default:
            break;
        }
      }
      // Shift is allowed here: it types a capital letter.
      if (
        !open &&
        isTypeaheadEvent({ key: event.key, ctrlKey: false, metaKey: false, altKey: false })
      ) {
        searchClosed(event.key);
      }
    },
    onKeyUp(event) {
      if (event.key === " " && !service.getSnapshot().props.disabled) event.preventDefault();
    },
  };
}

/** Creates the handlers of the content. */
export function createContentHandlers(controller: SelectController): SelectContentHandlers {
  const { service, typeahead } = controller;

  /** Highlights the item whose text starts with what was typed. */
  const search = (
    content: HTMLElement,
    key: string,
    current: HTMLElement | null,
  ): HTMLElement | null => {
    const items = querySelectItems(content);
    const match = typeahead.search(
      key,
      items.map((item) => {
        const value = getSelectItemValue(item);
        return { value, label: controller.items.get(value)?.textValue ?? getSelectItemText(item) };
      }),
      current ? getSelectItemValue(current) : null,
    );
    return match === null
      ? null
      : (items.find((item) => getSelectItemValue(item) === match) ?? null);
  };

  return {
    onKeyDown(event) {
      const content = event.currentTarget as HTMLElement;
      const { props } = service.getSnapshot();

      if (event.key === "Tab" && !event.altKey && !event.ctrlKey && !event.metaKey) {
        // Tab would leave the list with its items still open and unreachable. The value stays.
        event.preventDefault();
        service.send({ type: "CLOSE" });
        return;
      }
      if (event.altKey || event.ctrlKey || event.metaKey) return;

      const current = getSelectItemOf(event.target, content);

      if (event.key === "Enter" || (event.key === " " && !typeahead.isActive())) {
        if (event.shiftKey || !current) return;
        // The item's click handler does the work, so a click and a key agree.
        event.preventDefault();
        current.click();
        return;
      }

      const move = getListMove(event, { orientation: "vertical", dir: props.dir ?? "ltr" });
      if (move) {
        event.preventDefault();
        const next = getNextListItem(querySelectItems(content), current, move, {
          loop: props.loopFocus ?? selectDefaults.loopFocus,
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
        if (extendsSearch) event.preventDefault();
        search(content, event.key, current)?.focus();
      }
    },
    onFocus(event) {
      // Focus on an item reaches the content too in React, where `focus` bubbles; only focus on
      // the content itself means that nothing is highlighted.
      if (event.target !== event.currentTarget) return;
      service.send({ type: "HIGHLIGHT", value: null });
    },
  };
}
