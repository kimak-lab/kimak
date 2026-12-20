import { focusSelectContent, getSelectItemText, getSelectItemValue } from "./select.dom.js";
import type { SelectController } from "./select.controller.js";

/** The slice of a DOM event that the item handlers read. */
interface ItemEvent {
  /** The item element. Its `data-value` is the key of the item in the controller's registry. */
  currentTarget: EventTarget | null;
}

/** The slice of a DOM pointer event that the item handlers read. */
export interface ItemPointerEvent extends ItemEvent {
  /** `"mouse"`, `"pen"`, or `"touch"`. A missing value counts as a mouse. */
  pointerType?: string;
}

/** The slice of a DOM click event that the item handlers read. */
export interface ItemClickEvent extends ItemEvent {
  preventDefault: () => void;
}

/**
 * The handlers every item of a list shares. They read the item from the element's `data-value`,
 * so one set serves every item and keeps its identity across renders.
 */
export interface SelectItemHandlers {
  /** Selects the item's value and closes the list. A disabled item does nothing. */
  onClick: (event: ItemClickEvent) => void;
  /** A mouse or pen moved over the item: highlights and focuses it. Touch does not. */
  onPointerMove: (event: ItemPointerEvent) => void;
  /** The pointer left the item: the content takes focus and nothing stays highlighted. */
  onPointerLeave: (event: ItemPointerEvent) => void;
  /** The item received focus: highlights it. */
  onFocus: (event: ItemEvent) => void;
}

/** Creates the shared item handlers of a select. */
export function createItemHandlers(controller: SelectController): SelectItemHandlers {
  const { service } = controller;
  const getEntry = (event: ItemEvent) => {
    const element = event.currentTarget as HTMLElement | null;
    const value = getSelectItemValue(element);
    return { element, value, entry: controller.items.get(value) };
  };

  return {
    onClick(event) {
      const { element, value, entry } = getEntry(event);
      if (!entry || !element) return;
      if (entry.disabled) {
        event.preventDefault();
        return;
      }
      // The label travels with the choice, so the trigger shows it as the list closes.
      service.send({ type: "SELECT", value, label: getSelectItemText(element) });
    },
    onPointerMove(event) {
      // A finger that scrolls the list would highlight whatever it passes over.
      if (event.pointerType === "touch") return;
      const { element, value, entry } = getEntry(event);
      if (!entry || !element) return;
      if (entry.disabled) {
        // A disabled item is never highlighted: the pointer over it leaves nothing highlighted.
        if (service.getSnapshot().context.highlightedValue !== null) focusSelectContent(service);
        return;
      }
      if (element.ownerDocument.activeElement !== element) element.focus();
      service.send({ type: "HIGHLIGHT", value });
    },
    onPointerLeave(event) {
      if (event.pointerType === "touch") return;
      const { value, entry } = getEntry(event);
      if (!entry) return;
      // Only the highlighted item gives the highlight up: the pointer resting elsewhere must
      // not undo what the keys did.
      if (service.getSnapshot().context.highlightedValue === value) focusSelectContent(service);
    },
    onFocus(event) {
      const { value, entry } = getEntry(event);
      if (!entry || entry.disabled) return;
      service.send({ type: "HIGHLIGHT", value });
    },
  };
}
