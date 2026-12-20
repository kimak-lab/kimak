import { getOwnerDocument } from "../platform/dom.js";
import {
  createHoverIntent,
  getSafePolygon,
  isPointInPolygon,
  trackSafePolygon,
  type HoverIntent,
} from "../platform/hover-intent.js";
import type { Point } from "../platform/pointer-drag.js";
import type { Side } from "../platform/position.js";
import { createTypeahead, type Typeahead } from "../platform/typeahead.js";
import { createItemHandlers, type DropdownMenuItemHandlers } from "./dropdown-menu.items.js";
import {
  createContentHandlers,
  createTriggerHandlers,
  type DropdownMenuContentHandlers,
  type DropdownMenuTriggerHandlers,
} from "./dropdown-menu.keyboard.js";
import type { DropdownMenuService } from "./dropdown-menu.machine.js";
import {
  createSubTriggerHandlers,
  type DropdownMenuSubTriggerHandlers,
} from "./dropdown-menu.submenu.js";
import { getDropdownMenuParent, isDropdownMenuTreeOpen } from "./dropdown-menu.tree.js";
import {
  DROPDOWN_MENU_SUB_OPEN_DELAY,
  type DropdownMenuCheckedState,
} from "./dropdown-menu.types.js";
import type { DropdownMenuVariant } from "./dropdown-menu.variant.js";

/**
 * What `connect()` last learned about one item, keyed by its element id. The handlers are shared
 * by every item of a menu, so they read the item's own props here instead of closing over them.
 */
export interface DropdownMenuItemEntry {
  /** Which part the item is. */
  kind: "item" | "checkbox-item" | "radio-item" | "sub-trigger";
  /** The item cannot be highlighted or activated. */
  disabled: boolean;
  /** Whether activating the item closes the whole menu. */
  closeOnSelect: boolean;
  /** The text typeahead matches. `undefined`: the item's text content. */
  textValue: string | undefined;
  /** A checkbox item: its checked state. */
  checked?: DropdownMenuCheckedState | undefined;
  /** A checkbox item: reports the next state. */
  onCheckedChange?: ((checked: boolean) => void) | undefined;
  /** A radio item: its value. */
  value?: string | undefined;
  /** A radio item: the value of its group. */
  groupValue?: string | undefined;
  /** A radio item: the group's change callback. */
  onValueChange?: ((value: string) => void) | undefined;
}

/** A submenu that is open, as the menu around it knows it. */
export interface DropdownMenuOpenSubmenu {
  /** The element id of the submenu's sub trigger, an item of the menu around it. */
  triggerId: string;
  /** The submenu's service. */
  service: DropdownMenuService;
}

/** The area the pointer may cross on its way from a sub trigger to its submenu. */
export interface DropdownMenuPointerGrace {
  /** Whether `point` lies inside the safe area. */
  contains: (point: Point) => boolean;
  /** Stops watching the pointer. */
  stop: () => void;
}

/** Options of {@link DropdownMenuController.startGrace}. */
export interface DropdownMenuGraceOptions {
  /** Where the pointer left the sub trigger. */
  exit: Point;
  /** Returns the content of the submenu. Read on every move. */
  getContent: () => HTMLElement | null | undefined;
  /** Returns the side of the sub trigger the submenu sits on. Read on every move. */
  getSide: () => Side;
}

/**
 * What the handlers of one menu share: the registry of its items, its typeahead session, the
 * submenu that is open, the pointer grace toward it, and the timer that opens a submenu on hover.
 * It belongs to one service and lives as long as the service does (see
 * {@link getDropdownMenuController}), because `connect()` runs on every render while these hold
 * timers and listeners that must survive it.
 */
