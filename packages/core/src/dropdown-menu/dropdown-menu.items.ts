import type { DropdownMenuController } from "./dropdown-menu.controller.js";
import { focusMenuContent } from "./dropdown-menu.dom.js";
import { closeDropdownMenuTree } from "./dropdown-menu.tree.js";

/** The slice of a DOM event that the item handlers read. */
interface ItemEvent {
  /** The item element. Its `id` is the key of the item in the controller's registry. */
  currentTarget: EventTarget | null;
}

/** The slice of a DOM pointer event that the item handlers read. */
export interface ItemPointerEvent extends ItemEvent {
  /** `"mouse"`, `"pen"`, or `"touch"`. A missing value counts as a mouse. */
  pointerType?: string;
  clientX: number;
  clientY: number;
}

/** The slice of a DOM click event that the item handlers read. */
export interface ItemClickEvent extends ItemEvent {
  preventDefault: () => void;
}

/**
 * The handlers every item, checkbox item, and radio item of a menu shares. They read the item
 * from the element's `id`, so one set serves every item and keeps its identity across renders.
 */
export interface DropdownMenuItemHandlers {
  /** Runs the item's own effect, then closes the whole menu when its `closeOnSelect` is true. */
  onClick: (event: ItemClickEvent) => void;
  /** A mouse or pen moved over the item: highlights and focuses it. Touch does not. */
  onPointerMove: (event: ItemPointerEvent) => void;
  /** The pointer left the item: the content takes focus and nothing stays highlighted. */
  onPointerLeave: (event: ItemPointerEvent) => void;
  /** The item received focus: highlights it. */
  onFocus: (event: ItemEvent) => void;
}

/**
 * Highlights an item and closes the open submenu when the item is not its sub trigger: moving
 * the highlight to another item of the menu dismisses the submenu.
 */
export function highlightMenuItem(controller: DropdownMenuController, id: string): void {
  controller.service.send({ type: "HIGHLIGHT", id });
  const submenu = controller.openSubmenu;
  if (submenu && submenu.triggerId !== id) controller.closeSubmenu();
}

/**
 * Whether a pointer event should move the highlight: a mouse or a pen does, touch does not (a
 * finger that scrolls the menu would highlight whatever it passes over).
 */
export function isHighlightingMove(event: ItemPointerEvent): boolean {
  return event.pointerType !== "touch";
}

/** Creates the shared item handlers of a menu. */
export function createItemHandlers(controller: DropdownMenuController): DropdownMenuItemHandlers {
  const { service } = controller;
  const getEntry = (event: ItemEvent) => {
    const element = event.currentTarget as HTMLElement | null;
    const id = element?.id ?? "";
    return { element, id, entry: controller.items.get(id) };
  };

  return {
    onClick(event) {
      const { entry } = getEntry(event);
      if (!entry) return;
      if (entry.disabled) {
        event.preventDefault();
        return;
      }
      switch (entry.kind) {
        case "checkbox-item":
          // Indeterminate is neither on nor off: activating it turns it on.
          entry.onCheckedChange?.(entry.checked !== true);
          break;
        case "radio-item":
          if (entry.value !== undefined && entry.value !== entry.groupValue) {
            entry.onValueChange?.(entry.value);
          }
          break;
        case "item":
        case "sub-trigger":
          break;
        default: {
          const exhaustive: never = entry.kind;
          return exhaustive;
        }
      }
      if (entry.closeOnSelect) closeDropdownMenuTree(service);
    },
    onPointerMove(event) {
      if (!isHighlightingMove(event)) return;
      const { element, id, entry } = getEntry(event);
      if (!entry || !element) return;
      // On its way to the open submenu the pointer crosses other items: they stay as they are.
      if (controller.grace?.contains({ x: event.clientX, y: event.clientY })) return;
      if (entry.disabled) {
        // A disabled item is never highlighted: the pointer over it leaves nothing highlighted.
        if (service.getSnapshot().context.highlightedId !== null) focusMenuContent(service);
        return;
      }
      if (element.ownerDocument.activeElement !== element) element.focus();
      highlightMenuItem(controller, id);
    },
    onPointerLeave(event) {
      if (event.pointerType === "touch") return;
      const { id, entry } = getEntry(event);
      if (!entry) return;
      // Only the highlighted item gives the highlight up: the pointer resting elsewhere must
      // not undo what the keys did.
      if (service.getSnapshot().context.highlightedId === id) focusMenuContent(service);
    },
    onFocus(event) {
      const { id, entry } = getEntry(event);
      if (!entry || entry.disabled) return;
      highlightMenuItem(controller, id);
    },
  };
}
