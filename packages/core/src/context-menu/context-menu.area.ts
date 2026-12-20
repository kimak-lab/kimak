import { getOwnerDocument } from "../platform/dom.js";
import type { Point } from "../platform/pointer-drag.js";
import { createTimer } from "../platform/timer.js";
import type { DropdownMenuController } from "../dropdown-menu/dropdown-menu.controller.js";
import { focusMenuContent } from "../dropdown-menu/dropdown-menu.dom.js";
import { isDropdownMenuOpen } from "../dropdown-menu/dropdown-menu.machine.js";
import type { ContextMenuService } from "./context-menu.machine.js";
import {
  CONTEXT_MENU_LONG_PRESS_DELAY,
  CONTEXT_MENU_LONG_PRESS_TOLERANCE,
} from "./context-menu.types.js";

/** The slice of a DOM mouse event that the area's handlers read. */
export interface ContextMenuAreaEvent {
  /** The area. */
  currentTarget: EventTarget | null;
  /** The element the event came from: inside the area, or in the menu React bubbles it from. */
  target: EventTarget | null;
  clientX: number;
  clientY: number;
  /** `2` for the secondary button. A `contextmenu` from the keyboard or a long press has `0`. */
  button: number;
  /** Held down: with the primary button it is a secondary click on macOS. */
  ctrlKey?: boolean;
  /** An inner handler, such as a nested area's, already dealt with the event. */
  defaultPrevented?: boolean;
  preventDefault: () => void;
}

/** The slice of a DOM pointer event that the area's handlers read. */
export interface ContextMenuAreaPointerEvent extends ContextMenuAreaEvent {
  /** `"mouse"`, `"pen"`, or `"touch"`. A missing value counts as a mouse. */
  pointerType?: string;
  /** Tells fingers apart: a second finger turns the press into a gesture. */
  pointerId?: number;
  /** The buttons held down, as a bit mask: `2` is the secondary (barrel) button of a pen. */
  buttons?: number;
}

/** The handlers of the trigger, the area the menu opens from. */
export interface ContextMenuAreaHandlers {
  /**
   * Opens the menu at the pointer, or at the center of the area (or of the focused element in
   * it) when the event comes from the keyboard, and prevents the browser's own menu. While the
   * menu is open it moves it there instead.
   */
  onContextMenu: (event: ContextMenuAreaEvent) => void;
  /** Starts the long press of a touch or a pen. */
  onPointerDown: (event: ContextMenuAreaPointerEvent) => void;
  /** Cancels the long press once the pointer has moved too far. */
  onPointerMove: (event: ContextMenuAreaPointerEvent) => void;
  /** Cancels the long press. */
  onPointerUp: (event: ContextMenuAreaPointerEvent) => void;
  /** Cancels the long press. */
  onPointerCancel: (event: ContextMenuAreaPointerEvent) => void;
}

/**
 * What the handlers of the area share: whether it is disabled, the long press that is running,
 * and whether the press that is going on is a secondary one. It belongs to one service and lives
 * as long as the service does (see {@link getContextMenuArea}).
 */
export interface ContextMenuArea {
  /** The area's last `disabled` prop. */
  disabled: boolean;
  /**
   * A press with the secondary button on the area is going on. The dismissable layer exempts
   * the area while it is, so the press moves the menu and does not close it. Set by the
   * effects, which see the press before the layer does.
   */
  secondaryPress: boolean;
  /** The handlers of the area. */
  readonly handlers: ContextMenuAreaHandlers;
  /** Drops the long press that is running and what the area remembers of the pointer. */
  dispose: () => void;
}

const areas = new WeakMap<ContextMenuService, ContextMenuArea>();

/** Whether the pointer event is the press of a secondary click: the right button, or Ctrl + click on macOS. */
export function isSecondaryPress(event: Pick<PointerEvent, "button" | "ctrlKey">): boolean {
  if (event.button === 2) return true;
  return (
    event.button === 0 &&
    event.ctrlKey &&
    typeof navigator !== "undefined" &&
    /Mac|iPhone|iPad|iPod/.test(navigator.userAgent)
  );
}