export interface DropdownMenuController {
  /** The service this controller belongs to. */
  readonly service: DropdownMenuService;
  /** The variant the service is connected with. */
  readonly variant: DropdownMenuVariant;
  /** The items of the menu by element id, as the last `connect()` call described them. */
  readonly items: Map<string, DropdownMenuItemEntry>;
  /** The typeahead session of the menu. */
  readonly typeahead: Typeahead;
  /** The trigger's last `disabled` prop. */
  triggerDisabled: boolean;
  /** For a submenu: its sub trigger's last `disabled` prop. */
  subTriggerDisabled: boolean;
  /** The submenu of this menu that is open, `null` while none is. */
  openSubmenu: DropdownMenuOpenSubmenu | null;
  /** The safe area the pointer crosses toward the open submenu, `null` while there is none. */
  grace: DropdownMenuPointerGrace | null;
  /** For a submenu: opens it after the hover delay. */
  readonly openIntent: HoverIntent;
  /** The controller of the menu this one is a submenu of, `null` for a root menu. */
  getParentController: () => DropdownMenuController | null;
  /** Registers `submenu` as the open one and closes the one that was open before. Returns the release. */
  claimSubmenu: (submenu: DropdownMenuOpenSubmenu) => () => void;
  /** Closes the open submenu, if there is one. */
  closeSubmenu: () => void;
  /** Starts watching the pointer on its way to the open submenu. */
  startGrace: (options: DropdownMenuGraceOptions) => void;
  /** Stops watching it. */
  stopGrace: () => void;
  /** Drops every timer, the typeahead query, the pointer grace, and closes the open submenu. */
  dispose: () => void;
  /** The handlers of the trigger. */
  readonly triggerHandlers: DropdownMenuTriggerHandlers;
  /** The handlers of the content of a menu or a submenu. */
  readonly contentHandlers: DropdownMenuContentHandlers;
  /** The handlers shared by the items, checkbox items, and radio items of the menu. */
  readonly itemHandlers: DropdownMenuItemHandlers;
  /** The handlers of the sub trigger (for a submenu service). */
  readonly subTriggerHandlers: DropdownMenuSubTriggerHandlers;
}

const controllers = new WeakMap<DropdownMenuService, DropdownMenuController>();

/**
 * Returns `handlers` with the handlers named by `keys` ignoring their event while `isActive` is
 * false. This is the one place that keeps a menu that is closing (still mounted for its exit
 * animation, so its elements still receive pointer and focus events) from moving focus, changing
 * the highlight, or opening a submenu: those handlers are exactly the ones named here.
 */
function whenActive<H extends object, K extends keyof H>(
  handlers: H,
  keys: readonly K[],
  isActive: () => boolean,
): H {
  const guarded = { ...handlers };
  for (const key of keys) {
    const handler = handlers[key] as unknown as (event: unknown) => void;
    guarded[key] = ((event: unknown) => {
      if (isActive()) handler(event);
    }) as unknown as H[K];
  }
  return guarded;
}

