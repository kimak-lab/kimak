import type { DropdownMenuController } from "./dropdown-menu.controller.js";
import { focusMenuContent, focusMenuEntry } from "./dropdown-menu.dom.js";
import {
  highlightMenuItem,
  isHighlightingMove,
  type ItemClickEvent,
  type ItemPointerEvent,
} from "./dropdown-menu.items.js";
import type { MenuKeyEvent } from "./dropdown-menu.keyboard.js";
import { isDropdownMenuOpen } from "./dropdown-menu.machine.js";
import { getDropdownMenuPlacement } from "./dropdown-menu.tree.js";

/**
 * The handlers of a sub trigger. A sub trigger is an item of the menu around its submenu and the
 * trigger of the submenu, so these belong to the submenu's controller and act on both services.
 */
export interface DropdownMenuSubTriggerHandlers {
  /** Opens the submenu. */
  onClick: (event: ItemClickEvent) => void;
  /** The key that points toward the submenu, Enter, and Space open it and highlight its first item. */
  onKeyDown: (event: MenuKeyEvent) => void;
  /** Highlights the sub trigger and opens the submenu once the pointer has rested on it. */
  onPointerMove: (event: ItemPointerEvent) => void;
  /** Watches the pointer on its way to the submenu, or gives the highlight up when it is closed. */
  onPointerLeave: (event: ItemPointerEvent) => void;
  /** Highlights the sub trigger in the menu around it. */
  onFocus: (event: { currentTarget: EventTarget | null }) => void;
}

/** Creates the handlers of the sub trigger of a submenu. */
export function createSubTriggerHandlers(
  controller: DropdownMenuController,
): DropdownMenuSubTriggerHandlers {
  const { service, variant } = controller;
  const isOpen = () => {
    const { context, props } = service.getSnapshot();
    return isDropdownMenuOpen(context, props);
  };
  const idOf = (event: { currentTarget: EventTarget | null }) =>
    (event.currentTarget as HTMLElement | null)?.id ?? "";

  return {
    onClick(event) {
      if (controller.subTriggerDisabled) {
        event.preventDefault();
        return;
      }
      if (!isOpen()) service.send({ type: "OPEN", entry: "none" });
    },
    onKeyDown(event) {
      if (event.defaultPrevented || controller.subTriggerDisabled) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const dir = service.getSnapshot().props.dir ?? "ltr";
      const opensWith =
        event.key === "Enter" || event.key === (dir === "rtl" ? "ArrowLeft" : "ArrowRight");
      // Space is part of a typeahead search while one is in progress; the content handles it.
      const isSpace = event.key === " " && !controller.getParentController()?.typeahead.isActive();
      if (!opensWith && !isSpace) return;
      event.preventDefault();
      if (isOpen()) focusMenuEntry(service, variant, "first");
      else service.send({ type: "OPEN", entry: "first" });
    },
    onPointerMove(event) {
      if (!isHighlightingMove(event)) return;
      const parent = controller.getParentController();
      const element = event.currentTarget as HTMLElement | null;
      if (!parent || !element) return;
      const id = element.id;
      const point = { x: event.clientX, y: event.clientY };
      if (parent.openSubmenu?.triggerId === id) {
        // Back on the sub trigger of the open submenu: the pointer is no longer on its way.
        parent.stopGrace();
      } else if (parent.grace?.contains(point)) {
        return;
      }
      if (controller.subTriggerDisabled) {
        if (parent.service.getSnapshot().context.highlightedId !== null) {
          focusMenuContent(parent.service);
        }
        return;
      }
      if (element.ownerDocument.activeElement !== element) element.focus();
      highlightMenuItem(parent, id);
      if (!isOpen()) controller.openIntent.enter();
    },
    onPointerLeave(event) {
      if (event.pointerType === "touch") return;
      controller.openIntent.cancel();
      const parent = controller.getParentController();
      if (!parent) return;
      if (isOpen()) {
        // The submenu stays, and the sub trigger stays highlighted: watch the pointer on its way.
        parent.startGrace({
          exit: { x: event.clientX, y: event.clientY },
          getContent: () => service.refs.content,
          getSide: () => {
            const { context, props } = service.getSnapshot();
            return context.position?.side ?? getDropdownMenuPlacement(props, variant).side;
          },
        });
        return;
      }
      if (parent.service.getSnapshot().context.highlightedId === idOf(event)) {
        focusMenuContent(parent.service);
      }
    },
    onFocus(event) {
      const parent = controller.getParentController();
      if (!parent || controller.subTriggerDisabled) return;
      highlightMenuItem(parent, idOf(event));
    },
  };
}
