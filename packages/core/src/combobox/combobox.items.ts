import type { ComboboxController } from "./combobox.controller.js";
import { getComboboxItemText, getComboboxItemValue } from "./combobox.dom.js";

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
 * so one set serves every item and keeps its identity across renders. No item takes focus: the
 * input keeps it, so there is no focus handler.
 */
export interface ComboboxItemHandlers {
  /** Chooses the item's value. A disabled item does nothing. */
  onClick: (event: ItemClickEvent) => void;
  /** A mouse or pen moved over the item: highlights it. Touch does not. */
  onPointerMove: (event: ItemPointerEvent) => void;
  /** The pointer left the item: a highlight the pointer set goes away, one the keys set stays. */
  onPointerLeave: (event: ItemPointerEvent) => void;
}

/** Creates the shared item handlers of a combobox. */
export function createItemHandlers(controller: ComboboxController): ComboboxItemHandlers {
  const { service } = controller;
  const getEntry = (event: ItemEvent) => {
    const element = event.currentTarget as HTMLElement | null;
    const value = getComboboxItemValue(element);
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
      // The text of the item travels with the choice, so the input shows it as the list closes.
      service.send({
        type: "SELECT",
        value,
        label: entry.textValue ?? getComboboxItemText(element),
      });
    },
    onPointerMove(event) {
      // A finger that scrolls the list would highlight whatever it passes over.
      if (event.pointerType === "touch") return;
      const { value, entry } = getEntry(event);
      // A disabled item is never highlighted, and the pointer over it leaves the highlight alone.
      if (!entry || entry.disabled) return;
      service.send({ type: "HIGHLIGHT", value, source: "pointer" });
    },
    onPointerLeave(event) {
      if (event.pointerType === "touch") return;
      const { value, entry } = getEntry(event);
      if (!entry) return;
      const { highlightedValue, highlightSource } = service.getSnapshot().context;
      // Only a highlight the pointer set goes with the pointer: the resting pointer must not
      // undo what the keys or `autoHighlight` did, and Enter keeps choosing what the user sees.
      if (highlightedValue === value && highlightSource === "pointer") {
        service.send({ type: "HIGHLIGHT", value: null, source: "pointer" });
      }
    },
  };
}