function createController(
  service: DropdownMenuService,
  variant: DropdownMenuVariant,
): DropdownMenuController {
  const typeahead = createTypeahead();
  // The handlers are built on first use: a menu without a submenu never needs the sub trigger's.
  let triggerHandlers: DropdownMenuTriggerHandlers | undefined;
  let contentHandlers: DropdownMenuContentHandlers | undefined;
  let itemHandlers: DropdownMenuItemHandlers | undefined;
  let subTriggerHandlers: DropdownMenuSubTriggerHandlers | undefined;

  const openIntent = createHoverIntent(() => ({
    openDelay: DROPDOWN_MENU_SUB_OPEN_DELAY,
    onOpen: () => {
      if (controller.subTriggerDisabled) return;
      // The menu around the submenu closed while the timer ran: nothing is there to open from.
      const parent = getDropdownMenuParent(service);
      if (parent && !isDropdownMenuTreeOpen(parent)) return;
      service.send({ type: "OPEN", entry: "none" });
    },
    onClose: () => {},
  }));

  const controller: DropdownMenuController = {
    service,
    variant,
    items: new Map(),
    typeahead,
    triggerDisabled: false,
    subTriggerDisabled: false,
    openSubmenu: null,
    grace: null,
    openIntent,
    getParentController() {
      const parent = getDropdownMenuParent(service);
      return parent ? getDropdownMenuController(parent, variant) : null;
    },
    claimSubmenu(submenu) {
      const previous = controller.openSubmenu;
      controller.openSubmenu = submenu;
      // Closing after the swap keeps `openSubmenu` right when the close re-enters.
      if (previous && previous.service !== submenu.service) {
        previous.service.send({ type: "CLOSE" });
      }
      return () => {
        if (controller.openSubmenu !== submenu) return;
        controller.openSubmenu = null;
        controller.stopGrace();
      };
    },
    closeSubmenu() {
      controller.stopGrace();
      controller.openSubmenu?.service.send({ type: "CLOSE" });
    },
    startGrace({ exit, getContent, getSide }) {
      controller.stopGrace();
      const doc = getOwnerDocument(service.getSnapshot().props.getRootNode);
      const getPolygon = (): Point[] => {
        const content = getContent();
        if (!content) return [];
        const rect = content.getBoundingClientRect();
        return getSafePolygon(
          exit,
          { x: rect.left, y: rect.top, width: rect.width, height: rect.height },
          getSide(),
        );
      };
      const stop = trackSafePolygon(doc, {
        getPolygon,
        isInsideFloating: (_point, move) => {
          const inside = Boolean(getContent()?.contains(move.target as Node | null));
          // Reaching the submenu ends the grace: the polygon stops listening by itself.
          if (inside) controller.grace = null;
          return inside;
        },
        onLeave: () => {
          controller.grace = null;
        },
      });
      controller.grace = { contains: (point) => isPointInPolygon(point, getPolygon()), stop };
    },
    stopGrace() {
      controller.grace?.stop();
      controller.grace = null;
    },
    dispose() {
      typeahead.reset();
      openIntent.cancel();
      controller.closeSubmenu();
    },
    get triggerHandlers() {
      return (triggerHandlers ??= createTriggerHandlers(controller));
    },
    get contentHandlers() {
      // Only focus is guarded: the keys of a menu that is still closing are harmless, and Escape
      // or Tab on it must keep working.
      return (contentHandlers ??= whenActive(createContentHandlers(controller), ["onFocus"], () =>
        isDropdownMenuTreeOpen(service),
      ));
    },
    get itemHandlers() {
      // A click stays live: it is how the item that closes the menu is activated.
      return (itemHandlers ??= whenActive(
        createItemHandlers(controller),
        ["onPointerMove", "onPointerLeave", "onFocus"],
        () => isDropdownMenuTreeOpen(service),
      ));
    },
    get subTriggerHandlers() {
      // A sub trigger is an item of the menu around its submenu, so that menu decides: the
      // submenu itself is closed whenever the sub trigger is about to open it.
      return (subTriggerHandlers ??= whenActive(
        createSubTriggerHandlers(controller),
        ["onPointerMove", "onPointerLeave", "onFocus"],
        () => {
          const parent = getDropdownMenuParent(service);
          return parent !== null && isDropdownMenuTreeOpen(parent);
        },
      ));
    },
  };

  return controller;
}

/**
 * Returns the controller of a dropdown menu service, creating it on first use.
 *
 * It lives in a `WeakMap` keyed by the service, not in the adapter and not in `connect()`'s
 * closure: `connect()` runs on every render, while the typeahead session, the timer that opens a
 * submenu on hover, and the pointer tracker toward it must survive re-renders, and the handlers
 * must keep their identity. The service is the one object that exists exactly as long as the
 * menu, in every adapter, so the same lookup works in React, Vue, and Svelte and the entry is
 * collected with the service.
 *
 * @example
 * ```ts
 * const controller = getDropdownMenuController(service);
 * controller.items.get("copy-item")?.closeOnSelect;
 * ```
 */
export function getDropdownMenuController(
  service: DropdownMenuService,
  variant: DropdownMenuVariant,
): DropdownMenuController {
  let controller = controllers.get(service);
  if (!controller) {
    controller = createController(service, variant);
    controllers.set(service, controller);
  }
  return controller;
}