function createArea(service: ContextMenuService, menu: DropdownMenuController): ContextMenuArea {
  /** The pointer that is down on the area, if any. A `contextmenu` that arrives during it has a position. */
  let press: { type: string; id: number | undefined } | null = null;
  /** Where the long press started. */
  let start: Point | null = null;

  /** Opens the menu at `point`, or moves it there while it is open. */
  const openAt = (point: Point): void => {
    const { context, props } = service.getSnapshot();
    const wasOpen = isDropdownMenuOpen(context, props);
    service.send({ type: "OPEN", point });
    // A closed menu is focused by its effects once it is mounted. An open one only moves, and the
    // press that moved it took focus away from it.
    if (!wasOpen) return;
    menu.closeSubmenu();
    focusMenuContent(service);
  };

  const longPress = createTimer(CONTEXT_MENU_LONG_PRESS_DELAY, () => {
    const point = start;
    start = null;
    if (point && !area.disabled) openAt(point);
  });

  const cancelLongPress = (): void => {
    longPress.stop();
    start = null;
  };

  /** Where a `contextmenu` event wants the menu: the pointer, or the center of what has focus. */
  const getPoint = (event: ContextMenuAreaEvent, element: HTMLElement): Point => {
    const hasPosition = event.clientX !== 0 || event.clientY !== 0;
    // The keyboard (the context menu key, Shift+F10) sends the same event without a pointer, and
    // some browsers fill the coordinates with 0 or with a place that means nothing. Only a press
    // on the area says the position is the pointer's.
    const fromPointer =
      event.button === 2 || (event.button === 0 && event.ctrlKey) || press !== null;
    if (hasPosition && fromPointer) return { x: event.clientX, y: event.clientY };
    const { target } = event;
    const focused =
      target instanceof Element &&
      target !== element &&
      element.contains(target) &&
      element.ownerDocument.activeElement === target;
    const rect = (focused ? target : element).getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  };

  const handlers: ContextMenuAreaHandlers = {
    onContextMenu(event) {
      const element = event.currentTarget;
      // React bubbles the event of the portalled menu through the area, which is not where the
      // menu is in the DOM: only an event from inside the area opens a menu. An inner area that
      // already handled it keeps it.
      if (area.disabled || event.defaultPrevented) return;
      if (!(element instanceof HTMLElement)) return;
      if (!(event.target instanceof Node) || !element.contains(event.target)) return;
      event.preventDefault();
      // A platform that sends its own `contextmenu` on a long press arrives before our timer.
      cancelLongPress();
      area.secondaryPress = false;
      openAt(getPoint(event, element));
    },
    onPointerDown(event) {
      const type = event.pointerType ?? "mouse";
      if (longPress.isRunning() && event.pointerId !== press?.id) {
        // A second finger makes the press a gesture, such as a pinch.
        cancelLongPress();
        return;
      }
      press = { type, id: event.pointerId };
      if (area.disabled || type === "mouse") return;
      // A pen with its barrel button down sends `contextmenu` itself.
      if (event.button === 2 || (event.buttons ?? 0) & 2) return;
      start = { x: event.clientX, y: event.clientY };
      longPress.start();
    },
    onPointerMove(event) {
      if (!start || event.pointerId !== press?.id) return;
      if (
        Math.hypot(event.clientX - start.x, event.clientY - start.y) >
        CONTEXT_MENU_LONG_PRESS_TOLERANCE
      ) {
        cancelLongPress();
      }
    },
    onPointerUp(event) {
      if (event.pointerId !== press?.id) return;
      cancelLongPress();
      press = null;
    },
    onPointerCancel(event) {
      if (event.pointerId !== press?.id) return;
      cancelLongPress();
      press = null;
    },
  };

  const area: ContextMenuArea = {
    disabled: false,
    secondaryPress: false,
    handlers,
    dispose() {
      cancelLongPress();
      press = null;
      area.secondaryPress = false;
    },
  };

  return area;
}

/**
 * Returns the area of a context menu service, creating it on first use. Like the dropdown menu's
 * controller it lives in a `WeakMap` keyed by the service, because `connect()` runs on every
 * render while the long press timer must survive it and the handlers must keep their identity.
 *
 * @param menu - The dropdown menu controller of the same service, which closes an open submenu
 * when the menu moves.
 */
export function getContextMenuArea(
  service: ContextMenuService,
  menu: DropdownMenuController,
): ContextMenuArea {
  let area = areas.get(service);
  if (!area) {
    area = createArea(service, menu);
    areas.set(service, area);
  }
  return area;
}

/** The area of a service that has been connected, or `undefined` before the first `connect()`. */
export function peekContextMenuArea(service: ContextMenuService): ContextMenuArea | undefined {
  return areas.get(service);
}

/**
 * The elements the root menu's dismissable layer adds for a context menu: the area, while a
 * secondary press on it is going on. Nothing else, so a primary press on the area closes the
 * menu like a press anywhere outside.
 */
export function getContextMenuLayerElements(service: ContextMenuService): Array<Element | null> {
  return peekContextMenuArea(service)?.secondaryPress ? [service.refs.area ?? null] : [];
}

/**
 * Effects of an open context menu or submenu, started by `trackContextMenu()` through the
 * variant, after the dismissable layer:
 *
 * - The browser's own menu does not open over the menu: a `contextmenu` event on the content is
 *   prevented. React bubbles it to the area as well, where it is ignored.
 * - For the root menu, a press with the secondary button on the area is noted before the
 *   dismissable layer reads it (a capture listener on `window` runs before the layer's on the
 *   document), so the layer does not close the menu that the `contextmenu` event which follows
 *   is about to move.
 *
 * @returns A cleanup function that removes the listeners.
 */
export function trackContextMenuArea(service: ContextMenuService): () => void {
  const { props } = service.getSnapshot();
  const doc = getOwnerDocument(props.getRootNode);
  const stops: Array<() => void> = [];

  const content = service.refs.content;
  if (content) {
    const prevent = (event: Event): void => {
      event.preventDefault();
    };
    content.addEventListener("contextmenu", prevent);
    stops.push(() => {
      content.removeEventListener("contextmenu", prevent);
    });
  }

  const view = props.parent ? null : doc.defaultView;
  if (view) {
    const area = peekContextMenuArea(service);
    const onPointerDown = (event: PointerEvent): void => {
      if (!area) return;
      const element = service.refs.area;
      area.secondaryPress =
        isSecondaryPress(event) &&
        event.target instanceof Node &&
        Boolean(element?.contains(event.target));
    };
    view.addEventListener("pointerdown", onPointerDown, true);
    stops.push(() => {
      view.removeEventListener("pointerdown", onPointerDown, true);
      if (area) area.secondaryPress = false;
    });
  }

  return () => {
    for (const stop of stops.reverse()) stop();
  };
}
